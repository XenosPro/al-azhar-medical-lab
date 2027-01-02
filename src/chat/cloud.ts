import type { Turn } from './guide.ts'

const endpoint = 'https://al-azhar-chat-preview.anisabdess01.workers.dev/chat'

export function intent(turn: Turn) {
  const { language, focus } = turn.next
  if (!turn.technical || !focus) return null
  return { language, ...focus }
}

export async function explain(request: NonNullable<ReturnType<typeof intent>>, signal: AbortSignal) {
  const { language, topic, related, style } = request
  const res = await fetch(endpoint, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ language, topic, related, style }), signal, credentials: 'omit', referrerPolicy: 'no-referrer',
    cache: 'no-store', redirect: 'error',
  })
  if (!res.ok) throw new Error('Unavailable')
  const data = await res.json()
  if (typeof data?.text !== 'string' || !data.text.trim() || data.text.length > 1200) throw new Error('Invalid answer')
  return data.text as string
}
