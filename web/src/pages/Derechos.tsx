import { ArrowLeft, ArrowRight, Calculator, CheckCircle, ClockCounterClockwise, FolderOpen, Gift, Hourglass, Info, ListNumbers, Phone, Scales, Sparkle, UserCircle, Warning } from '@phosphor-icons/react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { CaseSearch } from '../components/CaseSearch'
import { BORRADOR_CASO, PIDE_TEXTO, SIEMPRE_URGE, comprender, tiempo } from '../lib/contexto'
import type { Contexto } from '../lib/contexto'
import { useLaunched } from '../lib/launch'
import { useSession } from '../lib/session'
import { AVISO_LEGAL, GUIAS, guiaDe } from '../data/derechos'
import { situacionDe, situacionesDe } from '../data/situaciones'
import type { Situacion } from '../data/situaciones'
import { EmptyState, PageHead, categoryIcons, categoryName } from '../components/ui'

/** Dentro de la app las guías viven en /sus-derechos; afuera, abiertas a todos, en /derechos. */
function useBase() {
  return useLocation().pathname.startsWith('/sus-derechos') ? '/sus-derechos' : '/derechos'
}

// Últimas consultas (solo en este teléfono) y el borrador que pasa a la cita con el abogado.
const RECIENTES = 'nl-derechos-recientes'
interface Reciente { q: string; s?: string; cat: string; titulo: string }
function leerRecientes(): Reciente[] {
  try { return JSON.parse(localStorage.getItem(RECIENTES) ?? '[]') as Reciente[] } catch { return [] }
}
function guardarReciente(r: Reciente) {
  try { localStorage.setItem(RECIENTES, JSON.stringify([r, ...leerRecientes().filter((x) => x.q !== r.q)].slice(0, 4))) } catch { /* sin almacenamiento: no pasa nada */ }
}

const enlace = (base: string, s: Situacion, q?: string) => `${base}/${s.cat}?${q ? `q=${encodeURIComponent(q)}&` : ''}s=${s.id}`

/** Lo que entendimos del caso, con la posibilidad de corregirlo de un toque. */
function Entendimos({ c, base, enVivo }: { c: Contexto; base: string; enVivo?: boolean }) {
  const s = c.situacion
  if (!s) {
    return (
      <div className="ctx-card lost" role="status">
        <p className="ctx-kicker"><Sparkle size={16} weight="fill" /> Todavía no entendemos bien su caso</p>
        <p className="ctx-help">Cuéntenos un poco más: qué pasó, con quién y qué quiere lograr. O elija abajo lo que más se parezca.</p>
      </div>
    )
  }
  const I = categoryIcons[s.cat]
  const chips: string[] = [s.rol]
  if (c.pide) chips.push(`Quiere saber ${PIDE_TEXTO[c.pide]}`)
  if (c.datos.meses) chips.push(`Trabajó ${tiempo(Math.round(c.datos.meses * 30))}`)
  if (c.datos.salario) chips.push(`Gana L ${c.datos.salario.toLocaleString('es-HN')} al mes`)
  if (c.datos.haceDias) chips.push(`Pasó hace ${tiempo(c.datos.haceDias)}`)
  if (c.entendido.ciudad) chips.push(c.entendido.ciudad)
  return (
    <div className="ctx-card" role="status">
      <p className="ctx-kicker"><Sparkle size={16} weight="fill" /> Lo que entendimos</p>
      <div className="ctx-main">
        <span className="ctx-ic"><I size={28} weight="fill" /></span>
        <div>
          <b className="ctx-title">{s.titulo}</b>
          <small className="ctx-cat">{categoryName(s.cat)}</small>
        </div>
      </div>
      <ul className="ctx-chips">{chips.map((x) => <li key={x}>{x}</li>)}</ul>
      {enVivo && <Link to={enlace(base, s, c.texto)} className="btn btn-primary ctx-go">Ver mi respuesta <ArrowRight size={18} weight="bold" /></Link>}
      {c.otras.length > 0 && (
        <div className="ctx-fix">
          <p>¿No es eso? Su caso puede ser:</p>
          <div>{c.otras.map((o) => <Link key={o.id} to={enlace(base, o, c.texto)} className="ctx-alt">{o.titulo}</Link>)}</div>
        </div>
      )}
    </div>
  )
}

