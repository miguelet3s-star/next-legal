// Manual de demostración (uso interno): accesos + guía paso a paso de lo que se muestra al público.
// Antes: node scripts/pitch/capturas.mjs && node scripts/pitch/capturas-manual.mjs (con la app corriendo).
// Salida: ../marca/documentos/Next-Legal-Manual-de-Demostracion.pdf
import { readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import puppeteer from 'puppeteer-core'
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..')
const f = (p) => pathToFileURL(join(ROOT, p)).href
const cap = (n) => pathToFileURL(join(tmpdir(), 'nl-pitch', n + '.png')).href
const qr = (n) => readFileSync(join(ROOT, `../marca/stand/qr-${n}.svg`), 'utf8')
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const CSS = `
@font-face{font-family:M;font-weight:400;src:url(${f('../marca/identidad/manrope-latin-500-normal.woff')})}
@font-face{font-family:M;font-weight:700;src:url(${f('../marca/identidad/manrope-latin-700-normal.woff')})}
@font-face{font-family:M;font-weight:800;src:url(${f('../marca/identidad/manrope-latin-800-normal.woff')})}
@page{size:1920px 1080px;margin:0}*{box-sizing:border-box;margin:0;padding:0}
body{font-family:M,sans-serif;color:#0e1f47}
.s{width:1920px;height:1080px;position:relative;overflow:hidden;page-break-after:always;padding:64px 100px;background:#fff}.s:last-child{page-break-after:auto}
.osc{background:radial-gradient(ellipse at 70% 30%,#17378c 0%,#0e1f47 58%,#0a1736 100%);color:#fff}
.k{font-size:23px;font-weight:800;letter-spacing:.2em;text-transform:uppercase;color:#0e7f99}.osc .k{color:#5fd4ee}
h2{font-size:62px;line-height:1.05;font-weight:800;letter-spacing:-.015em;margin-top:8px}h2 em{font-style:normal;color:#1e5bff}.osc h2 em{color:#5fd4ee}
.n{display:inline-grid;place-items:center;width:70px;height:70px;border-radius:50%;background:linear-gradient(135deg,#1e5bff,#17b3d6);color:#fff;font-size:38px;font-weight:800;margin-right:18px;vertical-align:middle}
.pie{position:absolute;left:100px;bottom:28px;font-size:19px;font-weight:700;color:#8a96b4;letter-spacing:.08em}.pg{position:absolute;right:100px;bottom:28px;font-size:20px;font-weight:700;color:#8a96b4}
.uso{position:absolute;right:100px;top:70px;padding:8px 20px;border:2px solid #e5484d;color:#e5484d;border-radius:99px;font-weight:800;font-size:21px;letter-spacing:.08em}
.tx{display:grid;grid-template-columns:1fr 1fr;gap:30px;margin-top:16px}
.box{border-radius:20px;padding:16px 28px;font-size:23px;line-height:1.35}
.mos{background:#f4f7ff;border:2px solid #cfdcff}.dec{background:#0e1f47;color:#fff}
.box h4{font-size:20px;letter-spacing:.16em;text-transform:uppercase;margin-bottom:8px;color:#0e7f99}.dec h4{color:#5fd4ee}
.box ul{list-style:none}.box li{padding-left:30px;position:relative;margin-bottom:6px}.box li::before{content:'›';position:absolute;left:6px;color:#1e5bff;font-weight:800}
.fl{display:flex;gap:34px;margin-top:20px;justify-content:center;align-items:flex-start}
.ph{width:300px}.ph .c{border:10px solid #0e1f47;border-radius:38px;overflow:hidden;height:440px;background:#fff}.ph img{width:100%;display:block}
.ph p{margin-top:12px;font-size:24px;font-weight:800;text-align:center;line-height:1.15}.ph small{display:block;font-weight:400;font-size:20px;color:#4b5877;margin-top:3px}
.pc .c{border:9px solid #0e1f47;border-radius:18px;overflow:hidden;background:#fff}.pc img{width:100%;display:block}
.pc p{margin-top:12px;font-size:24px;font-weight:800;text-align:center}.pc small{display:block;font-weight:400;font-size:20px;color:#4b5877;margin-top:3px}
.dos{display:grid;grid-template-columns:1fr 1fr;gap:40px;margin-top:30px}
.card{background:#f4f7ff;border:2px solid #cfdcff;border-radius:28px;padding:32px 44px}.card h3{font-size:44px;font-weight:800}.card h3 small{display:block;font-size:22px;color:#0e7f99;letter-spacing:.14em;text-transform:uppercase;margin-bottom:4px}
.fila{margin-top:16px;font-size:23px;color:#4b5877}.fila b{display:block;margin-top:4px;font-size:33px;color:#0e1f47;background:#fff;border:2px solid #dbe5ff;border-radius:14px;padding:9px 20px;font-family:ui-monospace,Menlo,monospace}
.card p{margin-top:16px;font-size:23px;line-height:1.4;color:#4b5877}
.pasos{display:flex;gap:24px;margin-top:28px}.pasos div{flex:1;background:#0e1f47;color:#fff;border-radius:22px;padding:18px 24px;font-size:23px;line-height:1.25}.pasos b{display:block;font-size:34px;color:#5fd4ee;margin-bottom:4px}
.tres{display:grid;grid-template-columns:repeat(3,1fr);gap:34px;margin-top:34px}.tres .box{padding:30px 34px}.tres b{display:block;font-size:38px;margin:14px 0 8px;line-height:1.1}
.q{margin-top:26px;font-size:29px;line-height:1.45;border-left:8px solid #17b3d6;padding:10px 0 10px 28px;color:#0e1f47}
.sync{display:grid;grid-template-columns:1.25fr .15fr .75fr;gap:20px;align-items:center;margin-top:30px}.ar{font-size:70px;color:#1e5bff;text-align:center;font-weight:800}
.cie{display:grid;grid-template-columns:1fr 1fr;gap:60px;align-items:center;margin-top:30px}.cie img.es{width:100%;border:9px solid #fff;border-radius:20px}
.qrs{display:flex;gap:28px;margin-top:24px}.qq{text-align:center;font-size:23px;font-weight:700}.qq div{width:215px;height:215px;background:#fff;border-radius:20px;padding:10px;margin-bottom:10px}.qq svg{width:100%;height:100%;display:block}
`
const NAME = 'MANUAL DE DEMOSTRACIÓN · NEXT LEGAL'
const slide = (cls, n, body) => `<section class="s ${cls}">${body}<span class="pie">${NAME}</span><span class="pg">${n}</span></section>`
const ph = (i, t, sm = '') => `<div class="ph"><div class="c"><img src="${cap(i)}"></div><p>${t}${sm ? `<small>${sm}</small>` : ''}</p></div>`
const pc = (i, t, sm = '', w = 560, h = 0) => `<div class="pc" style="width:${w}px"><div class="c" ${h ? `style="height:${h}px"` : ''}><img src="${cap(i)}"></div><p>${t}${sm ? `<small>${sm}</small>` : ''}</p></div>`
const tx = (mos, dec) => `<div class="tx"><div class="box mos"><h4>Qué mostrar</h4><ul>${mos.map((x) => `<li>${x}</li>`).join('')}</ul></div><div class="box dec"><h4>Qué decir</h4><p>${dec}</p></div></div>`
const head = (k, n, t) => `<p class="k">${k}</p><h2>${n ? `<span class="n">${n}</span>` : ''}${t}</h2>`

const S = []
S.push(slide('', 1, `<span class="uso">USO INTERNO · NO COMPARTIR</span><p class="k">Next Legal</p><h2>Manual de <em>demostración</em></h2><p style="font-size:28px;color:#4b5877;margin-top:14px;max-width:1500px;line-height:1.4">Con estas dos cuentas se abre la plataforma completa para mostrar el flujo real. Cualquier otro usuario solo ve la pantalla de espera. Duración sugerida: 5 minutos.</p>
<div class="dos"><div class="card"><h3><small>Cuenta 1</small>Cliente</h3><div class="fila">Correo<b>cliente@nextlegal.hn</b></div><div class="fila">Contraseña<b>NextLegal2026</b></div><p>Entra como <b>Juan Pérez</b>: busca abogado, agenda y sigue sus casos desde el celular.</p></div><div class="card"><h3><small>Cuenta 2</small>Abogado</h3><div class="fila">Correo<b>abogado@nextlegal.hn</b></div><div class="fila">Contraseña<b>NextLegal2026</b></div><p>Entra como <b>Andrea Castillo</b>: despacho con agenda, expedientes, clientes e ingresos.</p></div></div>
<div class="pasos"><div><b>1</b>Abrir nextlegalhn.github.io/entrar</div><div><b>2</b>Elegir Cliente o Abogado</div><div><b>3</b>Escribir correo y contraseña</div><div><b>4</b>Pulsar «Iniciar sesión»</div></div>`))
S.push(slide('', 2, `${head('Antes de empezar', '', 'Next Legal en <em>30 segundos</em>')}
<div class="tres"><div class="box mos"><span class="n">1</span><b>Cuente su problema</b>En palabras sencillas. Sin términos legales.</div><div class="box mos"><span class="n">2</span><b>Elija a su abogado</b>Verificado, con tarifa clara desde el inicio.</div><div class="box mos"><span class="n">3</span><b>Agende y siga su caso</b>En línea o presencial, y cada avance a la vista.</div></div>
<p class="q"><b>Guion de apertura:</b> «Hoy buscar un abogado es lento y da desconfianza: no sabe a quién acudir ni cuánto va a costar. Next Legal lo resuelve en tres toques. Se lo muestro.»</p>
<div class="tx" style="margin-top:34px"><div class="box mos"><h4>Preparación</h4><ul><li>Abrir la página en el <b>celular</b>: es donde se ve mejor.</li><li>Iniciar sesión antes con la cuenta de <b>cliente</b>.</li><li>Tener la cuenta de abogado lista en la computadora.</li></ul></div><div class="box mos"><h4>Orden recomendado</h4><ul><li>Cliente: inicio, búsqueda, perfil, agendar, seguir el caso.</li><li>Abogado: su día, el caso, registrar un avance.</li><li>Cierre: el avance aparece solo en el celular del cliente.</li></ul></div></div>`))
S.push(slide('', 3, `${head('Cliente · pasos 1 y 2', '1', 'Cuente su problema y <em>encuentre abogado</em>')}${tx(['Tocar un problema frecuente o escribirlo: «Me despidieron».', 'Filtrar por tema y por atención en línea o presencial.', 'Cada abogado muestra tarifa, calificación y cuándo tiene hora libre.'], '«No necesita saber de leyes. Cuenta su problema y la plataforma le muestra quién lo puede ayudar, con el precio a la vista.»')}<div class="fl">${ph('cli-inicio', 'Inicio', 'Un buscador y temas claros')}${ph('cli-buscar', 'Búsqueda', 'Tarifa y hora libre de cada abogado')}</div>`))
S.push(slide('', 4, `${head('Cliente · paso 3', '2', 'Conozca a su abogado y <em>agende en un minuto</em>')}${tx(['Perfil: verificado, con número de colegiación y su área.', '«Le ayuda en»: situaciones en palabras sencillas.', 'Agendar: elegir en línea o presencial y contar el caso en pocas palabras.'], '«Antes de pagar nada ya sabe quién es, qué experiencia tiene y cuánto cuesta la consulta.»')}<div class="fl">${ph('cli-abogado', 'Perfil verificado', 'Experiencia, tarifa y temas')}${ph('cli-ag1', 'Cómo prefiere la consulta', 'En línea o presencial')}${ph('cli-ag2', 'Día y hora', 'Solo se ven horas libres')}</div>`))
S.push(slide('', 5, `${head('Cliente · paso 4', '3', 'Resumen, pago y <em>consulta confirmada</em>')}${tx(['Resumen con fecha, hora y todo lo que va a pagar.', 'Pago seguro dentro de la plataforma (en el prototipo es de muestra).', 'Confirmación al instante y acceso a sus pagos.'], '«El precio es el que ve desde el inicio, sin sorpresas. Y queda todo registrado.»')}<div class="fl">${ph('cli-ag3', 'Resumen', 'Lo que va a pagar')}${ph('cli-ag5', 'Consulta agendada', 'Confirmación al instante')}${ph('cli-pagos', 'Pagos', 'Cada cobro, con su detalle')}</div>`))
S.push(slide('', 6, `${head('Cliente · paso 5', '4', 'Siga su caso <em>sin llamar a nadie</em>')}${tx(['Mis casos: la ruta con 4 etapas (abierto, en revisión, en trámite, resuelto).', 'Lo que sigue en su caso y los avances de su abogado.', 'Documentos y mensajes con su abogado en un solo lugar.'], '«Cada avance que registra su abogado aparece aquí. No tiene que llamar ni ir a preguntar.»')}<div class="fl">${ph('cli-casos', 'Mis casos', 'Etapa de cada caso')}${ph('cli-caso', 'Detalle del caso', 'Avances y lo que sigue')}${ph('cli-docs', 'Documentos', 'Todo en un solo lugar')}${ph('cli-msj', 'Mensajes', 'Hablar con su abogado')}</div>`))
S.push(slide('', 7, `${head('Abogado · pasos 5 y 6', '5', 'Su despacho, <em>en un solo lugar</em>')}${tx(['Hoy: citas del día, avisos y lo pendiente.', 'Agenda: las consultas que los clientes agendan llegan solas.', 'Cuenta de abogado: andrea (abogado@nextlegal.hn).'], '«El abogado deja de manejar agenda, cobros y expedientes en cuadernos y chats. Todo está aquí.»')}<div class="fl" style="gap:40px">${pc('abg-hoy', 'Su día de un vistazo', '', 760, 430)}${pc('abg-agenda', 'Agenda y consultas', '', 760, 430)}</div>`))
S.push(slide('', 8, `${head('Abogado · paso 6', '6', 'Expedientes, clientes e <em>ingresos</em>')}${tx(['Abrir un caso y pulsar un avance frecuente (por ejemplo «Documentos recibidos»).', 'Clientes: quién ha agendado y cómo contactarlo.', 'Ingresos: lo ganado por semana y por consulta.'], '«Registrar un avance toma segundos: un toque y su cliente ya lo puede ver.»')}<div class="fl" style="gap:30px">${pc('abg-caso', 'Registrar un avance', '', 540, 330)}${pc('abg-clientes', 'Sus clientes', '', 540, 330)}${pc('abg-ingresos', 'Sus ingresos', '', 540, 330)}</div>`))
S.push(slide('', 9, `${head('El momento clave', '', 'Todo se conecta <em>en tiempo real</em>')}
<div class="pasos" style="margin-top:20px"><div><b>1</b>Con la cuenta de <b>abogado</b>, abrir el caso de Juan Pérez</div><div><b>2</b>Tocar «Documentos recibidos» y «Registrar avance»</div><div><b>3</b>Cambiar a la cuenta de <b>cliente</b> y abrir «Mis casos»</div><div><b>4</b>El avance ya aparece en su línea de tiempo</div></div>
<div class="sync">${pc('abg-caso-ok', 'El abogado lo registra', '«Su cliente ya lo puede ver»', 760, 400)}<div class="ar">→</div><div class="ph" style="width:300px;margin:0 auto"><div class="c"><img src="${cap('cli-caso')}"></div><p>El cliente lo ve al instante</p></div></div>
<p class="q" style="margin-top:16px">«Esto es lo que hoy no existe: el cliente sabe cómo va su caso, y el abogado no tiene que explicarlo cada vez.»</p>`))
S.push(slide('osc', 10, `<p class="k">Cierre</p><h2>¿Y si alguien <em>más quiere entrar</em>?</h2>
<div class="cie"><div><img class="es" src="${cap('espera')}"></div><div><p style="font-size:28px;line-height:1.45;color:#c5d2f0">Cualquier otro correo o contraseña, o «Continuar con Google/Apple», lleva a la <b style="color:#fff">pantalla de espera</b>. No se abre ninguna parte de la plataforma. Para sumarse hay que dejar el correo en la lista de espera: llega un correo de bienvenida con su número de registro.</p>
<div class="qrs"><div class="qq"><div>${qr('web')}</div>Lista de espera</div><div class="qq"><div>${qr('instagram')}</div>@nextlegalhn</div><div class="qq"><div>${qr('encuesta')}</div>Su opinión</div></div></div></div>`))

const file = join(tmpdir(), 'nl-pitch', 'manual.html')
writeFileSync(file, `<!doctype html><meta charset="utf-8"><style>${CSS}</style><body>${S.join('')}</body>`)
const nav = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--allow-file-access-from-files'] })
const p = await nav.newPage(); await p.setViewport({ width: 1920, height: 1080 })
await p.goto(pathToFileURL(file).href, { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready)
const out = join(ROOT, '../marca/documentos/Next-Legal-Manual-de-Demostracion.pdf')
await p.pdf({ path: out, width: '1920px', height: '1080px', printBackground: true, preferCSSPageSize: true })
await nav.close(); console.log('listo', out)
