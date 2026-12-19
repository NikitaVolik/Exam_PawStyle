export function isCalendarDate(value) {
  if (typeof value !== "string") {
    return false
  }
  
  const match = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(value)

  if (!match) {
    return false
  }

  const [, dd, mm, yyyy] = match

  const day = Number(dd)
  const month = Number(mm)
  const year = Number(yyyy)

  if (year < 1 || month < 1 || month > 12) {
    return false
  }

  const leap = year % 400 === 0 || (year % 4 === 0 && year % 100 !== 0)

  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]

  return day >= 1 && day <= days[month - 1]
}

export function isClockTime(value) {
  if (typeof value !== "string") {
    return false
  }
  
  const match = /^(\d{2}):(\d{2})$/.exec(value)

  if (!match) {
    return false
  }

  const [, hh, mm] = match

  const hours = Number(hh)
  const minutes = Number(mm)

  return hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59
}