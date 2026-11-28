import { BookOpenText, Briefcase, CalendarBlank, CheckCircle, ClipboardText, CreditCard, LockSimple, SealCheck, ShieldCheck, UserCircle, VideoCamera, Warning } from '@phosphor-icons/react'
import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { BORRADOR_CASO } from '../lib/contexto'
import { getLawyer } from '../data/mock'
import { Avatar, EmptyState, PageHead, categoryName } from '../components/ui'
import { newId, useApp } from '../lib/app'
import type { Mode } from '../lib/db'
import { PLATFORM_FEE_BPS, bookConsultation, freeSlots, openDays } from '../lib/db'
import { dayNumber, formatLong, formatTime, monthShort, today, weekday } from '../lib/dates'
import { effectiveSettings } from '../lib/lawyers'
import { bookingTotal, formatLempiras } from '../lib/money'
import { getDb, update } from '../lib/store'
import { asset } from '../lib/asset'
import { METAS } from '../data/derechos'
import { ATIENDE, entender } from '../lib/indexador'

const steps = [
  { label: 'Su caso', icon: Briefcase },
  { label: 'Fecha y hora', icon: CalendarBlank },
  { label: 'Resumen', icon: ClipboardText },
  { label: 'Pago', icon: CreditCard },
]
const CARD = 'Visa terminada en 4242'
const DESDE = ['Esta semana', 'Este mes', 'Hace unos meses', 'Hace más de un año']
const PAPELES = ['Contrato', 'Recibos o comprobantes', 'Mensajes o audios', 'Documentos de identidad', 'Ninguno por ahora']
const MIN_RELATO = 20

