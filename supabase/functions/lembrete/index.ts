// Lembrete de treino por web push (gratuito: usa o push do próprio navegador, sem serviço pago).
// O aviso vai sem conteúdo nenhum; o service worker do app mostra a frase. Assim nada pessoal
// passa pelo servidor de push. Guardamos só o endereço de push do aparelho e as horas em UTC.
//
// Ações (POST, corpo {acao}):
//   chave    (logado)    devolve a chave pública VAPID
//   assinar  (logado)    {endpoint, slots} grava ou troca os horários deste aparelho
//   cancelar (logado)    {endpoint} apaga este aparelho
//   enviar   (agendador) header x-cron; manda os avisos da hora atual

import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createClient } from 'npm:@supabase/supabase-js@2'

const ORIGENS = ['https://jorge-borba-dataeng.github.io']
const APP = 'https://jorge-borba-dataeng.github.io/meu-treino/'
// Só serviços de push conhecidos, para a função nunca chamar um endereço qualquer.
const HOSTS = [
  /^fcm\.googleapis\.com$/,
  /^android\.googleapis\.com$/,
  /^updates\.push\.services\.mozilla\.com$/,
  /^[a-z0-9-]+\.push\.services\.mozilla\.com$/,
  /^[a-z0-9-]+\.notify\.windows\.com$/,
  /^web\.push\.apple\.com$/,
  /^[a-z0-9-]+\.push\.apple\.com$/,
]
const MAX_APARELHOS = 5
const JANELA_TREINO_MS = 14 * 3600e3 // não avisa quem já treinou nas últimas 14 h

const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
  auth: { persistSession: false },
})

// Painel de saúde: conta só se a chamada deu certo ou falhou, por dia. Nada da pessoa, nada de localização.
function contar(ok: boolean) {
  const p = admin.rpc('saude_contar', { p_funcao: 'lembrete', p_ok: ok }).then(() => {}, () => {})
  try { EdgeRuntime.waitUntil(p) } catch { /* segue sem contar */ }
}

function cors(origem: string | null) {
  const ok = origem && ORIGENS.includes(origem)
  return {
    'Access-Control-Allow-Origin': ok ? origem! : ORIGENS[0],
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  }
}
const json = (v: unknown, status: number, h: Record<string, string>) =>
  new Response(JSON.stringify(v), { status, headers: { ...h, 'Content-Type': 'application/json' } })

const b64u = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const b64uTxt = (s: string) => b64u(new TextEncoder().encode(s))

function igual(a: string, b: string) {
  if (a.length !== b.length) return false
  let d = 0
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return d === 0
}

function endpointOk(e: unknown): e is string {
  if (typeof e !== 'string' || e.length < 20 || e.length > 1024) return false
  try {
    const u = new URL(e)
    return u.protocol === 'https:' && !u.port && !u.username && !u.password && HOSTS.some((r) => r.test(u.hostname))
  } catch { return false }
}

function slotsOk(s: unknown): number[] | null {
  if (!Array.isArray(s) || s.length < 1 || s.length > 7) return null
  const v = [...new Set(s.map(Number))]
  return v.every((x) => Number.isInteger(x) && x >= 0 && x <= 167) ? v : null
}

type Cfg = { pub: string; priv: JsonWebKey; cron: string }

// Gera as chaves VAPID uma vez, aqui no servidor. A chave privada nunca sai do banco.
async function cfg(): Promise<Cfg> {
  const { data, error } = await admin.from('push_cfg').select('pub, priv, cron').eq('id', 1).single()
  if (error || !data) throw new Error('config')
  if (data.pub && data.priv) return data as Cfg
  const par = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify'])
  const pub = b64u(new Uint8Array(await crypto.subtle.exportKey('raw', par.publicKey)))
  const priv = await crypto.subtle.exportKey('jwk', par.privateKey)
  await admin.from('push_cfg').update({ pub, priv }).eq('id', 1).is('pub', null)
  const { data: d2 } = await admin.from('push_cfg').select('pub, priv, cron').eq('id', 1).single()
  return d2 as Cfg
}

async function jwt(aud: string, priv: JsonWebKey) {
  const chave = await crypto.subtle.importKey('jwk', priv, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign'])
  const corpo = b64uTxt(JSON.stringify({ typ: 'JWT', alg: 'ES256' })) + '.' +
    b64uTxt(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: APP }))
  const ass = new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, chave, new TextEncoder().encode(corpo)))
  return corpo + '.' + b64u(ass)
}

