import { Suspense, lazy, useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { signOut } from './lib/session'
import { PublicShell } from './components/PublicShell'
import Landing from './pages/Landing'

// Solo la portada se carga de entrada; el resto de pantallas se descarga al abrirlas.
const Chat = lazy(() => import('./components/Chat'))
const ClientLayout = lazy(() => import('./components/Layout').then((m) => ({ default: m.ClientLayout })))
const LawyerLayout = lazy(() => import('./components/Layout').then((m) => ({ default: m.LawyerLayout })))
const Booking = lazy(() => import('./pages/Booking'))
const CaseDetail = lazy(() => import('./pages/Cases').then((m) => ({ default: m.CaseDetail })))
const CaseList = lazy(() => import('./pages/Cases').then((m) => ({ default: m.CaseList })))
const Consultas = lazy(() => import('./pages/Consultas'))
const CorreoPreview = lazy(() => import('./pages/CorreoPreview'))
const Espera = lazy(() => import('./pages/Espera'))
const Derechos = lazy(() => import('./pages/Derechos'))
const DerechoGuia = lazy(() => import('./pages/Derechos').then((m) => ({ default: m.DerechoGuia })))
const Documentos = lazy(() => import('./pages/Documentos'))
const Home = lazy(() => import('./pages/Home'))
const KioskLeads = lazy(() => import('./pages/KioskLeads'))
const LawyerProfile = lazy(() => import('./pages/LawyerProfile'))
const Login = lazy(() => import('./pages/Login'))
const Pagos = lazy(() => import('./pages/Pagos'))
const Perfil = lazy(() => import('./pages/Perfil'))
const Search = lazy(() => import('./pages/Search'))
const Agenda = lazy(() => import('./pages/despacho/Agenda'))
const DeskCaseDetail = lazy(() => import('./pages/despacho/Casos').then((m) => ({ default: m.DeskCaseDetail })))
const DeskCaseList = lazy(() => import('./pages/despacho/Casos').then((m) => ({ default: m.DeskCaseList })))
const Clientes = lazy(() => import('./pages/despacho/Clientes'))
const Hoy = lazy(() => import('./pages/despacho/Hoy'))
const Ingresos = lazy(() => import('./pages/despacho/Ingresos'))
const DeskPerfil = lazy(() => import('./pages/despacho/Perfil'))

const KIOSK_KEY = 'nextlegal.kiosk'
const IDLE_MS = 90_000

/** Modo kiosko (?kiosko=1): tras 90 s sin tocar la pantalla cierra la sesión y vuelve a la portada. */
function KioskIdle() {
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  useEffect(() => {
    const p = new URLSearchParams(search).get('kiosko')
    try {
      if (p === '1') localStorage.setItem(KIOSK_KEY, '1')
      if (p === '0') localStorage.removeItem(KIOSK_KEY)
    } catch { /* sin almacenamiento: modo kiosko desactivado */ }
  }, [search])

  useEffect(() => {
    let on = false
    try { on = localStorage.getItem(KIOSK_KEY) === '1' } catch { /* noop */ }
    const embedded = window.self !== window.top
    if (!on || embedded) return
    let t = 0
    const reset = () => {
      clearTimeout(t)
      t = window.setTimeout(() => {
        signOut()
        if (pathname !== '/') navigate('/')
        else window.scrollTo({ top: 0, behavior: 'smooth' })
      }, IDLE_MS)
    }
    const evs = ['pointerdown', 'keydown', 'scroll', 'touchstart'] as const
    evs.forEach((e) => window.addEventListener(e, reset, { passive: true }))
    reset()
    return () => { clearTimeout(t); evs.forEach((e) => window.removeEventListener(e, reset)) }
  }, [pathname, navigate])
  return null
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <KioskIdle />
      <Suspense fallback={null}>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/entrar" element={<Login />} />
        <Route path="/espera" element={<Espera />} />

        {/* Sus derechos, abierto a todos sin iniciar sesión */}
        <Route element={<PublicShell />}>
          <Route path="/derechos" element={<Derechos />} />
          <Route path="/derechos/:id" element={<DerechoGuia />} />
        </Route>
        <Route path="/kiosko/registros" element={<KioskLeads />} />
        <Route path="/correo" element={<CorreoPreview />} />

        {/* Área del cliente */}
        <Route element={<ClientLayout />}>
          <Route path="/inicio" element={<Home />} />
          <Route path="/buscar" element={<Search />} />
          <Route path="/abogado/:id" element={<LawyerProfile />} />
          <Route path="/agendar/:id" element={<Booking />} />
          <Route path="/casos" element={<CaseList />} />
          <Route path="/casos/:id" element={<CaseDetail />} />
          <Route path="/consultas" element={<Consultas />} />
          <Route path="/documentos" element={<Documentos />} />
          <Route path="/pagos" element={<Pagos />} />
          <Route path="/mensajes" element={<Chat />} />
          <Route path="/perfil" element={<Perfil />} />
          <Route path="/sus-derechos" element={<Derechos />} />
          <Route path="/sus-derechos/:id" element={<DerechoGuia />} />
          <Route path="/configuracion" element={<Navigate to="/perfil" replace />} />
        </Route>

        {/* Área del abogado: el despacho */}
        <Route path="/despacho" element={<LawyerLayout />}>
          <Route index element={<Hoy />} />
          <Route path="agenda" element={<Agenda />} />
          <Route path="casos" element={<DeskCaseList />} />
          <Route path="casos/:id" element={<DeskCaseDetail />} />
          <Route path="clientes" element={<Clientes />} />
          <Route path="mensajes" element={<Chat />} />
          <Route path="ingresos" element={<Ingresos />} />
          <Route path="perfil" element={<DeskPerfil />} />
          <Route path="*" element={<Navigate to="/despacho" replace />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
