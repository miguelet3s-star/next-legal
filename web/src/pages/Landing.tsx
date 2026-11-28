import { HandCoins, LockSimple, ArrowRight, House, SignIn, Briefcase, CalendarCheck, ChatCircleText, FolderOpen, CheckCircle, EnvelopeSimple, Scales, Sparkle, UsersThree, MagnifyingGlass, MapPin, SealCheck, Star, UserCheck, InstagramLogo, ClipboardText, XCircle, CaretDown, MinusCircle } from '@phosphor-icons/react'
import type { Icon as PhIcon } from '@phosphor-icons/react'
import { Fragment, useEffect, useRef, useState } from 'react'
import type { CSSProperties, FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { CaseSearch } from '../components/CaseSearch'
import { GUIAS } from '../data/derechos'
import { entender } from '../lib/indexador'

import type { Lawyer } from '../data/mock'
import { getLawyer } from '../data/mock'
import { ABOGADOS_EQUIPO, ENLACES, equipo } from '../data/equipo'
import { formatLempiras } from '../lib/money'
import { categoryIcons, categoryName } from '../components/ui'
import { BrandLogo } from '../components/BrandLogo'
import { LiveLines } from '../components/LiveLines'
import type { LeadErrors, LeadRole } from '../lib/leads'
import { WAITLIST_BASE, pad2, timeLeft, useLaunched } from '../lib/launch'
import { launchOf, localCount, setRemoteCount, startRemote, useRemote } from '../lib/remote'
import { formatFolio, listLeads, saveLead, sendLead, validateLead } from '../lib/leads'
import '../landing.css'
import { asset } from '../lib/asset'

const YEAR = new Date().getFullYear()
const reduceMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* ---------- Sello ---------- */
function Seal({ stamped }: { stamped: boolean }) {
  return <img className={`lx-seal ${stamped ? 'is-stamped' : ''}`} src={asset('/img/sello.svg')} alt="Sello Next Legal" />
}







function TeamSection() {
  const abogados = ABOGADOS_EQUIPO.map((id) => getLawyer(id)).filter((l): l is Lawyer => !!l)
  return (
    <section className="lx-section lx-paper lx-team" id="equipo">
      <ArcBg />
      <div className="lx-wrap">
        <p className="lx-kicker"><UsersThree weight="fill" size={18} /> Las personas detrás del proyecto</p>
        <h2 className="lx-h2 lx-wsplit" data-reveal><Words text="Conozca al equipo de Next Legal" /></h2>
        <p className="lx-sub" data-reveal>Estudiantes y profesionales hondureños que construimos esta plataforma para que encontrar un abogado deje de ser complicado.</p>
        <ul className="lx-team-grid lx-crew" data-reveal>
          {abogados.map((l) => (
            <li key={l.id} className="lx-mate">
              <div className="lx-mate-media"><img src={l.photo} alt={l.name} loading="lazy" /><span className="lx-mate-tag"><SealCheck weight="fill" size={13} /> Abogado</span></div>
              <div className="lx-mate-body"><b>{l.name}</b><small>{categoryName(l.category)}</small><p>{l.bio}</p><Link to={`/abogado/${l.id}`}>Ver perfil <ArrowRight weight="bold" size={13} /></Link></div>
            </li>
          ))}
          {equipo.map((m) => (
            <li key={m.name} className="lx-mate">
              <div className="lx-mate-media">
                {m.photo ? <img src={m.photo} alt={m.name} loading="lazy" /> : <span className="lx-mate-initials" aria-hidden="true">{m.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</span>}
              </div>
              <div className="lx-mate-body"><b>{m.name}</b><small>{m.role}</small><p>{m.does}</p></div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/** Caras del equipo bajo el titular: presencia humana desde la primera pantalla. */
function TeamStrip() {
  const caras = [...ABOGADOS_EQUIPO.map((id) => getLawyer(id)).filter((l): l is Lawyer => !!l).map((l) => ({ n: l.name, p: l.photo })), ...equipo.map((m) => ({ n: m.name, p: m.photo }))].filter((c) => c.p)
  return (
    <a className="lx-strip" href="#equipo">
      <span className="lx-strip-faces">{caras.map((c) => <img key={c.n} src={c.p} alt={c.n} title={c.n} loading="lazy" />)}</span>
      <span className="lx-strip-text"><b>Conozca al equipo</b> que está detrás de Next Legal</span>
    </a>
  )
}





/* ---------- Contenido ---------- */
// Logos oficiales en versión blanca. Su uso público requiere autorización de cada institución (ver public/aliados/LEEME.txt).
const allies: { name: string; logo: string; url: string; h: number }[] = [
  { name: 'Colegio de Abogados de Honduras', logo: asset('/aliados/cah.png'), url: 'https://www.colegiodeabogados.hn', h: 62 },
  { name: 'Cámara de Comercio e Industrias de Tegucigalpa', logo: asset('/aliados/ccit.png'), url: 'https://www.ccit.hn', h: 54 },
  { name: 'Cámara de Comercio e Industrias de Cortés', logo: asset('/aliados/ccic.png'), url: 'https://ccichonduras.org', h: 46 },
  { name: 'Consejo Hondureño de la Empresa Privada', logo: asset('/aliados/cohep.png'), url: 'https://www.cohep.org', h: 34 },
  { name: 'Asociación Hondureña de Maquiladores', logo: asset('/aliados/ahm.png'), url: 'https://www.ahm-honduras.com', h: 46 },
  { name: 'Universidad Nacional Autónoma de Honduras', logo: asset('/aliados/unah.png'), url: 'https://www.unah.edu.hn', h: 66 },
  { name: 'Universidad Tecnológica de Honduras', logo: asset('/aliados/uth.png'), url: 'https://www.uth.hn', h: 40 },
  { name: 'Consortium Legal', logo: asset('/aliados/consortium.png'), url: 'https://consortiumlegal.com', h: 42 },
  { name: 'Arias', logo: asset('/aliados/arias.png'), url: 'https://www.ariaslaw.com', h: 38 },
  { name: 'García & Bodán', logo: asset('/aliados/garciabodan.png'), url: 'https://garciabodan.com', h: 34 },
]


const pros = [...ABOGADOS_EQUIPO, 'andrea-castillo', 'roberto-zelaya', 'valeria-paz', 'daniel-rivera'].map((id) => getLawyer(id)).filter((l): l is Lawyer => !!l)
const minPrice = Math.min(...pros.map((l) => l.consultationPrice))

/** Abre el registro con el método de contacto elegido. */
function openJoin(_via: 'correo', role: LeadRole = 'cliente') {
  window.dispatchEvent(new CustomEvent('nl:join', { detail: { role } }))
  document.getElementById('unete')?.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth' })
}

/* ---------- Ficha de abogado destacada ---------- */
function ProCard({ l }: { l: Lawyer; i?: number }) {
  return (
    <article className="lx-lcard lx-tilt">
      <div className="lx-lcard-media">
        <img src={l.portrait ?? l.photo} alt={l.name} loading="lazy" className={l.portrait ? 'cut' : 'cover'} />
        <span className="lx-lcard-badge"><SealCheck weight="fill" size={14} /> Verificado</span>
        <span className="lx-lcard-price"><b>{formatLempiras(l.consultationPrice).replace('.00', '')}</b> / consulta</span>
      </div>
      <div className="lx-lcard-body">
        <p className="lx-lcard-area">{categoryName(l.category)}</p>
        <h3>{l.name}</h3>
        <p className="lx-lcard-meta"><MapPin weight="fill" size={14} /> {l.city} · N.º {l.bar}</p>
        <dl className="lx-lcard-stats">
          <div><dt>Años</dt><dd>{l.years}</dd></div>
          <div><dt>Casos</dt><dd>{l.casesSolved}</dd></div>
          <div><dt>Nota</dt><dd><Star weight="fill" size={14} /> {l.rating.toFixed(1)}</dd></div>
        </dl>
        <div className="lx-lcard-actions">
          <Link to={`/agendar/${l.id}`} className="lx-lcard-cta"><CalendarCheck weight="fill" size={18} /> Agendar</Link>
          <Link to={`/abogado/${l.id}`} className="lx-lcard-link">Ver perfil <ArrowRight weight="bold" size={14} /></Link>
        </div>
      </div>
    </article>
  )
}


const steps: { icon: PhIcon; title: string; text: string; more: string[] }[] = [
  { icon: ChatCircleText, title: 'Cuéntenos su problema', text: 'Elija su caso o escríbalo como usted lo diría.', more: ['Categorías claras: familia, laboral, penal y más', 'Le sugerimos la especialidad indicada'] },
  { icon: UserCheck, title: 'Elija a su abogado', text: 'Compare experiencia, especialidad y la opinión de otros clientes.', more: ['Tarifa, años de experiencia y reseñas', 'Perfil completo antes de decidir'] },
  { icon: CalendarCheck, title: 'Agende y pague', text: 'Por videollamada o en persona. El precio que ve es el precio que paga.', more: ['Elija fecha, hora y modalidad', 'Pago seguro con tarjeta'] },
  { icon: FolderOpen, title: 'Siga su caso', text: 'Converse con su abogado y vea cada avance desde su celular.', more: ['Chat directo con su abogado', 'Documentos y avances en un solo lugar'] },
]

function Steps() {
  const [active, setActive] = useState(0)
  return (
    <ol className="lx-steps lx-steps-x" data-reveal>
      {steps.map((st, i) => (
        <li key={st.title} className={i === active ? 'on' : ''} style={{ ['--d' as string]: i } as CSSProperties}>
          <button type="button" onClick={() => setActive(i)} aria-expanded={i === active}>
            <span className="lx-step-n">{i + 1}</span>
            <span className="lx-step-icon"><st.icon weight="fill" size={22} /></span>
            <h3>{st.title}</h3>
            <p>{st.text}</p>
            <div className="lx-step-more-wrap"><ul className="lx-step-more">{st.more.map((m) => <li key={m}><CheckCircle weight="fill" size={18} /> {m}</li>)}</ul></div>
          </button>
        </li>
      ))}
    </ol>
  )
}

/** true mientras la sección con ese id está a la vista (la barra se oculta en el registro). */
function useInView(id: string, threshold: number) {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const el = document.getElementById(id)
    if (!el || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { threshold })
    io.observe(el)
    return () => io.disconnect()
  }, [id, threshold])
  return on
}

/** true cuando la página bajó más de `px`: la barra fija toma fondo. */
function useScrolled(px: number) {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const check = () => setOn(window.scrollY > px)
    check()
    window.addEventListener('scroll', check, { passive: true })
    return () => window.removeEventListener('scroll', check)
  }, [px])
  return on
}

function useReveal() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('.lx [data-reveal]'))
    if (reduceMotion() || !('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('is-in')); return }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target) } })
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' })
    els.forEach((e) => io.observe(e))
    return () => io.disconnect()
  }, [])
}

export default function Landing() {
  useReveal()
  useHashScroll()
  useTilt()
  const scrolled = useScrolled(24)
  const atJoin = useInView('unete', 0.2)
  const launched = useLaunched()
  return (
    <div className="lx">
      {/* 1. Quién es el abogado */}
      <nav className={`lx-nav lx-nav-fixed ${scrolled ? 'is-scrolled' : ''} ${atJoin ? 'is-hidden' : ''}`} aria-label="Navegación principal">
        <BrandLogo tone="light" className="lx-nav-logo" />
        <div className="lx-nav-links">
          <a href="#derechos">Sus derechos</a>
          <a href="#abogados">Abogados</a>
          <a href="#por-que">Por qué</a>
          <a href="#equipo">Equipo</a>
          <button type="button" className="lx-nav-link" onClick={() => openJoin('correo', 'abogado')}>Soy abogado</button>
          {launched
            ? <Link to="/entrar" className="lx-btn lx-btn-sm"><SignIn weight="fill" size={18} /> Iniciar sesión</Link>
            : <button type="button" className="lx-btn lx-btn-sm" onClick={() => openJoin('correo')}><EnvelopeSimple weight="fill" size={18} /> Crear cuenta</button>}
        </div>
      </nav>
      <section className="lx-hero">
        <LiveLines />
        <div className="lx-hero-grid">
          <div className="lx-hero-copy" data-reveal>
            <p className="lx-kicker"><Sparkle weight="fill" size={18} /> Abogados verificados, en línea y en persona</p>
            <h1>El abogado que usted necesita, desde su celular.</h1>
            <p className="lx-lead">Abogados de trayectoria, precios claros desde el inicio y su caso siempre a la vista, esté donde esté.</p>
            <div className="lx-ctas">
              <button type="button" className="lx-btn lx-btn-lg" onClick={() => openJoin('correo')}>
                <span>Crear mi cuenta con correo</span>
                <span className="lx-btn-icon"><EnvelopeSimple weight="fill" size={22} /></span>
              </button>
              <Link to="/buscar" className="lx-btn lx-btn-lg lx-btn-ghost"><MagnifyingGlass size={20} /> Buscar abogado</Link>
            </div>
            <HeroLive launched={launched} />
            <TeamStrip />
          </div>
          <HeroStory />
        </div>
      </section>

      {/* Instituciones en bucle */}
      <section className="lx-allies" aria-label="Instituciones del sector legal y empresarial de Honduras">
        <p>Instituciones del sector legal y empresarial de Honduras</p>
        <div className="lx-marquee">
          <div className="lx-marquee-track">
            {[...allies, ...allies].map((a, i) => (
              <a key={i} className="lx-ally" href={a.url} target="_blank" rel="noopener noreferrer" title={a.name} aria-hidden={i >= allies.length} tabIndex={i >= allies.length ? -1 : undefined}>
                <img src={a.logo} alt={i < allies.length ? a.name : ''} style={{ height: a.h }} loading="lazy" />
              </a>
            ))}
          </div>
        </div>
        <small className="lx-allies-note">Los logos pertenecen a sus titulares.</small>
      </section>

      {/* El derecho al derecho */}
      <Manifesto />

      <RightsSection />

      {/* 4. Abogados */}
      <section className="lx-section" id="abogados">
        <div className="lx-wrap">
          <h2 className="lx-h2 lx-wsplit" data-reveal><Words text="Conozca a su abogado" /></h2>
          <p className="lx-sub" data-reveal>Conozca su experiencia, su tarifa y lo que opinan sus clientes antes de agendar.</p>
          <Steps />
          <ProRail />
        </div>
      </section>

      <CompareSection />

      <TeamSection />

      <FaqSection />

      {/* 8. Registro con folio */}
      <JoinSection launched={launched} />
      <StickyJoin hidden={atJoin} launched={launched} />

      <footer className="lx-footer">
        <BrandLogo tone="light" animated={false} className="lx-footer-logo" />
        <p>© {YEAR} Next Legal. Imágenes con fines ilustrativos.</p>
        <nav className="lx-footer-links" aria-label="Redes y opinión">
          <a href={ENLACES.instagram} target="_blank" rel="noopener noreferrer"><InstagramLogo weight="fill" size={18} /> {ENLACES.instagramUsuario}</a>
          <a href={ENLACES.encuesta} target="_blank" rel="noopener noreferrer"><ClipboardText weight="fill" size={18} /> Danos tu opinión</a>
          <Link to="/entrar">Iniciar sesión</Link>
        </nav>
      </footer>
    </div>
  )
}

/* ---------- Sus derechos (abierto, sin cuenta) ---------- */
const EJEMPLOS = ['me corrieron sin aguinaldo', 'el papá del niño no da pensión', 'me quieren quitar el terreno', 'detuvieron a mi hermano anoche', 'un amigo me debe dinero', 'quiero formalizar mi pulpería']
// Datos cortos de todas las guías, para la cinta en movimiento.
const DATOS = GUIAS.flatMap((g) => g.derechos.map((d) => ({ cat: g.id, t: d.t, ley: d.ley })))


function RightsSection() {
  const navigate = useNavigate()
  const [typed, setTyped] = useState('')
  const [pick, setPick] = useState(0) // reinicia la caja al tocar un ejemplo
  const ejemplo = !typed.trim()
  const text = ejemplo ? EJEMPLOS[0] : typed
  const e = entender(text)
  const g = e.cat ? GUIAS.find((x) => x.id === e.cat) : null
  const buscar = (q: string) => {
    const cat = entender(q).cat
    navigate(cat ? `/derechos/${cat}?q=${encodeURIComponent(q)}` : `/derechos?q=${encodeURIComponent(q)}`)
  }
  const Icon = g ? categoryIcons[g.id] : Scales
  const pistas = e.cat ? Math.min(5, Math.max(1, Math.round(e.puntos[e.cat] / 2))) : 0
  return (
    <section className="lx-rights" id="derechos">
      <LiveLines />
      <Spot />
      <div className="lx-wrap lx-rights-grid2">
        <div className="lx-rights-copy" data-reveal>
          <p className="lx-kicker lx-kicker-light"><Sparkle weight="fill" size={18} /> Gratis y sin crear cuenta</p>
          <h2 className="lx-wsplit"><Words text="Conozca sus derechos" /></h2>
          <p>¿Le pasó algo? Cuéntelo como se lo contaría a un amigo y le mostramos, gratis, lo que dice la ley.</p>
          <CaseSearch key={pick} initial={typed} voice={false} onSearch={buscar} onType={setTyped} placeholder="Escriba aquí lo que le pasó" className="lx-case-search" />
          <div className="lx-tryit">
            <small>Pruebe con</small>
            {EJEMPLOS.slice(0, 4).map((x) => <button key={x} type="button" className={typed === x ? 'on' : ''} onClick={() => { setTyped(x); setPick((n) => n + 1) }}>{x}</button>)}
          </div>
        </div>

        <div className="lx-reader" data-reveal aria-live="polite">
          <ArcBg />
          {g ? (
            <div className="lx-reader-card lx-hud" key={g.id}>
              <svg className="lx-nl-arc" viewBox="0 0 400 120" aria-hidden="true"><path d="M10 110 C 120 10, 290 -5, 395 40 C 290 18, 130 30, 10 110 Z" /></svg>
              {ejemplo && <span className="lx-nl-tag">Ejemplo</span>}
              <div className="lx-reader-head">
                <span className="lx-reader-ic lx-hex"><Icon size={30} weight="fill" /></span>
                <div><small>{ejemplo ? 'Su caso sería de' : 'Su caso es de'}</small><b>{categoryName(g.id)}</b></div>
              </div>
              <div className="lx-meter" aria-label={`Pistas encontradas: ${pistas} de 5`}>
                <small>Pistas encontradas</small>
                <span>{[0, 1, 2, 3, 4].map((k) => <i key={k} className={k < pistas ? 'on' : ''} style={{ ['--d' as string]: k }} />)}</span>
              </div>
              {e.temas.length > 0 && (
                <div className="lx-reader-tags">
                  <small>Entendimos</small>
                  {e.temas.map((t, i) => <span key={t} style={{ ['--d' as string]: i }}>{t}</span>)}
                </div>
              )}
              <ul className="lx-reader-list">
                {g.derechos.slice(0, 3).map((d, i) => (
                  <li key={d.t} style={{ ['--d' as string]: i }}><span className="lx-hud-n">0{i + 1}</span><div><b>{d.t}</b><small>{d.d}</small></div></li>
                ))}
              </ul>
              <Link to={`/derechos/${g.id}${!ejemplo ? `?q=${encodeURIComponent(typed)}` : ''}`} className="lx-reader-go">Leer la guía completa <ArrowRight weight="bold" size={18} /></Link>
            </div>
          ) : (
            <div className="lx-reader-card lx-hud lx-reader-empty" key="vacio">
              <span className="lx-reader-ic"><Scales size={30} weight="fill" /></span>
              <b>{text.trim() ? 'Siga contando…' : 'Cuéntenos qué le pasó'}</b>
              <small>Por ejemplo: «{EJEMPLOS[1]}»</small>
            </div>
          )}
        </div>
      </div>

      <div className="lx-facts" aria-label="Derechos que todos deberían conocer">
        <div className="lx-facts-track">
          {[...DATOS, ...DATOS].map((d, i) => {
            const I = categoryIcons[d.cat]
            return (
              <Link key={i} to={`/derechos/${d.cat}`} className="lx-fact" aria-hidden={i >= DATOS.length} tabIndex={i >= DATOS.length ? -1 : undefined}>
                <I weight="fill" size={18} /> <b>{d.t}</b>{d.ley && <small>{d.ley}</small>}
              </Link>
            )
          })}
        </div>
      </div>

    </section>
  )
}

/* ---------- Portada animada: el servicio contado en un teléfono ---------- */
const HISTORIAS: { q: string; abogado: string }[] = [
  { q: 'me despidieron sin aguinaldo', abogado: 'andrea-castillo' },
  { q: 'el papá del niño no da pensión', abogado: 'valeria-paz' },
  { q: 'me quieren quitar el terreno', abogado: 'daniel-rivera' },
]
const ESCENAS = ['Cuéntenos', 'Entendemos', 'Su abogado', 'Agendado', 'Su caso'] as const
const ORBITA = ['laboral', 'familia', 'penal', 'civil', 'inmuebles', 'tramites', 'mercantil'] as const

function HeroStory() {
  const still = reduceMotion()
  const [h, setH] = useState(0)        // historia
  const [scene, setScene] = useState(still ? 2 : 0)
  const [typed, setTyped] = useState(still ? HISTORIAS[0].q : '')
  const story = HISTORIAS[h]
  useEffect(() => {
    if (still) return
    let t = 0
    if (scene === 0) {
      if (typed.length < story.q.length) t = window.setTimeout(() => setTyped(story.q.slice(0, typed.length + 1)), 90 + Math.random() * 60)
      else t = window.setTimeout(() => setScene(1), 1400)
    } else if (scene < ESCENAS.length - 1) t = window.setTimeout(() => setScene(scene + 1), 3400)
    else t = window.setTimeout(() => { setH((h + 1) % HISTORIAS.length); setTyped(''); setScene(0) }, 3800)
    return () => clearTimeout(t)
  }, [scene, typed, story, h, still])
  const e = entender(story.q)
  const cat = e.cat ?? 'laboral'
  const CatIcon = categoryIcons[cat]
  const l = getLawyer(story.abogado)
  return (
    <div className="lx-story" aria-label="Así funciona Next Legal">
      <div className="lx-story-arcs" aria-hidden="true"><i /><i /><i /></div>
      <div className="lx-story-glow" aria-hidden="true" />
      <span className="lx-story-ring" key={`r${h}-${scene}`} aria-hidden="true" />
      <span className="lx-story-ring two" key={`q${h}-${scene}`} aria-hidden="true" />
      <div className="lx-orbit-wrap" aria-hidden="true"><ul className="lx-orbit">
        {ORBITA.map((c, i) => { const I = categoryIcons[c]; return <li key={c} style={{ ['--a' as string]: `${(360 / ORBITA.length) * i}deg` }} className={c === cat && scene >= 1 ? 'on' : ''}><span><I weight="fill" size={26} /></span></li> })}
      </ul></div>
      <span className="lx-float f1" aria-hidden="true"><SealCheck weight="fill" size={18} /> Abogados verificados</span>
      <span className="lx-float f2" aria-hidden="true"><HandCoins weight="fill" size={18} /> Precio claro</span>
      <span className="lx-float f3" aria-hidden="true"><LockSimple weight="fill" size={18} /> Confidencial</span>

      <div className="lx-phone-wrap lx-tilt">
      <span className="lx-phone-holo" aria-hidden="true" />
      <div className="lx-phone">
        <div className="lx-phone-notch" />
        <div className="lx-phone-bar"><BrandLogo tone="dark" animated={false} className="lx-phone-logo" /><span className="lx-phone-step">{ESCENAS[scene]}</span></div>
        <div className="lx-phone-screen" key={`${h}-${scene}`}>
          <span className="lx-scan" aria-hidden="true" />
          {scene === 0 && (
            <div className="lx-sc lx-sc-ask">
              <p className="lx-sc-hi">¿Cuál es su problema?</p>
              <div className="lx-sc-input"><MagnifyingGlass weight="bold" size={18} /><span>{typed}<i className="lx-caret" /></span></div>
            </div>
          )}
          {scene === 1 && (
            <div className="lx-sc lx-sc-get">
              <span className="lx-sc-bigic"><CatIcon weight="fill" size={40} /></span>
              <small>Su caso es de</small>
              <b>{categoryName(cat)}</b>
              <div className="lx-sc-tags">{e.temas.map((t, i) => <span key={t} style={{ ['--d' as string]: i }}>{t}</span>)}</div>
            </div>
          )}
          {scene === 2 && l && (
            <div className="lx-sc lx-sc-law">
              <div className="lx-sc-avatar">{l.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</div>
              <b>{l.name}</b>
              <small>{categoryName(l.category)} · {l.city}</small>
              <ul>
                <li style={{ ['--d' as string]: 0 }}><CheckCircle weight="fill" size={18} /> Colegiación N.º {l.bar}</li>
                <li style={{ ['--d' as string]: 1 }}><CheckCircle weight="fill" size={18} /> {l.years} años de experiencia</li>
                <li style={{ ['--d' as string]: 2 }}><Star weight="fill" size={18} /> {l.rating.toFixed(1)} de 5</li>
              </ul>
              <img className="lx-sc-seal" src={asset('/img/sello.svg')} alt="" />
            </div>
          )}
          {scene === 3 && l && (
            <div className="lx-sc lx-sc-date">
              <div className="lx-sc-cal"><small>mar</small><b>10</b><small>dic</small></div>
              <b>Consulta agendada</b>
              <small>9:00 a.m. · por videollamada</small>
              <div className="lx-sc-price"><span>Total</span><b>{formatLempiras(Math.round(l.consultationPrice * 1.1)).replace('.00', '')}</b></div>
              <span className="lx-sc-ok"><CheckCircle weight="fill" size={22} /> Confirmada</span>
            </div>
          )}
          {scene === 4 && (
            <div className="lx-sc lx-sc-case">
              <b>Su caso avanza</b>
              <ol>
                {['Consulta realizada', 'Documentos revisados', 'Reclamo presentado', 'Resolución'].map((x, i) => <li key={x} className={i < 3 ? 'done' : ''} style={{ ['--d' as string]: i }}><span />{x}</li>)}
              </ol>
              <span className="lx-sc-chat"><ChatCircleText weight="fill" size={18} /> Su abogado le escribió</span>
            </div>
          )}
        </div>
        <div className="lx-phone-dots">{ESCENAS.map((x, i) => <i key={x} className={i === scene ? 'on' : i < scene ? 'past' : ''} />)}</div>
      </div>
      </div>
    </div>
  )
}

/* ---------- El derecho al derecho ---------- */
const MANIFIESTO = 'Conocer sus derechos también es un derecho.'
const CLAVE = new Set(['derechos', 'derecho.'])

/** Número que sube desde cero cuando aparece en pantalla. */
function CountUp({ to, prefix = '', suffix = '' }: { to: number; prefix?: string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [n, setN] = useState(reduceMotion() ? to : 0)
  useEffect(() => {
    const el = ref.current
    if (!el || reduceMotion()) return
    let raf = 0
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return
      io.disconnect()
      const t0 = performance.now()
      const tick = (t: number) => {
        const k = Math.min(1, (t - t0) / 1600)
        setN(Math.round(to * (1 - Math.pow(1 - k, 3))))
        if (k < 1) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }, { threshold: 0.6 })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [to])
  return <span ref={ref}>{prefix}{n.toLocaleString('es-HN')}{suffix}</span>
}

/** «El derecho al derecho»: la frase se enciende palabra por palabra mientras se baja. */
function Manifesto() {
  const ref = useRef<HTMLElement>(null)
  const count = useWaitlist()
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (reduceMotion()) { el.style.setProperty('--p', '1'); return }
    let raf = 0
    const paint = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const p = (innerHeight * 0.9 - r.top) / (r.height * 1.25)
      el.style.setProperty('--p', Math.min(1, Math.max(0, p)).toFixed(3))
    }
    // Solo escucha el scroll mientras la sección está en pantalla.
    const on = () => { if (!raf) raf = requestAnimationFrame(paint) }
    const io = new IntersectionObserver(([en]) => {
      if (en.isIntersecting) { paint(); window.addEventListener('scroll', on, { passive: true }) }
      else window.removeEventListener('scroll', on)
    })
    io.observe(el)
    return () => { io.disconnect(); window.removeEventListener('scroll', on); cancelAnimationFrame(raf) }
  }, [])
  const words = MANIFIESTO.split(' ')
  return (
    <section className="lx-manifesto" id="nosotros" ref={ref} style={{ ['--n' as string]: words.length }}>
      <ArcBg />
      <div className="lx-wrap">
        <p className="lx-kicker"><Scales weight="fill" size={18} /> El derecho al derecho</p>
        <p className="lx-manifesto-text">
          {words.map((w, i) => <Fragment key={i}>{i > 0 && ' '}<span className={CLAVE.has(w.toLowerCase()) ? 'k' : undefined} style={{ ['--i' as string]: i }}>{w}</span></Fragment>)}
        </p>
        <p className="lx-manifesto-sub" data-reveal>Por eso las guías de Next Legal son gratis y abiertas para todas las personas, con cuenta o sin ella.</p>
        <dl className="lx-stats">
          <div data-reveal style={{ ['--d' as string]: 0 }}><dt>departamentos con atención en línea</dt><dd><CountUp to={18} /></dd></div>
          <div data-reveal style={{ ['--d' as string]: 1 }}><dt>sedes para atenderle en persona</dt><dd><CountUp to={2} /></dd></div>
          <div data-reveal style={{ ['--d' as string]: 2 }}><dt>consultas desde</dt><dd><CountUp to={Math.round(minPrice / 100)} prefix="L " /></dd></div>
          <div data-reveal style={{ ['--d' as string]: 3 }}><dt>personas ya registradas</dt><dd><CountUp to={count} /></dd></div>
        </dl>
      </div>
    </section>
  )
}

