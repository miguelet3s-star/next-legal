// Indexador de casos: entiende el problema como la persona lo escribe ("me corrieron sin
// aguinaldo", "el papa del niño no da pencion", "me kieren kitar el terreno") y lo lleva al
// tema legal correcto. Tolera faltas de ortografía, palabras pegadas, letras repetidas,
// mayúsculas, sin tildes y el habla hondureña. Corre en el teléfono, sin internet ni IA.
import type { CategoryId, Lawyer } from '../data/mock'

/** Una pista: palabras (raíces) que deben aparecer juntas, cuánto pesa y qué tema nombra. */
interface Pista { k: string; w: number; t?: string }

// Peso 3 = casi seguro de ese tema; 2 = muy probable; 1 = solo suma junto a otras pistas.
// Las raíces se escriben en forma simple; el indexador también las pasa por el mismo filtro fonético.
const PISTAS: Record<CategoryId, Pista[]> = {
  laboral: [
    { k: 'despid', w: 3, t: 'despido' }, { k: 'despedid', w: 3, t: 'despido' }, { k: 'despedir', w: 3, t: 'despido' },
    { k: 'corrieron', w: 2, t: 'despido' }, { k: 'corrio trabajo', w: 3, t: 'despido' }, { k: 'echaron', w: 2, t: 'despido' },
    { k: 'botaron', w: 2, t: 'despido' }, { k: 'sacaron trabajo', w: 3, t: 'despido' }, { k: 'quitaron trabajo', w: 3, t: 'despido' },
    { k: 'aguinaldo', w: 3, t: 'aguinaldo' }, { k: 'decimo', w: 3, t: 'décimo' }, { k: 'treceavo', w: 3, t: 'décimo' },
    { k: 'catorceavo', w: 3, t: 'catorceavo' }, { k: 'decimocuarto', w: 3, t: 'catorceavo' }, { k: 'prestaciones', w: 3, t: 'prestaciones' },
    { k: 'liquidacion', w: 3, t: 'liquidación' }, { k: 'liquidaron', w: 3, t: 'liquidación' }, { k: 'indemniz', w: 3, t: 'indemnización' },
    { k: 'cesantia', w: 3, t: 'cesantía' }, { k: 'preaviso', w: 3, t: 'preaviso' }, { k: 'finiquito', w: 3, t: 'finiquito' },
    { k: 'vacaciones', w: 2, t: 'vacaciones' }, { k: 'salario', w: 2, t: 'salario' }, { k: 'sueldo', w: 2, t: 'salario' },
    { k: 'no pagan', w: 1 }, { k: 'horas extra', w: 3, t: 'horas extra' }, { k: 'patron', w: 3, t: 'patrono' },
    { k: 'patrona', w: 3, t: 'patrono' }, { k: 'jefe', w: 2 }, { k: 'planilla', w: 2 }, { k: 'ihss', w: 3, t: 'seguro social' },
    { k: 'seguro social', w: 3, t: 'seguro social' }, { k: 'renuncia', w: 3, t: 'renuncia' }, { k: 'renunci', w: 3, t: 'renuncia' },
    { k: 'maquila', w: 3 }, { k: 'empleo', w: 2 }, { k: 'empleado', w: 2 }, { k: 'empleada', w: 2 }, { k: 'trabajo', w: 2 },
    { k: 'trabajaba', w: 2 }, { k: 'trabajador', w: 2 }, { k: 'chamba', w: 2 }, { k: 'acoso laboral', w: 3, t: 'acoso laboral' },
    { k: 'incapacidad', w: 2 }, { k: 'sindicato', w: 3 }, { k: 'salario minimo', w: 3, t: 'salario mínimo' }, { k: 'reintegro', w: 3 },
    { k: 'accidente trabajo', w: 3, t: 'accidente de trabajo' }, { k: 'contrato trabajo', w: 3 }, { k: 'turno', w: 1 }, { k: 'empresa', w: 1 },
  ],
  familia: [
    { k: 'divorc', w: 3, t: 'divorcio' }, { k: 'separar', w: 2, t: 'separación' }, { k: 'separacion', w: 2, t: 'separación' },
    { k: 'pension', w: 3, t: 'pensión' }, { k: 'alimenticia', w: 3, t: 'pensión' }, { k: 'alimentos', w: 2, t: 'pensión' },
    { k: 'manutencion', w: 3, t: 'pensión' }, { k: 'no da', w: 1 }, { k: 'custodia', w: 3, t: 'custodia' }, { k: 'hijo', w: 2 },
    { k: 'hija', w: 2 }, { k: 'hijos', w: 2 }, { k: 'nino', w: 1 }, { k: 'nina', w: 1 }, { k: 'ninos', w: 1 }, { k: 'bebe', w: 2 },
    { k: 'cipote', w: 2 }, { k: 'cipota', w: 2 }, { k: 'esposo', w: 2 }, { k: 'esposa', w: 2 }, { k: 'marido', w: 2 },
    { k: 'mujer', w: 1 }, { k: 'matrimonio', w: 3, t: 'matrimonio' }, { k: 'casar', w: 2, t: 'matrimonio' }, { k: 'union libre', w: 3 },
    { k: 'union hecho', w: 3 }, { k: 'reconocer', w: 2, t: 'reconocimiento' }, { k: 'reconocimiento', w: 2, t: 'reconocimiento' },
    { k: 'paternidad', w: 3, t: 'paternidad' }, { k: 'adn', w: 3, t: 'paternidad' }, { k: 'apellido', w: 2 }, { k: 'adopc', w: 3, t: 'adopción' },
    { k: 'adoptar', w: 3, t: 'adopción' }, { k: 'tutela', w: 3 }, { k: 'violencia domestica', w: 3, t: 'violencia doméstica' },
    { k: 'pega', w: 1 }, { k: 'maltrat', w: 2, t: 'maltrato' }, { k: 'visitas', w: 2, t: 'visitas' }, { k: 'no deja ver', w: 3, t: 'visitas' },
    { k: 'papa nino', w: 3, t: 'pensión' }, { k: 'papa hijo', w: 3, t: 'pensión' }, { k: 'mama nino', w: 2 }, { k: 'familia', w: 2 },
  ],
  penal: [
    { k: 'preso', w: 3, t: 'detención' }, { k: 'presa', w: 2, t: 'detención' }, { k: 'detenid', w: 3, t: 'detención' },
    { k: 'captur', w: 3, t: 'detención' }, { k: 'arrest', w: 3, t: 'detención' }, { k: 'agarraron', w: 2, t: 'detención' },
    { k: 'llevaron posta', w: 3, t: 'detención' }, { k: 'posta', w: 2 }, { k: 'policia', w: 2 }, { k: 'chepo', w: 3 }, { k: 'chepos', w: 3 },
    { k: 'carcel', w: 3 }, { k: 'encarcel', w: 3 }, { k: 'celda', w: 2 }, { k: 'fiscal', w: 2 }, { k: 'fiscalia', w: 3 },
    { k: 'ministerio publico', w: 3 }, { k: 'denuncia', w: 2, t: 'denuncia' }, { k: 'denunci', w: 2, t: 'denuncia' },
    { k: 'acusan', w: 3, t: 'acusación' }, { k: 'acusad', w: 3, t: 'acusación' }, { k: 'acusaron', w: 3, t: 'acusación' },
    { k: 'delito', w: 3 }, { k: 'robo', w: 3, t: 'robo' }, { k: 'robaron', w: 3, t: 'robo' }, { k: 'asalt', w: 3, t: 'asalto' },
    { k: 'hurto', w: 3, t: 'robo' }, { k: 'estafa', w: 3, t: 'estafa' }, { k: 'estafaron', w: 3, t: 'estafa' }, { k: 'fraude', w: 2, t: 'estafa' },
    { k: 'extorsion', w: 3, t: 'extorsión' }, { k: 'cobran renta', w: 3, t: 'extorsión' }, { k: 'impuesto guerra', w: 3, t: 'extorsión' },
    { k: 'mara', w: 2 }, { k: 'mareros', w: 3 }, { k: 'pandilla', w: 3 }, { k: 'amenaz', w: 2, t: 'amenazas' }, { k: 'golpearon', w: 2, t: 'agresión' },
    { k: 'lesiones', w: 2 }, { k: 'homicid', w: 3 }, { k: 'mataron', w: 3 }, { k: 'asesin', w: 3 }, { k: 'violacion', w: 3 },
    { k: 'abuso sexual', w: 3 }, { k: 'violaron', w: 3 }, { k: 'drogas', w: 3 }, { k: 'audiencia', w: 2 }, { k: 'fianza', w: 3 },
    { k: 'medidas', w: 1 }, { k: 'secuestr', w: 3 }, { k: 'juez', w: 1 }, { k: 'dpi', w: 2 },
  ],
  civil: [
    { k: 'deuda', w: 3, t: 'deuda' }, { k: 'debe', w: 2, t: 'deuda' }, { k: 'deben', w: 2, t: 'deuda' }, { k: 'prestamo', w: 3, t: 'préstamo' },
    { k: 'preste dinero', w: 3, t: 'préstamo' }, { k: 'preste pisto', w: 3, t: 'préstamo' }, { k: 'preste plata', w: 3, t: 'préstamo' }, { k: 'prestaron', w: 2, t: 'préstamo' }, { k: 'no paga', w: 2, t: 'deuda' },
    { k: 'quiere pagar', w: 2, t: 'deuda' }, { k: 'cobrar', w: 3, t: 'cobro' }, { k: 'cobro', w: 3, t: 'cobro' }, { k: 'cobran', w: 2, t: 'cobro' },
    { k: 'cheque', w: 3 }, { k: 'pagare', w: 3 }, { k: 'letra cambio', w: 3 }, { k: 'banco', w: 2 }, { k: 'tarjeta credito', w: 3 },
    { k: 'intereses', w: 2 }, { k: 'embargo', w: 3, t: 'embargo' }, { k: 'embargar', w: 3, t: 'embargo' }, { k: 'buro', w: 3 },
    { k: 'central riesgo', w: 3 }, { k: 'contrato', w: 2, t: 'contrato' }, { k: 'incumpl', w: 2 }, { k: 'choque', w: 3, t: 'accidente' },
    { k: 'chocaron', w: 3, t: 'accidente' }, { k: 'accidente', w: 2, t: 'accidente' }, { k: 'carro', w: 1 }, { k: 'danos', w: 2 },
    { k: 'perjuicios', w: 3 }, { k: 'aseguradora', w: 3 }, { k: 'demanda', w: 2 }, { k: 'demandaron', w: 2 }, { k: 'fiador', w: 3 },
    { k: 'aval', w: 3 }, { k: 'financiera', w: 3 }, { k: 'prestamista', w: 3 }, { k: 'dinero', w: 2 }, { k: 'pisto', w: 2 },
    { k: 'plata', w: 1 }, { k: 'lempiras', w: 1 },
  ],
  inmuebles: [
    { k: 'terreno', w: 3, t: 'terreno' }, { k: 'lote', w: 3, t: 'terreno' }, { k: 'solar', w: 3, t: 'terreno' }, { k: 'finca', w: 3, t: 'terreno' },
    { k: 'manzana tierra', w: 3, t: 'terreno' }, { k: 'tierra', w: 2 }, { k: 'casa', w: 2 }, { k: 'propiedad', w: 3 }, { k: 'escritura', w: 3, t: 'escritura' },
    { k: 'titulo', w: 2 }, { k: 'dominio pleno', w: 3 }, { k: 'invad', w: 3, t: 'invasión' }, { k: 'metieron terreno', w: 3, t: 'invasión' },
    { k: 'quitar terreno', w: 3 }, { k: 'quitar casa', w: 3 }, { k: 'herencia', w: 3, t: 'herencia' }, { k: 'heredar', w: 3, t: 'herencia' },
    { k: 'herede', w: 3, t: 'herencia' }, { k: 'heredero', w: 3, t: 'herencia' }, { k: 'testamento', w: 3, t: 'herencia' }, { k: 'sucesion', w: 3, t: 'herencia' },
    { k: 'murio dejo', w: 2, t: 'herencia' }, { k: 'desalojo', w: 3, t: 'desalojo' }, { k: 'desalojar', w: 3, t: 'desalojo' }, { k: 'sacar casa', w: 3, t: 'desalojo' },
    { k: 'alquiler', w: 3, t: 'alquiler' }, { k: 'alquilo', w: 3, t: 'alquiler' }, { k: 'inquilino', w: 3, t: 'alquiler' }, { k: 'arrend', w: 3, t: 'alquiler' },
    { k: 'casero', w: 2, t: 'alquiler' }, { k: 'renta casa', w: 3, t: 'alquiler' }, { k: 'cuarto', w: 1 }, { k: 'dueno', w: 2 }, { k: 'linderos', w: 3 },
    { k: 'lindero', w: 3 }, { k: 'colindante', w: 3 }, { k: 'vecino', w: 1 }, { k: 'muro', w: 2 }, { k: 'cerco', w: 2 }, { k: 'catastro', w: 3 },
    { k: 'instituto propiedad', w: 3 }, { k: 'registro propiedad', w: 3 }, { k: 'compraventa', w: 3 }, { k: 'vender casa', w: 3 }, { k: 'comprar casa', w: 3 },
  ],
  tramites: [
    { k: 'partida nacimiento', w: 3, t: 'partida de nacimiento' }, { k: 'partida', w: 2, t: 'partida de nacimiento' }, { k: 'acta nacimiento', w: 3 },
    { k: 'dni', w: 3, t: 'identidad' }, { k: 'identidad', w: 2, t: 'identidad' }, { k: 'rnp', w: 3 }, { k: 'registro personas', w: 3 },
    { k: 'pasaporte', w: 3, t: 'pasaporte' }, { k: 'visa', w: 2 }, { k: 'migracion', w: 3 }, { k: 'poder', w: 1 }, { k: 'carta poder', w: 3, t: 'poder' },
    { k: 'autentic', w: 3, t: 'autenticar' }, { k: 'notario', w: 3, t: 'notario' }, { k: 'notarial', w: 3 }, { k: 'apostill', w: 3 },
    { k: 'legaliz', w: 3 }, { k: 'constancia', w: 2 }, { k: 'certificacion', w: 2 }, { k: 'permiso', w: 1 }, { k: 'tramite', w: 3 },
    { k: 'papeles', w: 2 }, { k: 'documento', w: 2 }, { k: 'cambio nombre', w: 3 }, { k: 'corregir nombre', w: 3 }, { k: 'mal escrito', w: 2 },
    { k: 'antecedentes', w: 2 }, { k: 'firma', w: 1 },
  ],
  mercantil: [
    { k: 'negocio', w: 3, t: 'negocio' }, { k: 'emprend', w: 3 }, { k: 'pulperia', w: 3, t: 'negocio' }, { k: 'tienda', w: 2 },
    { k: 'sociedad', w: 2 }, { k: 'socio', w: 3 }, { k: 'rtn', w: 3 }, { k: 'sar', w: 3, t: 'impuestos' }, { k: 'impuesto', w: 2, t: 'impuestos' },
    { k: 'factura', w: 2 }, { k: 'marca', w: 2 }, { k: 'registrar marca', w: 3 }, { k: 'patente', w: 2 }, { k: 'proveedor', w: 3 },
    { k: 'permiso operacion', w: 3 }, { k: 'constituir', w: 3 }, { k: 'comerciante', w: 3 }, { k: 'franquicia', w: 3 }, { k: 'quiebra', w: 3 },
    { k: 'formalizar', w: 3 },
  ],
}

