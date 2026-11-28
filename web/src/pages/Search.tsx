import { ArrowRight, CheckCircle, Clock, Lightbulb, MapPin, Phone, Sparkle, Star, Warning } from '@phosphor-icons/react'
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import type { CategoryId } from '../data/mock'
import { categories, lawyers } from '../data/mock'
import { Stars, categoryIcons, categoryName } from '../components/ui'
import { CaseSearch } from '../components/CaseSearch'
import { PIDE_TEXTO, abogadosPara } from '../lib/contexto'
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

  // Se lee lo que la persona escribió (aunque venga con un tema ya elegido): quién es en el caso, qué quiere
  // y qué abogado atiende justo eso. Si no se entiende, se muestran todos y los temas.
  const { ctx, cat: shown, lista } = useMemo(() => abogadosPara(q, lawyers, cat), [cat, q])
  const sit = ctx?.situacion
  const perdido = !!q.trim() && !shown
  const results = lista.filter(({ lawyer: l }) => {
    const modes = db.settings[l.id]?.modes ?? l.modes
    return mode === 'Todos' || modes.includes(mode)
  })
  const label = shown ? categoryName(shown) : 'Todos los abogados'
  const recomendados = results.filter((r) => r.razon).length
  const search = (text: string) => { setParams({ q: text }); setMode('Todos') }
  const elegirTema = (c: CategoryId) => setParams(q ? { cat: c, q } : { cat: c })

  return (
    <div className="page">
      <CaseSearch key={q} initial={q} onSearch={search} className="hero-search search-box" />

      {sit && (
        <div className="understood ctx-understood" role="status">
          <span className="understood-ic">{(() => { const I = categoryIcons[sit.cat]; return <I size={30} weight="fill" /> })()}</span>
          <div>
            <small className="ctx-kicker"><Sparkle size={14} weight="fill" /> Lo que entendimos de su caso</small>
            <p><b>{sit.titulo}</b></p>
            <small>{sit.rol}{ctx?.pide ? ` · Quiere saber ${PIDE_TEXTO[ctx.pide]}` : ''}{ctx?.entendido.ciudad ? ` · ${ctx.entendido.ciudad}` : ''}</small>
            <small className="ctx-said">Usted escribió: «{q}»</small>
            <Link to={`/sus-derechos/${sit.cat}?q=${encodeURIComponent(q)}&s=${sit.id}`} className="ctx-law">Lo que dice la ley sobre su caso <ArrowRight size={16} weight="bold" /></Link>
          </div>
        </div>
      )}
      {sit && ctx?.urgente && sit.alerta && (
        <div className="ctx-alert" role="alert">
          <Warning size={26} weight="fill" />
          <div><b>{sit.alerta.texto}</b><div className="ctx-alert-tels">{sit.alerta.tels.map((t) => <a key={t.n} href={`tel:${t.n}`} className="btn"><Phone size={18} weight="fill" /> {t.label}</a>)}</div></div>
        </div>
      )}
      {!sit && shown && q.trim() && (
        <div className="understood" role="status">
          <span className="understood-ic">{(() => { const I = categoryIcons[shown]; return <I size={30} weight="fill" /> })()}</span>
          <div>
            <p>Su caso es de <b>{categoryName(shown)}</b></p>
            {ctx && ctx.entendido.temas.length > 0 && <small>Entendimos: {ctx.entendido.temas.join(' · ')}</small>}
            <small>Si nos cuenta un poco más (qué pasó y qué quiere lograr), le mostramos primero a quien atiende justo eso.</small>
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
              {categories.map((c) => { const I = categoryIcons[c.id]; return <button key={c.id} type="button" onClick={() => elegirTema(c.id)}><I size={22} weight="fill" /> {c.name.replace('Derecho de ', '').replace('Derecho ', '')}</button> })}
            </div>
          </div>
        </div>
      )}

      <header className={`search-head ${shown ? 'has-photo' : ''}`} style={shown ? { backgroundImage: `linear-gradient(90deg, rgba(14,31,71,.96) 40%, rgba(14,31,71,.35)), url(${asset(TOPIC_PHOTO[shown])})` } : undefined}>
        <p>Abogados para</p>
        <h1>{label}</h1>
        <span>{results.length === 1 ? '1 abogado disponible' : `${results.length} abogados disponibles`}{recomendados > 0 ? ` · ${recomendados === 1 ? '1 atiende' : `${recomendados} atienden`} justo su caso` : ''}</span>
      </header>

      <div className="filters">
        <div className="topic-chips" role="group" aria-label="Tema">
          <button aria-pressed={!shown} className={shown ? '' : 'active'} onClick={() => setParams({})}>Todos</button>
          {categories.map((c) => <button key={c.id} aria-pressed={shown === c.id} className={shown === c.id ? 'active' : ''} onClick={() => elegirTema(c.id)}>{c.name.replace('Derecho de ', '').replace('Derecho ', '')}</button>)}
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
          {results.map(({ lawyer: l, razon }, i) => {
            const s = effectiveSettings(db, l)
            const free = s.acceptsNew ? nextFreeSlot(getDb(), l.id, s, ref) : null
            return (
              <li key={l.id} className={`lawyer-result ${razon ? 'fits' : ''}`}>
                <Link to={`/abogado/${l.id}`} className="lawyer-result-photo" aria-label={`Ver el perfil de ${l.name}`}><LawyerArch lawyer={l} /></Link>
                <div className="lawyer-result-body">
                  {razon && <p className="fit-tag"><Star size={14} weight="fill" /> {i === 0 ? 'Recomendado para su caso' : 'Atiende su caso'} · {razon}</p>}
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
