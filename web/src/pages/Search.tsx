import { CheckCircle, Clock, MapPin, Lightbulb } from '@phosphor-icons/react'
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import type { CategoryId } from '../data/mock'
import { categories, lawyers } from '../data/mock'
import { Stars, categoryIcons, categoryName } from '../components/ui'
import { CaseSearch } from '../components/CaseSearch'
import { ATIENDE, buscarAbogados } from '../lib/indexador'
import { LawyerArch } from '../components/visual'
import { useApp } from '../lib/app'
import { asset } from '../lib/asset'
import { nextFreeSlot } from '../lib/db'
import { formatTime, relativeDay, today } from '../lib/dates'
import { effectiveSettings, modesLabel } from '../lib/lawyers'
import { formatLempiras } from '../lib/money'
import { getDb } from '../lib/store'
import { TOPIC_PHOTO } from './topics'

type ModeFilter = 'Todos' | 'En línea' | 'Presencial'

export default function Search() {
  const { db } = useApp()
  const [params, setParams] = useSearchParams()
  const cat = params.get('cat') as CategoryId | null
  const q = params.get('q') ?? ''
  const [mode, setMode] = useState<ModeFilter>('Todos')
  const ref = today()

  // El indexador entiende lo que la persona escribió y ordena a los abogados; si no entiende, se muestran todos y los temas.
  const { entendido, base } = useMemo(() => {
    if (cat) return { entendido: null, base: lawyers.filter((l) => l.category === (ATIENDE[cat] ?? cat)) }
    if (!q.trim()) return { entendido: null, base: lawyers }
    const r = buscarAbogados(q, lawyers)
    return { entendido: r.entendido, base: r.lista.length ? r.lista : lawyers }
  }, [cat, q])
  const perdido = !!q.trim() && !cat && !entendido?.cat && base === lawyers
  const results = base.filter((l) => {
    const modes = db.settings[l.id]?.modes ?? l.modes
    return mode === 'Todos' || modes.includes(mode)
  })
  const shown = cat ?? entendido?.cat ?? null
  const label = shown ? categoryName(shown) : 'Todos los abogados'
  const search = (text: string) => { setParams({ q: text }); setMode('Todos') }

  return (
    <div className="page">
      <CaseSearch key={q} initial={q} onSearch={search} className="hero-search search-box" />

      {entendido?.cat && (
        <div className="understood" role="status">
          <span className="understood-ic">{(() => { const I = categoryIcons[entendido.cat]; return <I size={30} weight="fill" /> })()}</span>
          <div>
            <p>Su caso es de <b>{categoryName(entendido.cat)}</b></p>
            {entendido.temas.length > 0 && <small>Entendimos: {entendido.temas.join(' · ')}{entendido.ciudad ? ` · ${entendido.ciudad}` : ''}</small>}
            <small><Link to={`/sus-derechos/${entendido.cat}`} className="link-btn">Lea sus derechos sobre este tema</Link></small>
            {entendido.otra && <small>También puede ser: <button type="button" className="link-btn" onClick={() => setParams({ cat: entendido.otra! })}>{categoryName(entendido.otra)}</button></small>}
          </div>
        </div>
      )}
      {perdido && (
        <div className="understood lost" role="status">
          <span className="understood-ic"><Lightbulb size={30} weight="fill" /></span>
          <div>
            <p>No entendimos bien su caso</p>
            <small>Toque el tema que más se parezca, o dígalo con otras palabras.</small>
            <div className="lost-topics">
              {categories.map((c) => { const I = categoryIcons[c.id]; return <button key={c.id} type="button" onClick={() => setParams({ cat: c.id })}><I size={22} weight="fill" /> {c.name.replace('Derecho de ', '').replace('Derecho ', '')}</button> })}
            </div>
          </div>
        </div>
      )}

      <header className={`search-head ${shown ? 'has-photo' : ''}`} style={shown ? { backgroundImage: `linear-gradient(90deg, rgba(14,31,71,.96) 40%, rgba(14,31,71,.35)), url(${asset(TOPIC_PHOTO[shown])})` } : undefined}>
        <p>Abogados para</p>
        <h1>{label}</h1>
        <span>{results.length === 1 ? '1 abogado disponible' : `${results.length} abogados disponibles`}</span>
      </header>

      <div className="filters">
        <div className="topic-chips" role="group" aria-label="Tema">
          <button aria-pressed={!cat} className={cat ? '' : 'active'} onClick={() => setParams({})}>Todos</button>
          {categories.map((c) => <button key={c.id} aria-pressed={cat === c.id} className={cat === c.id ? 'active' : ''} onClick={() => setParams({ cat: c.id })}>{c.name.replace('Derecho de ', '').replace('Derecho ', '')}</button>)}
        </div>
        <div className="segmented" role="group" aria-label="Forma de atención">
          {(['Todos', 'En línea', 'Presencial'] as ModeFilter[]).map((m) => (
            <button key={m} aria-pressed={mode === m} className={mode === m ? 'active' : ''} onClick={() => setMode(m)}>{m}</button>
          ))}
        </div>
      </div>

      {results.length === 0 ? (
        <div className="understood lost"><div><p>No hay abogados {mode === 'En línea' ? 'en línea' : 'presenciales'} para este tema</p><button className="btn btn-outline" onClick={() => setMode('Todos')}>Ver todos</button></div></div>
      ) : (
        <ul className="lawyer-results stagger">
          {results.map((l) => {
            const s = effectiveSettings(db, l)
            const free = s.acceptsNew ? nextFreeSlot(getDb(), l.id, s, ref) : null
            return (
              <li key={l.id} className="lawyer-result">
                <Link to={`/abogado/${l.id}`} className="lawyer-result-photo" aria-label={`Ver el perfil de ${l.name}`}><LawyerArch lawyer={l} /></Link>
                <div className="lawyer-result-body">
                  <h2><Link to={`/abogado/${l.id}`}>{l.name}</Link></h2>
                  <p className="muted">{categoryName(l.category)} · {l.years} años de experiencia</p>
                  <span className="result-meta"><Stars rating={l.rating} reviews={l.reviews} /> <span className="muted small with-ic"><MapPin weight="fill" size={15} /> {l.city} · {modesLabel(s.modes)}</span></span>
                  {l.helps ? (
                    <ul className="helps small">{l.helps.slice(0, 2).map((h) => <li key={h}><CheckCircle weight="fill" size={17} /> {h}</li>)}</ul>
                  ) : <p className="small">{s.bio}</p>}
                </div>
                <div className="lawyer-result-side">
                  <span><b>{formatLempiras(s.price)}</b><small className="muted">la consulta de 60 minutos</small></span>
                  {free ? <p className="free-slot"><Clock size={16} weight="fill" /> Libre {relativeDay(free.date, ref).toLowerCase()}, {formatTime(free.time)}</p> : <p className="muted small">Agenda llena por ahora</p>}
                  <div className="lawyer-result-actions">
                    {free && <Link to={`/agendar/${l.id}`} className="btn btn-primary">Agendar</Link>}
                    <Link to={`/abogado/${l.id}`} className="btn btn-outline">Ver perfil</Link>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