/** Temas sin abogados propios en el prototipo: se atienden con los de este otro tema. */
export const ATIENDE: Partial<Record<CategoryId, CategoryId>> = { inmuebles: 'civil', tramites: 'civil' }

const CIUDADES: { k: string; city: string }[] = [
  { k: 'tegus', city: 'Tegucigalpa' }, { k: 'tegucigalpa', city: 'Tegucigalpa' }, { k: 'comayaguela', city: 'Tegucigalpa' }, { k: 'capital', city: 'Tegucigalpa' },
  { k: 'sps', city: 'San Pedro Sula' }, { k: 'san pedro', city: 'San Pedro Sula' }, { k: 'sampedro', city: 'San Pedro Sula' },
]

// Palabras que no dicen nada del caso (se ignoran sueltas; dentro de una pista de varias palabras no estorban).
const VACIAS = new Set(limpiar('me mi mis el la los las de del que y a e o en un una unos unas por para con sin se lo le les es yo tu su sus al este esta eso ese esa hay tengo tiene quiero queria como porque pero ya muy mas q x k pq xq bien mal fue era estoy esta estan ayuda ayudeme favor necesito urgente abogado abogada licenciado lic caso problema hola buenas buenos dias tardes noches').split(' ').map(sonido))

/** Minúsculas, sin tildes, sin signos y sin letras repetidas de más ("despidieronnn"). */
export function limpiar(s: string): string {
  return s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/([a-z])\1{2,}/g, '$1')
    .trim()
}

