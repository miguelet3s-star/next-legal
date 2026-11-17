import { asset } from '../lib/asset'

/** Personas del equipo que no figuran como abogados: su rol clave en Next Legal. */
export interface Miembro {
  name: string
  role: string
  /** Una línea sobre lo que hace por las personas que usan Next Legal. */
  does: string
  photo?: string
}

export const equipo: Miembro[] = [
  { name: 'Miguel Reyes', role: 'Desarrollador de la app', does: 'Programó la app junto al equipo.', photo: asset('/img/equipo/miguel-reyes.jpg') },
  { name: 'Andrés Mora', role: 'Programador de la app', does: 'Programó la app junto al equipo.', photo: asset('/img/equipo/andres-mora.jpg') },
  { name: 'Fernanda Rodas', role: 'Relaciones Públicas', does: 'Se encarga de la comunicación y la imagen de Next Legal.' },
  { name: 'Marcela Mejía', role: 'Asesora de Alianzas', does: 'Se encarga de acercar a Next Legal con otras instituciones.', photo: asset('/img/equipo/marcela-mejia.jpg') },
]

/** Enlaces públicos de Next Legal (los mismos que llevan los QR de acrílicos, flyer y video). */
export const ENLACES = {
  instagram: 'https://www.instagram.com/nextlegalhn/',
  instagramUsuario: '@nextlegalhn',
  encuesta: 'https://forms.gle/wK3WDjRJYFCfWh4z8',
}

/** Abogados del equipo fundador: van primero en la web. */
export const ABOGADOS_EQUIPO = ['javier-sanchez', 'kenneth-veroy', 'megan-martell']
