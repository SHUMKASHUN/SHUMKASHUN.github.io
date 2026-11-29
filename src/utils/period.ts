import type { Experience } from '@/types'

type EducationCourse = Experience['education']['courses'][number]

const monthAndYear = new Intl.DateTimeFormat('en-GB', {
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

function formatMonthAndYear(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : monthAndYear.format(date)
}

export function formatMonthRange(
  start: string | undefined,
  end: string | undefined,
  presentLabel: string,
  endEstimated = false,
) {
  const endLabel = end && end.toLowerCase() !== 'present'
    ? formatMonthAndYear(end) + (endEstimated ? ' (est.)' : '')
    : presentLabel
  return start ? formatMonthAndYear(start) + ' – ' + endLabel : endLabel
}

export function formatEducationPeriod(
  { start, end, endEstimated, year }: EducationCourse,
  presentLabel: string,
) {
  if (!start && !end) return year.replace(/\s*[–—-]\s*/, ' – ')
  return formatMonthRange(start, end, presentLabel, endEstimated)
}
