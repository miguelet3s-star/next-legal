// Captura pantallas reales de la app (cuentas de demostración) para el PDF pitch. Necesita `npm run dev -- --port 5188`.
import { mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import puppeteer from 'puppeteer-core'
const OUT = join(tmpdir(), 'nl-pitch'); mkdirSync(OUT, { recursive: true })
const B = process.env.BASE ?? 'http://localhost:5188'
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const w = (ms) => new Promise((r) => setTimeout(r, ms))
const nav = await puppeteer.launch({ executablePath: CHROME, headless: true })
async function sesion(rol, vp) {
  const p = await nav.newPage(); await p.setViewport(vp)
  // La sesión de demostración se escribe directo (los accesos no se publican en la web).
  const ses = { role: rol, userId: rol === 'cliente' ? 'juan-perez' : 'andrea-castillo' }
  await p.evaluateOnNewDocument((s) => { try { localStorage.setItem('nextlegal.session.v1', JSON.stringify(s)) } catch {} }, ses)
  await p.goto(`${B}/`, { waitUntil: 'networkidle0' }); await w(500); return p
}
const tel = { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
const pc = { width: 1440, height: 860, deviceScaleFactor: 1.5 }
let p = await sesion('cliente', tel)
for (const [n, ruta] of [['inicio', '/inicio'], ['buscar', '/buscar'], ['abogado', '/abogado/javier-sanchez'], ['agendar', '/agendar/javier-sanchez'], ['casos', '/casos']]) {
  await p.goto(B + ruta, { waitUntil: 'networkidle0' }); await w(1400); await p.screenshot({ path: join(OUT, `cli-${n}.png`) })
}
await p.close()
p = await sesion('abogado', pc)
for (const [n, ruta] of [['hoy', '/despacho'], ['agenda', '/despacho/agenda'], ['casos', '/despacho/casos']]) {
  await p.goto(B + ruta, { waitUntil: 'networkidle0' }); await w(1400); await p.screenshot({ path: join(OUT, `abg-${n}.png`) })
}
p = await nav.newPage(); await p.setViewport(pc)
await p.goto(`${B}/espera`, { waitUntil: 'networkidle0' }); await w(1200); await p.screenshot({ path: join(OUT, 'espera.png') })
await nav.close()
console.log(OUT)
