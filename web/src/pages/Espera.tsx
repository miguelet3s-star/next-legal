import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { BrandLogo } from '../components/BrandLogo'
import { LiveLines } from '../components/LiveLines'
import { ENLACES } from '../data/equipo'
import { timeLeft, useLaunched } from '../lib/launch'
import { launchOf, startRemote, useRemote } from '../lib/remote'
import '../landing.css'

/**
 * Pantalla de espera: es lo único que ve quien intenta iniciar sesión sin una cuenta de demostración.
 * No abre ninguna parte de la app.
 */
export default function Espera() {
  const remote = useRemote()
  const [now, setNow] = useState(() => new Date())
  useEffect(() => { startRemote(); const t = setInterval(() => setNow(new Date()), 60000); return () => clearInterval(t) }, [])
  const t = timeLeft(launchOf(remote), now)
  const launched = useLaunched()
  if (launched) return <Navigate to="/entrar" replace />
  return (
    <main className="es">
      <LiveLines />
      <div className="es-card">
        <BrandLogo tone="light" className="es-logo" />
        <h1>Estamos preparando <em>su acceso</em></h1>
        <p>Next Legal abre muy pronto. Si ya dejó su correo en la lista de espera, le avisaremos por ese medio apenas su cuenta esté activa.</p>
        <div className="es-days"><b>{t.days}</b><span>{t.days === 1 ? 'día para el lanzamiento' : 'días para el lanzamiento'}</span></div>
        <div className="es-actions">
          <Link to="/#unete" className="lx-btn">Unirme a la lista de espera</Link>
          <a href={ENLACES.instagram} target="_blank" rel="noopener noreferrer" className="lx-btn lx-btn-ghost">Seguir {ENLACES.instagramUsuario}</a>
        </div>
      </div>
    </main>
  )
}
