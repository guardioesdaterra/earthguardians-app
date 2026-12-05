import test from 'node:test'
import assert from 'node:assert/strict'
import { isJunkTitle, isJunkProject, normalizeEco, filterProjects, countries, dotPosition, mapDots, upcoming, eventIcs, groupUrl } from '../utils/oiexplore.mjs'
import { readFileSync } from 'node:fs'

const eco = normalizeEco(JSON.parse(readFileSync(new URL('../public/data/openimpact-ecosystem.json', import.meta.url), 'utf8')))

test('real data normalizes', () => {
  assert.ok(eco.projects.length >= 60)
  assert.equal(eco.projects.filter((p) => p.eg).length, 3)
  assert.ok(eco.events.length > 0)
})
test('bad input never throws', () => {
  assert.deepEqual(normalizeEco(null).projects, [])
  assert.deepEqual(normalizeEco({ projects: [{ id: 'x', title: 'a' }], events: [{ id: 1, title: 'e', start: 'nope' }] }).events, [])
})
test('filters', () => {
  assert.equal(filterProjects(eco.projects, { egOnly: true }).length, 3)
  const c = countries(eco.projects)[0][0]
  assert.ok(filterProjects(eco.projects, { country: c }).every((p) => p.places.some((a) => a.country === c)))
})
test('dot map', () => {
  assert.deepEqual(dotPosition(0, 0), { x: 50, y: 50 })
  assert.equal(dotPosition(95, 0), null)
  assert.ok(mapDots(eco.projects).length > 0)
})
test('upcoming sorted + ics', () => {
  const u = upcoming(eco.events, Date.parse('2026-01-01'))
  for (let i = 1; i < u.length; i++) assert.ok(Date.parse(u[i - 1].start) <= Date.parse(u[i].start))
  const s = eventIcs({ id: 1, title: 'A, B; C', start: '2026-06-12T18:20:48Z' })
  assert.match(s, /SUMMARY:A\\, B\\; C/); assert.match(s, /DTSTART:20260612T182048Z/)
})
test('urls', () => assert.equal(groupUrl(3033.9), 'https://impact.openfuturecoalition.org/profile/group/3033'))

import { isJunkTitle as _j, isJunkProject as _jp } from '../utils/oiexplore.mjs'
test('hide-list catches placeholders and keeps real projects', () => {
  for (const t of ['This is my project', 'public project', 'Cglass_sip20250515_696', 'gift garden 1', 'My gift garden', 'testing project impact 27-aug-62', 'project test 27-aug-2027', 'Adil Gift Garden 5', 'automatic gift garden created-2', 'gift-garden-has-08_sept_2026', 'has project testing', 'Sagheers gift garden', '26_aug_2026 gift garden test', 'auto workflow gift gardne']) assert.equal(_j(t), true, t)
  for (const t of ['Water Education', 'Soil Sample Study', 'Tree nursery', 'Stream Restoration', 'Kenya Water Hyacinth', '2025 Global Crew Impact']) assert.equal(_j(t), false, t)
  assert.equal(_jp({ eg: true, title: 'test' }), false)
})

import { mapXY, normalizeCrews, crewCountries } from '../utils/oiexplore.mjs'
test('mapXY matches the cropped outline projection', () => {
  assert.deepEqual(mapXY(84, -180), { x: 0, y: 0 })
  assert.deepEqual(mapXY(0, 0), { x: 500, y: 233.3 })
  assert.equal(mapXY(null, 1), null)
  assert.equal(mapXY(95, 0), null)
})
test('crews: bad rows dropped, countries counted', () => {
  const c = normalizeCrews({ crews: [{ n: 'A', c: 'USA', lon: 1, lat: 2, s: 'active' }, { n: 'B', c: 'USA', lon: 3, lat: 4, s: 'inactive' }, { n: '', lon: 1, lat: 1 }, null, { n: 'C', lon: 'x', lat: 1 }] })
  assert.equal(c.length, 2)
  assert.equal(c[1].active, false)
  assert.deepEqual(crewCountries(c), [['USA', 2]])
  assert.deepEqual(normalizeCrews(null), [])
})