/** Botón flotante en el celular: registrarse queda siempre a un toque. */
function StickyJoin({ hidden, launched }: { hidden: boolean; launched: boolean }) {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const on = () => setShow(window.scrollY > 700)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  const on = show && !hidden
  return launched
    ? <Link to="/entrar" className={`lx-sticky ${on ? 'on' : ''}`} tabIndex={on ? 0 : -1}><SignIn weight="fill" size={20} /> Iniciar sesión</Link>
    : <button type="button" className={`lx-sticky ${on ? 'on' : ''}`} tabIndex={on ? 0 : -1} onClick={() => openJoin('correo')}><EnvelopeSimple weight="fill" size={20} /> Crear mi cuenta gratis</button>
}

/** Arcos del logo, grandes y lentos: el elemento gráfico propio de Next Legal para fondos. */
function ArcBg() {
  return <div className="lx-arcbg" aria-hidden="true"><i /><i /><i /></div>
}

/* ---------- Movimiento ---------- */
/** Título que entra palabra por palabra, cada una desde abajo y con un giro leve. */
function Words({ text }: { text: string }) {
  return <>{text.split(' ').map((w, i) => <Fragment key={`${i}-${w}`}>{i > 0 && ' '}<span className="w"><i style={{ ['--i' as string]: i }}>{w}</i></span></Fragment>)}</>
}

