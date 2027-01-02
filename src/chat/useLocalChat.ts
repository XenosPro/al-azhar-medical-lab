import { useEffect, useRef, useState } from 'react'
import { finish, fresh, plan, type Turn } from './guide'
import { explain, intent } from './cloud'
import type { Language } from './topics'

type Mode = 'standard' | 'confirm' | 'ready' | 'failed'

export function useLocalChat(append: (text: string) => void, initial: Language) {
  const [language, setLanguage] = useState(initial)
  const memory = useRef(fresh(initial))
  const [mode, setMode] = useState<Mode>('standard')
  const [busy, setBusy] = useState(false)
  const pending = useRef<{ turn: Turn, controller: AbortController } | null>(null)

  function reply(turn: Turn, generated?: string) {
    const { memory: context, text } = finish(turn, generated)
    memory.current = context
    pending.current = null
    setBusy(false)
    append(text)
  }

  useEffect(() => () => {
    pending.current?.controller.abort()
    pending.current = null
  }, [])

  function stop(reason: 'standard' | 'failed' | 'close' = 'standard') {
    const job = pending.current
    pending.current = null
    job?.controller.abort()
    if (job && reason !== 'close') reply(job.turn)
    if (reason === 'close') {
      memory.current = fresh(initial)
      setLanguage(initial)
    }
    setBusy(false)
    setMode(reason === 'failed' ? 'failed' : 'standard')
  }

  function start() {
    if (mode !== 'confirm') return
    // No pre-consent conversation may influence a cloud request.
    if (memory.current.topic === 'technical') memory.current = fresh(language)
    setMode('ready')
  }

  async function ask(question: string) {
    if (pending.current) return
    const turn = plan(question, memory.current)
    setLanguage(turn.next.language)
    const request = mode === 'ready' ? intent(turn) : null
    if (!request) return reply(turn)
    const controller = new AbortController()
    pending.current = { turn, controller }
    setBusy(true)
    const timer = window.setTimeout(() => controller.abort(), 15000)
    try {
      const text = await explain(request, controller.signal)
      if (pending.current?.controller === controller) reply(turn, text)
    } catch {
      if (pending.current?.controller === controller) stop('failed')
    } finally {
      window.clearTimeout(timer)
    }
  }

  return { language, mode, busy, ask, start, stop, confirm: () => setMode('confirm') }
}
