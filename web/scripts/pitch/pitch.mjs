// PDF pitch «Next Legal es simple» (16:9). Antes: node scripts/pitch/capturas.mjs (con la app corriendo).
// Salida: ../marca/documentos/Next-Legal-Pitch-Simple.pdf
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
const WEB = 'nextlegalhn.github.io'
const foto = (n) => f(`public/img/equipo/${n}.jpg`)

const CSS = `
@font-face{font-family:M;font-weight:400;src:url(${f('../marca/identidad/manrope-latin-500-normal.woff')})}
@font-face{font-family:M;font-weight:700;src:url(${f('../marca/identidad/manrope-latin-700-normal.woff')})}
@font-face{font-family:M;font-weight:800;src:url(${f('../marca/identidad/manrope-latin-800-normal.woff')})}
@page{size:1920px 1080px;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:M,sans-serif;color:#0e1f47}
.s{width:1920px;height:1080px;position:relative;overflow:hidden;page-break-after:always;padding:90px 120px;background:#fff}
.s:last-child{page-break-after:auto}
.osc{background:radial-gradient(ellipse at 70% 30%,#17378c 0%,#0e1f47 58%,#0a1736 100%);color:#fff}
.logo{height:84px}
.k{font-size:26px;font-weight:800;letter-spacing:.2em;text-transform:uppercase;color:#0e7f99}
.osc .k{color:#5fd4ee}
h1{font-size:104px;line-height:1.02;font-weight:800;letter-spacing:-.02em}
h2{font-size:78px;line-height:1.05;font-weight:800;letter-spacing:-.015em;margin-top:14px}
h2 em,h1 em{font-style:normal;color:#1e5bff}.osc h1 em,.osc h2 em{color:#5fd4ee}
.sub{font-size:36px;line-height:1.4;color:#4b5877;margin-top:24px;max-width:1300px}
.osc .sub{color:#c5d2f0}
.num{display:grid;place-items:center;width:96px;height:96px;border-radius:50%;background:linear-gradient(135deg,#1e5bff,#17b3d6);color:#fff;font-size:52px;font-weight:800}
.pag{position:absolute;right:120px;bottom:50px;font-size:22px;font-weight:700;color:#8a96b4}
.osc .pag{color:#7f93c6}
.tres{display:grid;grid-template-columns:repeat(3,1fr);gap:48px;margin-top:70px}
.card{background:#f4f7ff;border:2px solid #dbe5ff;border-radius:34px;padding:50px 46px}
.card b{display:block;font-size:44px;line-height:1.15;margin:26px 0 14px;font-weight:800}
.card p{font-size:30px;line-height:1.45;color:#4b5877}
.dolor{display:grid;grid-template-columns:repeat(3,1fr);gap:48px;margin-top:80px}
.dolor div{border-left:8px solid #e5484d;padding:6px 0 6px 34px;font-size:44px;line-height:1.2;font-weight:800}
.dolor small{display:block;margin-top:14px;font-size:28px;font-weight:400;color:#4b5877;line-height:1.4}
.phones{display:flex;gap:46px;margin-top:46px;align-items:flex-start}
.ph{width:340px}
.ph .cuerpo{border:12px solid #0e1f47;border-radius:50px;overflow:hidden;box-shadow:0 30px 60px -28px rgba(14,31,71,.55);height:690px}
.ph img{width:100%;display:block}
.ph p{margin-top:18px;font-size:27px;font-weight:800;text-align:center;line-height:1.2}
.ph p small{display:block;font-weight:400;font-size:23px;color:#4b5877;margin-top:4px}
.pcs{display:grid;grid-template-columns:1fr 1fr;gap:50px;margin-top:50px}
.pc{border:12px solid #0e1f47;border-radius:26px;overflow:hidden;box-shadow:0 30px 60px -28px rgba(14,31,71,.55);height:520px}
.pc img{width:100%;display:block}
.cap{margin-top:16px;font-size:30px;font-weight:800;text-align:center}
.eq{display:flex;flex-wrap:wrap;gap:34px 40px;margin-top:60px}
.m{width:370px;text-align:center}
.m img,.m .ini{width:210px;height:210px;border-radius:50%;object-fit:cover;border:7px solid #17b3d6;margin:0 auto;display:grid;place-items:center;background:linear-gradient(135deg,#1e5bff,#0e1f47);color:#fff;font-size:70px;font-weight:800}
.m b{display:block;font-size:36px;margin-top:16px}.m span{display:block;font-size:26px;color:#0e7f99;font-weight:700;margin-top:4px}
.m i{display:inline-block;font-style:normal;margin-top:8px;padding:3px 14px;border-radius:99px;background:#e6f6ee;color:#1f7a50;font-size:21px;font-weight:800}
.fin{display:grid;grid-template-columns:1.1fr 1fr;gap:80px;margin-top:40px;align-items:center}
.qrs{display:flex;gap:34px}
.qq{text-align:center;font-size:25px;font-weight:700;color:#fff}.qq div{width:250px;height:250px;background:#fff;border-radius:22px;padding:12px;margin-bottom:12px}.qq svg{width:100%;height:100%;display:block}
.demo{background:rgba(255,255,255,.1);border:2px solid rgba(255,255,255,.28);border-radius:30px;padding:40px 44px;font-size:30px;line-height:1.5}
.demo b{color:#5fd4ee}.demo code{background:#fff;color:#1e5bff;padding:2px 12px;border-radius:8px;font-weight:800;font-size:28px}
`
const diap = (cls, cuerpo, n) => `<section class="s ${cls}">${cuerpo}<span class="pag">${n}</span></section>`
const s = []
s.push(diap('osc', `<img class="logo" src="${f('../marca/identidad/nextlegal-logo-blanco.png')}"><div style="margin-top:150px"><p class="k">Tecnología legal hecha en Honduras</p><h1 style="margin-top:22px;max-width:1500px">El abogado que usted necesita, <em>a un toque de distancia.</em></h1><p class="sub">Next Legal: encuentre, compare y agende un abogado verificado desde su celular, y siga su caso paso a paso.</p></div>`, ''))
s.push(diap('', `<p class="k">El problema</p><h2>Hoy buscar un abogado es <em>un dolor de cabeza</em></h2><div class="dolor"><div>No sé a quién acudir<small>Grupos de Facebook, recomendaciones, bufetes a ciegas.</small></div><div>No sé cuánto me va a costar<small>La tarifa aparece hasta después de la primera cita.</small></div><div>No sé cómo va mi caso<small>Hay que llamar o ir en persona para saber algo.</small></div></div>`, 2))
s.push(diap('', `<p class="k">La solución</p><h2>Next Legal, en <em>tres pasos</em></h2><div class="tres"><div class="card"><span class="num">1</span><b>Cuente su problema</b><p>En palabras sencillas. Sin términos legales ni formularios largos.</p></div><div class="card"><span class="num">2</span><b>Elija a su abogado</b><p>Verificado, con tarifa clara desde el inicio y opiniones de otros clientes.</p></div><div class="card"><span class="num">3</span><b>Agende y siga su caso</b><p>Consulta en línea o presencial, y cada avance a la vista en su celular.</p></div></div>`, 3))
const ph = (img, t, sm) => `<div class="ph"><div class="cuerpo"><img src="${cap(img)}"></div><p>${t}<small>${sm}</small></p></div>`
s.push(diap('', `<p class="k">Así se ve</p><h2>Simple, <em>desde el celular</em></h2><div class="phones">${ph('cli-inicio', 'Cuente su problema', 'Un buscador y temas claros')}${ph('cli-buscar', 'Compare abogados', 'Tarifa y disponibilidad a la vista')}${ph('cli-abogado', 'Conozca su perfil', 'Verificado y con su especialidad')}${ph('cli-agendar', 'Agende en un minuto', 'En línea o presencial')}${ph('cli-casos', 'Siga su caso', 'Cada avance, en su celular')}</div>`, 4).replace('.phones{', '.phones{'))
s.push(diap('', `<p class="k">Para el abogado</p><h2>Su despacho, <em>en un solo lugar</em></h2><p class="sub" style="margin-top:14px">Agenda, clientes, expedientes e ingresos. Cada avance que registra aparece al instante en el caso de su cliente.</p><div class="pcs"><div><div class="pc"><img src="${cap('abg-hoy')}"></div><p class="cap">Su día de un vistazo</p></div><div><div class="pc"><img src="${cap('abg-agenda')}"></div><p class="cap">Agenda y consultas</p></div></div>`, 5))
const mm = (n, p, r, ab) => `<div class="m"><${p ? `img src="${foto(p)}" alt=""` : `div class="ini"`}${p ? '>' : `>${n.split(' ').map((w) => w[0]).slice(0, 2).join('')}</div>`}<b>${n}</b><span>${r}</span>${ab ? '<i>Abogado</i>' : ''}</div>`
s.push(diap('', `<p class="k">Las personas detrás</p><h2>El equipo de <em>Next Legal</em></h2><div class="eq">${mm('Javier Sánchez', 'javier-sanchez', 'Derecho Civil', 1)}${mm('Kenneth Veroy', 'kenneth-veroy', 'Derecho Mercantil', 1)}${mm('Megan Martell', 'megan-martell', 'Derecho de Familia', 1)}${mm('Miguel Reyes', 'miguel-reyes', 'Desarrollador de la app')}${mm('Andrés Mora', 'andres-mora', 'Programador de la app')}${mm('Fernanda Rodas', '', 'Relaciones Públicas')}${mm('Marcela Mejía', 'marcela-mejia', 'Asesora de Alianzas')}</div>`, 6))
s.push(diap('osc', `<img class="logo" src="${f('../marca/identidad/nextlegal-logo-blanco.png')}" style="height:64px"><p class="k" style="margin-top:50px">Pruébelo hoy</p><h2 style="margin-top:12px">Entre y véalo <em>funcionando</em></h2><div class="fin"><div class="demo">1. Entre a <b>${WEB}/entrar</b><br>2. Pulse <b>«Entrar como cliente»</b> o <b>«Entrar como abogado»</b><br><br>Contraseña de demostración: <code>NextLegal2026</code><br>Cliente: <code>cliente@nextlegal.hn</code><br>Abogado: <code>abogado@nextlegal.hn</code></div><div class="qrs"><div class="qq"><div>${qr('web')}</div>La web</div><div class="qq"><div>${qr('instagram')}</div>@nextlegalhn</div><div class="qq"><div>${qr('encuesta')}</div>Su opinión</div></div></div>`, ''))
const out = join(ROOT, '../marca/documentos/Next-Legal-Pitch-Simple.pdf')
const file = join(tmpdir(), 'nl-pitch', 'pitch.html')
writeFileSync(file, `<!doctype html><meta charset="utf-8"><style>${CSS}</style><body>${s.join('')}</body>`)
const nav = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--allow-file-access-from-files'] })
const p = await nav.newPage(); await p.setViewport({ width: 1920, height: 1080 })
await p.goto(pathToFileURL(file).href, { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready)
await p.pdf({ path: out, width: '1920px', height: '1080px', printBackground: true, preferCSSPageSize: true })
await nav.close(); console.log('listo', out)