/** Cómo suena: junta las letras que la gente confunde al escribir (s/z/c, b/v, ll/y, h muda, qu/k, g/j). */
export function sonido(w: string): string {
  return w
    .replace(/ch/g, '#')
    .replace(/h/g, '')
    .replace(/qu/g, 'k')
    .replace(/c([ei])/g, 's$1')
    .replace(/c/g, 'k')
    .replace(/z/g, 's')
    .replace(/x/g, 's')
    .replace(/v/g, 'b')
    .replace(/w/g, 'gu')
    .replace(/ll/g, 'y')
    .replace(/g([ei])/g, 'j$1')
    .replace(/([a-z])\1/g, '$1')
    .replace(/#/g, 'ch')
}

/** Distancia de edición con trasposición (Damerau): cuántas letras hay que cambiar. */
function distancia(a: string, b: string): number {
  const m = a.length, n = b.length
  if (Math.abs(m - n) > 2) return 3
  const d: number[][] = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)])
  for (let j = 1; j <= n; j++) d[0][j] = j
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const c = a[i - 1] === b[j - 1] ? 0 : 1
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1)
    }
  }
  return d[m][n]
}

/** ¿La palabra escrita corresponde a la raíz? Exacta, empieza igual o con una o dos letras equivocadas. */
export function coincide(palabra: string, raiz: string): boolean {
  if (palabra === raiz) return true
  if (raiz.length <= 3) return false
  if (raiz.length === 4) return palabra === raiz + 's' // "casa" no debe pescar "casado"
  if (palabra.startsWith(raiz)) return true
  const tol = raiz.length >= 9 ? 2 : 1
  if (palabra.length < raiz.length - tol) return false
  for (let k = raiz.length - tol; k <= raiz.length + tol; k++) {
    if (k > palabra.length) break
    if (distancia(palabra.slice(0, k), raiz) <= tol) return true
  }
  return false
}

