import { blocked, validRequest } from '../../cloudflare/filter.js'
import { fresh, normalize, plan, privacy, sensitiveDomain, type Memory, type Turn } from './guide.ts'
import type { Language } from './topics.ts'

const endpoint = 'https://al-azhar-chat-preview.anisabdess01.workers.dev/chat'
type CloudLanguage = Language | 'dz'
type RequestBody = { language: CloudLanguage, question: string, context: string[] }
export type Conversation = Memory & { replies?: string[], darija?: boolean }
export type Step = { turn: Turn, request: RequestBody | null }

const dialect = /\b(darija|derja|darja|daridja|algerian arabic|dziriya|wach|kifach|chrahli)\b|دارجه|داريجه|بالجزائري|واش|كيفاش|علاش|راك|بزاف|فهمني/
const standard = /\b(arabic|arabe|msa)\b|بالعربي|فصحي/
const lab = /\b(al[ -]?azhar|labvision|booking|appointments?|rendez[ -]?vous|rdv|labo|laboratoire)\b|الازهر|المخبر|موعد|حجز/
const reset = /^(?:new topic|start over|forget (?:that|everything)|nouveau sujet|recommencons|موضوع جديد|ابدا من جديد)[!.؟ ]*$/

export function prepare(question: string, memory: Conversation, enabled: boolean): Step {
  const turn = plan(question, memory)
  const local = { turn, request: null }
  if (!enabled || turn.localOnly) return local
  const q = normalize(question)
  const topic = turn.next.topic
  const language = turn.next.language
  // Only explicit cloud replies can enter follow-up context. Local guide turns always clear it.
  if (reset.test(q)) return { turn: plan(({ en: 'no', fr: 'non', ar: 'لا' })[language], fresh(language)), request: null }
  if (topic && !['ai', 'learning', 'technical'].includes(topic)) return local
  if (lab.test(q) || sensitiveDomain.test(q) || blocked(question)) {
    return { turn: { next: fresh(language), fallback: privacy[language] }, request: null }
  }
  const dz = dialect.test(q) || (language === 'ar' && memory.darija && !standard.test(q))
  const request: RequestBody = {
    language: dz ? 'dz' : language, question: question.trim(), context: memory.replies?.slice(-2) ?? [],
  }
  return { turn, request: validRequest(request) ? request : null }
}

export function accept(request: RequestBody, text: string): Conversation {
  if (!validRequest(request) || typeof text !== 'string' || text.length > 800 || blocked(text)
      || !/[.!?؟…]$/.test(text)) throw new Error('Invalid answer')
  const dz = request.language === 'dz'
  return {
    ...fresh(request.language === 'dz' ? 'ar' : request.language),
    darija: dz, replies: [...request.context, text].slice(-2),
  }
}

export async function explain(request: RequestBody, signal: AbortSignal) {
  if (!validRequest(request)) throw new Error('Invalid request')
  const res = await fetch(endpoint, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request), signal, credentials: 'omit', referrerPolicy: 'no-referrer',
    cache: 'no-store', redirect: 'error',
  })
  if (!res.ok) throw new Error('Unavailable')
  const data = await res.json()
  const memory = accept(request, data?.text)
  return { memory, text: data.text as string }
}
