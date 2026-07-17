import { HEALTH_TARGET, POINTS } from '../data/config'
import type { AxisId } from '../data/config'
import type { DayEntry, HabitDef } from './store'
import { addDays, todayId, type DayId } from './date'

/**
 * 점수 규칙. 각 축은 0..1로 정규화한다. null이면 "그 축을 오늘 건드리지 않음".
 * 하루 종합 점수는 '건드린 축들의 평균'이라, 다섯 개를 다 채우지 않아도
 * 기록한 만큼 공정하게 반영된다. (완벽주의로 인한 이탈 방지)
 */

export function axisScore(
  axis: AxisId,
  e: DayEntry | undefined,
  habits: HabitDef[],
  stepGoal: number = HEALTH_TARGET.steps,
): number | null {
  if (!e) return null
  switch (axis) {
    case 'habit': {
      if (habits.length === 0) return null
      const done = habits.filter((h) => e.habits[h.id]).length
      const touched = done > 0 || Object.keys(e.habits).length > 0
      return touched ? done / habits.length : null
    }
    case 'health': {
      const parts: number[] = []
      if (e.sleep != null) {
        const { sleepMin, sleepMax } = HEALTH_TARGET
        // 목표 범위면 1, 멀어질수록 감점 (너무 많이 자도 살짝 감점)
        let s: number
        if (e.sleep >= sleepMin && e.sleep <= sleepMax) s = 1
        else if (e.sleep < sleepMin) s = Math.max(0, e.sleep / sleepMin)
        else s = Math.max(0.6, 1 - (e.sleep - sleepMax) * 0.1)
        parts.push(s)
      }
      // 운동: 새 방식(분)이 있으면 그걸, 없으면 구버전 토글을 본다. 60분이면 만점.
      if (e.exerciseMin != null) parts.push(Math.min(1, e.exerciseMin / 60))
      else if (e.exercised != null) parts.push(e.exercised ? 1 : 0)
      if (e.water != null) parts.push(Math.min(1, e.water / HEALTH_TARGET.waterCups))
      if (e.steps != null) parts.push(Math.min(1, e.steps / stepGoal))
      return parts.length ? parts.reduce((a, b) => a + b, 0) / parts.length : null
    }
    case 'happy':
      return e.mood != null ? (e.mood - 1) / 4 : null
    case 'hustle': {
      // 성장 토글 + 독서를 함께 본다. 책을 읽었으면 그 자체로 성장으로 친다.
      const parts: number[] = []
      if (e.grew != null) parts.push(e.grew ? 1 : 0)
      if (e.readPages != null) parts.push(e.readPages > 0 ? 1 : 0)
      return parts.length ? parts.reduce((a, b) => a + b, 0) / parts.length : null
    }
    case 'human':
      return e.connected != null ? (e.connected ? 1 : 0) : null
  }
}

/** 하루 종합 점수 0..1 (건드린 축 평균). 아무것도 없으면 null */
export function dayScore(
  e: DayEntry | undefined,
  habits: HabitDef[],
  stepGoal: number = HEALTH_TARGET.steps,
): number | null {
  if (!e) return null
  const scores = (['habit', 'health', 'happy', 'hustle', 'human'] as AxisId[])
    .map((a) => axisScore(a, e, habits, stepGoal))
    .filter((s): s is number => s != null)
  if (!scores.length) return null
  return scores.reduce((a, b) => a + b, 0) / scores.length
}

/** 하루가 벌어들인 포인트: 종합점수 × 10 + 걸음 목표 달성 보너스 */
export function dayPoints(
  e: DayEntry | undefined,
  habits: HabitDef[],
  stepGoal: number = HEALTH_TARGET.steps,
): number {
  const score = dayScore(e, habits, stepGoal)
  if (score == null) return 0
  let pts = Math.round(score * POINTS.perDayMax)
  if (e && e.steps != null && e.steps >= stepGoal) pts += POINTS.stepGoalBonus
  return pts
}

/** 지금까지 모든 날에서 번 누적 포인트 */
export function totalEarnedPoints(
  entries: Record<DayId, DayEntry>,
  habits: HabitDef[],
  stepGoal: number = HEALTH_TARGET.steps,
): number {
  return Object.values(entries).reduce((sum, e) => sum + dayPoints(e, habits, stepGoal), 0)
}

