// Contexto del caso: además del tema (lo hace el indexador), entiende QUIÉN es la persona en el
// caso (¿la despidieron o quiere despedir?, ¿le deben o debe?, ¿lo detuvieron a él o a su hermano?),
// QUÉ quiere saber (cuánto le toca, si es legal, qué hacer, si está a tiempo, cuánto cuesta),
// si es URGENTE y los DATOS que dio (cuánto ganaba, cuánto tiempo trabajó, hace cuánto pasó).
import type { CategoryId, Lawyer } from '../data/mock'
import { SITUACIONES, situacionesDe } from '../data/situaciones'
import type { Situacion } from '../data/situaciones'
import { ATIENDE, buscarAbogados, coincide, entender, limpiar, palabras, sonido } from './indexador'
import type { Entendido } from './indexador'

export type Pide = 'cuanto' | 'costo' | 'plazo' | 'legal' | 'pasos'

export const PIDE_TEXTO: Record<Pide, string> = {
  cuanto: 'cuánto le corresponde',
  costo: 'cuánto cuesta y si hay ayuda gratis',
  plazo: 'si todavía está a tiempo',
  legal: 'si lo que pasó es legal',
  pasos: 'qué hacer ahora',
}

export interface Datos {
  /** Meses trabajados, si los dijo. */
  meses?: number
  /** Salario mensual en lempiras, si lo dijo. */
  salario?: number
  /** Hace cuántos días pasó, si lo dijo. */
  haceDias?: number
}

export interface Calculo { preavisoDias: number; cesantiaDias: number; monto?: number }

export interface Contexto {
  texto: string
  entendido: Entendido
  /** La situación que mejor calza, o undefined si no se entendió. */
  situacion?: Situacion
  /** Otras maneras de leer el caso, para que la persona corrija con un toque. */
  otras: Situacion[]
  pide: Pide | null
  urgente: boolean
  datos: Datos
  calculo?: Calculo
  /** Le pasó a otra persona (un familiar o conocido). */
  aOtro: boolean
}

const PARIENTES = 'hermano hermana mama mami madre papa papi padre hijo hija hijos hijas esposo esposa marido mujer primo prima tio tia abuelo abuela sobrino sobrina amigo amiga novio novia cunado cunada suegro suegra nieto nieta familiar compañero companera vecino vecina muchacho cipote cipota'.split(' ').map((w) => sonido(limpiar(w)))
const RELLENO = new Set(['a', 'de', 'la', 'el', 'los', 'las', 'del', 'un', 'una', 'al', 'y', 'en', 'por', 'para', 'con'].map(sonido))

interface Token { w: string; pariente: boolean }
function tokens(texto: string): Token[] {
  return palabras(texto).map((w) => ({ w, pariente: PARIENTES.some((p) => coincide(w, p)) }))
}

const RAICES = new Map<string, string[]>()
function raices(k: string): string[] {
  let r = RAICES.get(k)
  if (!r) { r = palabras(k).filter((x) => !RELLENO.has(x)); RAICES.set(k, r) }
  return r
}

const calza = (t: Token, r: string) => (r === 'pariente' ? t.pariente : coincide(t.w, r))

/** ¿Aparecen las raíces en orden y cerca (a no más de 3 palabras una de otra)? */
function aparece(ts: Token[], rs: string[]): boolean {
  const desde = (i: number, k: number): boolean => {
    if (k === rs.length) return true
    for (let j = i; j < ts.length && (k === 0 || j <= i + 3); j++) if (calza(ts[j], rs[k]) && desde(j + 1, k + 1)) return true
    return false
  }
  return desde(0, 0)
}

function puntaje(s: Situacion, ts: Token[], cat: CategoryId | null, aOtro: boolean): number {
  const ws = s.senales.filter((x) => aparece(ts, raices(x.k))).map((x) => x.w)
  if (!ws.length) return 0
  const max = Math.max(...ws)
  let p = max + 0.35 * (ws.reduce((a, b) => a + b, 0) - max)
  if (s.cat === cat) p += 1.5
  if (aOtro && s.quien === 'familiar') p += 1
  return p
}

