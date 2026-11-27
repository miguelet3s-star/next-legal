import { describe, expect, it } from 'vitest'
import { lawyers } from '../data/mock'
import { buscarAbogados, entender } from './indexador'

// Frases como las escribiría la gente: sin tildes, con faltas, con habla hondureña.
const CASOS: [string, string][] = [
  ['me despidieron sin aguinaldo', 'laboral'],
  ['ME DESPIDIERON SIN AGINALDO', 'laboral'],
  ['me corrieron del trabajo y no me pagaron', 'laboral'],
  ['me dezpidieron y no me dieron mis prestasiones', 'laboral'],
  ['el patron no me quiere pagar el desimo', 'laboral'],
  ['trabajo en una maquila y no me pagan las oras extras', 'laboral'],
  ['no me dieron bacasiones', 'laboral'],
  ['me echaron de la chamba', 'laboral'],
  ['quiero mi liquidasion', 'laboral'],
  ['el papa del niño no da pencion', 'familia'],
  ['el papá de mi hijo no me ayuda con nada', 'familia'],
  ['quiero divorsiarme de mi esposo', 'familia'],
  ['mi marido me pega', 'familia'],
  ['no me deja ver a mis hijos', 'familia'],
  ['quiero que reconozca a mi bebe', 'familia'],
  ['los chepos se llevaron a mi hijo a la posta', 'penal'],
  ['capturaron a mi hermano', 'penal'],
  ['me estan extorsionando', 'penal'],
  ['me cobran renta los mareros', 'penal'],
  ['me acusan de robo', 'penal'],
  ['me robaron el selular', 'penal'],
  ['me estafaron por facebook', 'penal'],
  ['un amigo me debe dinero y no me quiere pagar', 'civil'],
  ['le preste pisto a mi cuñado', 'civil'],
  ['me chocaron el carro', 'civil'],
  ['el banco me quiere embargar', 'civil'],
  ['me kieren kitar el terreno', 'inmuebles'],
  ['se metieron a mi terreno', 'inmuebles'],
  ['mi papa murio y dejo una casa, como hago con la herensia', 'inmuebles'],
  ['el inquilino no me paga el alquiler', 'inmuebles'],
  ['el casero me quiere sacar de la casa', 'inmuebles'],
  ['no tengo escritura de mi lote', 'inmuebles'],
  ['mi partida de nasimiento tiene mal mi nombre', 'tramites'],
  ['nesesito una carta poder', 'tramites'],
  ['quiero abrir una pulperia', 'mercantil'],
  ['quiero formalizar mi negocio', 'mercantil'],
]

describe('indexador de casos', () => {
  it.each(CASOS)('«%s» → %s', (texto, cat) => {
    expect(entender(texto).cat).toBe(cat)
  })

  it('dice qué entendió en palabras sencillas', () => {
    expect(entender('me despidieron sin aguinaldo').temas).toEqual(['despido', 'aguinaldo'])
  })

  it('no inventa un tema cuando no hay pistas', () => {
    expect(entender('hola buenas tardes').cat).toBeNull()
    expect(entender('').cat).toBeNull()
  })

  it('"casar" no se confunde con "casa"', () => {
    expect(entender('me quiero casar').cat).toBe('familia')
  })

  it('reconoce la ciudad y pone primero a los abogados de ahí', () => {
    const r = buscarAbogados('me despidieron en san pedro', lawyers)
    expect(r.entendido.ciudad).toBe('San Pedro Sula')
    expect(r.lista.every((l) => l.category === 'laboral')).toBe(true)
  })

  it('los temas sin abogados propios se atienden con los de civil', () => {
    const r = buscarAbogados('me quieren quitar el terreno', lawyers)
    expect(r.entendido.cat).toBe('inmuebles')
    expect(r.lista.length).toBeGreaterThan(0)
    expect(r.lista[0].specialties.join(' ')).toMatch(/terreno/i)
  })

  it('busca por nombre si no hay tema', () => {
    expect(buscarAbogados('andrea', lawyers).lista[0].name).toBe('Andrea Castillo')
  })
})
