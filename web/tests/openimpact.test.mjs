import test from 'node:test'
import assert from 'node:assert/strict'
import { normalizeSnapshot, oiJoinUrl } from '../utils/openimpact.mjs'

test('normalizeSnapshot drops bad rows and never throws', () => {
  const s = normalizeSnapshot({ generatedAt: 'x', groups: [{ id: '7', name: 'A' }, { id: 'z', name: 'B' }, null] })
  assert.deepEqual(s.groups, [{ id: 7, name: 'A', tagline: '', isPublic: false }])
  assert.deepEqual(normalizeSnapshot(null).groups, [])
})
test('join url', () => assert.equal(oiJoinUrl(7.9), 'https://impact.openfuturecoalition.org/profile/group/7'))
