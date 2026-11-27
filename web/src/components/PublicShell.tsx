import { BookOpenText, EnvelopeSimple, House, SignIn, UserCircle } from '@phosphor-icons/react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { useLaunched } from '../lib/launch'
import { useSession } from '../lib/session'
import { HOME } from '../lib/session'
import { BrandLogo } from './BrandLogo'
import '../app.css'

/** Marco de las páginas públicas de la app (sin iniciar sesión): «Sus derechos» y sus guías. */
export function PublicShell() {
  const session = useSession()
  const launched = useLaunched()
  return (
    <div className="shell public-shell">
      <header className="public-bar">
        <Link to="/" aria-label="Next Legal, inicio"><BrandLogo tone="dark" animated={false} className="public-logo" /></Link>
        <nav>
          <NavLink to="/" end><House size={20} weight="fill" /> <span>Inicio</span></NavLink>
          <NavLink to="/derechos"><BookOpenText size={20} weight="fill" /> <span>Sus derechos</span></NavLink>
          {session
            ? <Link to={HOME[session.role]} className="btn btn-primary"><UserCircle size={20} weight="fill" /> Mi cuenta</Link>
            : launched
              ? <Link to="/entrar" className="btn btn-primary"><SignIn size={20} weight="fill" /> Iniciar sesión</Link>
              : <Link to="/#unete" className="btn btn-primary"><EnvelopeSimple size={20} weight="fill" /> Crear cuenta</Link>}
        </nav>
      </header>
      <main className="public-main"><Outlet /></main>
    </div>
  )
}
