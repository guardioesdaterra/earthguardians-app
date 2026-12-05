import test from 'node:test'
import assert from 'node:assert/strict'
import { normalizeSnapshot, oiJoinUrl, safeOiUrl } from '../utils/openimpact.mjs'

test('normalizeSnapshot drops bad rows and never throws', () => {
  const s = normalizeSnapshot({ generatedAt: 'x', groups: [{ id: '7', name: 'A' }, { id: 'z', name: 'B' }, null] })
  assert.deepEqual(s.groups, [{ id: 7, name: 'A', tagline: '', isPublic: false }])
  assert.deepEqual(normalizeSnapshot(null).groups, [])
  assert.deepEqual(normalizeSnapshot(null).projects, [])
})
test('accepts OI field names and projects', () => {
  const s = normalizeSnapshot({ groups: [{ GroupID: 3, Groupname: 'G', BriefDescription: 'd', IsPublic: true }], projects: [{ title: 'P', description: 'x', url: 'https://impact.openfuturecoalition.org/p/1' }, { name: 'Q', url: 'https://evil.example/x' }, {}] })
  assert.deepEqual(s.groups, [{ id: 3, name: 'G', tagline: 'd', isPublic: true }])
  assert.equal(s.projects.length, 2)
  assert.equal(s.projects[0].url, 'https://impact.openfuturecoalition.org/p/1')
  assert.equal(s.projects[1].url, '')
  assert.equal(normalizeSnapshot({ projects: [{ id: 5, title: 'T', groupId: 9 }] }).projects[0].url, 'https://impact.openfuturecoalition.org/profile/group/9')
})
test('safeOiUrl only keeps the OI origin', () => {
  assert.equal(safeOiUrl('javascript:alert(1)'), '')
  assert.equal(safeOiUrl('https://impact.openfuturecoalition.org.evil.com/'), '')
})
test('join url', () => assert.equal(oiJoinUrl(7.9), 'https://impact.openfuturecoalition.org/profile/group/7'))
