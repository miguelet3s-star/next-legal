import { describe, expect, it } from 'vitest'
import { abogadosPara, calcularDespido, comprender, datosDe } from './contexto'
import { lawyers } from '../data/mock'

// El mismo tema, visto desde cada lado: la situación tiene que ser la del que escribe.
const CASOS: [string, string][] = [
  ['me despidieron sin aguinaldo', 'despido'],
  ['me corrieron del trabajo y no me quieren pagar nada', 'despido'],
  ['kiero despedir a mi empleada que no llega', 'patrono'],
  ['tengo un empleado y quiero saber cuanto le tengo que pagar si lo despido', 'patrono'],
  ['no me an pagado el aguinaldo', 'decimos'],
  ['estoy embarazada y me despidieron', 'embarazo'],
  ['quiero renunciar que me toca', 'renuncia'],
  ['mi jefe me grita y me humilla', 'acoso'],
  ['el papa de mi hijo no le da nada', 'pedir-pension'],
  ['me estan pidiendo pension y no tengo trabajo', 'me-piden-pension'],
  ['quiero bajar la pension que pago', 'me-piden-pension'],
  ['mi marido me pega', 'violencia'],
  ['me denuncio por violencia mi mujer', 'me-denunciaron-violencia'],
  ['no me deja ver a mis hijos la mama', 'visitas'],
  ['detuvieron a mi hermano anoche', 'familiar-detenido'],
  ['agarraron a mi hijo los chepos', 'familiar-detenido'],
  ['me citaron de la fiscalia', 'me-acusan'],
  ['me acusan de robo y yo no fui', 'me-acusan'],
  ['me robaron el celular en el bus', 'robo'],
  ['me estan cobrando renta los mareros', 'extorsion'],
  ['le preste 20 mil a un amigo y no me paga', 'me-deben'],
  ['le debo al banco y me llaman a cada rato', 'yo-debo'],
  ['me llego un papel del juzgado que me demandaron', 'demanda-embargo'],
  ['me choco un carro y no quiere pagar', 'choque'],
  ['se metieron en mi terreno', 'invasion'],
  ['murio mi papa y mis hermanos no quieren repartir', 'herencia'],
  ['el casero me quiere sacar y me corto el agua', 'inquilino'],
  ['mi inquilino no me paga el alquiler', 'casero'],
  ['quiero comprar un terreno', 'comprar'],
  ['mi nombre esta mal escrito en la partida', 'corregir'],
  ['estoy en estados unidos y necesito que mi mama firme por mi', 'poder'],
  ['quiero abrir una pulperia', 'negocio'],
  ['mi socio se quedo con las ganancias', 'socio'],
  ['mi patron no me quiere pagar las vacaciones', 'vacaciones'],
  ['quiero quitarle los hijos a mi ex', 'custodia'],
  ['me quiero casar', 'matrimonio'],
  ['la policia se llevo a mi esposo sin orden', 'familiar-detenido'],
  ['me hackearon el whatsapp y piden dinero', 'estafa'],
  ['me vendieron un terreno que ya estaba vendido', 'doble-venta'],
  ['el dueño del cuarto me saco mis cosas', 'inquilino'],
  ['necesito la partida de mi hijo', 'dni-partida'],
  ['me deben 3 quincenas', 'salario'],
  ['quiero que el papa de mi hijo le de el apellido', 'reconocer'],
]

describe('comprender: quién es la persona en el caso', () => {
  it.each(CASOS)('«%s» → %s', (texto, id) => {
    expect(comprender(texto).situacion?.id).toBe(id)
  })

  it('siempre ofrece otras lecturas para corregir', () => {
    const c = comprender('me despidieron')
    expect(c.otras.length).toBeGreaterThan(0)
    expect(c.otras.every((s) => s.id !== 'despido')).toBe(true)
  })

  it('respeta la situación que la persona eligió', () => {
    expect(comprender('me despidieron', 'patrono').situacion?.id).toBe('patrono')
  })
})

describe('comprender: qué pide y si es urgente', () => {
  it('cuánto le toca', () => expect(comprender('me despidieron cuanto me toca').pide).toBe('cuanto'))
  it('si es legal', () => expect(comprender('me pueden quitar el sueldo por llegar tarde').pide).toBe('legal'))
  it('qué hacer', () => expect(comprender('detuvieron a mi hermano que hago').pide).toBe('pasos'))
  it('costo', () => expect(comprender('me despidieron pero no tengo dinero para abogado').pide).toBe('costo'))
  it('violencia es urgente', () => expect(comprender('mi esposo me pega').urgente).toBe(true))
  it('un despido no es urgente', () => expect(comprender('me despidieron').urgente).toBe(false))
  it('un choque es urgente solo si es ahora', () => {
    expect(comprender('me chocaron el mes pasado').urgente).toBe(false)
    expect(comprender('me acaban de chocar ahorita hay sangre').urgente).toBe(true)
  })
})

describe('datos y cálculo', () => {
  it('saca tiempo trabajado, salario y hace cuánto', () => {
    const d = datosDe('trabaje 3 años en la maquila ganaba 9,500 y me despidieron hace 2 semanas')
    expect(d).toEqual({ meses: 36, salario: 9500, haceDias: 14 })
  })
  it('entiende "10 mil a la quincena"', () => expect(datosDe('me pagaban 10 mil a la quincena').salario).toBe(20000))
  it('preaviso y cesantía', () => {
    expect(calcularDespido(36, 9000)).toEqual({ preavisoDias: 60, cesantiaDias: 90, monto: 45000 })
    expect(calcularDespido(4)).toEqual({ preavisoDias: 7, cesantiaDias: 10, monto: undefined })
  })
  it('lo calcula solo para un despido con tiempo trabajado', () => {
    expect(comprender('me despidieron despues de 2 años de trabajar, ganaba 12 mil').calculo?.monto).toBe(36000)
    expect(comprender('me despidieron').calculo).toBeUndefined()
  })
})

describe('abogadosPara: la lista responde a lo que escribió', () => {
  it('lee el texto aunque venga con el tema elegido', () => {
    const r = abogadosPara('me acosa mi jefe', lawyers, 'laboral')
    expect(r.ctx?.situacion?.id).toBe('acoso')
    expect(r.lista[0].razon).toBe('Acoso laboral')
  })
  it('pone primero al que atiende justo la situación', () => {
    expect(abogadosPara('murio mi papa y no dejo testamento', lawyers).lista[0].lawyer.specialties).toContain('Compra y venta de terrenos')
    expect(abogadosPara('quiero divorciarme', lawyers).lista[0].razon).toMatch(/Divorcio/)
  })
  it('una extorsión trae abogados penales aunque no se nombre el tema', () => {
    const r = abogadosPara('me mandan mensajes que me van a matar si no pago', lawyers)
    expect(r.cat).toBe('penal')
    expect(r.lista.length).toBeGreaterThan(0)
  })
})