/** Tarjetas que se inclinan en 3D siguiendo el mouse. */
function useTilt() {
  useEffect(() => {
    if (reduceMotion() || !window.matchMedia('(pointer: fine)').matches) return
    let last: HTMLElement | null = null
    const move = (e: PointerEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>('.lx-tilt')
      if (last && last !== el) { last.style.removeProperty('--rx'); last.style.removeProperty('--ry') }
      last = el
      if (!el) return
      const r = el.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5
      el.style.setProperty('--rx', `${(-y * 8).toFixed(2)}deg`)
      el.style.setProperty('--ry', `${(x * 10).toFixed(2)}deg`)
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [])
}

/** Luz que sigue al mouse dentro de una sección oscura. */
function Spot() {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = ref.current, host = el?.parentElement
    if (!el || !host || reduceMotion() || !window.matchMedia('(pointer: fine)').matches) return
    const move = (e: PointerEvent) => {
      const r = host.getBoundingClientRect()
      el.style.transform = `translate3d(${e.clientX - r.left - 300}px, ${e.clientY - r.top - 300}px, 0)`
      el.style.opacity = '1'
    }
    const out = () => { el.style.opacity = '0' }
    host.addEventListener('pointermove', move, { passive: true })
    host.addEventListener('pointerleave', out)
    return () => { host.removeEventListener('pointermove', move); host.removeEventListener('pointerleave', out) }
  }, [])
  return <span ref={ref} className="lx-spot" aria-hidden="true" />
}


