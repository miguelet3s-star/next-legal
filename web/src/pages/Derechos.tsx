import { ArrowLeft, CheckCircle, FolderOpen, Gift, Info, ListNumbers, Scales, Warning } from '@phosphor-icons/react'
import { useEffect } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { CaseSearch } from '../components/CaseSearch'
import { entender } from '../lib/indexador'
import { useLaunched } from '../lib/launch'
import { useSession } from '../lib/session'
import { AVISO_LEGAL, GUIAS, guiaDe } from '../data/derechos'
import { EmptyState, PageHead, categoryIcons, categoryName } from '../components/ui'

/** Dentro de la app las guías viven en /sus-derechos; afuera, abiertas a todos, en /derechos. */
function useBase() {
  return useLocation().pathname.startsWith('/sus-derechos') ? '/sus-derechos' : '/derechos'
}

export default function Derechos() {
  const base = useBase()
  const navigate = useNavigate()
  const buscar = (q: string) => {
    const cat = entender(q).cat
    navigate(cat ? `${base}/${cat}?q=${encodeURIComponent(q)}` : `${base}?q=${encodeURIComponent(q)}`)
  }
  const [params] = useSearchParams()
  const perdido = !!params.get('q')
  return (
    <div className="page">
      <PageHead title="Sus derechos" sub="Lo básico que dice la ley, en palabras sencillas. Escriba su problema o elija su tema." />
      <CaseSearch key={params.get('q') ?? ''} initial={params.get('q') ?? ''} onSearch={buscar} className="hero-search search-box" />
      {perdido && <p className="notice-box warn">No entendimos bien su caso. Elija el tema que más se parezca.</p>}
      <ul className="rights-grid">
        {GUIAS.map((g) => {
          const I = categoryIcons[g.id]
          return (
            <li key={g.id}>
              <Link to={`${base}/${g.id}`} className="rights-card">
                <span className="rights-ic"><I size={30} weight="fill" /></span>
                <b>{g.titulo}</b>
                <small>{g.pregunta}</small>
              </Link>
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
  const session = useSession()
  const launched = useLaunched()
  const [params] = useSearchParams()
  const q = params.get('q') ?? ''
  useEffect(() => { window.scrollTo(0, 0) }, [id])
  const g = guiaDe(id)
  if (!g) return <EmptyState title="No encontramos esa guía" text="Vuelva a la lista de temas."><Link to={base} className="btn btn-primary">Ver temas</Link></EmptyState>
  const I = categoryIcons[g.id]
  const temas = q ? entender(q).temas : []
  const tema = categoryName(g.id).replace('Derecho de ', '').replace('Derecho ', '')
  // Sin cuenta: se invita a crearla (o a entrar, si ya abrió Next Legal). Con cuenta: directo a los abogados.
  const cta = session?.role === 'cliente' ? { to: `/buscar?cat=${g.id}`, label: `Ver abogados de ${tema}` }
    : launched ? { to: '/entrar', label: 'Entrar para hablar con un abogado' }
      : { to: '/#unete', label: 'Crear mi cuenta gratis' }
  return (
    <div className="page narrow rights-guide">
      <Link to={base} className="back-link"><ArrowLeft size={18} weight="bold" /> Todos los temas</Link>
      <header className="rights-head">
        <span className="rights-ic big"><I size={36} weight="fill" /></span>
        <div><h1>{g.titulo}</h1><p>{g.intro}</p></div>
      </header>
      {q && (
        <div className="understood" role="status">
          <span className="understood-ic"><I size={30} weight="fill" /></span>
          <div><p>Su caso es de <b>{categoryName(g.id)}</b></p><small>Usted escribió: «{q}»{temas.length ? ` · Entendimos: ${temas.join(' · ')}` : ''}</small></div>
        </div>
      )}

      <section className="panel">
        <h2 className="with-ic"><Scales size={24} weight="fill" /> Lo que dice la ley</h2>
        <ul className="rights-list">
          {g.derechos.map((d) => (
            <li key={d.t}>
              <CheckCircle size={24} weight="fill" className="ok-ic" />
              <div><b>{d.t}</b><p>{d.d}</p>{d.ley && <small>{d.ley}</small>}</div>
            </li>
          ))}
        </ul>
      </section>

      <section className="panel">
        <h2 className="with-ic"><ListNumbers size={24} weight="fill" /> Qué hacer ahora</h2>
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

      <div className="rights-cta">
        <p>¿Quiere que un abogado revise su caso?</p>
        <Link to={cta.to} className="btn btn-primary btn-lg">{cta.label}</Link>
      </div>
      <p className="rights-note"><Info size={18} weight="fill" /> {AVISO_LEGAL}</p>
    </div>
  )
}
