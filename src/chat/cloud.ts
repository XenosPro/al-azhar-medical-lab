import { labels } from './concepts.ts'
import { normalize, type Turn } from './guide.ts'

const endpoint = 'https://al-azhar-chat-preview.anisabdess01.workers.dev/chat'

export function intent(turn: Turn) {
  if (!turn.technical) return null
  const questions = turn.next.history.filter(line => line.role === 'user').map(line => normalize(line.content))
  const q = questions.at(-1) ?? ''
  const current = labels(q)
  const last = questions.slice(0, -1).reverse().map(labels).find(list => list.length)
  const [topic, second] = current.length ? current : last ?? []
  if (!topic) return null
  const compare = /compar|difference|\bvs\b|differ|فرق|قارن/.test(q)
  const related = second ?? (compare && last?.[0] !== topic ? last?.[0] : null) ?? null
  const style = compare && related ? 'compare'
    : /example|exemple|مثال/.test(q) ? 'example'
    : /simpl|easier|facile|بسط|بسيط/.test(q) ? 'simpler'
    : /why|pourquoi|لماذا/.test(q) ? 'why'
    : /limit|drawback|inconvenient|عيوب|حدود/.test(q) ? 'limits'
    : /use |utilis|استعمال|استخد/.test(q) ? 'use'
    : /more|detail|how|comment|plus|كيف|تفصيل|زيد/.test(q) ? 'detail' : 'explain'
  return { language: turn.next.language, topic, related, style }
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