/** Parte el texto en palabras ya pasadas por el filtro fonético. Las palabras pegadas ("mecorrieron") se revisan aparte. */
export function palabras(texto: string): string[] {
  return limpiar(texto).split(' ').filter(Boolean).map(sonido)
}

interface PistaLista { raices: string[]; w: number; t?: string; frase: boolean }
const INDICE: { cat: CategoryId; p: PistaLista }[] = (Object.keys(PISTAS) as CategoryId[]).flatMap((cat) =>
  PISTAS[cat].map((p) => {
    const raices = limpiar(p.k).split(' ').map(sonido)
    return { cat, p: { raices, w: p.w, t: p.t, frase: raices.length > 1 } }
  }))

export interface Entendido {
  /** Tema más probable, o null si no se entendió. */
  cat: CategoryId | null
  /** Segundo tema, si también es probable. */
  otra: CategoryId | null
  /** Lo que se reconoció, en palabras sencillas (sin repetir): "despido", "aguinaldo". */
  temas: string[]
  puntos: Record<CategoryId, number>
  ciudad: string | null
}

export function entender(texto: string): Entendido {
  const ws = palabras(texto)
  const utiles = ws.filter((w) => !VACIAS.has(w) && w.length > 1)
  const pegado = ws.join('')
  const puntos = { laboral: 0, civil: 0, familia: 0, penal: 0, mercantil: 0, tramites: 0, inmuebles: 0 } as Record<CategoryId, number>
  const temas: Record<CategoryId, string[]> = { laboral: [], civil: [], familia: [], penal: [], mercantil: [], tramites: [], inmuebles: [] }
  const usadas = new Map<string, number>() // idea → peso ya sumado

  for (const { cat, p } of INDICE) {
    let ok: boolean
    if (p.frase) ok = p.raices.every((r) => ws.some((w) => coincide(w, r)))
    else ok = utiles.some((w) => coincide(w, p.raices[0])) || (p.raices[0].length >= 6 && pegado.includes(p.raices[0]))
    if (!ok) continue
    const clave = cat + '|' + (p.t ?? p.raices.join(' '))
    // La misma idea dicha dos veces no suma doble: cuenta solo su pista más fuerte.
    const antes = usadas.get(clave) ?? 0
    if (p.w <= antes) continue
    usadas.set(clave, p.w)
    puntos[cat] += p.w - antes
    if (p.t && !temas[cat].includes(p.t)) temas[cat].push(p.t)
  }

  const orden = (Object.keys(puntos) as CategoryId[]).filter((c) => puntos[c] >= 2).sort((a, b) => puntos[b] - puntos[a])
  const cat = orden[0] ?? null
  const otra = cat && orden[1] && puntos[orden[1]] >= puntos[cat] * 0.6 ? orden[1] : null
  const t = limpiar(texto)
  const ciudad = CIUDADES.find((c) => ` ${t} `.includes(` ${c.k} `))?.city ?? null
  return { cat, otra, temas: cat ? temas[cat] : [], puntos, ciudad }
}

