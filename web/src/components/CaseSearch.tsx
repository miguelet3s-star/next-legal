import { MagnifyingGlass, Microphone } from '@phosphor-icons/react'
import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'

// Dictado por voz del navegador (Chrome, Edge, Safari y la mayoría de Android). Si no existe, el botón no aparece.
type Rec = { lang: string; interimResults: boolean; maxAlternatives: number; start(): void; stop(): void; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onend: (() => void) | null; onerror: (() => void) | null }
function makeRec(): Rec | null {
  const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec }
  const C = w.SpeechRecognition ?? w.webkitSpeechRecognition
  if (!C) return null
  const r = new C()
  r.lang = 'es-HN'
  r.interimResults = true
  r.maxAlternatives = 1
  return r
}

/** Caja "¿Cuál es su problema?": se escribe como uno habla, o se dicta con el micrófono. */
export function CaseSearch({ initial = '', onSearch, onType, onFocus, placeholder = 'Escríbalo con sus palabras', className = 'hero-search', voice = true }: { initial?: string; onSearch: (q: string) => void; onType?: (q: string) => void; onFocus?: () => void; placeholder?: string; className?: string; voice?: boolean }) {
  const [q, setQ] = useState(initial)
  const [listening, setListening] = useState(false)
  const [canSpeak] = useState(() => typeof window !== 'undefined' && makeRec() !== null)
  const rec = useRef<Rec | null>(null)
  useEffect(() => () => rec.current?.stop(), [])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (q.trim()) onSearch(q.trim())
  }

  const talk = () => {
    if (listening) { rec.current?.stop(); return }
    const r = makeRec()
    if (!r) return
    rec.current = r
    let said = ''
    r.onresult = (e) => {
      said = Array.from(e.results).map((x) => x[0].transcript).join(' ')
      setQ(said)
      onType?.(said)
    }
    r.onend = () => { setListening(false); if (said.trim()) onSearch(said.trim()) }
    r.onerror = () => setListening(false)
    setListening(true)
    onFocus?.()
    r.start()
  }

  return (
    <form className={className} onSubmit={submit} role="search">
      <MagnifyingGlass size={22} weight="bold" />
      <input value={q} onChange={(e) => { setQ(e.target.value); onType?.(e.target.value) }} onFocus={onFocus} placeholder={listening ? 'Le escuchamos…' : placeholder} aria-label="Escriba su problema" enterKeyHint="search" />
      {voice && canSpeak && (
        <button type="button" className={`mic-btn ${listening ? 'on' : ''}`} onClick={talk} aria-label={listening ? 'Dejar de escuchar' : 'Decirlo con la voz'} aria-pressed={listening}>
          <Microphone size={22} weight="fill" />
        </button>
      )}
      <button className="btn btn-primary">Buscar</button>
    </form>
  )
}