export default function Derechos() {
  const base = useBase()
  const navigate = useNavigate()
  const session = useSession()
  const [params] = useSearchParams()
  const inicial = params.get('q') ?? ''
  const [q, setQ] = useState(inicial)
  const [recientes] = useState(leerRecientes)
  const c = useMemo(() => (q.trim().length >= 6 ? comprender(q.trim()) : null), [q])
  const buscar = (texto: string) => {
    const cx = comprender(texto)
    const s = cx.situacion
    if (s) {
      guardarReciente({ q: texto, s: s.id, cat: s.cat, titulo: s.titulo })
      navigate(enlace(base, s, texto))
    } else if (cx.entendido.cat) navigate(`${base}/${cx.entendido.cat}?q=${encodeURIComponent(texto)}`)
    else setQ(texto)
  }
  return (
    <div className="page">
      <PageHead title="Sus derechos" sub="Cuéntenos qué pasó o qué quiere saber, como se lo diría a un amigo. Le explicamos lo que dice la ley para su caso." />
      <CaseSearch key={inicial} initial={inicial} onSearch={buscar} onType={setQ} className="hero-search search-box" placeholder="Por ejemplo: me despidieron y no me pagaron" />
      {c && <Entendimos c={c} base={base} enVivo />}

      {session && recientes.length > 0 && !c && (
        <section className="ctx-recent">
          <h2 className="with-ic"><ClockCounterClockwise size={22} weight="bold" /> Sus consultas recientes</h2>
          <ul>
            {recientes.map((r) => (
              <li key={r.q}><Link to={`${base}/${r.cat}?q=${encodeURIComponent(r.q)}${r.s ? `&s=${r.s}` : ''}`}><b>{r.titulo}</b><small>«{r.q}»</small></Link></li>
            ))}
          </ul>
        </section>
      )}

      <h2 className="ctx-h2">O elija lo que le pasa</h2>
      <ul className="ctx-groups">
        {GUIAS.map((g) => {
          const I = categoryIcons[g.id]
          return (
            <li key={g.id} className="ctx-group">
              <Link to={`${base}/${g.id}`} className="ctx-group-head">
                <span className="rights-ic"><I size={26} weight="fill" /></span>
                <span><b>{g.titulo}</b><small>{g.pregunta}</small></span>
              </Link>
              <ul className="ctx-sits">
                {situacionesDe(g.id).map((s) => <li key={s.id}><Link to={enlace(base, s)}>{s.titulo}<ArrowRight size={16} weight="bold" /></Link></li>)}
              </ul>
            </li>
          )
        })}
      </ul>
      <p className="rights-note"><Info size={18} weight="fill" /> {AVISO_LEGAL}</p>
    </div>
  )
}

