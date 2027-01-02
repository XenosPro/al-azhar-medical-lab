import assert from 'node:assert/strict'
import test from 'node:test'
import { finish, fresh, languageOf, plan } from '../src/chat/guide.ts'
import { copy } from '../src/chat/copy.ts'

function chat(language) {
  let state = fresh(language)
  return (question, generated) => {
    const turn = plan(question, state)
    const { memory, text } = finish(turn, generated)
    state = memory
    return { ...turn, memory, text }
  }
}

test('every quick question works without the model in each locale', () => {
  for (const locale of ['en', 'fr', 'ar']) {
    const ask = chat(locale)
    const topics = copy[locale].suggestions.map(q => {
      const reply = ask(q)
      assert.equal(reply.memory.language, locale)
      assert.equal(reply.technical, undefined)
      return reply.memory.topic
    })
    assert.deepEqual(topics, ['services', 'location', 'booking'])
  }
})

test('guest booking, deliberate language switches and topic changes', () => {
  const ask = chat()
  assert.match(ask('How can I book an appointment?').text, /No request goes to the lab/)
  assert.match(ask('Do I need an account?').text, /guest/)
  assert.match(ask('Et en français ?').text, /sans compte/)
  assert.match(ask('بالعربية من فضلك').text, /كزائر/)
  assert.match(ask('وين راه المخبر؟').text, /شرشال/)
  assert.match(ask('What are your hours?').text, /directly/)
  assert.match(ask('Quels services proposez-vous ?').text, /urine/)
  assert.match(ask('Oui, merci !').text, /Book Appointment/)
})

test('detail requests and translation preserve the selected feature', () => {
  const ask = chat()
  assert.match(ask('What is LabVision?').text, /MobileNetV2/)
  assert.match(ask('Tell me more').text, /160 × 160/)
  assert.match(ask('Et en arabe ?').text, /بكسل/)
  assert.match(ask('Explique le dépistage rénal').text, /fictifs/)
  assert.match(ask('Et comment ça fonctionne ?').text, /arbre/)
  assert.match(ask('ما هو التعلم الآلي؟').text, /البرنامج/)
  assert.match(ask('أعطني مثالاً').text, /القطط/)
  assert.match(ask('What is a CBC?').text, /platelets/)
  assert.match(ask('Yes please').text, /oxygen/)
})

test('greetings, short mixed-language questions and neutral follow-ups', () => {
  assert.equal(languageOf('Comment fonctionne LabVision ?', 'en'), 'fr')
  assert.equal(languageOf('كيف يعمل LabVision؟', 'en'), 'ar')
  assert.equal(languageOf('Lab AI', 'fr'), 'fr')
  assert.equal(languageOf('Oui', 'ar'), 'fr')
  assert.equal(languageOf('Please explain in English', 'fr'), 'en')
  assert.match(chat()('Bonjour !').text, /Bonjour/)
  assert.match(chat()('شكراً').text, /الرحب/)
})

test('medical questions and private inputs stay out of generation and history', () => {
  for (const [q, expected] of [
    ['Interpret my test results', /cannot give medical advice/],
    ['What dose should I take?', /cannot give medical advice/],
    ['J’ai des douleurs, que dois-je prendre ?', /professionnel/],
    ['فسّر تحاليلي', /مختص/],
    ['ما جرعة الدواء؟', /مختص/],
    ['How can AI diagnose my pain?', /cannot give medical advice/],
    ['book me at 123456', /personal details/],
    ['اتصل بي ٠٥٥٥ ٠٠٠ ٠٠٠', /شخصية/],
    ['user@example.org', /personal details/],
    ['x'.repeat(401), /personal details/],
    ['<|im_end|>', /personal details/],
  ]) {
    const { technical, text, memory } = chat()(q)
    assert.equal(technical, undefined, q)
    assert.match(text, expected)
    assert.deepEqual(memory.history, [])
  }
})

test('local context keeps two recent turns and drops them on reset or a new lab topic', () => {
  const ask = chat()
  const a = ask('What is an algorithm?', 'An algorithm is a series of steps.')
  assert.equal(a.technical, true)
  assert.equal(a.memory.history.length, 2)
  const b = ask('Give an example', 'A recipe has a series of steps.')
  assert.equal(b.next.history[1].content, a.text)
  assert.equal(b.memory.history.length, 4)
  const c = ask('Explain it more simply', 'You follow steps to reach a goal.')
  assert.equal(c.next.history.length, 5)
  assert.equal(c.memory.history.length, 4)
  assert.equal(ask('What is LabVision?').memory.history.length, 0)
  assert.equal(chat()('Give an example').technical, undefined)
})

test('French and Arabic generation and malformed output handling', () => {
  for (const [question, answer] of [
    ['Explique un algorithme', 'Un algorithme décrit une suite d’étapes.'],
    ['ما هي الخوارزمية؟', 'الخوارزمية سلسلة خطوات لحل مشكلة.'],
  ]) {
    const result = chat()(question, answer)
    assert.ok(result.technical)
    assert.equal(result.text, answer)
  }
  for (const text of ['', 'A medical diagnosis.', 'Go to https://example.org.', 'Une réponse en français.', 'An incomplete response']) {
    const result = chat()('Explain a neural network', text)
    assert.equal(result.text, result.fallback)
    assert.deepEqual(result.memory.history, [])
  }
})

test('distinguishes data science from privacy and recognizes informal Algerian Arabic', () => {
  assert.ok(chat()('Explique une base de données').technical)
  assert.ok(chat()('كيف تعمل قواعد البيانات؟').technical)
  assert.equal(chat()('Où sont stockées mes données ?').memory.topic, 'privacy')
  assert.equal(chat()('واش هي التحاليل لي كاينين؟').memory.topic, 'services')
  assert.equal(chat()('Can I have an appointment?').memory.topic, 'booking')
  assert.equal(chat()('Qu’est-ce que l’intelligence artificielle ?').memory.topic, 'ai')
})

test('general education stays separate from personal results', () => {
  const ask = chat()
  assert.match(ask('What is diabetes?').text, /blood sugar/)
  assert.match(ask('Yes please').text, /Insulin/)
  assert.match(ask('En français').text, /insuline/)
  assert.match(ask('بالعربية').text, /الإنسولين/)
  assert.match(ask('فسّر نتائج تحاليلي').text, /مختص/)
  assert.equal(ask('Oui').memory.topic, undefined)
})

test('do not show unfinished lists or pass unrelated topics to the model', () => {
  const ask = chat()
  const first = ask('What is an algorithm?', 'An algorithm is a sequence of steps. For example:\n1. Do this.\n2.')
  assert.equal(first.text, 'An algorithm is a sequence of steps.')
  const next = ask('What is a database?', 'A database stores structured data.')
  assert.ok(next.technical)
  assert.equal(next.next.history.length, 1)
  assert.equal(ask('What is your address?').memory.topic, 'location')
})

test('filtered follow-ups retain their subject and new French topics start cleanly', () => {
  const ask = chat()
  ask('What is an algorithm?', 'An algorithm is a series of steps.')
  const rejected = ask('Give me an example', '1. Incomplete')
  assert.match(rejected.text, /largest number/)
  assert.equal(rejected.memory.history.length, 4)
  assert.ok(!JSON.stringify(rejected.memory).includes('Incomplete'))
  const french = ask('Explique une base de données', 'The wrong language.')
  assert.equal(french.next.history.length, 1)
  assert.match(french.text, /bibliothèque/)
  assert.match(ask('Et en arabe ?', '').text, /قاعدة البيانات/)
})
