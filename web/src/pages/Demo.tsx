import { useEffect } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { HOME, signIn } from '../lib/session'

/** Atajo para mostrar la plataforma: /demo/cliente o /demo/abogado inicia sesión con la cuenta de demostración. */
export default function Demo() {
  const { rol } = useParams()
  const navigate = useNavigate()
  const ok = rol === 'cliente' || rol === 'abogado'
  useEffect(() => { if (ok) navigate(HOME[signIn(rol).role], { replace: true }) }, [ok, rol, navigate])
  return ok ? null : <Navigate to="/entrar" replace />
}