/** Abogados en un carril horizontal: avanza solo, se detiene al tocarlo y se puede deslizar. */
function ProRail() {
  const ref = useRef<HTMLDivElement>(null)
  const [hold, setHold] = useState(false)
  const step = (dir: number) => {
    const el = ref.current
    if (!el) return
    const card = el.querySelector<HTMLElement>('.lx-rail-item')
    const w = (card?.offsetWidth ?? 400) + 24
    const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 8
    el.scrollTo({ left: dir > 0 && end ? 0 : el.scrollLeft + dir * w, behavior: reduceMotion() ? 'auto' : 'smooth' })
  }
  useEffect(() => {
    if (hold || reduceMotion()) return
    const t = setInterval(() => step(1), 7000)
    return () => clearInterval(t)
  }, [hold])
  return (
    <div className="lx-rail-wrap" onPointerEnter={() => setHold(true)} onPointerLeave={() => setHold(false)} onTouchStart={() => setHold(true)}>
      <div className="lx-pros lx-rail" ref={ref} data-reveal>
        {pros.map((l, i) => <div className="lx-rail-item" key={l.id}><ProCard l={l} i={i} /></div>)}
      </div>
      <div className="lx-rail-nav">
        <button type="button" onClick={() => step(-1)} aria-label="Abogado anterior"><ArrowRight weight="bold" size={22} style={{ transform: 'scaleX(-1)' }} /></button>
        <button type="button" onClick={() => step(1)} aria-label="Siguiente abogado"><ArrowRight weight="bold" size={22} /></button>
      </div>
    </div>
  )
}

