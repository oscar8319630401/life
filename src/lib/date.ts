/** 날짜 유틸. 저장 키는 로컬 타임존 기준 'YYYY-MM-DD'. */

export type DayId = string

export function toDayId(d: Date): DayId {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function todayId(): DayId {
  return toDayId(new Date())
}

export function fromDayId(id: DayId): Date {
  const [y, m, d] = id.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(id: DayId, delta: number): DayId {
  const d = fromDayId(id)
  d.setDate(d.getDate() + delta)
  return toDayId(d)
}

export function diffDays(a: DayId, b: DayId): number {
  const ms = fromDayId(a).getTime() - fromDayId(b).getTime()
  return Math.round(ms / 86400000)
}

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']

export function weekdayKo(id: DayId): string {
  return WEEKDAYS[fromDayId(id).getDay()]
}

/** "7월 18일 (금)" 형태 */
export function prettyDate(id: DayId): string {
  const d = fromDayId(id)
  return `${d.getMonth() + 1}월 ${d.getDate()}일 (${weekdayKo(id)})`
}

export function isToday(id: DayId): boolean {
  return id === todayId()
}

/** 최근 n일의 DayId 목록 (오래된 날 -> 오늘 순) */
export function lastNDays(n: number, end: DayId = todayId()): DayId[] {
  return Array.from({ length: n }, (_, i) => addDays(end, -(n - 1 - i)))
}
