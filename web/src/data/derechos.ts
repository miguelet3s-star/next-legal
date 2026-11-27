// «Sus derechos»: guías cortas, en palabras sencillas, sobre los problemas legales más comunes en Honduras.
// Orientan; no sustituyen la consulta con un abogado. Cada punto cita la ley de donde sale.
import type { CategoryId } from './mock'

export interface Punto { t: string; d: string; ley?: string }

export interface Guia {
  id: CategoryId
  titulo: string
  pregunta: string
  intro: string
  derechos: Punto[]
  pasos: string[]
  llevar: string[]
  cuidado: string[]
  gratis?: string[]
}

export const GUIAS: Guia[] = [
  {
    id: 'laboral',
    titulo: 'Sus derechos en el trabajo',
    pregunta: '¿Lo despidieron o no le pagan lo justo?',
    intro: 'Si trabaja para alguien, la ley le protege aunque no tenga contrato escrito. Lo que ya ganó no se lo pueden quitar.',
    derechos: [
      { t: 'Aguinaldo (décimo tercer mes)', d: 'Un salario extra que se paga en diciembre. Si trabajó menos de un año, le toca la parte proporcional.', ley: 'Ley del Séptimo Día y Décimo Tercer Mes' },
      { t: 'Décimo cuarto mes', d: 'Otro salario extra que se paga en junio, también proporcional al tiempo trabajado.', ley: 'Decreto 135-94' },
      { t: 'Preaviso', d: 'Si lo despiden sin causa, debían avisarle antes o pagarle ese tiempo: de 24 horas (menos de 3 meses trabajados) hasta 2 meses (más de 2 años).', ley: 'Código del Trabajo, art. 116' },
      { t: 'Cesantía', d: 'Si lo despiden sin causa y trabajó más de un año, le corresponde un mes de salario por cada año, hasta 25 meses.', ley: 'Código del Trabajo, art. 120' },
      { t: 'Vacaciones pagadas', d: 'Desde 10 días hábiles al primer año hasta 20 días a partir del cuarto año. Si se va sin tomarlas, se las deben pagar.', ley: 'Código del Trabajo, art. 346' },
      { t: 'Embarazo', d: 'No la pueden despedir por estar embarazada. Durante el embarazo y la lactancia, el patrono necesita permiso previo de la autoridad de trabajo.', ley: 'Código del Trabajo, arts. 144 y 145' },
    ],
    pasos: [
      'No firme renuncia ni finiquito si no está de acuerdo o no entiende lo que dice.',
      'Anote la fecha en que lo despidieron y quién se lo dijo.',
      'Pida en la Secretaría de Trabajo el cálculo de lo que le deben. Es gratis.',
      'Hable con un abogado laboral pronto: el plazo para reclamar un despido es corto.',
    ],
    llevar: ['Su identidad (DNI)', 'Contrato, carné o constancia de trabajo, si tiene', 'Recibos de pago, colillas o capturas de depósitos', 'Mensajes o audios del patrono'],
    cuidado: ['Aunque lo despidan con causa, le deben pagar lo que ya ganó: salario pendiente, vacaciones y décimos proporcionales.', 'Un acuerdo firmado ante la Secretaría de Trabajo es difícil de cambiar después. Léalo bien.'],
    gratis: ['Secretaría de Trabajo y Seguridad Social (cálculo de prestaciones y conciliación)', 'Consultorios jurídicos de las universidades'],
  },
  {
    id: 'familia',
    titulo: 'Sus derechos en la familia',
    pregunta: '¿Pensión, divorcio, custodia o violencia en casa?',
    intro: 'Los hijos tienen derecho a que los dos padres los mantengan. Y nadie tiene derecho a maltratarle en su casa.',
    derechos: [
      { t: 'Pensión alimenticia', d: 'El papá y la mamá deben cubrir comida, casa, ropa, salud y estudio de sus hijos menores, aunque no vivan juntos.', ley: 'Código de Familia' },
      { t: 'Reconocimiento del hijo', d: 'Todo hijo tiene derecho a llevar el apellido de su padre. Si el padre lo niega, el juez puede ordenar una prueba de ADN.', ley: 'Código de Familia' },
      { t: 'Divorcio', d: 'Puede ser de mutuo acuerdo o por una causa que señala la ley, como el maltrato o el abandono.', ley: 'Código de Familia' },
      { t: 'Custodia y visitas', d: 'El juez decide pensando en lo mejor para el niño. El padre que no vive con él tiene derecho a visitarlo.', ley: 'Código de la Niñez y la Adolescencia' },
      { t: 'Violencia doméstica', d: 'Golpes, amenazas, insultos o quitarle el dinero son violencia. Puede denunciar y pedir que el agresor salga de la casa.', ley: 'Ley contra la Violencia Doméstica' },
    ],
    pasos: [
      'Si está en peligro, llame al 911.',
      'Para pedir pensión, junte pruebas de lo que gasta en sus hijos.',
      'La denuncia por violencia se pone en la Policía, el Ministerio Público o un juzgado.',
      'Un abogado de familia le dice qué pedir y ante qué juzgado.',
    ],
    llevar: ['DNI de usted', 'Partida de nacimiento de cada hijo', 'Acta de matrimonio, si están casados', 'Recibos de gastos de los niños (escuela, médico, comida)', 'Datos del trabajo o ingresos de la otra persona'],
    cuidado: ['Un acuerdo de palabra sobre la pensión no se puede cobrar. Pídalo por escrito o ante el juez.', 'No deje de cuidar a sus hijos por un pleito: eso puede usarse en su contra.'],
    gratis: ['Juzgados de Familia', 'Consultorios jurídicos de las universidades', '911 en emergencias'],
  },
  {
    id: 'penal',
    titulo: 'Sus derechos ante la policía y la justicia',
    pregunta: '¿Detuvieron a alguien de su familia o fue víctima de un delito?',
    intro: 'Toda persona es inocente hasta que un juez diga lo contrario. Ser detenido no le quita sus derechos.',
    derechos: [
      { t: 'Ser presentado ante un juez', d: 'Nadie puede estar detenido más de 24 horas sin ser puesto a la orden de la autoridad competente.', ley: 'Constitución, art. 71' },
      { t: 'Detención solo con orden o en flagrancia', d: 'Solo pueden detenerle con orden escrita de autoridad o si lo encuentran cometiendo un delito.', ley: 'Constitución, art. 84' },
      { t: 'No declarar en su contra', d: 'No está obligado a declarar contra usted mismo ni contra su pareja o familiares cercanos.', ley: 'Constitución, art. 88' },
      { t: 'Presunción de inocencia', d: 'Es inocente mientras un juez no haya declarado su responsabilidad.', ley: 'Constitución, art. 89' },
      { t: 'Tener abogado', d: 'Tiene derecho a un abogado desde el primer momento. Si no puede pagarlo, el Estado le da uno gratis.', ley: 'Constitución, art. 82' },
    ],
    pasos: [
      'Si detienen a un familiar, pregunte a qué posta o estación lo llevaron y por qué.',
      'No firme nada sin leerlo y sin abogado.',
      'Si fue víctima, ponga la denuncia en el Ministerio Público o la Policía y pida copia.',
      'Hable con un abogado penal lo antes posible: las primeras horas son importantes.',
    ],
    llevar: ['Nombre completo y DNI de la persona detenida', 'Lugar y hora de la detención', 'Copia de la denuncia o de cualquier papel que le dieron', 'Nombres de testigos'],
    cuidado: ['No pague a nadie que le prometa "sacar" a un detenido sin un proceso legal.', 'Guarde capturas y audios de amenazas o extorsión, pero no negocie solo.'],
    gratis: ['Defensa Pública del Poder Judicial', 'Ministerio Público (denuncias)', '911 en emergencias'],
  },
  {
    id: 'civil',
    titulo: 'Sus derechos con deudas y contratos',
    pregunta: '¿Le deben dinero, o usted debe y lo están presionando?',
    intro: 'Una deuda se cobra con papeles y ante un juez, no con amenazas. Y lo que firma le obliga, por eso hay que leerlo.',
    derechos: [
      { t: 'Nadie va preso por deudas', d: 'No pueden detenerle por deber dinero, salvo que la deuda venga de un delito.', ley: 'Constitución, art. 98' },
      { t: 'Embargo solo con orden de juez', d: 'Un cobrador no puede llevarse sus cosas por su cuenta. Para embargar se necesita una orden judicial.', ley: 'Código Procesal Civil' },
      { t: 'Cobrar lo que le deben', d: 'Si prestó dinero y tiene un papel firmado (pagaré, letra de cambio, cheque o contrato), puede cobrarlo ante el juez.', ley: 'Código de Comercio y Código Civil' },
      { t: 'Contratos', d: 'Un contrato firmado le obliga. Tiene derecho a leerlo completo y a recibir una copia antes de firmar.', ley: 'Código Civil' },
    ],
    pasos: [
      'Junte todo lo que pruebe la deuda: papeles firmados, mensajes y depósitos.',
      'Pida o haga los pagos siempre con recibo.',
      'Si un banco o financiera le acosa, puede quejarse ante la Comisión Nacional de Bancos y Seguros (CNBS).',
      'Un abogado civil le dice si conviene negociar o demandar.',
    ],
    llevar: ['DNI', 'Pagaré, letra de cambio, cheque o contrato', 'Recibos y comprobantes de depósito', 'Mensajes donde se reconoce la deuda'],
    cuidado: ['No firme papeles en blanco ni pagarés sin la cantidad escrita.', 'Las deudas viejas pueden vencer: no deje pasar años para cobrar.'],
    gratis: ['CNBS, protección al usuario financiero', 'Consultorios jurídicos de las universidades'],
  },
  {
    id: 'inmuebles',
    titulo: 'Sus derechos sobre terrenos, casas y herencias',
    pregunta: '¿Va a comprar, le quieren quitar un terreno o heredó algo?',
    intro: 'Un terreno es suyo de verdad cuando tiene escritura inscrita. Antes de pagar, revise los papeles.',
    derechos: [
      { t: 'Escritura inscrita', d: 'La compra de un terreno o casa se hace con escritura ante notario y se inscribe en el Registro de la Propiedad del Instituto de la Propiedad.', ley: 'Ley de Propiedad' },
      { t: 'Herencia sin testamento', d: 'Si alguien muere sin testamento, sus hijos, su pareja o sus padres pueden pedir la declaratoria de herederos ante un juez o un notario.', ley: 'Código Civil' },
      { t: 'Alquiler', d: 'Si alquila, no lo pueden sacar por la fuerza ni cortarle los servicios para que se vaya. El desalojo lo ordena un juez.', ley: 'Ley de Inquilinato' },
      { t: 'Invasión de su terreno', d: 'Meterse en un terreno ajeno es un delito (usurpación). Puede denunciarlo.', ley: 'Código Penal' },
    ],
    pasos: [
      'Antes de comprar, pida en el Instituto de la Propiedad una constancia de quién es el dueño.',
      'No entregue el dinero completo sin escritura firmada ante notario.',
      'Si invadieron su terreno, ponga la denuncia y guarde fotos con fecha.',
      'Para una herencia, junte la partida de defunción y las de nacimiento de los herederos.',
    ],
    llevar: ['DNI', 'Escritura o cualquier documento del terreno', 'Plano o recibos del pago de bienes inmuebles', 'Partida de defunción, si es herencia', 'Contrato y recibos de alquiler'],
    cuidado: ['Un "documento privado" o una carta de venta no le hace dueño ante la ley.', 'Desconfíe de precios muy bajos y de vendedores con prisa.'],
    gratis: ['Instituto de la Propiedad (consultas de registro)', 'Consultorios jurídicos de las universidades'],
  },
  {
    id: 'tramites',
    titulo: 'Sus trámites y documentos',
    pregunta: '¿Partida, identidad, pasaporte, poderes o firmas?',
    intro: 'Muchos trámites los puede hacer usted mismo. Un abogado o notario ayuda cuando hay errores o se necesita dar fe.',
    derechos: [
      { t: 'Partida y DNI', d: 'El Registro Nacional de las Personas (RNP) emite la partida de nacimiento y el DNI, y corrige errores en nombres o fechas.', ley: 'Ley del Registro Nacional de las Personas' },
      { t: 'Pasaporte', d: 'Lo tramita el Instituto Nacional de Migración con su DNI vigente.', ley: 'Ley de Migración y Extranjería' },
      { t: 'Poderes y autenticas', d: 'Un notario hace poderes para que otra persona actúe por usted y autentica firmas o copias.', ley: 'Código del Notariado' },
      { t: 'Apostilla', d: 'Para que un documento hondureño valga en otro país, se apostilla en la Secretaría de Relaciones Exteriores.', ley: 'Convenio de La Haya' },
    ],
    pasos: [
      'Revise en la página de la institución qué papeles piden antes de ir.',
      'Lleve siempre su DNI y copias.',
      'Si su partida tiene un error, pida la corrección en el RNP.',
      'Busque un notario cuando necesite un poder, una autentica o una escritura.',
    ],
    llevar: ['DNI', 'El documento con el error o que necesita tramitar', 'Copias'],
    cuidado: ['No pague a "tramitadores" en la calle: use solo las oficinas oficiales.'],
    gratis: ['Registro Nacional de las Personas (RNP)', 'Instituto Nacional de Migración'],
  },
  {
    id: 'mercantil',
    titulo: 'Sus derechos como emprendedor',
    pregunta: '¿Quiere formalizar su negocio o tiene un problema con un socio?',
    intro: 'Un negocio formal puede facturar, pedir créditos y crecer con menos riesgos.',
    derechos: [
      { t: 'RTN y facturas', d: 'Con el RTN del SAR puede emitir facturas autorizadas y cumplir con los impuestos.', ley: 'Código Tributario' },
      { t: 'Permiso de operación', d: 'La municipalidad da el permiso para que su negocio funcione en un local.', ley: 'Ley de Municipalidades' },
      { t: 'Registro mercantil', d: 'Un comerciante individual o una sociedad se inscribe en el Registro Mercantil.', ley: 'Código de Comercio' },
      { t: 'Su marca', d: 'Puede registrar el nombre y logo de su negocio para que nadie más los use.', ley: 'Ley de Propiedad Industrial' },
    ],
    pasos: [
      'Saque su RTN en el SAR.',
      'Pida el permiso de operación en su municipalidad.',
      'Si va a tener socios, pongan los acuerdos por escrito desde el inicio.',
      'Un abogado mercantil le ayuda a elegir la forma de empresa que le conviene.',
    ],
    llevar: ['DNI', 'RTN, si ya tiene', 'Dirección y descripción del negocio', 'Acuerdos con socios o proveedores'],
    cuidado: ['Un socio sin contrato escrito es un riesgo para los dos.'],
    gratis: ['SAR (orientación tributaria)', 'Cámaras de comercio locales'],
  },
]

