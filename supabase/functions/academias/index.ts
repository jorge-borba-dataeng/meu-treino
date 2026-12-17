// Academias perto da pessoa, a partir do OpenStreetMap (gratuito, sem chave).
// O app manda a localização arredondada (~1 km). Esta função só repassa a consulta ao Overpass
// e devolve a lista. Regra do app: a localização de ninguém é gravada, nem em tabela nem em log.
// Só responde para quem está logado no app.
// Fotos: só links da Wikimedia Commons (grátis, livre), quando o mapa tem a foto ou o item no Wikidata tem.
// Nada é baixado nem guardado aqui: a função só monta o link e o app carrega a imagem direto da Wikimedia.

import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createClient } from 'npm:@supabase/supabase-js@2'

const ORIGENS = ['https://jorge-borba-dataeng.github.io']
const RAIO_M = 7000
const SERVIDORES = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
]

const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
  auth: { persistSession: false },
})

// Painel de saúde: conta só se a chamada deu certo ou falhou, por dia. Nada da pessoa, nada de localização.
function contar(ok: boolean) {
  const p = admin.rpc('saude_contar', { p_funcao: 'academias', p_ok: ok }).then(() => {}, () => {})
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

type Academia = {
  n: string; lat: number; lng: number; addr?: string; oh?: string; web?: string; osm: string
  img?: string; foto?: string; logo?: 1; wd?: string; bwd?: string; marca?: string
}

const limpa = (s: unknown, max: number) => (typeof s === 'string' ? s.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, max) : '')

