// Academias perto da pessoa, a partir do OpenStreetMap (gratuito, sem chave).
// O app manda a localização arredondada (~1 km). Esta função consulta o Overpass,
// guarda o resultado por região (sem nenhum dado de quem pediu) e devolve a lista.
// Só responde para quem está logado no app.

import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createClient } from 'npm:@supabase/supabase-js@2'

const ORIGENS = ['https://jorge-borba-dataeng.github.io']
const RAIO_M = 7000
const VALIDADE_MS = 7 * 24 * 3600 * 1000
const SERVIDORES = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
]

const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
  auth: { persistSession: false },
})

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

type Academia = { n: string; lat: number; lng: number; addr?: string; oh?: string; web?: string; osm: string }

const limpa = (s: unknown, max: number) => (typeof s === 'string' ? s.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, max) : '')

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
  return a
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
      if (!r.ok) { ultimo = r.status; continue }
      const d = await r.json()
      const vistos = new Set<string>()
      return (d.elements || []).map(converte).filter((a: Academia | null): a is Academia => {
        if (!a) return false
        const k = a.n.toLowerCase() + '|' + a.lat.toFixed(3) + '|' + a.lng.toFixed(3)
        if (vistos.has(k)) return false
        vistos.add(k)
        return true
      })
    } catch (e) { ultimo = e }
  }
  throw new Error('overpass indisponível: ' + String(ultimo))
}

Deno.serve(async (req) => {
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
  // Região de ~1 km: a mesma resposta serve para todo mundo por perto.
  const la = Math.round(lat * 100) / 100, lo = Math.round(lng * 100) / 100
  const celula = la.toFixed(2) + ',' + lo.toFixed(2)

  const { data: cache } = await admin.from('gym_cache').select('items,fetched_at').eq('cell', celula).maybeSingle()
  const idade = cache ? Date.now() - new Date(cache.fetched_at).getTime() : Infinity
  if (cache && idade < VALIDADE_MS) return json({ items: cache.items, at: cache.fetched_at, centro: [la, lo] }, 200, h)

  try {
    const items = await consulta(la, lo)
    const at = new Date().toISOString()
    await admin.from('gym_cache').upsert({ cell: celula, items, fetched_at: at })
    return json({ items, at, centro: [la, lo] }, 200, h)
  } catch (e) {
    console.error(String(e))
    if (cache) return json({ items: cache.items, at: cache.fetched_at, centro: [la, lo], antigo: true }, 200, h)
    return json({ erro: 'mapa de academias fora do ar, tente mais tarde' }, 503, h)
  }
})