export function DerechoGuia() {
  const { id = '' } = useParams()
  const base = useBase()
  const navigate = useNavigate()
  const session = useSession()
  const launched = useLaunched()
  const [params] = useSearchParams()
  const q = params.get('q') ?? ''
  const sId = params.get('s')
  useEffect(() => { window.scrollTo(0, 0) }, [id, sId])
  const c = useMemo(() => (q ? comprender(q, sId) : null), [q, sId])
  const g = guiaDe(id)
  if (!g) return <EmptyState title="No encontramos esa guía" text="Vuelva a la lista de temas."><Link to={base} className="btn btn-primary">Ver temas</Link></EmptyState>
  const elegida = situacionDe(sId)
  const sit = c?.situacion ?? elegida
  const s = sit && sit.cat === g.id ? sit : undefined
  const I = categoryIcons[g.id]
  const tema = categoryName(g.id).replace('Derecho de ', '').replace('Derecho ', '')
  const urgente = !!s?.alerta && (c ? c.urgente : SIEMPRE_URGE.has(s.id))
  const aplica = new Set(s?.aplica ?? [])
  const otras = situacionesDe(g.id).filter((x) => x !== s)

  // Con cuenta: el caso pasa escrito a la cita, para no contarlo dos veces.
  const pasarCaso = () => {
    try { if (q) localStorage.setItem(BORRADOR_CASO, q) } catch { /* sin almacenamiento */ }
    navigate(`/buscar?cat=${g.id}${q ? `&q=${encodeURIComponent(q)}` : ''}`)
  }
  const cta = session?.role === 'cliente' ? null
    : launched ? { to: '/entrar', label: 'Entrar para hablar con un abogado' }
      : { to: '/#unete', label: 'Crear mi cuenta gratis' }

  return (
    <div className="page narrow rights-guide">
      <Link to={base} className="back-link"><ArrowLeft size={18} weight="bold" /> Todos los temas</Link>

      {urgente && s?.alerta && (
        <div className="ctx-alert" role="alert">
          <Warning size={28} weight="fill" />
          <div>
            <b>{s.alerta.texto}</b>
            <div className="ctx-alert-tels">{s.alerta.tels.map((t) => <a key={t.n} href={`tel:${t.n}`} className="btn btn-lg"><Phone size={20} weight="fill" /> {t.label}</a>)}</div>
          </div>
        </div>
      )}

      {s ? (
        <section className="ctx-answer">
          <p className="ctx-kicker"><Sparkle size={16} weight="fill" /> Su respuesta</p>
          <h1>{s.titulo}</h1>
          {q && <p className="ctx-said">Usted escribió: «{q}»</p>}
          <ul className="ctx-chips">
            <li><UserCircle size={16} weight="fill" /> {s.rol}</li>
            {c?.pide && <li>Quiere saber {PIDE_TEXTO[c.pide]}</li>}
            {c?.datos.haceDias !== undefined && <li>Pasó hace {tiempo(c.datos.haceDias)}</li>}
          </ul>
          <p className="ctx-lead">{s.respuesta}</p>

          {c?.calculo && (
            <div className="ctx-calc">
              <h2 className="with-ic"><Calculator size={22} weight="fill" /> Cálculo aproximado si lo despidieron sin causa</h2>
              <ul>
                <li><span>Preaviso</span><b>{c.calculo.preavisoDias === 1 ? '24 horas' : tiempo(c.calculo.preavisoDias)} de salario</b></li>
                <li><span>Cesantía</span><b>{c.calculo.cesantiaDias ? tiempo(c.calculo.cesantiaDias) + ' de salario' : 'No aplica (menos de 3 meses)'}</b></li>
                {c.calculo.monto !== undefined && <li className="total"><span>Total aproximado</span><b>L {c.calculo.monto.toLocaleString('es-HN')}</b></li>}
              </ul>
              <small>Más el salario pendiente, las vacaciones y la parte proporcional del aguinaldo y del décimo cuarto. Es una orientación: confirme el cálculo en la Secretaría de Trabajo o con su abogado.</small>
              {c.calculo.monto === undefined && <small>Si nos dice cuánto ganaba al mes («ganaba 9,000»), le calculamos el monto.</small>}
            </div>
          )}
          {s.calculo === 'despido' && !c?.calculo && (
            <p className="ctx-tip"><Calculator size={18} weight="fill" /> Escriba cuánto tiempo trabajó y cuánto ganaba (por ejemplo «trabajé 3 años, ganaba 9 mil») y le damos un cálculo aproximado.</p>
          )}

          {(s.plazo || (c?.datos.haceDias !== undefined && c.datos.haceDias >= 30 && s.cat === 'laboral')) && (
            <p className={`ctx-plazo ${c?.pide === 'plazo' ? 'hi' : ''}`}><Hourglass size={20} weight="fill" /> {c?.datos.haceDias !== undefined && c.datos.haceDias >= 30 && s.cat === 'laboral' ? `Ya pasaron ${tiempo(c.datos.haceDias)}. No espere más: hable con un abogado esta misma semana.` : s.plazo}</p>
          )}

          {aplica.size > 0 && (
            <>
              <h2 className="with-ic"><Scales size={22} weight="fill" /> Lo que dice la ley para su caso</h2>
              <ul className="rights-list">
                {[...aplica].map((i) => g.derechos[i]).filter(Boolean).map((d) => (
                  <li key={d.t}><CheckCircle size={24} weight="fill" className="ok-ic" /><div><b>{d.t}</b><p>{d.d}</p>{d.ley && <small>{d.ley}</small>}</div></li>
                ))}
              </ul>
            </>
          )}

          <h2 className="with-ic"><ListNumbers size={22} weight="fill" /> Qué hacer ahora</h2>
          <ol className="rights-steps">{s.pasos.map((p) => <li key={p}>{p}</li>)}</ol>

          {c?.pide === 'costo' && g.gratis && (
            <div className="ctx-free"><Gift size={20} weight="fill" /><div><b>Ayuda gratuita</b><p>{g.gratis.join(' · ')}</p></div></div>
          )}

          {otras.length > 0 && (
            <div className="ctx-fix">
              <p>¿Su caso es otro? Elija el que más se parezca:</p>
              <div>{otras.map((o) => <Link key={o.id} to={enlace(base, o, q)} className="ctx-alt" replace>{o.titulo}</Link>)}</div>
            </div>
          )}
        </section>
      ) : (
        <>
          <header className="rights-head">
            <span className="rights-ic big"><I size={36} weight="fill" /></span>
            <div><h1>{g.titulo}</h1><p>{g.intro}</p></div>
          </header>
          {c && <Entendimos c={c} base={base} />}
          <section className="panel">
            <h2 className="with-ic"><UserCircle size={24} weight="fill" /> ¿Qué le pasa?</h2>
            <ul className="ctx-sits big">
              {situacionesDe(g.id).map((x) => <li key={x.id}><Link to={enlace(base, x, q)}><span><b>{x.titulo}</b><small>{x.rol}</small></span><ArrowRight size={18} weight="bold" /></Link></li>)}
            </ul>
          </section>
        </>
      )}

      {session?.role === 'cliente' ? (
        <div className="rights-cta">
          <p>¿Quiere que un abogado de {tema} revise su caso?</p>
          <button type="button" onClick={pasarCaso} className="btn btn-primary btn-lg">{q ? 'Pasar mi caso a un abogado' : `Ver abogados de ${tema}`}</button>
          {q && <small className="muted">Lo que escribió se pasa a la cita, para que no tenga que contarlo otra vez.</small>}
        </div>
      ) : cta && (
        <div className="rights-cta">
          <p>¿Quiere que un abogado revise su caso?</p>
          <Link to={cta.to} className="btn btn-primary btn-lg">{cta.label}</Link>
        </div>
      )}

      <h2 className="ctx-h2">{s ? `Todo sobre ${tema.toLowerCase()}` : 'Lo que dice la ley'}</h2>
      <section className="panel">
        <h2 className="with-ic"><Scales size={24} weight="fill" /> Sus derechos</h2>
        <ul className="rights-list">
          {g.derechos.map((d, i) => (
            <li key={d.t} className={aplica.has(i) ? 'yours' : ''}>
              <CheckCircle size={24} weight="fill" className="ok-ic" />
              <div><b>{d.t}</b>{aplica.has(i) && <span className="ctx-tag">Su caso</span>}<p>{d.d}</p>{d.ley && <small>{d.ley}</small>}</div>
            </li>
          ))}
        </ul>
      </section>

      <section className="panel">
        <h2 className="with-ic"><ListNumbers size={24} weight="fill" /> Pasos generales</h2>
        <ol className="rights-steps">{g.pasos.map((p) => <li key={p}>{p}</li>)}</ol>
      </section>

      <section className="panel">
        <h2 className="with-ic"><FolderOpen size={24} weight="fill" /> Lleve esto a su consulta</h2>
        <ul className="rights-check">{g.llevar.map((p) => <li key={p}><CheckCircle size={20} weight="bold" /> {p}</li>)}</ul>
      </section>

      <section className="panel warn-panel">
        <h2 className="with-ic"><Warning size={24} weight="fill" /> Tenga cuidado</h2>
        <ul className="rights-plain">{g.cuidado.map((p) => <li key={p}>{p}</li>)}</ul>
      </section>

      {g.gratis && (
        <section className="panel">
          <h2 className="with-ic"><Gift size={24} weight="fill" /> Ayuda gratuita</h2>
          <ul className="rights-plain">{g.gratis.map((p) => <li key={p}>{p}</li>)}</ul>
        </section>
      )}

      <p className="rights-note"><Info size={18} weight="fill" /> {AVISO_LEGAL}</p>
    </div>
  )
}