// Frases dichas "como suenan", para que "kuanto me toka" también cuente.
const F = (s: string) => ` ${palabras(s).join(' ')} `
const PIDE_FRASES: [Pide, string[]][] = [
  ['costo', ['cuanto cuesta', 'cuanto cobra', 'cuanto cobran', 'cuanto vale', 'gratis', 'no tengo dinero', 'no tengo pisto', 'no tengo plata', 'no tengo para pagar', 'sin dinero']],
  ['cuanto', ['cuanto me toca', 'cuanto le toca', 'cuanto me deben', 'cuanto me corresponde', 'cuanto me tienen que pagar', 'cuanto me pagan', 'cuanto me dan', 'cuanto es lo que', 'calcular', 'calculo', 'cuanto tengo que dar', 'cuanto debo dar']],
  ['plazo', ['cuanto tiempo tengo', 'plazo', 'todavia puedo', 'aun puedo', 'se vence', 'ya es tarde', 'muy tarde', 'tiempo tengo']],
  ['legal', ['pueden', 'puede', 'es legal', 'es ilegal', 'tiene derecho', 'tienen derecho', 'tengo derecho', 'es justo', 'esta bien que', 'permitido', 'se vale']],
  ['pasos', ['que hago', 'que puedo hacer', 'que debo hacer', 'como hago', 'como le hago', 'como puedo', 'donde', 'a donde', 'que pasos', 'ayudenme', 'ayuda']],
]

const URGE = ['ahorita', 'ahora mismo', 'ahora', 'anoche', 'hoy', 'en este momento', 'esta pasando', 'me esta', 'lo tienen', 'la tienen', 'sangre', 'arma', 'pistola', 'cuchillo', 'encerrado', 'encerrada', 'auxilio']
/** Casos que siempre muestran los teléfonos de ayuda. */
export const SIEMPRE_URGE = new Set(['violencia', 'extorsion', 'abuso', 'familiar-detenido'])

const NUM: Record<string, number> = { un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, quince: 15, veinte: 20, medio: 0.5 }
const UNIDAD: [RegExp, number][] = [[/^dias?$/, 1], [/^semanas?$/, 7], [/^mes(es)?$/, 30], [/^anos?$/, 365]]
const unidadDias = (u: string) => UNIDAD.find(([r]) => r.test(u))?.[1]
const numero = (s: string) => (NUM[s] ?? Number(s.replace(',', '.')))

/** Saca de lo que escribió: hace cuánto pasó, cuánto tiempo trabajó y cuánto ganaba. */
export function datosDe(texto: string): Datos {
  const t = limpiar(texto)
  const w = t.split(' ')
  const d: Datos = {}
  const hablaTrabajo = /trabaj|empresa|labor|patron|chamba|planilla/.test(t)
  for (let i = 0; i < w.length - 1; i++) {
    const n = numero(w[i]); const u = unidadDias(w[i + 1])
    if (!u || !Number.isFinite(n) || n <= 0 || n > 60) continue
    const dias = n * u
    if (w[i - 1] === 'hace' || w[i - 2] === 'hace') { d.haceDias ??= Math.round(dias); continue }
    if (hablaTrabajo && d.meses === undefined) d.meses = Math.max(0.5, u === 365 ? n * 12 : Math.round((dias / 30) * 10) / 10)
  }
  // "ganaba 9,500", "sueldo de 12 mil", "me pagaban 6000 a la quincena", "L 8000 al mes"
  const m = t.match(/(?:gan\w*|sueldo|salario|pagaba\w*|pagan|pago|lps?)\s+(?:de\s+|como\s+|unos\s+|apenas\s+)*(\d+(?:[ ]?\d{3})*)\s*(mil)?\s*(?:lempiras|lps|pesos)?\s*(?:a la |al |por |cada )?(quincena|quincenal|semana|semanal|dia|diario|mes|mensual)?/)
    ?? t.match(/(\d+(?:[ ]?\d{3})*)\s*(mil)?\s*(?:lempiras|lps)\s*(?:a la |al |por |cada )?(quincena|quincenal|semana|semanal|dia|diario|mes|mensual)?/)
  if (m) {
    let v = Number(m[1].replace(/ /g, '')) * (m[2] ? 1000 : 1)
    const per = m[3] ?? ''
    if (/quincen/.test(per)) v *= 2
    else if (/seman/.test(per)) v = Math.round(v * 4.33)
    else if (/^dia|diario/.test(per)) v *= 30
    if (v >= 1000 && v <= 500000) d.salario = v
  }
  return d
}

