import { useEffect, useRef, useState } from 'react'
import type { ChatEvent } from './local.worker'
import { scriptedReply } from './guide'

type Mode = 'standard' | 'confirm' | 'loading' | 'ready' | 'failed'

export function useLocalChat(append: (text: string) => void) {
  const [mode, setMode] = useState<Mode>('standard')
  const [progress, setProgress] = useState(0)
  const [busy, setBusy] = useState(false)
  const worker = useRef<Worker | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const pending = useRef('')

  useEffect(() => () => {
    clearTimeout(timer.current)
    worker.current?.terminate()
    worker.current = null
  }, [])

  function stop(reason: 'standard' | 'failed' | 'close' = 'standard') {
    clearTimeout(timer.current)
    worker.current?.terminate()
    worker.current = null
    if (pending.current && reason !== 'close') append(scriptedReply(pending.current))
    pending.current = ''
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
            pending.current = ''
            setBusy(false)
            append(data.text)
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
    if (mode !== 'ready' || !worker.current) return append(scriptedReply(question))
    if (pending.current) return
    pending.current = question
    setBusy(true)
    timer.current = window.setTimeout(() => stop('failed'), 60_000)
    worker.current.postMessage(question)
  }

  return { mode, progress, busy, ask, start, stop, confirm: () => setMode('confirm') }
}