async function enviar(c: Cfg) {
  const agora = new Date()
  const slot = agora.getUTCDay() * 24 + agora.getUTCHours()
  const { data: subs, error } = await admin.from('push_subs').select('endpoint, user_id, enviado_em').contains('slots', [slot])
  if (error) throw error
  const desde = new Date(Date.now() - 50 * 60e3).toISOString()
  const lista = (subs || []).filter((s) => !s.enviado_em || s.enviado_em < desde)
  if (!lista.length) return { avisos: 0 }

  const ids = [...new Set(lista.map((s) => s.user_id))]
  const { data: treinou } = await admin.rpc('lembrete_treinaram', { p_ids: ids, p_desde: Date.now() - JANELA_TREINO_MS })
  const ja = new Set((treinou || []) as string[])

  const jwts = new Map<string, string>()
  let ok = 0, fora = 0
  for (const s of lista) {
    if (ja.has(s.user_id) || !endpointOk(s.endpoint)) continue
    const aud = new URL(s.endpoint).origin
    if (!jwts.has(aud)) jwts.set(aud, await jwt(aud, c.priv))
    try {
      const r = await fetch(s.endpoint, {
        method: 'POST',
        headers: { Authorization: `vapid t=${jwts.get(aud)}, k=${c.pub}`, TTL: '10800', Urgency: 'normal', 'Content-Length': '0' },
        signal: AbortSignal.timeout(8000),
      })
      if (r.status === 404 || r.status === 410) { await admin.from('push_subs').delete().eq('endpoint', s.endpoint); fora++ }
      else if (r.ok) { await admin.from('push_subs').update({ enviado_em: new Date().toISOString() }).eq('endpoint', s.endpoint); ok++ }
      else console.error('push recusado', r.status)
    } catch { console.error('push sem resposta') }
  }
  return { avisos: ok, removidos: fora }
}

async function atender(req: Request): Promise<Response> {
  const h = cors(req.headers.get('Origin'))
  if (req.method === 'OPTIONS') return new Response('ok', { headers: h })
  if (req.method !== 'POST') return json({ erro: 'método não aceito' }, 405, h)

  let corpo: any = {}
  try { corpo = await req.json() } catch { /* corpo vazio */ }
  const acao = corpo?.acao

  try {
    if (acao === 'enviar') {
      const c = await cfg()
      const tok = req.headers.get('x-cron') || ''
      if (!tok || !igual(tok, c.cron)) return json({ erro: 'não autorizado' }, 401, h)
      return json(await enviar(c), 200, h)
    }

    const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '')
    const { data: u, error: ue } = token ? await admin.auth.getUser(token) : { data: null, error: true }
    if (ue || !u?.user) return json({ erro: 'entre no app primeiro' }, 401, h)
    const uid = u.user.id

    if (acao === 'chave') return json({ k: (await cfg()).pub }, 200, h)

    if (acao === 'assinar') {
      const slots = slotsOk(corpo.slots)
      if (!endpointOk(corpo.endpoint) || !slots) return json({ erro: 'dados inválidos' }, 400, h)
      const { error } = await admin.from('push_subs').upsert({ endpoint: corpo.endpoint, user_id: uid, slots, enviado_em: null }, { onConflict: 'endpoint' })
      if (error) throw error
      const { data: meus } = await admin.from('push_subs').select('endpoint').eq('user_id', uid).order('criado_em', { ascending: false })
      const sobra = (meus || []).slice(MAX_APARELHOS).map((m) => m.endpoint)
      if (sobra.length) await admin.from('push_subs').delete().in('endpoint', sobra)
      return json({ ok: true }, 200, h)
    }

    if (acao === 'cancelar') {
      if (typeof corpo.endpoint !== 'string') return json({ erro: 'dados inválidos' }, 400, h)
      await admin.from('push_subs').delete().eq('endpoint', corpo.endpoint).eq('user_id', uid)
      return json({ ok: true }, 200, h)
    }

    return json({ erro: 'ação desconhecida' }, 400, h)
  } catch {
    console.error('lembrete: erro interno')
    return json({ erro: 'tente de novo mais tarde' }, 500, h)
  }
}

Deno.serve(async (req) => {
  let r: Response
  try { r = await atender(req) } catch (e) { if (req.method === 'POST') contar(false); throw e }
  if (req.method === 'POST') contar(r.status < 500)
  return r
})