/** Preaviso y cesantía aproximados por un despido sin causa (Código del Trabajo, arts. 116 y 120). */
export function calcularDespido(meses: number, salario?: number): Calculo {
  const preavisoDias = meses < 3 ? 1 : meses < 6 ? 7 : meses < 12 ? 14 : meses <= 24 ? 30 : 60
  const cesantiaDias = meses < 3 ? 0 : meses < 6 ? 10 : meses < 12 ? 20 : Math.min(750, Math.round((meses / 12) * 30))
  const monto = salario ? Math.round(((preavisoDias + cesantiaDias) * salario) / 30) : undefined
  return { preavisoDias, cesantiaDias, monto }
}

export function comprender(texto: string, elegida?: string | null): Contexto {
  const entendido = entender(texto)
  const ts = tokens(texto)
  const aOtro = ts.some((t) => t.pariente)
  const ranking = SITUACIONES.map((s) => ({ s, p: puntaje(s, ts, entendido.cat, aOtro) })).filter((x) => x.p > 0).sort((a, b) => b.p - a.p)
  const forzada = elegida ? SITUACIONES.find((s) => s.id === elegida) : undefined
  const situacion = forzada ?? (ranking[0] && ranking[0].p >= 3.5 ? ranking[0].s : undefined)
  const cat = situacion?.cat ?? entendido.cat
  let otras = ranking.filter((x) => x.s !== situacion && x.p >= 2.5).map((x) => x.s).slice(0, 3)
  if (otras.length < 3 && cat) otras = [...otras, ...situacionesDe(cat).filter((s) => s !== situacion && !otras.includes(s))].slice(0, 3)

  const f = F(texto)
  const pide = PIDE_FRASES.find(([, fs]) => fs.some((x) => f.includes(F(x))))?.[0] ?? null
  const urgente = !!situacion?.alerta && (SIEMPRE_URGE.has(situacion.id) || URGE.some((x) => f.includes(F(x))))
  const datos = datosDe(texto)
  const calculo = situacion?.calculo === 'despido' && datos.meses ? calcularDespido(datos.meses, datos.salario) : undefined
  return { texto, entendido, situacion, otras, pide, urgente, datos, calculo, aOtro }
}

/** "3 años", "8 meses", "2 semanas". */
export function tiempo(dias: number): string {
  if (dias >= 365) { const a = Math.round((dias / 365) * 10) / 10; return `${a.toString().replace('.', ',')} ${a === 1 ? 'año' : 'años'}` }
  if (dias >= 30) { const m = Math.round(dias / 30); return `${m} ${m === 1 ? 'mes' : 'meses'}` }
  if (dias >= 7) { const s = Math.round(dias / 7); return `${s} ${s === 1 ? 'semana' : 'semanas'}` }
  return `${dias} ${dias === 1 ? 'día' : 'días'}`
}

/** Lo que la persona escribió en «Sus derechos» y pasa a la cita con el abogado. */
export const BORRADOR_CASO = 'nl-caso-borrador'

