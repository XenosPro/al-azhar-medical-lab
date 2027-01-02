import assert from 'node:assert/strict'
import test from 'node:test'
import { plan, finish, fresh } from '../src/chat/guide.ts'
import { intent, explain } from '../src/chat/cloud.ts'
import { concepts } from '../src/chat/concepts.ts'
import worker from '../cloudflare/worker.js'

const origin = 'https://al-azhar-medical-lab-git-feature-hybrid-local-chatbot-brainer-x.vercel.app'
const body = { language: 'en', topic: 'cpu', related: 'gpu', style: 'compare' }
const ok = { LIMITER: { limit: async () => ({ success: true }) } }
const answer = 'A CPU runs general instructions. A GPU handles many similar tasks at once.'
function send(data, env = {}, from = origin) {
  const json = JSON.stringify(data)
  return worker.fetch(new Request('https://example.org/chat', {
    method: 'POST', body: json, headers: {
      Origin: from, 'Content-Type': 'application/json', 'Content-Length': String(Buffer.byteLength(json)),
    },
  }), env)
}

test('lab, personal, clinical and unrelated input yields no network payload, even after a technical turn', () => {
  const { memory } = finish(plan('What is Python?', fresh()), 'Python is a programming language.')
  for (const q of ['How do I book?', 'Explain my test results with Python', 'My name is Alex, explain Python',
    'What is LabVision?', 'CPU for my hospital', 'Je m’appelle Jean, explique Python',
    'ما هو تحليل الدم؟', 'اسمي أحمد، اشرح بايثون', 'Explain this alex@example.org',
    'Call 0555 000 000', 'Hello', 'Read a poem']) {
    assert.equal(intent(plan(q, memory)), null, q)
  }
})

test('only approved labels survive translation, comparisons and follow-ups', () => {
  const turn = plan('Alex wants to compare CPU and GPU', fresh())
  assert.deepEqual(intent(turn), body)
  const state = finish(turn, answer).memory
  assert.deepEqual(intent(plan('Donne un exemple', state)), { ...body, language: 'fr', style: 'example' })
  assert.deepEqual(intent(plan('ما هي الخوارزمية؟', fresh())), {
    language: 'ar', topic: 'algorithm', style: 'explain', related: null,
  })
  assert.deepEqual(intent(plan('Explique une base de données', fresh())), {
    language: 'fr', topic: 'database', style: 'explain', related: null,
  })
})

test('the only outgoing request carries labels without cookies or referrer', async t => {
  const signal = new AbortController().signal
  const mock = t.mock.method(globalThis, 'fetch', async (url, init) => {
    assert.equal(url, 'https://al-azhar-chat-preview.anisabdess01.workers.dev/chat')
    assert.equal(init.credentials, 'omit')
    assert.equal(init.referrerPolicy, 'no-referrer')
    assert.equal(init.redirect, 'error')
    assert.equal(init.signal, signal)
    assert.deepEqual(JSON.parse(init.body), body)
    return Response.json({ text: answer })
  })
  assert.equal(await explain({ ...body, message: 'Private sample' }, signal), answer)
  assert.equal(mock.mock.calls.length, 1)
})

test('the worker accepts all client concepts and builds its own prompt', async () => {
  const env = { ...ok, AI: { run: async (model, input) => {
    assert.equal(model, '@cf/mistralai/mistral-small-3.1-24b-instruct')
    assert.equal(input.max_tokens, 180)
    assert.equal(input.messages.length, 2)
    assert.equal(input.messages[0].role, 'system')
    assert.ok(!JSON.stringify(input).includes('Alex'))
    return { choices: [{ message: { content: answer } }] }
  } } }
  for (const topic of Object.keys(concepts)) {
    const res = await send({ ...body, topic, style: 'explain', related: null }, env)
    assert.equal(res.status, 200, topic)
    assert.equal(res.headers.get('cache-control'), 'no-store')
    assert.equal(res.headers.get('access-control-allow-origin'), origin)
    assert.deepEqual(await res.json(), { text: answer })
  }
})

test('unexpected origins, oversized bodies, free text and arbitrary keys are refused', async () => {
  assert.equal((await send(body, {}, 'https://example.org')).status, 403)
  assert.equal((await send({ ...body, message: 'a'.repeat(200) })).status, 413)
  for (const change of [{ message: 'private' }, { language: 'en with private text' },
    { topic: '__proto__' }, { related: ['cpu'] }, { style: 'constructor' }, { related: null }]) {
    assert.equal((await send({ ...body, ...change })).status, 400)
  }
})

test('rate limit and service failures are generic, with guided fallback', async t => {
  const limited = await send(body, { LIMITER: { limit: async () => ({ success: false }) } })
  assert.equal(limited.status, 429)
  const fail = await send(body, { ...ok, AI: { run: async () => { throw new Error('private details') } } })
  assert.equal(fail.status, 503)
  assert.equal(await fail.text(), '')
  t.mock.method(globalThis, 'fetch', async () => limited)
  await assert.rejects(explain(body, new AbortController().signal))
  const turn = plan('What is a computer?', fresh())
  assert.equal(finish(turn).text, turn.fallback)
})

test('preflight accepts the preview and missing bindings fail closed', async () => {
  const preflight = await worker.fetch(new Request('https://example.org/chat', { method: 'OPTIONS', headers: { Origin: origin } }), {})
  assert.equal(preflight.status, 204)
  assert.equal(preflight.headers.get('access-control-allow-origin'), origin)
  assert.equal(preflight.headers.get('access-control-allow-methods'), 'POST')
  assert.equal((await send(body, ok)).status, 503)
  assert.equal((await send(body, {})).status, 503)
})

test('long follow-ups retain the topic and example style across language switches, then reset', () => {
  let memory = fresh()
  for (const [question, language, style, response] of [
    ['What is a neural network?', 'en', 'explain', 'A neural network learns patterns.'],
    ['Can you give an example?', 'en', 'example', 'One example is a speech recognizer.'],
    ['Et en français ?', 'fr', 'example', 'Un exemple est la reconnaissance vocale.'],
    ['بالعربية من فضلك', 'ar', 'example', 'من الأمثلة التعرّف على الكلام.'],
  ]) {
    const turn = plan(question, memory)
    assert.deepEqual(intent(turn), { topic: 'network', related: null, language, style })
    memory = finish(turn, response).memory
  }
  assert.equal(memory.history.length, 4)
  assert.equal(plan('How do I book?', memory).next.focus, undefined)
  assert.equal(intent(plan('Et en français ?', fresh())), null)
})

test('Arabic application examples and natural language stay distinct from medical requests', () => {
  const q = plan('ما هي تطبيقات معالجة اللغة الطبيعية؟', fresh())
  assert.equal(intent(q)?.topic, 'nlp')
  const example = 'تستخدم تطبيقات الهاتف نماذج اللغة لفهم الكلام.'
  assert.equal(finish(q, example).text, example)
  assert.equal(intent(plan('ما هي التطبيقات الطبية للذكاء الاصطناعي؟', fresh())), null)
  assert.equal(intent(plan('هل يستطيع الذكاء الاصطناعي تفسير تقرير طبي؟', fresh())), null)
})
