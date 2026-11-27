/**
 * Next Legal · recibe los registros de la web, los guarda en una hoja de Google y envía
 * (1) el correo de bienvenida a la persona y (2) un aviso al equipo. Gratis, sin servidor propio.
 * Instrucciones: apps-script/LEEME.md
 */
const HOJA = 'Registros'
const BASE_FOLIO = 327            // igual que WAITLIST_BASE en la web
const MAX_CORREOS_POR_DIA = 80    // tope de seguridad (el límite gratis de Gmail es 100)
const WEB = 'https://nextlegalhn.github.io'
// Fuente única: la web lee esta fecha (GET) y el correo la usa, así los días siempre coinciden.
const LANZAMIENTO = new Date('2026-12-10T00:00:00-06:00')   // medianoche del 10 de diciembre (día del Tanque)

function doPost(e) {
  const lock = LockService.getScriptLock()
  lock.waitLock(20000)
  try {
    const d = JSON.parse(e.postData.contents)
    const nombre = String(d.name || '').trim().replace(/\s+/g, ' ').slice(0, 80)
    const correo = String(d.email || '').trim().toLowerCase().slice(0, 120)
    const rol = d.role === 'abogado' ? 'abogado' : 'cliente'
    if (nombre.length < 3) return json({ status: 'nombre' })
    const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo)

    const ss = SpreadsheetApp.openById('17UqY9dDoXSstbx9UaCM739OvvlJXDQIl6SPihRLRuF8')
    const hoja = ss.getSheetByName(HOJA) || ss.insertSheet(HOJA)
    if (hoja.getLastRow() === 0) hoja.appendRow(['Folio', 'Fecha', 'Nombre', 'Correo', 'Teléfono', 'Tipo', 'Necesidad', 'Vía', 'Correo enviado'])

    // Un mismo correo y tipo no se registra ni se escribe dos veces.
    const filas = hoja.getLastRow() > 1 ? hoja.getRange(2, 1, hoja.getLastRow() - 1, 9).getValues() : []
    const previo = correoValido ? filas.find(f => String(f[3]).toLowerCase() === correo && f[5] === rol) : null
    if (previo) return json({ status: 'repetido', folio: String(previo[0]), count: BASE_FOLIO + filas.length })

    const folio = String(BASE_FOLIO + filas.length + 1).padStart(4, '0')
    const hoy = Utilities.formatDate(new Date(), 'America/Tegucigalpa', 'yyyy-MM-dd')
    const enviadosHoy = filas.filter(f => String(f[1]).slice(0, 10) === hoy && f[8] === 'sí').length
    let enviado = 'no'
    if (correoValido && enviadosHoy < MAX_CORREOS_POR_DIA) {
      MailApp.sendEmail({ to: correo, subject: nombre.split(' ')[0] + ', su lugar en Next Legal está apartado (N.º ' + folio + ')', htmlBody: correoBienvenida(nombre, rol, folio), name: 'Next Legal' })
      enviado = 'sí'
    }
    hoja.appendRow([folio, Utilities.formatDate(new Date(), 'America/Tegucigalpa', "yyyy-MM-dd HH:mm"), nombre, correo, String(d.phone || '').slice(0, 20), rol, String(d.need || '').slice(0, 200), d.via === 'whatsapp' ? 'whatsapp' : 'correo', enviado])

    // Aviso al equipo (a la cuenta que publicó el script).
    MailApp.sendEmail(Session.getEffectiveUser().getEmail(), 'Nuevo registro N.º ' + folio + ': ' + nombre + ' (' + rol + ')', nombre + '\n' + correo + '\n' + rol + (d.need ? '\nInterés: ' + d.need : '') + '\n\nHoja: ' + ss.getUrl())
    return json({ status: 'ok', folio: folio, count: BASE_FOLIO + filas.length + 1 })
  } catch (err) {
    return json({ status: 'error' })
  } finally {
    lock.releaseLock()
  }
}

// GET: contador y fecha de lanzamiento para la web (una sola fuente de verdad, igual a la de los correos).
function doGet() {
  const hoja = SpreadsheetApp.openById('17UqY9dDoXSstbx9UaCM739OvvlJXDQIl6SPihRLRuF8').getSheetByName(HOJA)
  const filas = hoja ? Math.max(0, hoja.getLastRow() - 1) : 0
  return json({ count: BASE_FOLIO + filas, launch: LANZAMIENTO.toISOString() })
}
function json(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON) }
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

function correoBienvenida(nombre, rol, folio) {
  const dias = Math.max(0, Math.floor((LANZAMIENTO - new Date()) / 86400000))
  const abierto = new Date() >= LANZAMIENTO
  const linea = abierto
    ? (rol === 'abogado' ? 'Ya puede completar su perfil profesional y empezar a recibir clientes.' : 'Ya puede buscar abogado, comparar tarifas y agendar su consulta.')
    : rol === 'abogado'
      ? 'Prepararemos su perfil profesional para que reciba clientes desde el primer día.'
      : 'El día del lanzamiento podrá buscar abogado, comparar tarifas y agendar su consulta.'
  return '<div style="background:#f2f4f8;padding:24px 12px;font-family:Arial,Helvetica,sans-serif">'
    + '<table role="presentation" width="600" style="max-width:600px;width:100%;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden" cellpadding="0" cellspacing="0">'
    + '<tr><td style="background:#0e1f47;padding:30px 34px"><img src="' + WEB + '/email/nextlegal-logo-blanco.png" width="170" alt="Next Legal" style="display:block;border:0">'
    + '<p style="margin:22px 0 6px;font-size:26px;line-height:1.15;font-weight:800;color:#fff">Le damos la bienvenida a Next Legal, ' + esc(nombre.split(' ')[0]) + '.</p>'
    + '<p style="margin:0;font-size:15px;color:#c5d2f0">Su lugar está apartado.</p></td></tr>'
    + '<tr><td style="padding:28px 34px;color:#0e1f47">'
    + '<p style="margin:0 0 6px;font-size:13px;color:#5a6680">Su número de registro</p>'
    + '<p style="margin:0 0 18px;font-size:34px;font-weight:800;color:#1e5bff;letter-spacing:.06em">N.º ' + folio + '</p>'
    + '<p style="margin:0 0 14px;font-size:15px;line-height:1.55">' + linea + '</p>'
    + (abierto ? '' : '<p style="margin:0 0 22px;font-size:15px;line-height:1.55">Faltan <b>' + dias + ' días</b> para el lanzamiento. Le avisaremos por este correo.</p>')
    + '<a href="' + WEB + (abierto ? '/entrar' : '/') + '" style="display:inline-block;background:#1e5bff;color:#fff;text-decoration:none;font-weight:800;padding:13px 22px;border-radius:10px">' + (abierto ? 'Entrar a Next Legal' : 'Conocer Next Legal') + '</a>'
    + '<p style="margin:26px 0 0;font-size:13px;color:#5a6680">Síganos en Instagram: <a href="https://www.instagram.com/nextlegalhn/" style="color:#1e5bff">@nextlegalhn</a></p>'
    + '</td></tr></table></div>'
}
