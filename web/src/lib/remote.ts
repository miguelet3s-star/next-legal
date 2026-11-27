// Estado compartido con el Apps Script: contador de la lista de espera y fecha de lanzamiento.
// Así todos los visitantes, los correos y la hoja de cálculo ven el mismo número y los mismos días.
import { useSyncExternalStore } from 'react'
import { LEADS_ENDPOINT } from './config'
import { LAUNCH_DATE, WAITLIST_BASE } from './launch'
import { listLeads } from './leads'

interface State { count: number | null; launch: Date | null }
let state: State = { count: null, launch: null }
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())
function set(next: Partial<State>) { state = { ...state, ...next }; emit() }

/** Lee contador y fecha del script. Si no hay conexión, la web sigue con los datos locales. */
export async function refreshRemote(): Promise<void> {
  if (!LEADS_ENDPOINT) return
  try {
    const r = await fetch(LEADS_ENDPOINT, { cache: 'no-store' })
    const d = (await r.json()) as { count?: number; launch?: string }
    const launch = d.launch ? new Date(d.launch) : null
    set({ count: typeof d.count === 'number' ? d.count : state.count, launch: launch && !isNaN(launch.getTime()) ? launch : state.launch })
  } catch { /* sin conexión: datos locales */ }
}

/** Actualiza el contador al momento (por ejemplo, justo después de un registro). */
export function setRemoteCount(n: number) { if (state.count === null || n > state.count) set({ count: n }) }

let started = false
export function startRemote() {
  if (started) return
  started = true
  void refreshRemote()
  setInterval(() => { if (document.visibilityState === 'visible') void refreshRemote() }, 20000)
}

const sub = (l: () => void) => { listeners.add(l); return () => listeners.delete(l) }
const snap = () => state

export function useRemote() {
  return useSyncExternalStore(sub, snap, snap)
}

/** Contador mostrado: el del servidor; si aún no responde, el local. */
export const localCount = () => WAITLIST_BASE + listLeads().length
/** La fecha la manda la web (LAUNCH_DATE): así un script con otra fecha nunca adelanta ni atrasa el lanzamiento. */
export const launchOf = (_s?: State) => LAUNCH_DATE