/**
 * Ordena los abogados para lo que escribió la persona: primero los del tema entendido
 * (y, dentro, los que atienden justo ese asunto y están en su ciudad), luego los del segundo tema.
 * Si no se entendió el tema, busca por nombre, ciudad o especialidad. Nunca deja la lista vacía
 * sin avisar: `entendido.cat === null` y `lista` vacía significa "elija un tema".
 */
export function buscarAbogados(texto: string, todos: Lawyer[]): { entendido: Entendido; lista: Lawyer[] } {
  const entendido = entender(texto)
  const ws = palabras(texto).filter((w) => !VACIAS.has(w) && w.length > 2)
  const afinidad = (l: Lawyer) => {
    const ficha = palabras([...l.specialties, ...(l.helps ?? [])].join(' '))
    let s = ws.filter((w) => ficha.some((f) => coincide(f, w) || coincide(w, f))).length
    for (const t of entendido.temas) if (palabras(t).some((w) => ficha.some((f) => coincide(f, w)))) s += 2
    if (entendido.ciudad && l.city === entendido.ciudad) s += 3
    return s
  }
  const poolDe = (c: CategoryId) => todos.filter((l) => l.category === (ATIENDE[c] ?? c))
  if (entendido.cat) {
    const primero = poolDe(entendido.cat).sort((a, b) => afinidad(b) - afinidad(a) || b.rating - a.rating)
    const luego = entendido.otra ? poolDe(entendido.otra).filter((l) => !primero.includes(l)).sort((a, b) => afinidad(b) - afinidad(a)) : []
    return { entendido, lista: [...primero, ...luego] }
  }
  // Sin tema: nombre, ciudad o algo de la ficha.
  const lista = todos
    .map((l) => ({ l, s: ws.filter((w) => palabras(`${l.name} ${l.city}`).some((f) => coincide(f, w))).length * 3 + afinidad(l) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .map((x) => x.l)
  return { entendido, lista }
}