/** 하루에 뭐라도 기록했는지 (스트릭·잔디 판정용) */
export function hasEntry(e: DayEntry | undefined): boolean {
  if (!e) return false
  return (
    Object.values(e.habits).some(Boolean) ||
    e.sleep != null ||
    e.exercised != null ||
    e.exerciseMin != null ||
    e.water != null ||
    e.steps != null ||
    e.mood != null ||
    (e.gratitude?.trim().length ?? 0) > 0 ||
    e.grew != null ||
    e.connected != null ||
    e.spend != null ||
    e.readPages != null
  )
}

/** 오늘부터 거꾸로 세는 연속 기록 일수. 오늘 아직 안 썼으면 어제까지로 이어준다. */
export function currentStreak(entries: Record<DayId, DayEntry>): number {
  const today = todayId()
  let cursor = hasEntry(entries[today]) ? today : addDays(today, -1)
  let streak = 0
  while (hasEntry(entries[cursor])) {
    streak++
    cursor = addDays(cursor, -1)
  }
  return streak
}

export interface WeekStats {
  perAxis: Record<AxisId, number | null> // 최근 7일 평균 (0..1)
  loggedDays: number
  avgMood: number | null
  avgSleep: number | null
  totalSpend: number
  totalPages: number
  totalSteps: number
}

export function weekStats(
  days: DayId[],
  entries: Record<DayId, DayEntry>,
  habits: HabitDef[],
  stepGoal: number = HEALTH_TARGET.steps,
): WeekStats {
  const axes: AxisId[] = ['habit', 'health', 'happy', 'hustle', 'human']
  const perAxis = {} as Record<AxisId, number | null>
  for (const ax of axes) {
    const vals = days.map((d) => axisScore(ax, entries[d], habits, stepGoal)).filter((v): v is number => v != null)
    perAxis[ax] = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null
  }
  const moods = days.map((d) => entries[d]?.mood).filter((m): m is number => m != null)
  const sleeps = days.map((d) => entries[d]?.sleep).filter((s): s is number => s != null)
  const spend = days.reduce((sum, d) => sum + (entries[d]?.spend ?? 0), 0)
  const pages = days.reduce((sum, d) => sum + (entries[d]?.readPages ?? 0), 0)
  const steps = days.reduce((sum, d) => sum + (entries[d]?.steps ?? 0), 0)
  return {
    perAxis,
    loggedDays: days.filter((d) => hasEntry(entries[d])).length,
    avgMood: moods.length ? moods.reduce((a, b) => a + b, 0) / moods.length : null,
    avgSleep: sleeps.length ? sleeps.reduce((a, b) => a + b, 0) / sleeps.length : null,
    totalSpend: spend,
    totalPages: pages,
    totalSteps: steps,
  }
}

/**
 * 데이터에서 한 가지 인사이트를 뽑는다. 확실한 것부터 우선 노출.
 * 상관관계는 표본이 적으면 오해를 줄 수 있어, 최소 표본 수를 넘길 때만 말한다.
 */
export function insight(days: DayId[], entries: Record<DayId, DayEntry>): string | null {
  const rows = days
    .map((d) => entries[d])
    .filter((e): e is DayEntry => !!e && e.mood != null && e.sleep != null)
  if (rows.length >= 4) {
    // 잘 잔 날 vs 못 잔 날의 기분 차이
    const wellSlept = rows.filter((e) => (e.sleep ?? 0) >= HEALTH_TARGET.sleepMin)
    const poorSlept = rows.filter((e) => (e.sleep ?? 0) < HEALTH_TARGET.sleepMin)
    if (wellSlept.length >= 2 && poorSlept.length >= 2) {
      const avg = (arr: DayEntry[]) => arr.reduce((s, e) => s + (e.mood ?? 0), 0) / arr.length
      const gap = avg(wellSlept) - avg(poorSlept)
      if (gap >= 0.6)
        return `잘 잔 날(${HEALTH_TARGET.sleepMin}시간 이상)의 기분이 그렇지 않은 날보다 뚜렷하게 높았어요. 수면이 기분에 크게 작용하고 있어요. 💤`
    }
  }
  // 관계와 기분
  const withMood = days.map((d) => entries[d]).filter((e): e is DayEntry => !!e && e.mood != null)
  const connected = withMood.filter((e) => e.connected)
  const alone = withMood.filter((e) => e.connected === false)
  if (connected.length >= 2 && alone.length >= 2) {
    const avg = (arr: DayEntry[]) => arr.reduce((s, e) => s + (e.mood ?? 0), 0) / arr.length
    if (avg(connected) - avg(alone) >= 0.6)
      return `사람들과 의미있게 보낸 날의 기분이 더 좋았어요. 관계가 당신의 행복 버튼이네요. 🤝`
  }
  return null
}