/** Al llegar con #seccion desde otra página, baja hasta esa sección. */
function useHashScroll() {
  const { hash } = useLocation()
  useEffect(() => {
    if (!hash) return
    const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 300)
    return () => clearTimeout(t)
  }, [hash])
}

/* ---------- Comparación ---------- */
type Mark = 'si' | 'no' | 'parcial'
const compareCols = ['Next Legal', 'Bufete tradicional', 'Bufete con página web']
const compareRows: { label: string; marks: Mark[] }[] = [
  { label: 'Ve el precio de la consulta antes de ir', marks: ['si', 'no', 'parcial'] },
  { label: 'Aprende sus derechos gratis, sin cita', marks: ['si', 'no', 'parcial'] },
  { label: 'Elige entre varios abogados verificados', marks: ['si', 'no', 'no'] },
  { label: 'Lee opiniones de otros clientes', marks: ['si', 'no', 'parcial'] },
  { label: 'Agenda desde el celular, a cualquier hora', marks: ['si', 'no', 'parcial'] },
  { label: 'Consulta por videollamada desde su departamento', marks: ['si', 'parcial', 'parcial'] },
  { label: 'Ve los avances y documentos de su caso', marks: ['si', 'no', 'parcial'] },
]
// El camino de siempre contra el de Next Legal, paso por paso.
const caminos = {
  antes: ['Pedir el nombre de un abogado a un conocido', 'Llamar para preguntar cuánto cobra', 'Ir en persona y esperar turno', 'Llamar otra vez para saber cómo va su caso'],
  nl: ['Escribir lo que le pasó, con sus palabras', 'Comparar abogados verificados y sus precios', 'Agendar y pagar desde el celular', 'Seguir su caso en la app'],
}
const markText: Record<Mark, string> = { si: 'Sí', no: 'No', parcial: 'En parte' }
function MarkIcon({ m }: { m: Mark }) {
  if (m === 'si') return <CheckCircle weight="fill" size={22} className="lx-mk lx-mk-si" aria-label={markText.si} />
  if (m === 'no') return <XCircle weight="fill" size={22} className="lx-mk lx-mk-no" aria-label={markText.no} />
  return <MinusCircle weight="fill" size={22} className="lx-mk lx-mk-parcial" aria-label={markText.parcial} />
}

