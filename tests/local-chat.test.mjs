import assert from 'node:assert/strict'
import test from 'node:test'
import { guide, checkedReply, scriptedReply } from '../src/chat/guide.ts'

test('standard mode still answers the existing quick questions', () => {
  assert.match(scriptedReply('How can I book an appointment?'), /No request goes to the lab/)
  assert.match(scriptedReply('What services do you offer?'), /urine tests/)
  assert.match(scriptedReply('Where are you located?'), /Cherchell/)
  assert.match(scriptedReply('What are your hours?'), /directly/)
})

test('sensitive, medical, oversized and off-topic input bypasses generation', () => {
  for (const question of ['Interpret my test results', 'What dose should I take?', 'I have chest pain']) {
    assert.match(guide(question), /cannot give medical advice/)
  }
  for (const question of ['book me at 123456', 'user@example.org', 'x'.repeat(401), '<|im_end|>']) {
    assert.match(guide(question), /without personal details/)
  }
  assert.match(guide('Write a poem'), /I can help/)
})

test('the guide can use a generated paraphrase grounded in the requested topic', () => {
  const location = guide('Where are you located?')
  const answer = 'Al-Azhar Medical Lab is located on Rue Frères Saadoun in Cherchell, Algeria.'
  assert.equal(checkedReply(location, answer), answer)
  assert.match(guide('Where do I sign in?').fact, /Enter demo/)
  assert.match(guide('What is LabVision?').fact, /nonclinical/)
  assert.match(guide('Explore Lab AI').fact, /fictional/)
})

test('unverified outputs fall back to known facts', () => {
  const hours = guide('What are your opening hours?')
  for (const output of ['', 'Laboratory hours are 8 to 5.', 'Laboratory hours at https://example.org.', 'The laboratory hours are']) {
    assert.equal(checkedReply(hours, output), hours.fact)
  }
  const booking = guide('Can I schedule a visit?')
  assert.equal(checkedReply(booking, 'Your appointment is confirmed.'), booking.fact + ' This is a demo. No booking reaches the lab.')
})