// Qué especialidad de abogado atiende cada situación (se compara con la ficha del abogado).
const BUSCA: Record<string, string[]> = {
  despido: ['despido', 'prestaciones', 'indemnizaciones', 'reintegro', 'juicios laborales'], decimos: ['prestaciones', 'salarios'], salario: ['salarios', 'prestaciones'],
  horas: ['salarios', 'contratos laborales'], vacaciones: ['prestaciones', 'salarios'], renuncia: ['prestaciones', 'contratos laborales'], embarazo: ['despido', 'reintegro'],
  acoso: ['acoso'], 'accidente-trabajo': ['seguridad social', 'indemnizaciones'], seguro: ['seguridad social'], patrono: ['contratos laborales', 'negociacion'],
  'pedir-pension': ['pension'], 'me-piden-pension': ['pension'], divorcio: ['divorcio'], visitas: ['custodia'], custodia: ['custodia'], matrimonio: ['orientacion familiar', 'divorcio'],
  violencia: ['orientacion familiar', 'custodia', 'divorcio'], 'me-denunciaron-violencia': ['defensa penal', 'audiencias'], reconocer: ['orientacion familiar', 'pension'],
  'familiar-detenido': ['defensa penal', 'medidas cautelares'], 'me-acusan': ['defensa penal', 'audiencias'], robo: ['defensa penal'], estafa: ['defensa penal'],
  extorsion: ['defensa penal'], abuso: ['defensa penal'], denunciar: ['defensa penal'],
  'me-deben': ['cobro de deudas'], 'yo-debo': ['cobro de deudas', 'orientacion legal'], 'demanda-embargo': ['cobro de deudas'], choque: ['responsabilidad civil'],
  incumplio: ['contratos', 'responsabilidad civil'], fiador: ['cobro de deudas', 'contratos'],
  invasion: ['terrenos'], herencia: ['terrenos', 'orientacion legal'], inquilino: ['contratos', 'orientacion legal'], casero: ['contratos', 'cobro de deudas'],
  comprar: ['terrenos'], 'doble-venta': ['terrenos', 'contratos'], linderos: ['terrenos'], 'sin-escritura': ['terrenos'],
  corregir: ['orientacion legal'], 'dni-partida': ['orientacion legal'], poder: ['orientacion legal', 'contratos'], pasaporte: ['orientacion legal'], autenticar: ['orientacion legal'],
  negocio: ['constitucion de empresas', 'emprendimiento'], socio: ['contratos comerciales', 'constitucion de empresas'], sar: ['emprendimiento', 'contratos comerciales'], marca: ['emprendimiento', 'constitucion de empresas'],
}

export interface Recomendado { lawyer: Lawyer; razon?: string }

/** La especialidad de la ficha que atiende justo esta situación y qué tan directa es (0 = la principal). */
function razonDe(l: Lawyer, s: Situacion | undefined): { esp: string; rango: number } | undefined {
  if (!s) return undefined
  const busca = (BUSCA[s.id] ?? []).map((b) => palabras(b))
  let mejor: { esp: string; rango: number } | undefined
  for (const esp of l.specialties) {
    const ws = palabras(esp)
    const rango = busca.findIndex((b) => b.every((r) => ws.some((w) => coincide(w, r) || coincide(r, w))))
    if (rango >= 0 && (!mejor || rango < mejor.rango)) mejor = { esp, rango }
  }
  return mejor
}

/**
 * Abogados para lo que escribió la persona: del tema de su situación (o del que eligió), primero los
 * que atienden justo esa situación, luego los de su ciudad y mejor calificados. Cada uno trae la razón.
 */
export function abogadosPara(texto: string, todos: Lawyer[], cat?: CategoryId | null): { ctx: Contexto | null; cat: CategoryId | null; lista: Recomendado[] } {
  const ctx = texto.trim() ? comprender(texto) : null
  const sit = ctx?.situacion && (!cat || ctx.situacion.cat === cat) ? ctx.situacion : undefined
  const tema = cat ?? sit?.cat ?? ctx?.entendido.cat ?? null
  if (!tema) {
    const r = ctx ? buscarAbogados(texto, todos).lista : todos
    return { ctx, cat: null, lista: (r.length ? r : todos).map((lawyer) => ({ lawyer })) }
  }
  const ciudad = ctx?.entendido.ciudad
  const pool = todos.filter((l) => l.category === (ATIENDE[tema] ?? tema)).map((lawyer) => ({ lawyer, r: razonDe(lawyer, sit) }))
  const rango = (x: { r?: { rango: number } }) => x.r?.rango ?? 99
  pool.sort((a, b) => rango(a) - rango(b) || Number(b.lawyer.city === ciudad) - Number(a.lawyer.city === ciudad) || b.lawyer.rating - a.lawyer.rating || b.lawyer.reviews - a.lawyer.reviews)
  return { ctx: ctx && sit ? { ...ctx, situacion: sit } : ctx, cat: tema, lista: pool.map(({ lawyer, r }) => ({ lawyer, razon: r?.esp })) }
}