function CompareSection() {
  return (
    <section className="lx-section lx-paper" id="por-que">
      <div className="lx-wrap">
        <h2 className="lx-h2 lx-wsplit" data-reveal><Words text="Por qué Next Legal" /></h2>
        <p className="lx-sub" data-reveal>Lo mismo que un buen bufete, sin las vueltas de siempre.</p>
        <div className="lx-vs" data-reveal>
          <div className="lx-vs-col">
            <p className="lx-vs-k">En un bufete tradicional</p>
            <ol>{caminos.antes.map((x) => <li key={x}>{x}</li>)}</ol>
          </div>
          <div className="lx-vs-col is-us">
            <p className="lx-vs-k">Con Next Legal</p>
            <ol>{caminos.nl.map((x) => <li key={x}>{x}</li>)}</ol>
          </div>
        </div>
        <div className="lx-compare" data-reveal role="table" aria-label="Comparación de Next Legal con otros bufetes">
          <div className="lx-compare-row lx-compare-head" role="row">
            <span role="columnheader"><span className="lx-sr">Qué ofrece</span></span>
            {compareCols.map((c, i) => <span key={c} role="columnheader" className={i === 0 ? 'is-us' : ''}>{c}</span>)}
          </div>
          {compareRows.map((r, ri) => (
            <div key={r.label} className="lx-compare-row" role="row" data-reveal="row" style={{ ['--d' as string]: ri }}>
              <b role="rowheader">{r.label}</b>
              {r.marks.map((m, i) => (
                <span key={i} role="cell" className={i === 0 ? 'is-us' : ''} data-col={compareCols[i]}>
                  <MarkIcon m={m} /><small>{markText[m]}</small>
                </span>
              ))}
            </div>
          ))}
        </div>
        <p className="lx-compare-note">Comparación general con la forma de trabajar de la mayoría de bufetes en Honduras, a noviembre de 2026. Cada bufete es distinto.</p>
      </div>
    </section>
  )
}