export const guiaDe = (id: string) => GUIAS.find((g) => g.id === id)

export const AVISO_LEGAL = 'Información general para orientarle. No sustituye la consulta con un abogado y las leyes pueden cambiar.'

// Qué puede querer lograr la persona, según el tema (para el resumen de la cita).
export const METAS: Record<CategoryId, string[]> = {
  laboral: ['Que me paguen lo que me deben', 'Volver a mi trabajo', 'Saber cuánto me toca', 'Que paren el acoso'],
  familia: ['Pedir pensión para mis hijos', 'Divorciarme', 'Ver o tener a mis hijos', 'Protegerme de violencia'],
  penal: ['Defender a un detenido', 'Poner una denuncia', 'Saber qué hacer en una audiencia', 'Protegerme de amenazas'],
  civil: ['Cobrar una deuda', 'Arreglar una deuda que tengo', 'Revisar un contrato', 'Reclamar un daño'],
  inmuebles: ['Comprar o vender seguro', 'Recuperar mi terreno', 'Arreglar una herencia', 'Resolver un alquiler'],
  tramites: ['Corregir un documento', 'Hacer un poder', 'Autenticar firmas o copias', 'Saber qué papeles necesito'],
  mercantil: ['Formalizar mi negocio', 'Resolver un problema con un socio', 'Registrar mi marca', 'Revisar un contrato'],
}
