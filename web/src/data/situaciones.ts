// Situaciones: el mismo tema visto desde cada lado. "Me despidieron" y "quiero despedir a mi empleada"
// son laboral los dos, pero la respuesta es otra. Cada situación trae sus señales (cómo lo escribe la
// gente), quién es la persona en el caso, la respuesta directa y los pasos para ese lado.
// En las señales, "pariente" reconoce cualquier familiar o conocido (hermano, mamá, hijo, esposo…).
import type { CategoryId } from './mock'

export type Quien = 'afectado' | 'familiar' | 'contraparte'

export interface Senal { k: string; w: number }

export interface Alerta { texto: string; tels: { n: string; label: string }[] }

export interface Situacion {
  id: string
  cat: CategoryId
  /** Cómo lo diría la persona: "Me despidieron". */
  titulo: string
  quien: Quien
  /** Quién es usted en este caso: "Usted es el trabajador". */
  rol: string
  senales: Senal[]
  /** La respuesta directa, en dos o tres frases. */
  respuesta: string
  /** Qué derechos de la guía del tema le aplican (posición en la lista). */
  aplica: number[]
  pasos: string[]
  plazo?: string
  alerta?: Alerta
  calculo?: 'despido'
}

const A911: Alerta = { texto: 'Si está en peligro ahora, llame al 911. Es gratis y atiende todo el día.', tels: [{ n: '911', label: 'Llamar al 911' }] }