/* ---------- Preguntas frecuentes ---------- */
const faqs: { q: string; a: string }[] = [
  { q: '¿Cómo sé que el abogado es real?', a: 'Antes de publicar un perfil revisamos su identidad y su inscripción en el Colegio de Abogados de Honduras. El número de colegiación aparece en su perfil.' },
  { q: '¿Cuánto cuesta una consulta?', a: `Cada abogado publica su tarifa. Hay consultas desde ${formatLempiras(minPrice).replace('.00', '')}. Al agendar se suma un 10 % por el servicio, y usted ve el total antes de pagar.` },
  { q: '¿Qué pasa si no puedo asistir?', a: 'Puede cancelar desde la app mientras la consulta no se haya realizado. Le devolvemos el pago completo.' },
  { q: '¿Puedo consultar sin salir de casa?', a: 'Sí. Puede hablar con su abogado por videollamada desde cualquier departamento. Si prefiere en persona, hay sedes en Tegucigalpa y San Pedro Sula.' },
  { q: '¿Quién ve lo que cuento sobre mi caso?', a: 'Solo usted y su abogado. Sus mensajes y documentos no se comparten con nadie más.' },
  { q: '¿Cuánto recibe el abogado?', a: 'El abogado recibe completa la tarifa que publica. El 10 % del servicio lo paga el cliente al agendar.' },
]

