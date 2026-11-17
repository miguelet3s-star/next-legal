// Capturas del flujo completo para el manual de demostración. Necesita la app corriendo (npm run dev -- --port 5188).
import { mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import puppeteer from 'puppeteer-core'
const OUT = join(tmpdir(), 'nl-pitch'); mkdirSync(OUT, { recursive: true })
const B = process.env.BASE ?? 'http://localhost:5188'
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const w = (ms) => new Promise((r) => setTimeout(r, ms))
const nav = await puppeteer.launch({ executablePath: CHROME, headless: true })
const tel = { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
const pc = { width: 1440, height: 860, deviceScaleFactor: 1.5 }
async function abrir(rol, vp) {
  const p = await nav.newPage(); await p.setViewport(vp)
  const ses = { role: rol, userId: rol === 'cliente' ? 'juan-perez' : 'andrea-castillo' }
  await p.evaluateOnNewDocument((s) => { try { localStorage.setItem('nextlegal.session.v1', JSON.stringify(s)) } catch {} }, ses)
  return p
}
const ir = async (p, ruta) => { await p.goto(B + ruta, { waitUntil: 'networkidle0' }); await w(1300) }
const foto = (p, n) => p.screenshot({ path: join(OUT, n + '.png') })
const clic = async (p, sel, re) => p.evaluate((s, r) => { const e = [...document.querySelectorAll(s)].find((x) => new RegExp(r, 'i').test(x.textContent)); if (e) { e.click(); return true } return false }, sel, re.source)

// ---- Abogado primero (registra un avance), luego se ve en el cliente ----
let p = await abrir('abogado', pc)
for (const [n, r] of [['abg-hoy', '/despacho'], ['abg-agenda', '/despacho/agenda'], ['abg-casos', '/despacho/casos'], ['abg-clientes', '/despacho/clientes'], ['abg-ingresos', '/despacho/ingresos']]) { await ir(p, r); await foto(p, n) }
await ir(p, '/despacho/casos')
await p.evaluate(() => { const a = document.querySelector('a[href*="/despacho/casos/"]'); if (a) a.click() }); await w(1500)
await foto(p, 'abg-caso')
await clic(p, '.templates button', /./); await w(400)
await clic(p, 'button.btn-primary', /Registrar avance/); await w(900)
await foto(p, 'abg-caso-ok')
await p.close()

// ---- Cliente ----
p = await abrir('cliente', tel)
for (const [n, r] of [['cli-inicio', '/inicio'], ['cli-buscar', '/buscar'], ['cli-abogado', '/abogado/javier-sanchez'], ['cli-docs', '/documentos'], ['cli-pagos', '/pagos'], ['cli-msj', '/mensajes']]) { await ir(p, r); await foto(p, n) }
await ir(p, '/agendar/javier-sanchez'); await foto(p, 'cli-ag1')
await clic(p, 'button.btn-primary', /Continuar/); await w(700)
await p.evaluate(() => { const b = [...document.querySelectorAll('.slot-group .pill')][1] || document.querySelector('.slot-group .pill'); if (b) b.click() }); await w(500)
await foto(p, 'cli-ag2')
await clic(p, 'button.btn-primary', /Continuar/); await w(700); await foto(p, 'cli-ag3')
await clic(p, 'button.btn-primary', /Ir a pagar/); await w(700); await foto(p, 'cli-ag4')
await clic(p, 'button.btn-primary', /Pagar/); await w(2500); await foto(p, 'cli-ag5')
await ir(p, '/casos'); await foto(p, 'cli-casos')
await p.evaluate(() => { const a = document.querySelector('a.case-card'); if (a) a.click() }); await w(1500); await foto(p, 'cli-caso')
await p.close(); await nav.close(); console.log(OUT)