export const SITUACIONES: Situacion[] = [
  // ── Trabajo ──────────────────────────────────────────────
  {
    id: 'despido', cat: 'laboral', titulo: 'Me despidieron', quien: 'afectado', rol: 'Usted es el trabajador',
    senales: [{ k: 'me despidieron', w: 5 }, { k: 'despidieron', w: 4 }, { k: 'me despidio', w: 5 }, { k: 'despidio', w: 3 }, { k: 'me corrieron', w: 5 }, { k: 'corrieron trabajo', w: 5 }, { k: 'me echaron', w: 4 }, { k: 'me botaron', w: 4 }, { k: 'me sacaron trabajo', w: 5 }, { k: 'me quitaron trabajo', w: 5 }, { k: 'sin trabajo', w: 2 }, { k: 'liquidacion', w: 3 }, { k: 'prestaciones', w: 3 }, { k: 'cesantia', w: 3 }, { k: 'indemniz', w: 3 }, { k: 'obligaron renunciar', w: 5 }, { k: 'hicieron firmar renuncia', w: 5 }],
    respuesta: 'Si lo despidieron sin una causa justa, le deben preaviso y cesantía. Además, con causa o sin ella, le deben lo que ya ganó: salario pendiente, vacaciones y la parte proporcional del aguinaldo y del décimo cuarto.',
    aplica: [2, 3, 0, 1, 4],
    pasos: ['No firme renuncia ni finiquito si no está de acuerdo con lo que dice.', 'Anote la fecha del despido, quién se lo dijo y si le dieron una carta.', 'Pida gratis en la Secretaría de Trabajo el cálculo de lo que le deben.', 'Hable pronto con un abogado laboral.'],
    plazo: 'El plazo para reclamar un despido es corto, de unas pocas semanas. No lo deje pasar.',
    calculo: 'despido',
  },
  {
    id: 'decimos', cat: 'laboral', titulo: 'No me pagaron el aguinaldo o el décimo cuarto', quien: 'afectado', rol: 'Usted es el trabajador',
    senales: [{ k: 'aguinaldo', w: 6 }, { k: 'decimo', w: 6 }, { k: 'treceavo', w: 4 }, { k: 'catorceavo', w: 4 }, { k: 'decimocuarto', w: 4 }, { k: 'bono diciembre', w: 3 }, { k: 'bono junio', w: 3 }],
    respuesta: 'El aguinaldo se paga en diciembre y el décimo cuarto en junio. Son obligatorios aunque no tenga contrato escrito, y aunque ya no trabaje ahí: le toca la parte de los meses que trabajó.',
    aplica: [0, 1],
    pasos: ['Pídale el pago a su patrono, mejor por escrito o por mensaje.', 'Guarde colillas, depósitos o mensajes que prueben su salario.', 'Si no le pagan, pida en la Secretaría de Trabajo el cálculo y una conciliación. Es gratis.'],
  },
  {
    id: 'salario', cat: 'laboral', titulo: 'No me pagan el sueldo completo', quien: 'afectado', rol: 'Usted es el trabajador',
    senales: [{ k: 'no me quiere pagar', w: 4 }, { k: 'no me paga', w: 3 }, { k: 'quincenas', w: 5 }, { k: 'me deben quincenas', w: 6 }, { k: 'trabajo en una casa', w: 3 }, { k: 'domestica', w: 3 }, { k: 'no me pagan', w: 3 }, { k: 'no me han pagado', w: 3 }, { k: 'no pagan', w: 2 }, { k: 'me deben sueldo', w: 5 }, { k: 'me deben salario', w: 5 }, { k: 'sueldo atrasado', w: 5 }, { k: 'salario minimo', w: 4 }, { k: 'menos del minimo', w: 5 }, { k: 'rebajaron sueldo', w: 5 }, { k: 'descuentos', w: 2 }, { k: 'me descuentan', w: 4 }, { k: 'sueldo', w: 1 }, { k: 'salario', w: 1 }],
    respuesta: 'Su patrono debe pagarle completo, a tiempo y nunca menos del salario mínimo. Solo puede descontarle lo que manda la ley o lo que usted aceptó por escrito. Lo que ya trabajó se lo deben aunque usted renuncie o lo despidan.',
    aplica: [0, 4],
    pasos: ['Anote las fechas y montos que le deben.', 'Guarde colillas, depósitos y mensajes.', 'Reclame en la Secretaría de Trabajo: puede pedir una inspección sin dar su nombre.'],
  },
  {
    id: 'horas', cat: 'laboral', titulo: 'Trabajo horas de más y no me las pagan', quien: 'afectado', rol: 'Usted es el trabajador',
    senales: [{ k: 'horas extra', w: 5 }, { k: 'horas extras', w: 5 }, { k: 'horas de mas', w: 5 }, { k: 'trabajo domingo', w: 3 }, { k: 'feriado', w: 3 }, { k: 'doble turno', w: 4 }, { k: 'jornada', w: 3 }, { k: 'mas de ocho horas', w: 5 }, { k: '12 horas', w: 3 }],
    respuesta: 'La jornada normal de día es de 8 horas y 44 a la semana. Las horas de más se pagan aparte y con recargo, igual que el día de descanso o el feriado trabajado.',
    aplica: [4],
    pasos: ['Anote cada día la hora en que entra y sale.', 'Guarde mensajes donde le piden quedarse.', 'Reclame en la Secretaría de Trabajo.'],
  },
  {
    id: 'vacaciones', cat: 'laboral', titulo: 'No me dan vacaciones', quien: 'afectado', rol: 'Usted es el trabajador',
    senales: [{ k: 'vacaciones', w: 5 }, { k: 'sin vacaciones', w: 6 }, { k: 'no me dan vacaciones', w: 7 }, { k: 'no me pagan vacaciones', w: 7 }, { k: 'pagar las vacaciones', w: 6 }],
    respuesta: 'Tiene derecho a vacaciones pagadas cada año: 10 días hábiles después del primer año, 12 después del segundo, 15 después del tercero y 20 desde el cuarto. Si se va o lo despiden sin haberlas tomado, se las deben pagar.',
    aplica: [4],
    pasos: ['Pida sus vacaciones por escrito y guarde la respuesta.', 'Anote cuántos años lleva sin tomarlas.', 'Si se las niegan, reclame en la Secretaría de Trabajo.'],
  },
  {
    id: 'renuncia', cat: 'laboral', titulo: 'Quiero renunciar o ya renuncié', quien: 'afectado', rol: 'Usted es el trabajador',
    senales: [{ k: 'renunciar', w: 4 }, { k: 'renuncie', w: 5 }, { k: 'renuncia', w: 3 }, { k: 'me quiero ir trabajo', w: 4 }, { k: 'dejar trabajo', w: 4 }, { k: 'deje trabajo', w: 4 }],
    respuesta: 'Si renuncia por su voluntad no le toca cesantía, pero sí todo lo que ya ganó: salario pendiente, vacaciones y la parte proporcional de los décimos. Avise con tiempo y por escrito. Si lo presionaron para renunciar, puede ser un despido.',
    aplica: [0, 1, 4],
    pasos: ['Entregue la renuncia por escrito y quédese con una copia firmada de recibido.', 'Pida por escrito el pago de lo que le corresponde.', 'Si lo obligaron a firmar, hable con un abogado antes de aceptar cualquier pago.'],
  },
  {
    id: 'embarazo', cat: 'laboral', titulo: 'Me despidieron estando embarazada', quien: 'afectado', rol: 'Usted es la trabajadora',
    senales: [{ k: 'embarazada', w: 8 }, { k: 'embaraz', w: 4 }, { k: 'lactancia', w: 4 }, { k: 'pre natal', w: 3 }, { k: 'prenatal', w: 3 }, { k: 'post natal', w: 3 }, { k: 'incapacidad maternidad', w: 5 }],
    respuesta: 'Durante el embarazo y la lactancia no la pueden despedir sin un permiso previo de la autoridad de trabajo. Si lo hicieron sin ese permiso, puede reclamar volver a su puesto o una indemnización mayor.',
    aplica: [5, 2, 3],
    pasos: ['Guarde la constancia médica de su embarazo y la fecha en que avisó en su trabajo.', 'No firme renuncia.', 'Acuda pronto a la Secretaría de Trabajo o a un abogado laboral.'],
    plazo: 'Actúe pronto: los plazos para reclamar un despido son cortos.',
  },
  {
    id: 'acoso', cat: 'laboral', titulo: 'Me humillan o me acosan en el trabajo', quien: 'afectado', rol: 'Usted es el trabajador',
    senales: [{ k: 'acoso', w: 4 }, { k: 'acosa', w: 4 }, { k: 'humill', w: 4 }, { k: 'me grita', w: 4 }, { k: 'jefe grita', w: 4 }, { k: 'jefe me', w: 2 }, { k: 'me trata mal', w: 3 }, { k: 'insulta trabajo', w: 4 }, { k: 'favores', w: 2 }, { k: 'se me insinua', w: 4 }],
    respuesta: 'Nadie tiene derecho a humillarle, gritarle ni acosarle en el trabajo, y menos a pedirle favores sexuales. Puede denunciarlo. En casos graves puede retirarse y reclamar como si lo hubieran despedido.',
    aplica: [2, 3],
    pasos: ['Guarde mensajes, audios y nombres de compañeros que vieron lo que pasa.', 'Anote fechas y lo que le dijeron.', 'Denuncie en la Secretaría de Trabajo. Si hubo acoso sexual, también en el Ministerio Público.'],
  },
  {
    id: 'accidente-trabajo', cat: 'laboral', titulo: 'Me lastimé trabajando', quien: 'afectado', rol: 'Usted es el trabajador',
    senales: [{ k: 'accidente trabajo', w: 5 }, { k: 'me lastime', w: 4 }, { k: 'me corte trabajo', w: 4 }, { k: 'me cai trabajo', w: 4 }, { k: 'incapacidad', w: 3 }, { k: 'incapacitado', w: 4 }, { k: 'me incapacitaron', w: 5 }],
    respuesta: 'Si se lastimó trabajando, su patrono debe darle atención médica y pagarle durante la incapacidad, o lo hace el Seguro Social si está afiliado. Estar incapacitado no es una causa para despedirle.',
    aplica: [2, 3],
    pasos: ['Pida atención médica y guarde la constancia de incapacidad.', 'Avise a su patrono por escrito.', 'Si no está en el Seguro Social, reclame en la Secretaría de Trabajo.'],
  },
  {
    id: 'seguro', cat: 'laboral', titulo: 'No me tienen en el Seguro Social', quien: 'afectado', rol: 'Usted es el trabajador',
    senales: [{ k: 'ihss', w: 4 }, { k: 'seguro social', w: 4 }, { k: 'no me asegur', w: 5 }, { k: 'no estoy asegurado', w: 5 }, { k: 'rap', w: 2 }],
    respuesta: 'Si trabaja para alguien, su patrono debe inscribirle en el IHSS y pagar su parte cada mes. Si se lo descuentan y no lo pagan, es más grave.',
    aplica: [],
    pasos: ['Pregunte en el IHSS si está inscrito, con su DNI.', 'Guarde colillas donde aparezca el descuento.', 'Reclame en el IHSS o en la Secretaría de Trabajo.'],
  },
  {
    id: 'patrono', cat: 'laboral', titulo: 'Soy patrono y quiero despedir a alguien', quien: 'contraparte', rol: 'Usted es el patrono',
    senales: [{ k: 'quiero despedir', w: 6 }, { k: 'despedir empleado', w: 6 }, { k: 'despedir empleada', w: 6 }, { k: 'despedir trabajador', w: 6 }, { k: 'mi empleado', w: 5 }, { k: 'mi empleada', w: 5 }, { k: 'mis empleados', w: 5 }, { k: 'soy patrono', w: 6 }, { k: 'soy el jefe', w: 5 }, { k: 'tengo empleado', w: 5 }, { k: 'tengo empleada', w: 5 }, { k: 'contratar', w: 3 }, { k: 'me demando empleado', w: 6 }, { k: 'me demando empleada', w: 6 }],
    respuesta: 'Puede terminar un contrato de trabajo, pero si no hay una causa justa debe dar preaviso y pagar cesantía, además del salario, las vacaciones y los décimos proporcionales. Hágalo por escrito y pague con recibo: así evita una demanda.',
    aplica: [2, 3, 0, 1, 4],
    pasos: ['Revise si hay una causa justa y si puede probarla.', 'Calcule lo que debe pagar; la Secretaría de Trabajo le puede orientar.', 'Entregue la carta de despido y pague con recibo firmado.', 'Si hay embarazo o incapacidad, consulte a un abogado antes.'],
  },

  // ── Familia ──────────────────────────────────────────────
  {
    id: 'pedir-pension', cat: 'familia', titulo: 'El papá o la mamá no da para los niños', quien: 'afectado', rol: 'Usted cuida a los hijos',
    senales: [{ k: 'no da', w: 3 }, { k: 'no quiere dar', w: 4 }, { k: 'no manda', w: 3 }, { k: 'no ayuda', w: 3 }, { k: 'no responde', w: 3 }, { k: 'no se hace cargo', w: 4 }, { k: 'papa nino', w: 3 }, { k: 'papa hijo', w: 3 }, { k: 'papa hija', w: 3 }, { k: 'papa de mis', w: 3 }, { k: 'pension', w: 2 }, { k: 'pedir pension', w: 5 }, { k: 'quiero pension', w: 5 }, { k: 'poner pension', w: 5 }, { k: 'alimenticia', w: 3 }, { k: 'manutencion', w: 3 }, { k: 'mantener', w: 2 }],
    respuesta: 'Sí puede exigirlo. Los dos padres deben mantener a sus hijos, aunque no estén casados ni vivan juntos. El juez fija una cantidad según lo que necesitan los niños y lo que gana el otro padre.',
    aplica: [0, 1],
    pasos: ['Junte las partidas de nacimiento de los niños.', 'Anote cuánto gasta al mes en comida, escuela, salud y ropa.', 'Averigüe dónde trabaja o de qué vive el otro padre.', 'Pida la pensión en el Juzgado de Familia o con un abogado.'],
  },
  {
    id: 'me-piden-pension', cat: 'familia', titulo: 'Me están pidiendo pensión', quien: 'contraparte', rol: 'A usted le piden la pensión',
    senales: [{ k: 'me piden pension', w: 6 }, { k: 'me pide pension', w: 6 }, { k: 'me demando pension', w: 6 }, { k: 'me pusieron pension', w: 6 }, { k: 'pension muy alta', w: 6 }, { k: 'bajar pension', w: 6 }, { k: 'rebajar pension', w: 6 }, { k: 'no puedo pagar pension', w: 6 }, { k: 'tengo que dar', w: 3 }, { k: 'cuanto tengo que dar', w: 5 }, { k: 'cuanto debo dar', w: 5 }],
    respuesta: 'Si es el padre o la madre, debe aportar para sus hijos: es una obligación, no un favor. Pero la cantidad debe ser justa según lo que usted gana. Si sus ingresos bajaron, puede pedir al juez que la revise.',
    aplica: [0, 3],
    pasos: ['Junte pruebas de lo que gana y de sus gastos fijos.', 'Pague siempre con recibo o por depósito, nunca solo en efectivo sin papel.', 'Si no puede pagar lo fijado, pida la revisión al juez en vez de dejar de pagar.'],
    plazo: 'Dejar de pagar la pensión fijada por un juez tiene consecuencias serias. Pida la revisión antes.',
  },
  {
    id: 'matrimonio', cat: 'familia', titulo: 'Nos queremos casar o vivimos juntos', quien: 'afectado', rol: 'Usted es parte de la pareja',
    senales: [{ k: 'casar', w: 5 }, { k: 'casarnos', w: 6 }, { k: 'me quiero casar', w: 7 }, { k: 'matrimonio civil', w: 6 }, { k: 'union libre', w: 6 }, { k: 'union de hecho', w: 6 }, { k: 'vivimos juntos', w: 5 }, { k: 'acompanados', w: 4 }],
    respuesta: 'El matrimonio civil se hace ante el alcalde o un notario, con el DNI y la partida de nacimiento de los dos. Si viven juntos sin casarse, pueden pedir que se reconozca la unión de hecho, que da derechos parecidos a los del matrimonio.',
    aplica: [2, 0],
    pasos: ['Tengan a mano el DNI y la partida de nacimiento de los dos.', 'Pregunten en su municipalidad o a un notario los requisitos y la fecha.', 'Si ya viven juntos, pregunten cómo reconocer la unión de hecho.'],
  },
  {
    id: 'divorcio', cat: 'familia', titulo: 'Me quiero divorciar o separar', quien: 'afectado', rol: 'Usted quiere separarse',
    senales: [{ k: 'divorc', w: 5 }, { k: 'separar', w: 3 }, { k: 'separarme', w: 5 }, { k: 'separacion', w: 4 }, { k: 'ya no quiero vivir', w: 4 }, { k: 'quiere divorciarse', w: 5 }],
    respuesta: 'Puede divorciarse de mutuo acuerdo, que es más rápido, o pedirlo por una causa que señala la ley, como el maltrato o el abandono. En el divorcio también se arreglan la pensión, la custodia de los hijos y los bienes.',
    aplica: [2, 3, 0],
    pasos: ['Tenga a mano el acta de matrimonio y las partidas de los hijos.', 'Haga una lista de los bienes y las deudas que tienen juntos.', 'Si hay violencia, pida primero protección.', 'Un abogado de familia le dice qué tipo de divorcio le conviene.'],
  },
  {
    id: 'visitas', cat: 'familia', titulo: 'No me dejan ver a mis hijos', quien: 'afectado', rol: 'Usted no vive con sus hijos',
    senales: [{ k: 'no me deja ver', w: 6 }, { k: 'no deja ver', w: 5 }, { k: 'no me dejan ver', w: 6 }, { k: 'visitas', w: 4 }, { k: 'visitar mis hijos', w: 5 }, { k: 'ver a mi hijo', w: 4 }, { k: 'ver a mis hijos', w: 4 }, { k: 'ver a mi hija', w: 4 }, { k: 'se llevo los ninos', w: 5 }, { k: 'se llevo a mi hijo', w: 5 }, { k: 'se llevo a mis hijos', w: 5 }],
    respuesta: 'El padre o la madre que no vive con el niño tiene derecho a verlo y convivir con él. El juez puede fijar días y horas de visita. Las visitas y la pensión son cosas aparte: una no se cambia por la otra.',
    aplica: [3],
    pasos: ['Guarde mensajes donde le niegan ver a sus hijos.', 'Siga pagando la pensión, con recibo.', 'Pida al Juzgado de Familia que fije un régimen de visitas.'],
  },
  {
    id: 'custodia', cat: 'familia', titulo: 'Quiero que mis hijos vivan conmigo', quien: 'afectado', rol: 'Usted quiere la custodia',
    senales: [{ k: 'quitarle los hijos', w: 6 }, { k: 'quitarle la nina', w: 6 }, { k: 'quitarle el nino', w: 6 }, { k: 'quitarle hijos', w: 6 }, { k: 'custodia', w: 5 }, { k: 'quedarme con mis hijos', w: 6 }, { k: 'quedarme con los ninos', w: 6 }, { k: 'quitar mis hijos', w: 5 }, { k: 'quitar a mis hijos', w: 5 }, { k: 'quitar al nino', w: 5 }, { k: 'tenencia', w: 4 }],
    respuesta: 'La custodia la decide el juez pensando en lo mejor para el niño, no en quién gana más. Se toma en cuenta quién lo ha cuidado, su estabilidad y, según su edad, lo que el niño opina.',
    aplica: [3, 0],
    pasos: ['Junte pruebas de que usted ha cuidado al niño: escuela, médico, fotos.', 'No se lleve al niño a escondidas: eso puede perjudicarle.', 'Un abogado de familia le ayuda a pedir la custodia.'],
  },
  {
    id: 'violencia', cat: 'familia', titulo: 'Me pegan o me maltratan en mi casa', quien: 'afectado', rol: 'Usted vive la violencia',
    senales: [{ k: 'me pega', w: 6 }, { k: 'me golpea', w: 6 }, { k: 'me golpeo', w: 6 }, { k: 'me pego', w: 5 }, { k: 'pariente me pega', w: 6 }, { k: 'violencia', w: 4 }, { k: 'violencia domestica', w: 6 }, { k: 'maltrat', w: 3 }, { k: 'me maltrata', w: 6 }, { k: 'me insulta', w: 4 }, { k: 'me amenaza', w: 4 }, { k: 'me quiere matar', w: 6 }, { k: 'tengo miedo', w: 4 }, { k: 'no me deja salir', w: 5 }, { k: 'me quita el dinero', w: 4 }],
    respuesta: 'Eso es violencia doméstica y la ley le protege. Puede denunciar y el juez puede ordenar que el agresor salga de la casa y no se le acerque. No necesita pruebas perfectas para pedir ayuda.',
    aplica: [4],
    pasos: ['Si está en peligro, llame al 911 y busque un lugar seguro.', 'Denuncie en la Policía, el Ministerio Público o un Juzgado de Familia.', 'Pida medidas de protección para usted y sus hijos.', 'Guarde fotos de golpes, mensajes y audios.'],
    alerta: A911,
  },
  {
    id: 'me-denunciaron-violencia', cat: 'familia', titulo: 'Me denunciaron por violencia en la casa', quien: 'contraparte', rol: 'A usted lo denunciaron',
    senales: [{ k: 'me denuncio por violencia', w: 6 }, { k: 'me denunciaron violencia', w: 6 }, { k: 'me acusa violencia', w: 6 }, { k: 'medidas de proteccion', w: 4 }, { k: 'no me puedo acercar', w: 5 }, { k: 'orden de alejamiento', w: 5 }, { k: 'me sacaron de la casa', w: 4 }],
    respuesta: 'Tiene derecho a defenderse y a un abogado. Mientras tanto, cumpla las medidas que puso el juez aunque no esté de acuerdo, como no acercarse o salir de la casa: romperlas empeora mucho su situación.',
    aplica: [4],
    pasos: ['Lea con calma el papel que le entregaron y guárdelo.', 'No busque a la persona que lo denunció, ni por mensajes.', 'Hable con un abogado antes de la audiencia.'],
  },
  {
    id: 'reconocer', cat: 'familia', titulo: 'El papá no quiere reconocer a mi hijo', quien: 'afectado', rol: 'Usted pide el reconocimiento',
    senales: [{ k: 'de el apellido', w: 6 }, { k: 'darle apellido', w: 6 }, { k: 'le de apellido', w: 6 }, { k: 'no lo quiere reconocer', w: 6 }, { k: 'no quiere reconocer', w: 6 }, { k: 'reconocer', w: 3 }, { k: 'reconocimiento', w: 3 }, { k: 'paternidad', w: 5 }, { k: 'adn', w: 5 }, { k: 'apellido', w: 3 }, { k: 'no es mi hijo', w: 5 }, { k: 'dice que no es su hijo', w: 6 }],
    respuesta: 'Todo hijo tiene derecho al apellido de su padre. Si el padre no lo reconoce, se puede pedir al juez, que puede ordenar una prueba de ADN. Después se puede pedir también la pensión.',
    aplica: [1, 0],
    pasos: ['Tenga la partida de nacimiento del niño.', 'Junte mensajes, fotos o testigos de la relación.', 'Pida el reconocimiento en el Juzgado de Familia.'],
  },

  // ── Policía y justicia ───────────────────────────────────
  {
    id: 'familiar-detenido', cat: 'penal', titulo: 'Detuvieron a alguien de mi familia', quien: 'familiar', rol: 'Le pasó a un familiar o conocido',
    senales: [{ k: 'llevo pariente', w: 6 }, { k: 'policia llevo', w: 5 }, { k: 'policia se llevo', w: 6 }, { k: 'pariente esta preso', w: 7 }, { k: 'sin orden', w: 2 }, { k: 'detuvieron pariente', w: 7 }, { k: 'agarraron pariente', w: 7 }, { k: 'capturaron pariente', w: 7 }, { k: 'arrestaron pariente', w: 7 }, { k: 'llevaron pariente', w: 6 }, { k: 'se llevaron pariente', w: 6 }, { k: 'pariente preso', w: 7 }, { k: 'pariente detenido', w: 7 }, { k: 'pariente detenida', w: 7 }, { k: 'pariente capturado', w: 7 }, { k: 'pariente posta', w: 5 }, { k: 'pariente carcel', w: 6 }, { k: 'tienen preso', w: 5 }, { k: 'lo agarraron', w: 5 }, { k: 'lo detuvieron', w: 6 }, { k: 'la detuvieron', w: 6 }, { k: 'se lo llevaron', w: 6 }],
    respuesta: 'Debe ser presentado ante un juez en 24 horas como máximo y tiene derecho a un abogado desde ya. No está obligado a declarar en su contra. Si la familia no puede pagar abogado, el Estado le da uno gratis.',
    aplica: [0, 4, 2, 3],
    pasos: ['Averigüe a qué posta lo llevaron, a qué hora y por qué.', 'Lleve su DNI y el de la persona detenida, si lo tiene.', 'Pida que lo atienda un abogado o la Defensa Pública.', 'No pague a nadie que prometa "sacarlo" sin un proceso legal.'],
    alerta: { texto: 'Las primeras horas cuentan. Pida que la persona detenida hable con un abogado antes de declarar.', tels: [{ n: '911', label: 'Emergencias 911' }] },
  },
  {
    id: 'me-acusan', cat: 'penal', titulo: 'Me acusan, me citaron o me detuvieron', quien: 'contraparte', rol: 'Es a usted a quien acusan',
    senales: [{ k: 'me detuvieron', w: 6 }, { k: 'me agarraron', w: 5 }, { k: 'me capturaron', w: 6 }, { k: 'me citaron', w: 5 }, { k: 'citacion', w: 4 }, { k: 'me buscan', w: 4 }, { k: 'orden de captura', w: 6 }, { k: 'me van a llevar', w: 4 }, { k: 'me acusan', w: 6 }, { k: 'me acuso', w: 5 }, { k: 'me denunciaron', w: 5 }, { k: 'me denuncio', w: 5 }, { k: 'me pusieron denuncia', w: 6 }, { k: 'requerimiento fiscal', w: 5 }, { k: 'audiencia', w: 2 }, { k: 'fianza', w: 3 }],
    respuesta: 'Es inocente hasta que un juez diga lo contrario. No declare ni firme nada sin un abogado: tiene derecho a uno desde el primer momento, y gratis si no puede pagarlo. Ir a una citación con abogado le protege.',
    aplica: [3, 2, 4, 0],
    pasos: ['No hable del caso con la policía ni por redes sin su abogado.', 'Guarde todo papel que le entreguen.', 'Busque un abogado penal o pida la Defensa Pública.', 'Junte pruebas a su favor: testigos, mensajes, recibos.'],
    alerta: { texto: 'Si lo están deteniendo ahora: mantenga la calma, no se resista y diga que quiere hablar con un abogado.', tels: [{ n: '911', label: 'Emergencias 911' }] },
  },
  {
    id: 'robo', cat: 'penal', titulo: 'Me robaron o me asaltaron', quien: 'afectado', rol: 'Usted es la víctima',
    senales: [{ k: 'me robaron', w: 6 }, { k: 'robaron', w: 4 }, { k: 'me asaltaron', w: 6 }, { k: 'asalt', w: 4 }, { k: 'robo', w: 3 }, { k: 'hurto', w: 3 }, { k: 'me quitaron el celular', w: 6 }, { k: 'me quitaron la cartera', w: 6 }, { k: 'se metieron a robar', w: 6 }, { k: 'me golpearon', w: 4 }],
    respuesta: 'Ponga la denuncia en la Policía o el Ministerio Público y pida copia: la necesita para reponer documentos, bloquear su teléfono o cualquier reclamo. Como víctima, tiene derecho a que le informen cómo va su caso.',
    aplica: [],
    pasos: ['Si está herido, busque atención médica primero.', 'Ponga la denuncia lo antes posible y pida copia.', 'Bloquee su teléfono y sus tarjetas.', 'Anote cómo eran, la hora y el lugar; si hay cámaras cerca, dígalo en la denuncia.'],
    alerta: A911,
  },
  {
    id: 'estafa', cat: 'penal', titulo: 'Me estafaron', quien: 'afectado', rol: 'Usted es la víctima',
    senales: [{ k: 'hackearon', w: 6 }, { k: 'hackeo', w: 5 }, { k: 'me clonaron', w: 6 }, { k: 'suplant', w: 5 }, { k: 'whatsapp', w: 2 }, { k: 'facebook', w: 2 }, { k: 'salio robado', w: 6 }, { k: 'estafa', w: 5 }, { k: 'me estafaron', w: 6 }, { k: 'estafaron', w: 5 }, { k: 'fraude', w: 4 }, { k: 'me engan', w: 4 }, { k: 'pague y no', w: 4 }, { k: 'por internet', w: 2 }, { k: 'transferi', w: 2 }, { k: 'deposite', w: 2 }, { k: 'pagina falsa', w: 5 }, { k: 'perfil falso', w: 5 }],
    respuesta: 'La estafa es un delito. Denúnciela pronto con todas las pruebas: capturas, número de cuenta, mensajes y comprobantes de pago. Si pagó por banco, avise a su banco el mismo día.',
    aplica: [],
    pasos: ['Llame a su banco y pida que revisen la transferencia.', 'Tome capturas de todo antes de que lo borren.', 'Ponga la denuncia en el Ministerio Público.', 'No pague "para recuperar" su dinero: suele ser otra estafa.'],
  },
  {
    id: 'extorsion', cat: 'penal', titulo: 'Me extorsionan o me cobran renta', quien: 'afectado', rol: 'Usted es la víctima',
    senales: [{ k: 'extorsion', w: 6 }, { k: 'extorsion', w: 6 }, { k: 'me extorsionan', w: 7 }, { k: 'cobran renta', w: 7 }, { k: 'me piden renta', w: 7 }, { k: 'impuesto de guerra', w: 7 }, { k: 'mareros', w: 4 }, { k: 'mara', w: 3 }, { k: 'pandilla', w: 4 }, { k: 'amenazas de muerte', w: 5 }, { k: 'si no pago', w: 4 }],
    respuesta: 'No está solo y no tiene que pagar. Llame a la línea contra la extorsión 143 o al 911. No negocie por su cuenta y guarde los mensajes, audios y números.',
    aplica: [],
    pasos: ['Llame al 143 o al 911.', 'No borre los mensajes ni los audios.', 'No cuente a desconocidos lo que está pasando.', 'Un abogado le puede acompañar en la denuncia.'],
    alerta: { texto: 'Línea contra la extorsión: 143. En peligro inmediato, 911.', tels: [{ n: '143', label: 'Llamar al 143' }, { n: '911', label: 'Llamar al 911' }] },
  },
  {
    id: 'abuso', cat: 'penal', titulo: 'Abusaron de mí o de alguien de mi familia', quien: 'afectado', rol: 'Usted o su familiar es la víctima',
    senales: [{ k: 'abuso sexual', w: 7 }, { k: 'abusaron', w: 6 }, { k: 'abuso de', w: 4 }, { k: 'violacion', w: 6 }, { k: 'violaron', w: 7 }, { k: 'me toco', w: 4 }, { k: 'la toco', w: 4 }, { k: 'lo toco', w: 4 }, { k: 'tocaron', w: 3 }],
    respuesta: 'No es su culpa y tiene derecho a ayuda. Busque un lugar seguro y llame al 911. Vaya pronto a un centro de salud o a Medicina Forense; si puede, no se bañe ni cambie la ropa, porque sirve como prueba. Puede denunciar en el Ministerio Público.',
    aplica: [],
    pasos: ['Llame al 911 si sigue en peligro.', 'Vaya a un centro de salud: hay atención y medicamentos de emergencia.', 'Denuncie en el Ministerio Público; si la víctima es un niño, también puede ir a la DINAF.', 'Pida que le acompañe una persona de confianza.'],
    alerta: A911,
  },
  {
    id: 'denunciar', cat: 'penal', titulo: 'Me amenazan y quiero denunciar', quien: 'afectado', rol: 'Usted es la víctima',
    senales: [{ k: 'quiero denunciar', w: 6 }, { k: 'poner denuncia', w: 5 }, { k: 'poner una denuncia', w: 5 }, { k: 'denunciar', w: 3 }, { k: 'me amenazan', w: 5 }, { k: 'amenaz', w: 3 }, { k: 'me quieren hacer dano', w: 6 }, { k: 'me persigue', w: 4 }],
    respuesta: 'Puede denunciar en el Ministerio Público o la Policía, gratis y sin abogado. Lleve las pruebas que tenga: mensajes, audios, testigos. Pida siempre copia de la denuncia.',
    aplica: [],
    pasos: ['Guarde capturas y audios de las amenazas.', 'Ponga la denuncia y pida copia.', 'Si teme por su vida, dígalo en la denuncia y pida protección.'],
  },

  // ── Deudas y contratos ───────────────────────────────────
  {
    id: 'me-deben', cat: 'civil', titulo: 'Me deben dinero y no me pagan', quien: 'afectado', rol: 'Usted es quien prestó',
    senales: [{ k: 'me deben', w: 5 }, { k: 'me debe', w: 5 }, { k: 'le preste', w: 6 }, { k: 'preste', w: 4 }, { k: 'no me paga', w: 4 }, { k: 'no me ha pagado', w: 4 }, { k: 'no me quiere pagar', w: 5 }, { k: 'cobrar', w: 3 }, { k: 'cheque rebot', w: 6 }, { k: 'cheque sin fondos', w: 6 }, { k: 'pagare', w: 3 }, { k: 'letra de cambio', w: 3 }],
    respuesta: 'Puede cobrarlo ante un juez. Si tiene un papel firmado (pagaré, letra de cambio, cheque o contrato), el cobro es más rápido. Si solo hay mensajes o depósitos, también sirven como prueba.',
    aplica: [2, 3],
    pasos: ['Junte papeles firmados, mensajes y comprobantes de depósito.', 'Pida el pago por escrito o por mensaje y guarde la respuesta.', 'Un abogado civil le dice si conviene negociar o demandar.'],
    plazo: 'Las deudas se vencen con los años: no deje pasar mucho tiempo para cobrar.',
  },
  {
    id: 'yo-debo', cat: 'civil', titulo: 'Debo dinero y me están presionando', quien: 'contraparte', rol: 'Usted es quien debe',
    senales: [{ k: 'yo debo', w: 6 }, { k: 'le debo', w: 6 }, { k: 'debo', w: 3 }, { k: 'me cobran', w: 4 }, { k: 'me estan cobrando', w: 5 }, { k: 'me llaman', w: 3 }, { k: 'no puedo pagar', w: 4 }, { k: 'tarjeta', w: 2 }, { k: 'financiera', w: 3 }, { k: 'prestamista', w: 4 }, { k: 'gota a gota', w: 5 }, { k: 'buro', w: 3 }, { k: 'central de riesgo', w: 4 }, { k: 'me van a meter preso', w: 5 }],
    respuesta: 'Nadie va preso por deber dinero. Le pueden cobrar, pero no amenazarle, humillarle ni llevarse sus cosas sin orden de un juez. Negocie un arreglo por escrito y pague siempre con recibo.',
    aplica: [0, 1, 3],
    pasos: ['Pida por escrito cuánto debe exactamente, con intereses.', 'Proponga un arreglo de pago que sí pueda cumplir.', 'Si es un banco o financiera y le acosa, quéjese en la CNBS.', 'Si le amenazan de muerte, eso es un delito: denúncielo.'],
  },
  {
    id: 'demanda-embargo', cat: 'civil', titulo: 'Me demandaron o me quieren embargar', quien: 'contraparte', rol: 'A usted lo demandan',
    senales: [{ k: 'embarg', w: 6 }, { k: 'me demandaron', w: 5 }, { k: 'me demando', w: 5 }, { k: 'demanda', w: 2 }, { k: 'notificacion', w: 4 }, { k: 'me notificaron', w: 5 }, { k: 'papel del juzgado', w: 6 }, { k: 'llevarse mis cosas', w: 5 }, { k: 'quitar el carro', w: 4 }],
    respuesta: 'Solo un juez puede ordenar un embargo, y antes deben notificarle la demanda. Si le llegó un papel del juzgado, no lo ignore: tiene pocos días para responder y defenderse.',
    aplica: [1, 0],
    pasos: ['Guarde el papel y anote la fecha en que se lo entregaron.', 'Busque un abogado en los próximos días.', 'No firme nada con el cobrador sin leerlo.'],
    plazo: 'Los plazos para contestar una demanda son de días. Busque ayuda ya.',
  },
  {
    id: 'choque', cat: 'civil', titulo: 'Tuve un choque o me atropellaron', quien: 'afectado', rol: 'Usted estuvo en el accidente',
    senales: [{ k: 'choque', w: 4 }, { k: 'chocaron', w: 6 }, { k: 'me choco', w: 6 }, { k: 'me chocaron', w: 6 }, { k: 'choque a', w: 5 }, { k: 'atropell', w: 6 }, { k: 'accidente de transito', w: 6 }, { k: 'accidente', w: 2 }, { k: 'aseguradora', w: 3 }, { k: 'transito', w: 3 }, { k: 'moto', w: 1 }, { k: 'carro', w: 1 }],
    respuesta: 'Quien causó el accidente debe pagar los daños: reparación, gastos médicos y lo que se dejó de ganar. Pida que Tránsito haga el parte y tome fotos antes de mover los vehículos.',
    aplica: [],
    pasos: ['Si hay heridos, llame al 911.', 'Tome fotos, placas y datos del otro conductor y de testigos.', 'Pida copia del parte de Tránsito.', 'Avise a su aseguradora el mismo día, si tiene.'],
    alerta: A911,
  },
  {
    id: 'incumplio', cat: 'civil', titulo: 'Pagué y no me cumplieron', quien: 'afectado', rol: 'Usted pagó por algo',
    senales: [{ k: 'no cumplio', w: 5 }, { k: 'no me cumplio', w: 6 }, { k: 'incumpl', w: 5 }, { k: 'contrato', w: 3 }, { k: 'pague y no', w: 4 }, { k: 'no me entrego', w: 5 }, { k: 'no termino', w: 4 }, { k: 'no me devuelve', w: 5 }, { k: 'devolver mi dinero', w: 5 }, { k: 'garantia', w: 4 }, { k: 'tienda', w: 1 }, { k: 'albanil', w: 3 }],
    respuesta: 'Si alguien no cumplió lo acordado, puede exigir que cumpla o que le devuelva su dinero, más los daños. Sirve el contrato escrito, pero también recibos, mensajes y testigos. Si fue una tienda, puede reclamar en Protección al Consumidor.',
    aplica: [3],
    pasos: ['Junte el contrato, recibos y mensajes.', 'Pida por escrito que cumpla en una fecha.', 'Si es una tienda o empresa, reclame en la Dirección de Protección al Consumidor.'],
  },
  {
    id: 'fiador', cat: 'civil', titulo: 'Fui fiador y ahora me cobran a mí', quien: 'contraparte', rol: 'Usted firmó como fiador',
    senales: [{ k: 'fiador', w: 6 }, { k: 'fiadora', w: 6 }, { k: 'aval', w: 5 }, { k: 'le servi de fiador', w: 6 }],
    respuesta: 'Si firmó como fiador o aval, le pueden cobrar a usted cuando el deudor no paga. Después usted puede cobrarle a esa persona lo que pagó por ella.',
    aplica: [3, 0],
    pasos: ['Pida copia del contrato que firmó.', 'Pida por escrito el saldo exacto.', 'Guarde recibos de todo lo que pague por el deudor.'],
  },

  // ── Terrenos, casas y herencias ──────────────────────────
  {
    id: 'invasion', cat: 'inmuebles', titulo: 'Se metieron o me quieren quitar mi terreno o casa', quien: 'afectado', rol: 'Usted es el dueño',
    senales: [{ k: 'quitar mi casa', w: 4 }, { k: 'quieren quitar mi casa', w: 5 }, { k: 'invad', w: 6 }, { k: 'se metieron terreno', w: 6 }, { k: 'se metio terreno', w: 6 }, { k: 'metieron terreno', w: 6 }, { k: 'ocuparon', w: 4 }, { k: 'usurp', w: 6 }, { k: 'quitar terreno', w: 5 }, { k: 'quieren quitar terreno', w: 6 }, { k: 'construyendo en mi', w: 5 }],
    respuesta: 'Meterse en un terreno ajeno es un delito (usurpación). Denúncielo y demuestre que es suyo con la escritura o los papeles que tenga. No intente sacar a nadie a la fuerza.',
    aplica: [3, 0],
    pasos: ['Tome fotos y videos con fecha.', 'Ponga la denuncia en el Ministerio Público.', 'Pida una constancia en el Instituto de la Propiedad.', 'Hable con un abogado para recuperar el terreno.'],
  },
  {
    id: 'herencia', cat: 'inmuebles', titulo: 'Murió un familiar y quedó una herencia', quien: 'familiar', rol: 'Usted puede ser heredero',
    senales: [{ k: 'vendio la casa', w: 4 }, { k: 'vendio el terreno', w: 4 }, { k: 'casa de mi mama', w: 3 }, { k: 'casa de mi papa', w: 3 }, { k: 'herencia', w: 5 }, { k: 'heredar', w: 5 }, { k: 'herede', w: 5 }, { k: 'heredero', w: 5 }, { k: 'testamento', w: 5 }, { k: 'sucesion', w: 5 }, { k: 'pariente murio', w: 5 }, { k: 'pariente fallecio', w: 5 }, { k: 'murio', w: 2 }, { k: 'fallecio', w: 3 }, { k: 'repartir', w: 3 }, { k: 'mis hermanos no quieren', w: 4 }],
    respuesta: 'Si la persona murió sin testamento, sus hijos y su pareja, o sus padres si no tuvo hijos, pueden pedir la declaratoria de herederos ante un juez o un notario. Mientras no se haga, nadie debería vender ni repartir los bienes por su cuenta.',
    aplica: [1, 0],
    pasos: ['Pida la partida de defunción en el RNP.', 'Junte las partidas de nacimiento de los herederos.', 'Busque la escritura y papeles de los bienes.', 'Un abogado o notario hace la declaratoria de herederos.'],
  },
  {
    id: 'inquilino', cat: 'inmuebles', titulo: 'Me quieren sacar de la casa donde vivo', quien: 'afectado', rol: 'Usted vive en la casa',
    senales: [{ k: 'dueno del cuarto', w: 5 }, { k: 'me saco mis cosas', w: 6 }, { k: 'saco mis cosas', w: 5 }, { k: 'me quiere sacar', w: 5 }, { k: 'me quieren sacar', w: 5 }, { k: 'sacar de la casa', w: 5 }, { k: 'desalojo', w: 4 }, { k: 'desalojar', w: 4 }, { k: 'alquilo', w: 3 }, { k: 'alquiler', w: 3 }, { k: 'me cortaron el agua', w: 6 }, { k: 'me cortaron la luz', w: 6 }, { k: 'deposito', w: 3 }, { k: 'no me devuelve el deposito', w: 6 }, { k: 'casero', w: 4 }, { k: 'dueno de la casa', w: 4 }, { k: 'cambio la chapa', w: 5 }],
    respuesta: 'No lo pueden sacar a la fuerza, sacarle sus cosas, cambiarle la chapa ni cortarle el agua o la luz para que se vaya, aunque no tenga contrato escrito. El desalojo lo ordena un juez. Si alquila y se va, tiene derecho a que le devuelvan el depósito, menos los daños que haya.',
    aplica: [2],
    pasos: ['Guarde el contrato y todos los recibos de alquiler.', 'Siga pagando y pida recibo, o deposite y guarde el comprobante.', 'Si le cortan servicios o lo sacan a la fuerza, denúncielo.'],
  },
  {
    id: 'casero', cat: 'inmuebles', titulo: 'Mi inquilino no me paga', quien: 'contraparte', rol: 'Usted es el dueño que alquila',
    senales: [{ k: 'mi inquilino', w: 6 }, { k: 'inquilino no paga', w: 7 }, { k: 'no me paga el alquiler', w: 7 }, { k: 'no paga la renta', w: 6 }, { k: 'sacar al inquilino', w: 7 }, { k: 'le alquilo', w: 5 }, { k: 'alquilo mi casa', w: 5 }, { k: 'alquilo un cuarto', w: 4 }],
    respuesta: 'Puede pedir el desalojo ante un juez si no le pagan o no cumple el contrato. No lo saque por su cuenta ni le corte los servicios: eso le puede traer una demanda a usted.',
    aplica: [2],
    pasos: ['Junte el contrato y los recibos que sí pagó.', 'Pídale el pago por escrito con una fecha límite.', 'Un abogado presenta la demanda de desalojo.'],
  },
  {
    id: 'comprar', cat: 'inmuebles', titulo: 'Voy a comprar o vender un terreno o casa', quien: 'afectado', rol: 'Usted compra o vende',
    senales: [{ k: 'comprar terreno', w: 6 }, { k: 'vender terreno', w: 6 }, { k: 'comprar casa', w: 6 }, { k: 'vender casa', w: 6 }, { k: 'compre', w: 2 }, { k: 'compraventa', w: 5 }, { k: 'carta de venta', w: 5 }, { k: 'documento privado', w: 5 }, { k: 'lotific', w: 4 }, { k: 'prima', w: 2 }, { k: 'escriturar', w: 4 }],
    respuesta: 'Antes de pagar, confirme en el Instituto de la Propiedad quién es el dueño y que no tenga deudas ni embargos. La compra se hace con escritura ante notario y se inscribe; una carta de venta sola no le hace dueño.',
    aplica: [0],
    pasos: ['Pida la constancia de dominio en el Instituto de la Propiedad.', 'Vea el terreno y sus linderos en persona.', 'No pague todo sin escritura firmada ante notario.', 'Inscriba la escritura a su nombre.'],
  },
  {
    id: 'doble-venta', cat: 'inmuebles', titulo: 'Me vendieron un terreno con problemas', quien: 'afectado', rol: 'Usted compró',
    senales: [{ k: 'ya estaba vendido', w: 7 }, { k: 'me vendieron terreno', w: 6 }, { k: 'me vendieron un terreno', w: 6 }, { k: 'me vendieron casa', w: 6 }, { k: 'no era del que', w: 5 }, { k: 'no era dueno', w: 6 }, { k: 'lo vendieron dos veces', w: 7 }, { k: 'pague el terreno', w: 4 }, { k: 'no me da la escritura', w: 6 }],
    respuesta: 'Si le vendieron un terreno que ya era de otra persona, o el vendedor no era el dueño, puede ser una estafa. Revise en el Instituto de la Propiedad a nombre de quién está inscrito. Puede denunciar y reclamar que le devuelvan su dinero.',
    aplica: [0, 3],
    pasos: ['Pida en el Instituto de la Propiedad una constancia de quién es el dueño.', 'Junte el contrato o carta de venta, recibos y mensajes con el vendedor.', 'Ponga la denuncia en el Ministerio Público si hubo engaño.', 'Un abogado le ayuda a recuperar su dinero o el terreno.'],
  },
  {
    id: 'linderos', cat: 'inmuebles', titulo: 'Tengo problemas de límites con el vecino', quien: 'afectado', rol: 'Usted es el dueño',
    senales: [{ k: 'lindero', w: 6 }, { k: 'linderos', w: 6 }, { k: 'colindante', w: 6 }, { k: 'vecino', w: 3 }, { k: 'muro', w: 3 }, { k: 'cerco', w: 4 }, { k: 'corrio el cerco', w: 6 }, { k: 'se paso', w: 2 }, { k: 'medida', w: 2 }],
    respuesta: 'Los límites salen de la escritura y del plano de Catastro. Si el vecino corrió el cerco o construyó en su parte, se puede pedir una medición y, si no se arregla hablando, ir ante el juez.',
    aplica: [0],
    pasos: ['Busque su escritura y el plano.', 'Pida una medición en Catastro de su municipalidad.', 'Intente un acuerdo por escrito con el vecino.'],
  },
  {
    id: 'sin-escritura', cat: 'inmuebles', titulo: 'Mi terreno no tiene escritura', quien: 'afectado', rol: 'Usted es quien vive o es dueño',
    senales: [{ k: 'no tengo escritura', w: 7 }, { k: 'sin escritura', w: 6 }, { k: 'no tiene escritura', w: 6 }, { k: 'dominio pleno', w: 6 }, { k: 'titulo', w: 3 }, { k: 'legalizar', w: 4 }, { k: 'titular', w: 4 }],
    respuesta: 'Muchos terrenos se pueden legalizar. Según el caso, se hace una escritura con el dueño anterior, se pide un título al Instituto de la Propiedad o, si es de la municipalidad, el dominio pleno.',
    aplica: [0],
    pasos: ['Junte todo papel que tenga: recibos, carta de venta, pagos de impuesto.', 'Pregunte en el Instituto de la Propiedad o en su municipalidad.', 'Un abogado le dice cuál camino le toca.'],
  },

  // ── Trámites ─────────────────────────────────────────────
  {
    id: 'corregir', cat: 'tramites', titulo: 'Mi nombre o fecha está mal en un documento', quien: 'afectado', rol: 'Usted hace el trámite',
    senales: [{ k: 'mal escrito', w: 6 }, { k: 'corregir', w: 4 }, { k: 'error', w: 3 }, { k: 'nombre mal', w: 6 }, { k: 'fecha mal', w: 5 }, { k: 'apellido mal', w: 6 }, { k: 'cambio de nombre', w: 5 }, { k: 'cambiar nombre', w: 5 }],
    respuesta: 'El RNP corrige errores en la partida de nacimiento y el DNI. Un error pequeño suele arreglarse en la oficina; si cambia quién es la persona, como el nombre completo o los padres, puede necesitar un trámite más largo.',
    aplica: [0],
    pasos: ['Lleve el documento con el error y su DNI.', 'Lleve un documento que muestre el dato correcto (partida, constancia, título).', 'Pregunte en el RNP si su corrección es de oficina o necesita abogado.'],
  },
  {
    id: 'dni-partida', cat: 'tramites', titulo: 'Necesito una partida o mi DNI', quien: 'afectado', rol: 'Usted hace el trámite',
    senales: [{ k: 'partida de mi', w: 5 }, { k: 'necesito la partida', w: 6 }, { k: 'dni', w: 4 }, { k: 'identidad', w: 3 }, { k: 'se me perdio', w: 3 }, { k: 'perdi', w: 2 }, { k: 'reponer', w: 4 }, { k: 'partida de nacimiento', w: 5 }, { k: 'partida', w: 3 }, { k: 'inscribir', w: 4 }, { k: 'asentar', w: 5 }, { k: 'recien nacido', w: 4 }],
    respuesta: 'La partida y el DNI los da el Registro Nacional de las Personas (RNP). Para un recién nacido, inscríbalo pronto con la constancia del hospital y el DNI de los padres.',
    aplica: [0],
    pasos: ['Vaya a la oficina del RNP más cercana con su DNI o partida.', 'Si perdió el DNI, pida la reposición.', 'No pague a tramitadores en la calle.'],
  },
  {
    id: 'poder', cat: 'tramites', titulo: 'Necesito que alguien haga un trámite por mí', quien: 'afectado', rol: 'Usted da el poder',
    senales: [{ k: 'carta poder', w: 6 }, { k: 'poder', w: 3 }, { k: 'estoy afuera', w: 4 }, { k: 'estados unidos', w: 3 }, { k: 'eeuu', w: 3 }, { k: 'desde afuera', w: 4 }, { k: 'representar', w: 3 }, { k: 'firmar por mi', w: 5 }, { k: 'firme por mi', w: 5 }, { k: 'en mi nombre', w: 4 }],
    respuesta: 'Un notario hace el poder para que otra persona actúe por usted. Si está en otro país, puede hacerlo en el consulado de Honduras o ante un notario de allá, con apostilla.',
    aplica: [2, 3],
    pasos: ['Decida para qué es el poder: vender, cobrar, un trámite.', 'Lleve su DNI y los datos de la persona que le va a representar.', 'Haga el poder solo para lo que necesita.'],
  },
  {
    id: 'pasaporte', cat: 'tramites', titulo: 'Pasaporte o permiso para viajar', quien: 'afectado', rol: 'Usted hace el trámite',
    senales: [{ k: 'pasaporte', w: 6 }, { k: 'viajar', w: 3 }, { k: 'permiso para salir', w: 5 }, { k: 'permiso de viaje', w: 6 }, { k: 'salir del pais', w: 5 }, { k: 'menor viaje', w: 5 }, { k: 'migracion', w: 4 }],
    respuesta: 'El pasaporte lo tramita el Instituto Nacional de Migración con su DNI vigente. Para que un menor salga del país, necesita el permiso de los dos padres ante notario, o de un juez.',
    aplica: [1],
    pasos: ['Revise que su DNI esté vigente.', 'Pida la cita en la página de Migración.', 'Si viaja un menor, haga el permiso con tiempo.'],
  },
  {
    id: 'autenticar', cat: 'tramites', titulo: 'Necesito autenticar o apostillar un documento', quien: 'afectado', rol: 'Usted hace el trámite',
    senales: [{ k: 'autentic', w: 6 }, { k: 'apostill', w: 6 }, { k: 'legaliz', w: 4 }, { k: 'notario', w: 3 }, { k: 'copia', w: 2 }, { k: 'para otro pais', w: 4 }, { k: 'traducir', w: 3 }],
    respuesta: 'Un notario autentica firmas y copias. Para que un documento hondureño valga en otro país, se apostilla en la Secretaría de Relaciones Exteriores.',
    aplica: [2, 3],
    pasos: ['Lleve el documento original y su DNI.', 'Pregunte al país de destino si piden apostilla o traducción.'],
  },

  // ── Negocios ─────────────────────────────────────────────
  {
    id: 'negocio', cat: 'mercantil', titulo: 'Quiero abrir o formalizar mi negocio', quien: 'afectado', rol: 'Usted es el emprendedor',
    senales: [{ k: 'registrar negocio', w: 6 }, { k: 'registrar mi negocio', w: 6 }, { k: 'abrir negocio', w: 6 }, { k: 'poner negocio', w: 6 }, { k: 'abrir un negocio', w: 6 }, { k: 'poner una pulperia', w: 6 }, { k: 'formalizar', w: 5 }, { k: 'emprend', w: 4 }, { k: 'pulperia', w: 3 }, { k: 'rtn', w: 4 }, { k: 'permiso de operacion', w: 6 }, { k: 'facturar', w: 4 }],
    respuesta: 'Para empezar formal: saque el RTN en el SAR, pida el permiso de operación en su municipalidad y, si hace falta, inscríbase en el Registro Mercantil. Con eso ya puede facturar.',
    aplica: [0, 1, 2],
    pasos: ['Saque su RTN en el SAR.', 'Pida el permiso de operación en su municipalidad.', 'Pida su autorización para emitir facturas.'],
  },
  {
    id: 'socio', cat: 'mercantil', titulo: 'Tengo problemas con mi socio', quien: 'afectado', rol: 'Usted es socio',
    senales: [{ k: 'socio', w: 6 }, { k: 'socia', w: 6 }, { k: 'socios', w: 6 }, { k: 'sociedad', w: 3 }, { k: 'ganancias', w: 3 }, { k: 'mi parte', w: 3 }],
    respuesta: 'Lo que acordó con su socio vale, pero es más fácil de probar si está escrito. Si no hay contrato, junte mensajes, depósitos y testigos. Un abogado puede ayudarle a separarse o a cobrar su parte.',
    aplica: [2],
    pasos: ['Junte acuerdos, mensajes y comprobantes de lo que aportó.', 'Pida cuentas por escrito.', 'Antes de separarse, hagan un acuerdo firmado.'],
  },
  {
    id: 'sar', cat: 'mercantil', titulo: 'El SAR me cobra o me puso una multa', quien: 'contraparte', rol: 'A usted le cobran impuestos',
    senales: [{ k: 'sar', w: 5 }, { k: 'impuesto', w: 3 }, { k: 'impuestos', w: 3 }, { k: 'multa', w: 3 }, { k: 'declaracion', w: 3 }, { k: 'me cobra el sar', w: 7 }, { k: 'multa del sar', w: 7 }],
    respuesta: 'Si el SAR le cobra una multa o un impuesto que no entiende, pida el detalle por escrito. Puede presentar un reclamo dentro del plazo que dice la notificación.',
    aplica: [0],
    pasos: ['Lea la fecha y el plazo que trae la notificación.', 'Junte sus facturas y declaraciones.', 'Un abogado o contador le ayuda a reclamar a tiempo.'],
    plazo: 'Las notificaciones del SAR traen plazos cortos. No las deje para después.',
  },
  {
    id: 'marca', cat: 'mercantil', titulo: 'Quiero proteger el nombre de mi negocio', quien: 'afectado', rol: 'Usted es el dueño del negocio',
    senales: [{ k: 'marca', w: 4 }, { k: 'registrar nombre', w: 5 }, { k: 'registrar mi marca', w: 6 }, { k: 'logo', w: 3 }, { k: 'me copiaron', w: 5 }, { k: 'usan mi nombre', w: 5 }],
    respuesta: 'Puede registrar el nombre y el logo de su negocio en la Dirección General de Propiedad Intelectual (DIGEPIH). Con el registro puede impedir que otros los usen.',
    aplica: [3],
    pasos: ['Revise que nadie haya registrado ya ese nombre.', 'Prepare el logo y la lista de lo que vende.', 'Presente la solicitud en la DIGEPIH.'],
  },
]

export const situacionDe = (id: string | null | undefined) => (id ? SITUACIONES.find((s) => s.id === id) : undefined)
export const situacionesDe = (cat: CategoryId) => SITUACIONES.filter((s) => s.cat === cat)