function FaqSection() {
  return (
    <section className="lx-section" id="preguntas">
      <div className="lx-wrap lx-faq-grid">
        <div data-reveal>
          <h2 className="lx-h2 lx-wsplit"><Words text="Preguntas frecuentes" /></h2>
          <p className="lx-sub">Lo que más nos preguntan antes de agendar.</p>
        </div>
        <div className="lx-faq" data-reveal>
          {faqs.map((f) => (
            <details key={f.q} data-reveal style={{ ['--d' as string]: faqs.indexOf(f) }}>
              <summary><span>{f.q}</span><CaretDown weight="bold" size={20} className="lx-faq-caret" /></summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------- Lista de espera en vivo ---------- */
function useWaitlist() {
  const remote = useRemote()
  const [local, setLocal] = useState(localCount)
  useEffect(() => {
    startRemote()
    const on = () => setLocal(localCount())
    window.addEventListener('nl:lead', on)
    return () => window.removeEventListener('nl:lead', on)
  }, [])
  return remote.count ?? local
}

function HeroLive({ launched }: { launched: boolean }) {
  const n = useWaitlist()
  return <div className="lx-hero-live"><LiveBadge count={n} launched={launched} /></div>
}

function LiveBadge({ count, launched = false }: { count: number; launched?: boolean }) {
  return (
    <span className="lx-live-row">
      <span className="lx-live"><i aria-hidden="true" /> En vivo</span>
      <span><b>{count.toLocaleString('es-HN')}</b> {launched ? 'personas registradas' : 'personas en lista de espera'}</span>
    </span>
  )
}

/* ---------- Registro ---------- */
const clientProblems = ['Despido o salario', 'Divorcio o pensión', 'Deudas o cobros', 'Terrenos o herencias', 'Caso penal', 'Trámites o documentos', 'Mi negocio', 'Otro']
const lawyerAreas = ['Laboral', 'Civil', 'Penal', 'Familia', 'Mercantil', 'Notarial', 'Administrativo', 'Constitucional', 'Tributario', 'Agrario y propiedad', 'Migratorio', 'Ambiental', 'Propiedad intelectual', 'Bancario y financiero']

function Countdown() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t) }, [])
  const remote = useRemote()
  const t = timeLeft(launchOf(remote), now)
  return (
    <div className="lx-countdown" aria-label={`Faltan ${t.days} días para el lanzamiento`}>
      {([[t.days, 'días'], [t.hours, 'horas'], [t.minutes, 'min'], [t.seconds, 'seg']] as const).map(([n, l]) => (
        <span key={l}><b>{pad2(n)}</b><small>{l}</small></span>
      ))}
    </div>
  )
}

function JoinSection({ launched }: { launched: boolean }) {
  const [role, setRole] = useState<LeadRole>('cliente')
  const [done, setDone] = useState<{ first: string; folio: string; url: string } | null>(null)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [picks, setPicks] = useState<string[]>([])
  const nameRef = useRef<HTMLInputElement>(null)
  const [errors, setErrors] = useState<LeadErrors>({})
  const count = useWaitlist()

  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<{ role: LeadRole }>).detail
      setRole(d.role); setPicks([]); setDone(null)
      setTimeout(() => nameRef.current?.focus({ preventScroll: true }), 500)
    }
    window.addEventListener('nl:join', on)
    return () => window.removeEventListener('nl:join', on)
  }, [])

  const options = role === 'cliente' ? clientProblems : lawyerAreas
  const toggle = (o: string) => setPicks((p) => role === 'cliente' ? (p[0] === o ? [] : [o]) : (p.includes(o) ? p.filter((x) => x !== o) : [...p, o]))
  const chooseRole = (r: LeadRole) => { setRole(r); setPicks([]) }

  const [sending, setSending] = useState(false)
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (sending) return
    const need = picks.join(', ')
    const r = validateLead({ name, phone: '', email, via: 'correo', role, need })
    if (!r.ok) return setErrors(r.errors)
    setSending(true)
    const lead = saveLead(r.value)
    // El número de registro y el contador los define el servidor, igual que en el correo.
    const remote = await sendLead(lead)
    const folio = remote ? remote.folio : formatFolio(WAITLIST_BASE + listLeads().length)
    if (remote) setRemoteCount(remote.count)
    setSending(false)
    window.dispatchEvent(new Event('nl:lead'))
    const qs = new URLSearchParams({ nombre: r.value.name, correo: r.value.email, folio, rol: role, ...(need ? { tema: need } : {}) })
    setDone({ first: r.value.name.split(' ')[0], folio, url: `${import.meta.env.BASE_URL}correo?${qs}` })
    setErrors({})
  }

  // En el kiosko el formulario se limpia solo para la siguiente persona.
  useEffect(() => {
    if (!done) return
    const t = setTimeout(() => { setDone(null); setName(''); setEmail(''); setPicks([]) }, 20000)
    return () => clearTimeout(t)
  }, [done])

  const digits = formatFolio(count).split('')

  return (
    <section className="lx-join" id="unete">
      <LiveLines />
      <Spot />
      <div className="lx-wrap lx-join-grid">
        <div className="lx-join-copy" data-reveal>
          <h2 className="lx-wsplit"><Words text={launched ? 'Next Legal ya está abierto' : 'Sea de los primeros en usar Next Legal'} /></h2>
          <p>{launched ? 'Cree su cuenta y busque a su abogado hoy mismo. Cada registro recibe un número en orden de llegada.' : 'Cree su cuenta hoy y reciba acceso prioritario el día del lanzamiento. Cada registro recibe un número en orden de llegada.'}</p>
          <div className="lx-counter" aria-live="polite">
            <div className="lx-counter-digits" aria-hidden="true">{digits.map((d, i) => <span key={`${i}-${d}`}>{d}</span>)}</div>
            <LiveBadge count={count} launched={launched} />
          </div>
          {launched ? (
            <div className="lx-launch lx-launch-open">
              <p>Abierto desde el 10 de diciembre de 2026</p>
              <Link to="/entrar" className="lx-btn lx-btn-lg"><SignIn weight="fill" size={20} /> Iniciar sesión</Link>
            </div>
          ) : (
            <div className="lx-launch">
              <p>El lanzamiento es en</p>
              <Countdown />
            </div>
          )}
        </div>

        <div className="lx-form-card" data-reveal>
          {done ? (
            <div className="lx-ticket" role="status">
              <p>Gracias, {done.first}. Su número de registro es</p>
              <div className="lx-ticket-no">N.º {done.folio}</div>
              <p className="lx-muted">{launched ? 'Le enviamos un correo de bienvenida con su número. Ya puede entrar con su correo.' : 'Le enviamos un correo de bienvenida con su número y la cuenta regresiva para el lanzamiento.'}</p>
              <div className="lx-ticket-seal"><Seal stamped /></div>
              <div className="lx-ticket-actions">
                <a href={done.url} target="_blank" rel="noopener" className="lx-btn lx-btn-lg"><EnvelopeSimple weight="fill" size={20} /> Ver el correo</a>
                {launched
                  ? <Link to="/entrar" className="lx-btn lx-btn-lg lx-btn-ink lx-btn-home"><SignIn weight="fill" size={20} /> Entrar a Next Legal</Link>
                  : <Link to="/inicio" className="lx-btn lx-btn-lg lx-btn-ink lx-btn-home"><House weight="fill" size={20} /> Ir al inicio</Link>}
              </div>
            </div>
          ) : (
            <form onSubmit={submit} noValidate>
              <fieldset className="lx-role">
                <legend>¿Qué busca?</legend>
                <label className={role === 'cliente' ? 'on' : ''}><input type="radio" name="role" checked={role === 'cliente'} onChange={() => chooseRole('cliente')} /><UserCheck weight="fill" size={22} /> Necesito un abogado</label>
                <label className={role === 'abogado' ? 'on' : ''}><input type="radio" name="role" checked={role === 'abogado'} onChange={() => chooseRole('abogado')} /><Briefcase weight="fill" size={22} /> Soy abogado</label>
              </fieldset>
              <label className="lx-field">
                <span>Nombre</span>
                <input ref={nameRef} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="Su nombre y apellido" aria-invalid={!!errors.name} />
                {errors.name && <small className="lx-err">{errors.name}</small>}
              </label>
              <label className="lx-field">
                <span>Correo electrónico</span>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" inputMode="email" placeholder="nombre@gmail.com" aria-invalid={!!errors.email} />
                {errors.email && <small className="lx-err">{errors.email}</small>}
              </label>
              <fieldset className="lx-picks" key={role}>
                <legend>{role === 'cliente' ? '¿Cuál es su problema?' : '¿En qué áreas ejerce? Puede elegir varias'}</legend>
                <div>
                  {options.map((o, i) => (
                    <button key={o} type="button" aria-pressed={picks.includes(o)} className={picks.includes(o) ? 'on' : ''} onClick={() => toggle(o)} style={{ ['--d' as string]: i } as CSSProperties}>
                      {picks.includes(o) && <CheckCircle weight="fill" size={16} />} {o}
                    </button>
                  ))}
                </div>
              </fieldset>
              <button className="lx-btn lx-btn-lg lx-btn-block" disabled={sending}>
                <span>{sending ? 'Enviando…' : role === 'cliente' ? 'Crear mi cuenta' : 'Crear cuenta de abogado'}</span>
                <span className="lx-btn-icon"><EnvelopeSimple weight="fill" size={22} /></span>
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
