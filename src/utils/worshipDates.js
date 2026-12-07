import DateConverter from '@remotemerge/nepali-date-converter'

const kathmanduClock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kathmandu',
  calendar: 'gregory',
  numberingSystem: 'latn',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: 'numeric',
  minute: 'numeric',
  second: 'numeric',
  hourCycle: 'h23',
})
const nepaliNumber = new Intl.NumberFormat('ne-NP', { numberingSystem: 'deva' })
const nepaliMonths = [
  'वैशाख', 'जेठ', 'असार', 'साउन', 'भदौ', 'असोज',
  'कार्तिक', 'मंसिर', 'पुस', 'माघ', 'फागुन', 'चैत',
]
export const MINUTE_MS = 60_000

// Use UTC fields to do arithmetic on Nepal's civil dates without inheriting
// the device's local time zone.
function kathmanduWallTime(now) {
  const fields = Object.fromEntries(
    kathmanduClock.formatToParts(now).map(({ type, value }) => [type, Number(value)]),
  )
  return new Date(Date.UTC(
    fields.year, fields.month - 1, fields.day, fields.hour, fields.minute, fields.second,
  ))
}

export function getUpcomingSaturday(now) {
  const date = kathmanduWallTime(now)
  date.setUTCDate(date.getUTCDate() + (6 - date.getUTCDay()))
  return date.toISOString().slice(0, 10)
}

export function getWorshipDate(now, scheduledDate = getUpcomingSaturday(now)) {
  return formatWorshipDate(scheduledDate)
}

export function formatWorshipDate(scheduledDate) {
  // Scheduled services and archives provide a Gregorian YYYY-MM-DD date.
  if (!/^\d{4}-\d{2}-\d{2}$/.test(scheduledDate) ||
      scheduledDate < '1918-04-13' || scheduledDate > '2043-04-13') return null

  const parsedDate = new Date(scheduledDate)
  if (!Number.isFinite(+parsedDate) || parsedDate.toISOString().slice(0, 10) !== scheduledDate) return null

  const { month, date } = new DateConverter(scheduledDate).toBs()
  return { date: scheduledDate, label: `${nepaliMonths[month - 1]} ${nepaliNumber.format(date)} गते` }
}

export function getChristmasCountdown(now) {
  const local = kathmanduWallTime(now)
  const december = local.getUTCMonth() === 11
  const day = local.getUTCDate()

  if (december && day === 25) return { isChristmas: true }

  const year = local.getUTCFullYear() + Number(december && day > 25)
  const midnightWallTime = Date.UTC(year, 11, 25)
  const offset = kathmanduWallTime(midnightWallTime).getTime() - midnightWallTime
  const midnight = midnightWallTime - offset
  const minutesLeft = Math.max(0, Math.ceil((midnight - now) / MINUTE_MS))
  return {
    isChristmas: false,
    days: Math.floor(minutesLeft / 1440),
    hours: Math.floor(minutesLeft / 60) % 24,
    minutes: minutesLeft % 60,
  }
}
