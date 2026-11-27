import { ArrowLeft, CheckCircle, FolderOpen, Gift, Info, ListNumbers, Scales, Warning } from '@phosphor-icons/react'
import { Link, useParams } from 'react-router-dom'
import { AVISO_LEGAL, GUIAS, guiaDe } from '../data/derechos'
import { EmptyState, PageHead, categoryIcons, categoryName } from '../components/ui'

/** «Sus derechos»: guías sencillas por tema, para que la persona llegue a su consulta sabiendo lo básico. */
export default function Derechos() {
  return (
    <div className="page">
      <PageHead title="Sus derechos" sub="Lo básico que dice la ley, en palabras sencillas. Elija su tema." />
      <ul className="rights-grid">
        {GUIAS.map((g) => {
          const I = categoryIcons[g.id]
          return (
            <li key={g.id}>
              <Link to={`/derechos/${g.id}`} className="rights-card">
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
  const g = guiaDe(id)
  if (!g) return <EmptyState title="No encontramos esa guía" text="Vuelva a la lista de temas."><Link to="/derechos" className="btn btn-primary">Ver temas</Link></EmptyState>
  const I = categoryIcons[g.id]
  return (
    <div className="page narrow rights-guide">
      <Link to="/derechos" className="back-link"><ArrowLeft size={18} weight="bold" /> Todos los temas</Link>
      <header className="rights-head">
        <span className="rights-ic big"><I size={36} weight="fill" /></span>
        <div><h1>{g.titulo}</h1><p>{g.intro}</p></div>
      </header>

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
        <Link to={`/buscar?cat=${g.id}`} className="btn btn-primary btn-lg">Ver abogados de {categoryName(g.id).replace('Derecho de ', '').replace('Derecho ', '')}</Link>
      </div>
      <p className="rights-note"><Info size={18} weight="fill" /> {AVISO_LEGAL}</p>
    </div>
  )
}
