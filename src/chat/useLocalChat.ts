import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { finish, fresh, type Turn } from './guide'
import { explain, prepare, type Conversation } from './cloud'
import type { Language } from './topics'
import { chooseMode, cloudEnabled, openingMode, preferenceKey, type Mode } from './preference'

export function useLocalChat(append: (text: string) => void, initial: Language) {
  const [language, setLanguage] = useState(initial)
  const memory = useRef<Conversation>(fresh(initial))
  const [mode, setMode] = useState<Mode>('standard')
  const [busy, setBusy] = useState(false)
  const pending = useRef<{ turn: Turn, controller: AbortController } | null>(null)

  function reply({ memory: context, text }: { memory: Conversation, text: string }) {
    setLanguage(context.language)
    memory.current = context
    pending.current = null
    setBusy(false)
    append(text)
  }

  useEffect(() => () => {
    pending.current?.controller.abort()
    pending.current = null
  }, [])

  function stop(reason: 'standard' | 'failed' | 'close' | 'revoked' = 'standard') {
    const job = pending.current
    pending.current = null
    job?.controller.abort()
    if (job && reason !== 'close') reply(finish(job.turn))
    memory.current = fresh(reason === 'close' ? initial : language)
    if (reason === 'close') setLanguage(initial)
    setBusy(false)
    if (reason === 'standard') setMode(chooseMode(false))
    else setMode(reason === 'failed' ? 'failed' : 'standard')
  }

  const onPreferenceChange = useEffectEvent((event: StorageEvent) => {
    if (event.key !== null && event.key !== preferenceKey) return
    // Never silently upgrade an open guided conversation from another tab.
    if ((mode === 'ready' || mode === 'temporary') && openingMode() !== 'ready') stop('revoked')
  })

  useEffect(() => {
    const changed = (event: StorageEvent) => onPreferenceChange(event)
    window.addEventListener('storage', changed)
    return () => window.removeEventListener('storage', changed)
  }, [])

  function open() {
    setMode(openingMode())
  }

  function start() {
    if (mode !== 'confirm') return
    // No pre-consent conversation may influence a cloud request.
    memory.current = fresh(language)
    setMode(chooseMode(true))
  }

  async function ask(question: string) {
    if (pending.current) return
    const enabled = cloudEnabled(mode)
    if (mode === 'ready' && !enabled) stop('revoked')
    const { turn, request } = prepare(question, memory.current, enabled)
    setLanguage(turn.next.language)
    if (!request) return reply(finish(turn))
    const controller = new AbortController()
    pending.current = { turn, controller }
    setBusy(true)
    const timer = window.setTimeout(() => controller.abort(), 15000)
    try {
      const result = await explain(request, controller.signal)
      if (pending.current?.controller === controller) reply(result)
    } catch {
      if (pending.current?.controller === controller) stop('failed')
    } finally {
      window.clearTimeout(timer)
    }
  }

  return { language, mode, busy, open, ask, start, stop, confirm: () => setMode('confirm') }
}