export default function Booking() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { me, db } = useApp()
  const lawyer = getLawyer(id)
  const [params] = useSearchParams()
  const preDay = params.get('dia'), preSlot = params.get('hora')
  const [step, setStep] = useState(0)
  const [mode, setMode] = useState<Mode | null>(null)
  // Si viene de «Sus derechos», lo que ya escribió llega aquí para no contarlo dos veces.
  const [relato, setRelato] = useState(() => { try { return localStorage.getItem(BORRADOR_CASO) ?? '' } catch { return '' } })
  const [desde, setDesde] = useState<string | null>(null)
  const [meta, setMeta] = useState<string | null>(null)
  const [papeles, setPapeles] = useState<string[]>([])
  const [day, setDay] = useState<string | null>(preDay)
  const [slot, setSlot] = useState<string | null>(preSlot)
  const [error, setError] = useState('')
  const [paid, setPaid] = useState(false)
  // Un solo identificador por intento: tocar "Pagar" dos veces no cobra dos veces.
  const [ids] = useState(() => ({ id: newId(), paymentId: newId() }))

  if (!lawyer) return <EmptyState title="No encontramos ese abogado" text="Vuelva a la búsqueda y elija otro."><Link to="/buscar" className="btn btn-primary">Buscar abogado</Link></EmptyState>
  const s = effectiveSettings(db, lawyer)
  const ref = today()
  const days = openDays(s, ref)
  const theDay = day && days.includes(day) ? day : days[0]
  // Las horas libres se calculan con la agenda completa del abogado, no solo con las consultas propias.
  const slots = theDay ? freeSlots(getDb(), lawyer.id, s, theDay) : []
  const theMode = mode ?? s.modes[0]
  const theSlot = slot && slots.includes(slot) ? slot : null
  const morning = slots.filter((x) => x < '12:00'), afternoon = slots.filter((x) => x >= '12:00')
  const { consultation, fee, total } = bookingTotal(s.price, PLATFORM_FEE_BPS)
  // Sin resumen del caso no se agenda ni se paga: así el abogado llega preparado y la persona sabe qué está pidiendo.
  const relatoOk = relato.trim().length >= MIN_RELATO
  const resumenOk = relatoOk && !!desde && !!meta
  const falta = !relatoOk ? 'Cuente qué pasó (al menos una o dos frases).' : !desde ? 'Diga desde cuándo pasa.' : !meta ? 'Elija qué quiere lograr.' : ''
  const topic = `Qué pasó: ${relato.trim()}\nDesde: ${desde ?? ''}\nQuiere: ${meta ?? ''}\nTiene: ${papeles.length ? papeles.join(', ') : 'Ninguno por ahora'}`
  const parece = relatoOk ? entender(relato).cat : null
  const otroTema = parece && (ATIENDE[parece] ?? parece) !== lawyer.category ? parece : null
  const togglePapel = (p: string) => setPapeles((xs) => p === 'Ninguno por ahora' ? (xs.includes(p) ? [] : [p]) : xs.includes(p) ? xs.filter((x) => x !== p) : [...xs.filter((x) => x !== 'Ninguno por ahora'), p])

  if (!s.acceptsNew || days.length === 0) {
    return <EmptyState icon={CalendarBlank} title="Agenda llena por ahora" text={`${lawyer.name} no tiene horas disponibles. Puede elegir otro abogado del mismo tema.`}><Link to={`/buscar?cat=${lawyer.category}`} className="btn btn-primary">Ver otros abogados</Link></EmptyState>
  }

  const pay = () => {
    if (!resumenOk) { setStep(0); return }
    if (!theSlot) return
    try {
      update((d) => bookConsultation(d, { ...ids, clientId: me.userId, lawyerId: lawyer.id, date: theDay, time: theSlot, mode: theMode, topic, price: s.price, method: CARD, today: ref }))
      setPaid(true)
      try { localStorage.removeItem(BORRADOR_CASO) } catch { /* sin almacenamiento */ }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo agendar. Intente de nuevo.')
      setSlot(null)
      setStep(1)
    }
  }

  if (paid && slot) {
    return (
      <div className="page narrow center done">
        <img src={asset('/img/sello.svg')} alt="" className="seal-stamp" />
        <h1>Consulta agendada</h1>
        <p className="muted">El {formatLong(theDay)} a las {formatTime(slot)} con {lawyer.name}. Le avisaremos cuando confirme.</p>
        <div className="done-actions">
          <button className="btn btn-primary" onClick={() => navigate('/consultas')}>Ver mis consultas</button>
          <button className="btn btn-outline" onClick={() => navigate(`/mensajes?con=${lawyer.id}`)}>Escribirle a {lawyer.name.split(' ')[0]}</button>
        </div>
      </div>
    )
  }

  const canGo = (i: number) => i <= step || (resumenOk && (i === 1 || !!theSlot))

  return (
    <div className="page booking">
      <div className="booking-main">
      <PageHead title="Agendar consulta" sub={`Con ${lawyer.name}, ${categoryName(lawyer.category)}`} />
      <ol className="stepper">
        {steps.map((st, i) => (
          <li key={st.label} className={i <= step ? 'done' : ''} aria-current={i === step ? 'step' : undefined}>
            <button onClick={() => canGo(i) && setStep(i)} disabled={!canGo(i)} aria-label={`Paso ${i + 1}: ${st.label}`}>{i === step ? i + 1 : <st.icon size={16} weight="fill" />}</button>
            <small>{st.label}</small>
          </li>
        ))}
      </ol>

      {step === 0 && (
        <section className="panel">
          <h2>¿Cómo prefiere la consulta?</h2>
          <div className="option-list">
            {s.modes.map((m) => (
              <label key={m} className={`option ${theMode === m ? 'selected' : ''}`}>
                <input type="radio" name="mode" checked={theMode === m} onChange={() => setMode(m)} />
                <span><b>{m}</b><small className="muted">{m === 'En línea' ? 'Por videollamada, desde su celular' : `En la oficina del abogado, en ${lawyer.city}`}</small></span>
              </label>
            ))}
          </div>
          <div className="safe-box">
            <p className="with-ic"><ShieldCheck size={22} weight="fill" /> <b>Usted está protegido</b></p>
            <ul>
              <li><SealCheck size={18} weight="fill" /> Abogado verificado: colegiación N.º {lawyer.bar}</li>
              <li><LockSimple size={18} weight="fill" /> Lo que cuente solo lo verá su abogado</li>
              <li><CheckCircle size={18} weight="fill" /> Precio fijo: {formatLempiras(total)}, sin cobros sorpresa</li>
              <li><CheckCircle size={18} weight="fill" /> Si cancela antes de la consulta, le devolvemos todo</li>
            </ul>
          </div>

          <h2>Cuéntele su caso al abogado</h2>
          <p className="muted">Es obligatorio para agendar. Así su abogado llega preparado y usted aprovecha su consulta.</p>
          <label className="form-field">
            <span>1. ¿Qué pasó?</span>
            <textarea className="field" rows={4} maxLength={600} value={relato} onChange={(e) => setRelato(e.target.value)} placeholder="Escríbalo como se lo contaría a un amigo. Por ejemplo: me despidieron hace un mes y no me pagaron el aguinaldo." />
            <small className={relatoOk ? 'ok-text' : 'muted'}>{relatoOk ? 'Listo' : `Escriba un poco más (${Math.max(0, MIN_RELATO - relato.trim().length)} letras más)`}</small>
          </label>
          {otroTema && (
            <div className="notice-box warn with-ic">
              <Warning size={22} weight="fill" />
              <span>Su caso parece de <b>{categoryName(otroTema)}</b> y {lawyer.name} atiende {categoryName(lawyer.category)}. <Link to={`/buscar?cat=${otroTema}`}>Ver abogados de ese tema</Link> o siga si está seguro.</span>
            </div>
          )}
          <fieldset className="form-field chips-field">
            <legend>2. ¿Desde cuándo?</legend>
            <div className="pill-row">{DESDE.map((x) => <button key={x} type="button" className={`pill ${desde === x ? 'active' : ''}`} aria-pressed={desde === x} onClick={() => setDesde(x)}>{x}</button>)}</div>
          </fieldset>
          <fieldset className="form-field chips-field">
            <legend>3. ¿Qué quiere lograr?</legend>
            <div className="pill-row">{[...METAS[lawyer.category], 'Otra cosa'].map((x) => <button key={x} type="button" className={`pill ${meta === x ? 'active' : ''}`} aria-pressed={meta === x} onClick={() => setMeta(x)}>{x}</button>)}</div>
          </fieldset>
          <fieldset className="form-field chips-field">
            <legend>4. ¿Qué papeles tiene? <small className="muted">(opcional)</small></legend>
            <div className="pill-row">{PAPELES.map((x) => <button key={x} type="button" className={`pill ${papeles.includes(x) ? 'active' : ''}`} aria-pressed={papeles.includes(x)} onClick={() => togglePapel(x)}>{x}</button>)}</div>
          </fieldset>
          <Link to={`/sus-derechos/${lawyer.category}`} className="rights-link"><BookOpenText size={20} weight="fill" /> Antes de su consulta: lea sus derechos en {categoryName(lawyer.category).replace('Derecho de ', '').replace('Derecho ', '').toLowerCase()}</Link>
          {!resumenOk && <p className="muted small center">{falta}</p>}
          <button className="btn btn-primary btn-block" disabled={!resumenOk} onClick={() => setStep(1)}>Continuar</button>
        </section>
      )}

      {step === 1 && (
        <section className="panel">
          {error && <p className="notice-box warn" role="alert">{error}</p>}
          <h2>Elija el día</h2>
          <div className="pill-row">
            {days.map((d) => (
              <button key={d} className={`pill day-pill ${d === theDay ? 'active' : ''}`} aria-pressed={d === theDay} onClick={() => { setDay(d); setSlot(null) }}>
                <small>{weekday(d).slice(0, 3)}</small><b>{dayNumber(d)}</b><small>{monthShort(d)}</small>
              </button>
            ))}
          </div>
          <h2>Elija la hora</h2>
          {slots.length === 0 ? <p className="muted">Ese día ya no tiene horas libres. Elija otro día.</p> : (
            <>
              {[['Por la mañana', morning], ['Por la tarde', afternoon]].map(([label, list]) => (list as string[]).length > 0 && (
                <div key={label as string} className="slot-group">
                  <small className="muted">{label as string}</small>
                  <div className="pill-row">{(list as string[]).map((x) => <button key={x} className={`pill ${x === slot ? 'active' : ''}`} aria-pressed={x === slot} onClick={() => { setSlot(x); setError('') }}>{formatTime(x)}</button>)}</div>
                </div>
              ))}
            </>
          )}
          <button className="btn btn-primary btn-block" disabled={!theSlot} onClick={() => setStep(2)}>Continuar</button>
        </section>
      )}

      {step >= 2 && theSlot && (
        <>
          <section className="panel">
            <h2>Resumen de su consulta</h2>
            <dl className="summary">
              <dt><UserCircle size={18} /> Abogado</dt><dd>{lawyer.name}</dd>
              <dt><Briefcase size={18} /> Tema</dt><dd>{categoryName(lawyer.category)}</dd>
              <dt><CalendarBlank size={18} /> Fecha y hora</dt><dd>{formatLong(theDay)}, {formatTime(theSlot)}</dd>
              <dt><VideoCamera size={18} /> Atención</dt><dd>{theMode}</dd>
            </dl>
          </section>
          <section className="panel">
            <h2>Lo que recibirá su abogado</h2>
            <p className="case-brief">{topic}</p>
            <p className="muted small with-ic"><LockSimple size={14} weight="fill" /> Solo {lawyer.name} lo verá. <button type="button" className="link-btn" onClick={() => setStep(0)}>Cambiar</button></p>
          </section>
          <section className="panel">
            <h2>Lo que va a pagar</h2>
            <div className="row"><span>Consulta de 60 minutos</span><span>{formatLempiras(consultation)}</span></div>
            <div className="row"><span>Servicio de Next Legal</span><span>{formatLempiras(fee)}</span></div>
            <div className="row total"><span>Total</span><span>{formatLempiras(total)}</span></div>
            <p className="muted small">Si la consulta se cancela antes de realizarse, se le devuelve el total.</p>
          </section>
          {step === 2 && <button className="btn btn-primary btn-block btn-lg" disabled={!resumenOk} onClick={() => setStep(3)}>Ir a pagar</button>}
          {step === 3 && (
            <section className="panel">
              <h2>Forma de pago</h2>
              <div className="option-list">
                <label className="option selected">
                  <input type="radio" name="card" checked readOnly />
                  <span className="visa">VISA</span> <span>terminada en 4242</span>
                </label>
              </div>
              <button className="btn btn-primary btn-block btn-lg" disabled={!resumenOk} onClick={pay}>Pagar {formatLempiras(total)}</button>
              <p className="muted small center with-ic"><LockSimple size={14} weight="fill" /> Pago protegido</p>
            </section>
          )}
        </>
      )}
      </div>

      <aside className="ticket" aria-label="Su consulta">
        <div className="ticket-head"><Avatar name={lawyer.name} photo={lawyer.photo} size={52} verified /><span><b>{lawyer.name}</b><small>{categoryName(lawyer.category)}</small></span></div>
        <dl>
          <dt>Atención</dt><dd>{theMode}</dd>
          <dt>Día</dt><dd>{step >= 1 || day ? formatLong(theDay) : 'Por elegir'}</dd>
          <dt>Hora</dt><dd>{theSlot ? formatTime(theSlot) : 'Por elegir'}</dd>
        </dl>
        <div className="ticket-cut" aria-hidden="true" />
        <div className="ticket-total"><span>Total</span><b>{formatLempiras(total)}</b></div>
        <small>Consulta {formatLempiras(consultation)} + servicio {formatLempiras(fee)}</small>
      </aside>
    </div>
  )
}
