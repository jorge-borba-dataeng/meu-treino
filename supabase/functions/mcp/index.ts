// Servidor MCP do Meu Treino.
// Cada pessoa liga o próprio assistente de IA (Claude, ChatGPT e outros que aceitam conectores MCP remotos)
// com a URL https://<projeto>.supabase.co/functions/v1/mcp. O login é o mesmo do app (código por e-mail).
// Tudo roda com o token da própria pessoa, então o RLS do banco garante que ela só vê e grava o que é dela.
// Segue o modelo do guia "Deploy MCP servers" do Supabase.

import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createMcpHandler, McpServer } from 'npm:@modelcontextprotocol/server@^2.0.0'
import { pipeline } from 'npm:@supabase/middleware@1'
import { withOAuthProtectedResource, withSupabase } from 'npm:@supabase/server@1'
import { z } from 'npm:zod@^4.3.6'
import catalogo from '../_shared/exercicios.json' with { type: 'json' }

type Exercicio = { id: string; nome: string; grupo: string; tipo: string; equipamento: string; medida: string; extra?: boolean }
const semAcento = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
const EQUIP: Record<string, string> = { b: 'sem equipamento', h: 'halteres', g: 'máquina ou barra' }
const MEDIDA: Record<string, string> = { r: 'repetições', s: 'segundos', m: 'minutos' }
// exercicios.json vem compacto (scripts/gerar-catalogo.js): [id, nome, grupo, tipo c/i, equipamento b/h/g, medida r/s/m]
const EX: Exercicio[] = (catalogo.ex as string[][]).map((r, i) => ({
  id: r[0], nome: r[1], grupo: r[2], tipo: r[3] === 'c' ? 'composto' : 'isolado', equipamento: EQUIP[r[4]], medida: MEDIDA[r[5]],
  ...(i >= catalogo.extras_desde ? { extra: true } : {}),
}))
const EX_IDS = new Set(EX.map((e) => e.id))
const GRUPOS = Object.keys(catalogo.grupos) as [string, ...string[]]

const texto = (v: unknown) => ({ content: [{ type: 'text' as const, text: JSON.stringify(v) }] })
const erro = (msg: string) => ({ isError: true, content: [{ type: 'text' as const, text: msg }] })

// Mesmo formato de plano que o app usa hoje (normPlan em js/app.js).
const Item = z.object({
  ex: z.string().optional().describe('id do exercício do catálogo (listar_exercicios). Prefira sempre um id.'),
  n: z.string().max(60).optional().describe('nome, só se o exercício não existir no catálogo'),
  g: z.enum(GRUPOS).optional().describe('grupo muscular, obrigatório quando não usar ex'),
  sets: z.number().int().min(1).max(10),
  reps: z.string().max(14).describe('siga a medida do exercício: repetições "8–10", segundos "30–45 s" ou minutos "20–30 min" (cardio)'),
  rest: z.number().int().min(15).max(300).describe('descanso em segundos'),
  note: z.string().max(140).optional(),
}).refine((i) => (i.ex && EX_IDS.has(i.ex)) || (i.n && i.g), {
  message: 'use um id do catálogo ou informe nome e grupo',
})
const Dia = z.object({
  name: z.string().max(12).describe('letra do dia: A, B, C...'),
  title: z.string().max(60).describe('ex.: "Peito e tríceps"'),
  items: z.array(Item).min(1).max(14),
})
const Plano = z.object({
  title: z.string().min(1).max(60),
  days: z.array(Dia).min(1).max(8),
})

// Mesmo formato de dieta que o app usa hoje (normDiet em js/app.js), guardado no doc 'nut_<perfil>'.
const Alimento = z.object({
  n: z.string().min(1).max(60).describe('alimento, ex.: "Arroz branco"'),
  q: z.string().max(40).describe('quantidade, ex.: "150 g" ou "2 unidades"'),
  kcal: z.number().min(0).max(3000),
  p: z.number().min(0).max(300).describe('proteína em gramas'),
  c: z.number().min(0).max(500).describe('carboidrato em gramas'),
  f: z.number().min(0).max(300).describe('gordura em gramas'),
})
const Refeicao = z.object({
  name: z.string().min(1).max(30).describe('ex.: "Café da manhã"'),
  time: z.string().max(10).optional().describe('ex.: "07:30"'),
  items: z.array(Alimento).min(1).max(14),
})
const Dieta = z.object({
  title: z.string().min(1).max(60),
  note: z.string().max(300).optional(),
  variants: z.array(z.object({
    name: z.string().min(1).max(30).describe('ex.: "Dia de treino" ou "Todos os dias"'),
    meals: z.array(Refeicao).min(1).max(8),
  })).min(1).max(4),
  goals: z.object({
    kcal: z.number().int().min(800).max(6000),
    prot: z.number().int().min(0).max(400),
    carb: z.number().int().min(0).max(800),
    fat: z.number().int().min(0).max(300),
    water: z.number().int().min(0).max(8000).describe('água em ml por dia'),
  }).optional(),
})

