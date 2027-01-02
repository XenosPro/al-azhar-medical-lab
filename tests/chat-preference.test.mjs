import assert from 'node:assert/strict'
import test from 'node:test'
import { chooseMode, cloudEnabled, openingMode, preferenceKey } from '../src/chat/preference.ts'
import { prepare } from '../src/chat/cloud.ts'
import { fresh } from '../src/chat/guide.ts'

function browser(t) {
  const entries = new Map()
  globalThis.window = { localStorage: {
    getItem: key => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, value),
    removeItem: key => entries.delete(key),
  } }
  t.after(() => { delete globalThis.window })
  return entries
}

test('missing, unknown or obsolete preferences never enable cloud processing', t => {
  const entries = browser(t)
  for (const value of [null, 'cloud-v0', 'true', 'enabled', '']) {
    if (value !== null) entries.set(preferenceKey, value)
    assert.equal(openingMode(), 'confirm')
    assert.equal(cloudEnabled(openingMode()), false)
  }
})

test('opt-in persists only the choice and still routes lab and personal questions locally', t => {
  const entries = browser(t)
  assert.equal(chooseMode(true), 'ready')
  const enabled = cloudEnabled(openingMode())
  assert.equal(enabled, true)
  assert.ok(prepare('Why do stars twinkle?', fresh(), enabled).request)
  for (const q of ['What is LabVision?', 'My name is Alex', 'فسّر تحاليلي']) {
    assert.equal(prepare(q, fresh(), enabled).request, null)
  }
  assert.deepEqual([...entries], [[preferenceKey, 'cloud-v1']])
})

test('a saved opt-out or storage reset prevents another request from an already open chat', t => {
  const entries = browser(t)
  const previous = chooseMode(true)
  assert.equal(chooseMode(false), 'standard')
  assert.equal(openingMode(), 'standard')
  assert.equal(cloudEnabled(previous), false)
  chooseMode(true)
  entries.clear()
  assert.equal(cloudEnabled(previous), false)
  assert.equal(openingMode(), 'confirm')
})

test('blocked storage permits only the current explicit opt-in', t => {
  browser(t)
  Object.defineProperty(window, 'localStorage', { get() { throw Error('disabled') } })
  assert.equal(cloudEnabled('ready'), false)
  assert.equal(chooseMode(true), 'temporary')
  assert.equal(cloudEnabled('temporary'), true)
  assert.equal(openingMode(), 'confirm')
  assert.equal(chooseMode(false), 'standard')
})

test('a quota failure while saving guided mode does not keep the previous grant', t => {
  browser(t)
  chooseMode(true)
  window.localStorage.setItem = () => { throw Error('full') }
  chooseMode(false)
  assert.equal(openingMode(), 'confirm')
  assert.equal(cloudEnabled('ready'), false)
})
