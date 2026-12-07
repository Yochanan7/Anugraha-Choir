import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getChristmasCountdown, getUpcomingSaturday, getWorshipDate } from '../src/utils/worshipDates.js'

test('Saturday stays in the current week through Saturday in Kathmandu', () => {
  for (let day = 6; day <= 12; day++) {
    assert.equal(getUpcomingSaturday(Date.UTC(2026, 11, day, 6)), '2026-12-12')
  }
  assert.equal(getUpcomingSaturday(Date.parse('2026-12-12T18:14:59.999Z')), '2026-12-12')
  assert.equal(getUpcomingSaturday(Date.parse('2026-12-12T18:15:00.000Z')), '2026-12-19')
  assert.equal(getUpcomingSaturday(Date.parse('2026-12-31T18:15:00.000Z')), '2027-01-02')
})

test('Christmas counts down to midnight, celebrates the full day and rolls over to next year', () => {
  const countdown = (time) => getChristmasCountdown(Date.parse(time))
  assert.deepEqual(countdown('2026-12-23T15:12:00Z'), {
    isChristmas: false, days: 1, hours: 3, minutes: 3,
  })
  assert.deepEqual(countdown('2026-12-24T18:14:59.999Z'), {
    isChristmas: false, days: 0, hours: 0, minutes: 1,
  })
  assert.deepEqual(countdown('2026-12-24T18:15:00.000Z'), { isChristmas: true })
  assert.deepEqual(countdown('2026-12-25T18:14:59.999Z'), { isChristmas: true })
  assert.deepEqual(countdown('2026-12-25T18:15:00.000Z'), {
    isChristmas: false, days: 364, hours: 0, minutes: 0,
  })
  assert.deepEqual(countdown('2027-12-25T18:15:00.000Z'), {
    isChristmas: false, days: 365, hours: 0, minutes: 0,
  })
})

test('Bikram Sambat conversion matches verified Nepal calendar boundaries and accepts a session date', () => {
  const now = Date.parse('2026-12-07T04:00:00Z')
  // Independently checked against the Hamro Patro 2083 Baisakh calendar.
  for (const [date, label] of [
    ['2026-04-13', 'चैत ३० गते'],
    ['2026-04-14', 'वैशाख १ गते'],
    ['2026-05-14', 'वैशाख ३१ गते'],
    ['2026-05-15', 'जेठ १ गते'],
  ]) {
    assert.deepEqual(getWorshipDate(now, date), { date, label })
  }
  assert.equal(getWorshipDate(now).date, '2026-12-12')
  assert.equal(getWorshipDate(now, '1918-04-12'), null)
  assert.ok(getWorshipDate(now, '1918-04-13'))
  assert.ok(getWorshipDate(now, '2043-04-13'))
  assert.equal(getWorshipDate(now, '2043-04-14'), null)
  assert.equal(getWorshipDate(now, '2026-02-30'), null)
})