// Painel de saúde: conta só se a chamada deu certo ou falhou, por dia. Nada da pessoa, nada do que ela pediu.
// Usa a chave de serviço que o próprio Supabase põe no ambiente da função (nunca vai para o app).
function contar(ok: boolean) {
  const url = Deno.env.get('SUPABASE_URL'), chave = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!url || !chave) return
  const p = fetch(url + '/rest/v1/rpc/saude_contar', {
    method: 'POST',
    headers: { apikey: chave, Authorization: 'Bearer ' + chave, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_funcao: 'mcp', p_ok: ok }),
  }).then((r) => r.body?.cancel(), () => {})
  try { EdgeRuntime.waitUntil(p) } catch { /* segue sem contar */ }
}

const app = pipeline(
    [withOAuthProtectedResource(), withSupabase({ auth: 'user' })],
    async (req, { supabase, userClaims }) => {
      const handler = createMcpHandler(() => {
        const server = new McpServer({ name: 'meu-treino', title: 'Meu Treino', version: '0.3.0' })

        // Uma conta pode ter mais de um perfil no app; sem 'perfil', vale o principal (o primeiro da lista).
        const Perfil = z.string().regex(/^[a-z0-9]{1,24}$/).optional()
          .describe('Id do perfil (veja listar_perfis). Sem ele, usa o perfil principal da conta.')
        const perfilDe = async (perfil?: string) => {
          if (perfil) return perfil
          const { data } = await supabase.rpc('perfil_principal')
          return (data as string) || 'p1'
        }
        const doc = async (path: string) => {
          const { data, error } = await supabase.from('docs').select('data, updated_at').eq('path', path).maybeSingle()
          if (error) throw error
          return data
        }

        server.registerTool('listar_perfis', {
          title: 'Listar perfis',
          description: 'Lista os perfis da conta no app (ex.: a pessoa e alguém da família no mesmo celular).',
          inputSchema: z.object({}),
          annotations: { readOnlyHint: true },
        }, async () => {
          try { return texto((await doc('meta'))?.data ?? { profiles: [] }) } catch { return erro('Não consegui ler os perfis.') }
        })

        server.registerTool('ver_perfil', {
          title: 'Ver perfil',
          description: 'Mostra o perfil de treino: idade, peso, altura, objetivo, nível, dias por semana, tempo e onde treina.',
          inputSchema: z.object({ perfil: Perfil }),
          annotations: { readOnlyHint: true },
        }, async ({ perfil }) => {
          try {
            const d = await doc('prof_' + await perfilDe(perfil))
            return texto(d?.data ?? { aviso: 'A pessoa ainda não preencheu o perfil no app.' })
          } catch { return erro('Não consegui ler o perfil.') }
        })

        server.registerTool('ver_treino_atual', {
          title: 'Ver treino atual',
          description: 'Mostra o treino que está em uso no app agora.',
          inputSchema: z.object({ perfil: Perfil }),
          annotations: { readOnlyHint: true },
        }, async ({ perfil }) => {
          try { return texto((await doc('plan_' + await perfilDe(perfil))) ?? { aviso: 'Nenhum treino salvo ainda.' }) } catch { return erro('Não consegui ler o treino atual.') }
        })

        server.registerTool('ultimos_treinos', {
          title: 'Últimos treinos',
          description: 'Lista os treinos montados guardados: o atual e os 5 anteriores (na mão, pelo app, por uma IA ou trazidos de volta), do mais novo para o mais antigo.',
          inputSchema: z.object({ perfil: Perfil }),
          annotations: { readOnlyHint: true },
        }, async ({ perfil }) => {
          const { data, error } = await supabase.from('workout_plans')
            .select('id, origem, titulo, plano, observacao, criado_em').eq('perfil', await perfilDe(perfil))
            .order('criado_em', { ascending: false }).limit(6)
          return error ? erro('Não consegui ler o histórico.') : texto(data)
        })

        server.registerTool('sessoes_recentes', {
          title: 'Sessões recentes',
          description: 'Lista as últimas sessões de treino feitas, com cargas e repetições, para ajustar a progressão.',
          inputSchema: z.object({ perfil: Perfil, limite: z.number().int().min(1).max(30).default(10) }),
          annotations: { readOnlyHint: true },
        }, async ({ perfil, limite }) => {
          const { data, error } = await supabase.from('sessions')
            .select('d, data').eq('perfil', await perfilDe(perfil)).order('d', { ascending: false }).limit(limite)
          return error ? erro('Não consegui ler as sessões.') : texto(data)
        })

        server.registerTool('listar_exercicios', {
          title: 'Listar exercícios',
          description: 'Catálogo de exercícios que o app sabe animar e explicar, incluindo cardio (esteira, bike, elíptico, remo e outros). Use estes ids ao montar o treino. O campo medida diz se o exercício conta repetições, segundos ou minutos. Sem filtros, traz o catálogo principal; os extras (variações menos comuns) aparecem ao filtrar por grupo ou buscar pelo nome.',
          inputSchema: z.object({
            grupo: z.enum(GRUPOS).optional(),
            equipamento: z.enum(['sem equipamento', 'halteres', 'máquina ou barra']).optional(),
            busca: z.string().max(60).optional().describe('parte do nome em português, por exemplo "remada" ou "búlgaro"'),
          }),
          annotations: { readOnlyHint: true },
        }, async ({ grupo, equipamento, busca }) => {
          const termos = busca ? semAcento(busca).split(/\s+/).filter(Boolean) : []
          const lista = EX.filter((e) => (!grupo || e.grupo === grupo) && (!equipamento || e.equipamento === equipamento) &&
            termos.every((t) => semAcento(e.nome).includes(t)))
          if (grupo || termos.length) return texto(lista)
          const principais = lista.filter((e) => !e.extra)
          return texto({
            exercicios: principais,
            extras_nao_listados: lista.length - principais.length,
            como_ver_extras: 'Chame de novo com grupo ou busca para ver também os extras.',
          })
        })

        server.registerTool('salvar_treino', {
          title: 'Salvar treino',
          description: 'Salva um treino novo montado por você, o assistente de IA. Ele vira o treino atual no app e entra no histórico (o app guarda o atual e os 5 anteriores). Confirme o treino com a pessoa antes de salvar.',
          inputSchema: z.object({ plano: Plano, observacao: z.string().max(280).optional(), perfil: Perfil }),
          annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false },
        }, async ({ plano, observacao, perfil }) => {
          const { data, error } = await supabase.rpc('salvar_treino', {
            p_plano: { ...plano, updatedAt: Date.now() },
            p_origem: 'claude',
            p_observacao: observacao ?? null,
            p_perfil: perfil ?? null,
          })
          return error ? erro('Não consegui salvar o treino.') : texto({ ok: true, id: data, aviso: 'Treino salvo. Ele já aparece no app.' })
        })

        server.registerTool('ver_dieta', {
          title: 'Ver dieta',
          description: 'Mostra a dieta atual da pessoa no app e as metas do dia (calorias, macros e água).',
          inputSchema: z.object({ perfil: Perfil }),
          annotations: { readOnlyHint: true },
        }, async ({ perfil }) => {
          const p = await perfilDe(perfil)
          const d = await doc('nut_' + p)
          const n = (d?.data ?? {}) as { diet?: unknown; goals?: unknown }
          return texto({ perfil: p, dieta: n.diet ?? null, metas: n.goals ?? null })
        })

        server.registerTool('salvar_dieta', {
          title: 'Salvar dieta',
          description: 'Salva uma dieta nova montada por você, o assistente de IA. Ela substitui a dieta atual no app, e a anterior continua no histórico (o app guarda a atual e as 5 anteriores); o registro do que a pessoa comeu e da água continua. Confirme a dieta com a pessoa antes de salvar. Não é orientação médica: para doenças, gestação ou restrições sérias, sugira um nutricionista.',
          inputSchema: z.object({ dieta: Dieta, perfil: Perfil }),
          annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false },
        }, async ({ dieta, perfil }) => {
          if (!userClaims?.id) return erro('Não consegui identificar a sua conta.')
          const p = await perfilDe(perfil)
          const path = 'nut_' + p
          let atual: Record<string, unknown> = {}
          try { atual = ((await doc(path))?.data ?? {}) as Record<string, unknown> } catch { return erro('Não consegui ler a dieta atual.') }
          const agora = Date.now()
          const data = { ...atual, diet: { ...dieta, note: dieta.note ?? '', goals: dieta.goals ?? null, by: 'claude', updatedAt: agora }, updatedAt: agora }
          const { error } = await supabase.from('docs').upsert({ user_id: userClaims.id, path, data }, { onConflict: 'user_id,path' })
          if (error) return erro('Não consegui salvar a dieta.')
          // histórico: se falhar, a dieta já está salva e aparece no app, então não vira erro
          await supabase.rpc('registrar_dieta', { p_perfil: p, p_origem: 'claude', p_dieta: data.diet })
          return texto({ ok: true, aviso: 'Dieta salva. Ela já aparece no app.' })
        })

        return server
      })
      return handler.fetch(req)
    },
  )

// Só as chamadas de verdade (POST) entram na conta; 401 é o pedido normal de login, não é falha.
Deno.serve(async (req, info) => {
  let r: Response
  try { r = await app(req, info as never) } catch (e) { if (req.method === 'POST') contar(false); throw e }
  if (req.method === 'POST') contar(r.status < 500)
  return r
})
