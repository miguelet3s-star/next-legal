// PDF «Accesos de demostración» (uso interno): usuarios y guía del flujo real. Antes: node scripts/pitch/capturas.mjs
// Salida: ../marca/documentos/Next-Legal-Accesos-Demo.pdf
import { writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import puppeteer from 'puppeteer-core'
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..')
const f = (p) => pathToFileURL(join(ROOT, p)).href
const cap = (n) => pathToFileURL(join(tmpdir(), 'nl-pitch', n + '.png')).href
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const CSS = `
@font-face{font-family:M;font-weight:400;src:url(${f('../marca/identidad/manrope-latin-500-normal.woff')})}
@font-face{font-family:M;font-weight:700;src:url(${f('../marca/identidad/manrope-latin-700-normal.woff')})}
@font-face{font-family:M;font-weight:800;src:url(${f('../marca/identidad/manrope-latin-800-normal.woff')})}
@page{size:1920px 1080px;margin:0}*{box-sizing:border-box;margin:0;padding:0}
body{font-family:M,sans-serif;color:#0e1f47}
.s{width:1920px;height:1080px;position:relative;overflow:hidden;page-break-after:always;padding:80px 110px;background:#fff}.s:last-child{page-break-after:auto}
.k{font-size:24px;font-weight:800;letter-spacing:.2em;text-transform:uppercase;color:#0e7f99}
h2{font-size:70px;line-height:1.05;font-weight:800;letter-spacing:-.015em;margin-top:12px}h2 em{font-style:normal;color:#1e5bff}
.sub{font-size:30px;line-height:1.4;color:#4b5877;margin-top:18px;max-width:1500px}
.uso{position:absolute;right:110px;top:84px;padding:8px 20px;border:2px solid #e5484d;color:#e5484d;border-radius:99px;font-weight:800;font-size:22px;letter-spacing:.08em}
.dos{display:grid;grid-template-columns:1fr 1fr;gap:44px;margin-top:34px}
.card{background:#f4f7ff;border:2px solid #cfdcff;border-radius:30px;padding:32px 44px}
.card h3{font-size:46px;font-weight:800}.card h3 small{display:block;font-size:24px;color:#0e7f99;letter-spacing:.14em;text-transform:uppercase;margin-bottom:6px}
.fila{margin-top:16px;font-size:24px;color:#4b5877}.fila b{display:block;margin-top:4px;font-size:34px;color:#0e1f47;background:#fff;border:2px solid #dbe5ff;border-radius:14px;padding:10px 20px;font-family:ui-monospace,Menlo,monospace}
.card p{margin-top:16px;font-size:24px;line-height:1.4;color:#4b5877}
.pasos{display:flex;gap:26px;margin-top:30px}.pasos div{flex:1;background:#0e1f47;color:#fff;border-radius:22px;padding:18px 24px;font-size:24px;line-height:1.25}
.pasos b{display:block;font-size:36px;color:#5fd4ee;margin-bottom:6px}
.fl{display:flex;gap:30px;margin-top:26px;align-items:flex-start}
.ph{width:320px}.ph .c{border:11px solid #0e1f47;border-radius:44px;overflow:hidden;height:560px}.ph img{width:100%;display:block}
.ph p{margin-top:14px;font-size:25px;font-weight:800;text-align:center}.ph small{display:block;font-weight:400;font-size:21px;color:#4b5877}
.pc{width:520px}.pc .c{border:10px solid #0e1f47;border-radius:18px;overflow:hidden;height:270px}.pc img{width:100%;display:block}
.pc p{margin-top:14px;font-size:25px;font-weight:800;text-align:center}
.t{font-size:34px;font-weight:800;margin-top:34px}
.esp{display:grid;grid-template-columns:.9fr 1fr;gap:60px;align-items:center;margin-top:30px}.esp img{width:100%;border:10px solid #0e1f47;border-radius:24px;display:block}
.esp ul{list-style:none;font-size:28px;line-height:1.4}.esp li{margin-bottom:14px;padding-left:44px;position:relative}.esp li::before{content:'✓';position:absolute;left:0;color:#1f7a50;font-weight:800}
`
const ph = (i, t, sm) => `<div class="ph"><div class="c"><img src="${cap(i)}"></div><p>${t}<small>${sm}</small></p></div>`
const pc = (i, t) => `<div class="pc"><div class="c"><img src="${cap(i)}"></div><p>${t}</p></div>`
const s1 = `<section class="s"><span class="uso">USO INTERNO · NO COMPARTIR</span><p class="k">Next Legal</p><h2>Accesos de <em>demostración</em></h2><p class="sub">Con estas dos cuentas se abre la plataforma completa para mostrar el flujo real. Cualquier otro usuario solo ve la pantalla de espera.</p>
<div class="dos"><div class="card"><h3><small>Cuenta 1</small>Cliente</h3><div class="fila">Correo<b>cliente@nextlegal.hn</b></div><div class="fila">Contraseña<b>NextLegal2026</b></div><p>Entra como <b>Juan Pérez</b>: busca abogado, agenda y sigue sus casos desde el celular.</p></div>
<div class="card"><h3><small>Cuenta 2</small>Abogado</h3><div class="fila">Correo<b>abogado@nextlegal.hn</b></div><div class="fila">Contraseña<b>NextLegal2026</b></div><p>Entra como <b>Andrea Castillo</b>: despacho con agenda, expedientes, clientes e ingresos.</p></div></div>
<div class="pasos"><div><b>1</b>Abrir nextlegalhn.github.io/entrar</div><div><b>2</b>Elegir Cliente o Abogado</div><div><b>3</b>Escribir correo y contraseña</div><div><b>4</b>Pulsar «Iniciar sesión»</div></div></section>`
const s2 = `<section class="s"><p class="k">Guía para mostrar</p><h2>El flujo real, <em>paso a paso</em></h2>
<p class="t">Cuenta de cliente (en el celular)</p><div class="fl">${ph('cli-inicio', '1 · Inicio', 'Cuente su problema')}${ph('cli-buscar', '2 · Buscar', 'Compare abogados y tarifas')}${ph('cli-abogado', '3 · Perfil', 'Verificado, con su área')}${ph('cli-agendar', '4 · Agendar', 'En línea o presencial')}${ph('cli-casos', '5 · Mis casos', 'Cada avance a la vista')}</div></section>`
const s3 = `<section class="s"><p class="k">Guía para mostrar</p><h2>Cuenta de abogado y <em>acceso restringido</em></h2>
<div class="fl" style="gap:36px">${pc('abg-hoy', '1 · Hoy: su día de un vistazo')}${pc('abg-agenda', '2 · Agenda y consultas')}${pc('abg-casos', '3 · Casos y expedientes')}</div>
<div class="esp"><img src="${cap('espera')}"><ul><li>Cualquier otro correo o contraseña, o «Continuar con Google/Apple», lleva a esta pantalla de espera.</li><li>No se abre ninguna parte de la plataforma.</li><li>Los días del lanzamiento y el contador se sincronizan con los correos.</li></ul></div></section>`
const file = join(tmpdir(), 'nl-pitch', 'accesos.html')
writeFileSync(file, `<!doctype html><meta charset="utf-8"><style>${CSS}</style><body>${s1}${s2}${s3}</body>`)
const nav = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--allow-file-access-from-files'] })
const p = await nav.newPage(); await p.setViewport({ width: 1920, height: 1080 })
await p.goto(pathToFileURL(file).href, { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready)
const out = join(ROOT, '../marca/documentos/Next-Legal-Accesos-Demo.pdf')
await p.pdf({ path: out, width: '1920px', height: '1080px', printBackground: true, preferCSSPageSize: true })
await nav.close(); console.log('listo', out)