// Nome de arquivo da Commons -> link da miniatura (120 px) e da página do arquivo (autor e licença).
function arquivo(nome: string): { img: string; foto: string } | null {
  const f = limpa(nome.replace(/^(File|Arquivo|Ficheiro):/i, '').replace(/_/g, ' '), 200)
  if (!f || /[\/#?|\[\]{}]/.test(f) || !/\.(jpe?g|png|webp|gif|svg|tiff?)$/i.test(f)) return null
  const e = encodeURIComponent(f.replace(/ /g, '_'))
  return {
    img: 'https://commons.wikimedia.org/wiki/Special:FilePath/' + e + '?width=160',
    foto: 'https://commons.wikimedia.org/wiki/File:' + e,
  }
}
// Tag "image" do mapa: só aceita link da própria Wikimedia (outro site poderia rastrear quem abre o app).
function daTagImage(v: string): { img: string; foto: string } | null {
  let u: URL
  try { u = new URL(v) } catch { return null }
  if (u.protocol !== 'https:') return null
  const partes = u.pathname.split('/').filter(Boolean).map((x) => { try { return decodeURIComponent(x) } catch { return '' } })
  if (u.hostname === 'commons.wikimedia.org' && partes[0] === 'wiki' && partes[1]) return arquivo(partes.slice(1).join('/'))
  if (u.hostname === 'upload.wikimedia.org' && partes[0] === 'wikipedia' && partes[1] === 'commons') {
    const i = partes.indexOf('thumb')
    return arquivo(i >= 0 ? partes[i + 3] || '' : partes[partes.length - 1] || '')
  }
  return null
}
const QID = /^Q[1-9][0-9]{0,11}$/

function converte(el: any): Academia | null {
  const t = el.tags || {}
  const n = limpa(t.name || t.brand, 80)
  const lat = el.lat ?? el.center?.lat
  const lng = el.lon ?? el.center?.lon
  if (!n || typeof lat !== 'number' || typeof lng !== 'number') return null
  const rua = [limpa(t['addr:street'], 60), limpa(t['addr:housenumber'], 10)].filter(Boolean).join(', ')
  const lugar = limpa(t['addr:suburb'] || t['addr:city'], 40)
  const addr = [rua, lugar].filter(Boolean).join(' – ')
  const web = limpa(t.website || t['contact:website'], 200)
  const a: Academia = { n, lat: +lat.toFixed(6), lng: +lng.toFixed(6), osm: el.type[0] + el.id }
  if (addr) a.addr = addr
  const oh = limpa(t.opening_hours, 200)
  if (oh) a.oh = oh
  if (/^https:\/\/[^\s"'<>]+$/.test(web)) a.web = web
  const f = (t.wikimedia_commons && arquivo(String(t.wikimedia_commons))) || (t.image && daTagImage(String(t.image)))
  if (f) { a.img = f.img; a.foto = f.foto }
  else {
    const wd = String(t.wikidata || '').trim(), bwd = String(t['brand:wikidata'] || '').trim()
    if (QID.test(wd)) a.wd = wd
    if (QID.test(bwd)) a.bwd = bwd
    // Sem o código da marca no mapa: tenta o nome da rede (tag brand, ou o começo do nome antes de " - ").
    else {
      const m = limpa(t.brand || String(t.name || '').split(/\s[-–|]\s/)[0], 60)
      if (m.length >= 3) a.marca = m
    }
  }
  return a
}

const UA = { 'User-Agent': 'MeuTreino/1.0 (+https://github.com/jorge-borba-dataeng/meu-treino)' }
const WD = 'https://www.wikidata.org/w/api.php?action=wbgetentities&format=json'
const ehAcademia = /academ|fitness|gin[aá]s|gym|muscula|crossfit|treino/i

// Rede sem código no mapa: acha a marca pelo título exato do artigo na Wikipédia em português.
// Só vale se o Wikidata descrever como academia/fitness e tiver logotipo (P154).
async function marcasPorNome(lista: Academia[]): Promise<void> {
  const nomes = [...new Set(lista.filter((a) => a.marca && !a.wd).map((a) => a.marca!))].slice(0, 50)
  if (!nomes.length) return
  try {
    const r = await fetch(WD + '&props=claims|descriptions|sitelinks&languages=pt|en&sitefilter=ptwiki&sites=ptwiki&titles=' +
      encodeURIComponent(nomes.join('|')), { headers: UA, signal: AbortSignal.timeout(5000) })
    if (!r.ok) return
    const d = await r.json()
    const porTitulo = new Map<string, string>()
    for (const [q, e] of Object.entries<any>(d?.entities || {})) {
      if (!QID.test(q) || !e?.claims?.P154) continue
      const desc = [e.descriptions?.pt?.value, e.descriptions?.en?.value].filter(Boolean).join(' ')
      const tit = e.sitelinks?.ptwiki?.title
      if (tit && ehAcademia.test(desc)) porTitulo.set(String(tit).toLowerCase(), q)
    }
    for (const a of lista) {
      const q = a.marca && porTitulo.get(a.marca.toLowerCase())
      if (q && !a.bwd) a.bwd = q
    }
  } catch { /* sem logotipo, segue a lista */ }
}

// Wikidata: foto do lugar (P18); para rede de academias, o logotipo da marca (P154). Uma consulta só, até 50 itens.
async function fotosWikidata(lista: Academia[]): Promise<void> {
  await marcasPorNome(lista)
  const ids = [...new Set(lista.flatMap((a) => [a.wd, a.bwd]).filter((x): x is string => !!x))].slice(0, 50)
  if (!ids.length) return
  try {
    const r = await fetch(WD + '&props=claims&ids=' + ids.join('|'), { headers: UA, signal: AbortSignal.timeout(5000) })
    if (!r.ok) return
    const d = await r.json()
    const prop = (q: string, p: string) => {
      const c = d?.entities?.[q]?.claims?.[p]?.[0]?.mainsnak?.datavalue?.value
      return typeof c === 'string' ? arquivo(c) : null
    }
    for (const a of lista) {
      const f = (a.wd && prop(a.wd, 'P18')) || null
      const l = !f && a.bwd ? prop(a.bwd, 'P154') : null
      if (f || l) { a.img = (f || l)!.img; a.foto = (f || l)!.foto; if (l) a.logo = 1 }
    }
  } catch { /* sem foto, segue a lista */ }
}

async function consulta(lat: number, lng: number): Promise<Academia[]> {
  const q = `[out:json][timeout:12];(nwr["leisure"="fitness_centre"](around:${RAIO_M},${lat},${lng});` +
    `nwr["leisure"="sports_centre"]["sport"~"fitness|crossfit|gym|weightlifting"](around:${RAIO_M},${lat},${lng}););out center tags 200;`
  let ultimo: unknown = null
  for (const url of SERVIDORES) {
    try {
      const r = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': 'MeuTreino/1.0 (+https://github.com/jorge-borba-dataeng/meu-treino)',
        },
        body: 'data=' + encodeURIComponent(q),
        signal: AbortSignal.timeout(12000),
      })
      // No log vai só o servidor e o código de erro, nunca a localização.
      if (!r.ok) { ultimo = r.status; console.warn('overpass falhou', new URL(url).host, r.status); continue }
      const d = await r.json()
      const vistos = new Set<string>()
      const lista = (d.elements || []).map(converte).filter((a: Academia | null): a is Academia => {
        if (!a) return false
        const k = a.n.toLowerCase() + '|' + a.lat.toFixed(3) + '|' + a.lng.toFixed(3)
        if (vistos.has(k)) return false
        vistos.add(k)
        return true
      })
      await fotosWikidata(lista)
      for (const a of lista) { delete a.wd; delete a.bwd; delete a.marca }
      return lista
    } catch (e) { ultimo = e; console.warn('overpass falhou', new URL(url).host, e instanceof Error ? e.name : 'erro') }
  }
  throw new Error('overpass: ' + (typeof ultimo === 'number' ? ultimo : 'sem resposta'))
}

async function atender(req: Request): Promise<Response> {
  const h = cors(req.headers.get('Origin'))
  if (req.method === 'OPTIONS') return new Response('ok', { headers: h })
  if (req.method !== 'POST') return json({ erro: 'método não aceito' }, 405, h)

  const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '')
  const { data: u, error: ue } = token ? await admin.auth.getUser(token) : { data: null, error: true }
  if (ue || !u?.user) return json({ erro: 'entre no app primeiro' }, 401, h)

  let corpo: any = {}
  try { corpo = await req.json() } catch { /* corpo vazio */ }
  const lat = Number(corpo.lat), lng = Number(corpo.lng)
  if (!isFinite(lat) || !isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return json({ erro: 'localização inválida' }, 400, h)
  // Região de ~1 km, e nada fica guardado aqui.
  const la = Math.round(lat * 100) / 100, lo = Math.round(lng * 100) / 100
  try {
    const items = await consulta(la, lo)
    return json({ items, centro: [la, lo] }, 200, h)
  } catch {
    console.error('overpass indisponível')
    return json({ erro: 'mapa de academias fora do ar, tente mais tarde' }, 503, h)
  }
}

Deno.serve(async (req) => {
  let r: Response
  try { r = await atender(req) } catch (e) { if (req.method === 'POST') contar(false); throw e }
  if (req.method === 'POST') contar(r.status < 500)
  return r
})
