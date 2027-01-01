import { useEffect, useRef, useState } from 'react'
import type { ChatEvent } from './local.worker'
import { finish, fresh, plan, type Turn } from './guide'
import type { Language } from './topics'

type Mode = 'standard' | 'confirm' | 'loading' | 'ready' | 'failed'

export function useLocalChat(append: (text: string) => void, initial: Language) {
  const [language, setLanguage] = useState(initial)
  const memory = useRef(fresh(initial))
  const [mode, setMode] = useState<Mode>('standard')
  const [progress, setProgress] = useState(0)
  const [busy, setBusy] = useState(false)
  const worker = useRef<Worker | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const pending = useRef<Turn | null>(null)

  function reply(turn: Turn, generated?: string) {
    const { memory: context, text } = finish(turn, generated)
    memory.current = context
    pending.current = null
    setBusy(false)
    append(text)
  }

  useEffect(() => () => {
    clearTimeout(timer.current)
    worker.current?.terminate()
    worker.current = null
  }, [])

  function stop(reason: 'standard' | 'failed' | 'close' = 'standard') {
    clearTimeout(timer.current)
    worker.current?.terminate()
    worker.current = null
    if (pending.current && reason !== 'close') reply(pending.current)
    if (reason === 'close') {
      memory.current = fresh(initial)
      setLanguage(initial)
    }
    pending.current = null
    setBusy(false)
    setProgress(0)
    setMode(reason === 'failed' ? 'failed' : 'standard')
  }

  function start() {
    if (worker.current) return
    setMode('loading')
    try {
      if (typeof WebAssembly === 'undefined') throw new Error('Unsupported browser')
      const current = new Worker(new URL('./local.worker.ts', import.meta.url), { type: 'module' })
      worker.current = current
      const fail = () => { if (worker.current === current) stop('failed') }
      const armTimeout = () => {
        clearTimeout(timer.current)
        timer.current = window.setTimeout(fail, 120_000)
      }
      armTimeout()
      current.onerror = current.onmessageerror = fail
      current.onmessage = ({ data }: MessageEvent<ChatEvent>) => {
        if (worker.current !== current) return
        clearTimeout(timer.current)
        switch (data.type) {
          case 'progress':
            setProgress(data.percent)
            armTimeout()
            break
          case 'ready':
            setMode('ready')
            break
          case 'answer':
            if (pending.current) reply(pending.current, data.text)
            break
          case 'failed':
            fail()
        }
      }
    } catch {
      stop('failed')
    }
  }

  function ask(question: string) {
    if (pending.current) return
    const turn = plan(question, memory.current)
    setLanguage(turn.next.language)
    if (!turn.prompt || mode !== 'ready' || !worker.current) return reply(turn)
    pending.current = turn
    setBusy(true)
    timer.current = window.setTimeout(() => stop('failed'), 120_000)
    worker.current.postMessage(turn.prompt)
  }

  return { language, mode, progress, busy, ask, start, stop, confirm: () => setMode('confirm') }
}
