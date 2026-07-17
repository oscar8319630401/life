import { useMemo } from 'react'
import { AXES } from '../data/config'
import { useStore } from '../lib/store'
import { currentStreak, insight, weekStats } from '../lib/scoring'
import { lastNDays, weekdayKo, type DayId } from '../lib/date'

/** 주간 인사이트 — 최근 7일 축별 평균 막대, 기분 추이, 데이터가 말해주는 한마디 */

function AxisBar({ name, emoji, value, color }: { name: string; emoji: string; value: number | null; color: string }) {
  return (
    <div className="ax-bar">
      <span className="ax-bar-label">
        {emoji} {name}
      </span>
      <div className="ax-bar-track">
        <div
          className="ax-bar-fill"
          style={{ width: `${(value ?? 0) * 100}%`, background: color, opacity: value == null ? 0.2 : 1 }}
        />
      </div>
      <span className="ax-bar-val">{value == null ? '—' : `${Math.round(value * 100)}`}</span>
    </div>
  )
}

export default function Insights() {
  const entries = useStore((s) => s.entries)
  const habits = useStore((s) => s.habits)
  const stepGoal = useStore((s) => s.stepGoal)

  const week = useMemo(() => lastNDays(7), [])
  const stats = useMemo(() => weekStats(week, entries, habits, stepGoal), [week, entries, habits, stepGoal])
  const streak = useMemo(() => currentStreak(entries), [entries])
  const tip = useMemo(() => insight(lastNDays(14), entries), [entries])

  const moodDays = week.map((d: DayId) => ({ d, mood: entries[d]?.mood ?? null }))

  return (
    <div className="insights">
      <h1>주간 인사이트</h1>

      <div className="stat-tiles">
        <div className="stat-tile">
          <span className="st-num">🔥 {streak}</span>
          <span className="st-label">연속 기록</span>
        </div>
        <div className="stat-tile">
          <span className="st-num">{stats.loggedDays}/7</span>
          <span className="st-label">이번 주 기록</span>
        </div>
        <div className="stat-tile">
          <span className="st-num">{stats.totalSteps > 0 ? `${(stats.totalSteps / 1000).toFixed(1)}k` : '—'}</span>
          <span className="st-label">주간 걸음</span>
        </div>
        <div className="stat-tile">
          <span className="st-num">{stats.avgSleep != null ? `${stats.avgSleep.toFixed(1)}h` : '—'}</span>
          <span className="st-label">평균 수면</span>
        </div>
        <div className="stat-tile">
          <span className="st-num">{stats.totalPages > 0 ? `${stats.totalPages}` : '—'}</span>
          <span className="st-label">주간 독서(쪽)</span>
        </div>
        <div className="stat-tile">
          <span className="st-num">{stats.totalSpend > 0 ? `${stats.totalSpend.toLocaleString()}` : '—'}</span>
          <span className="st-label">주간 지출(원)</span>
        </div>
      </div>

      {tip && <div className="insight-card">💡 {tip}</div>}

      <section className="panel">
        <h2>최근 7일 축별 평균</h2>
        <div className="ax-bars">
          {AXES.map((a) => (
            <AxisBar key={a.id} name={a.name} emoji={a.emoji} value={stats.perAxis[a.id]} color={a.accent} />
          ))}
        </div>
      </section>

      <section className="panel">
        <h2>기분 추이</h2>
        <div className="mood-trend">
          {moodDays.map(({ d, mood }) => (
            <div key={d} className="mt-col">
              <div className="mt-bar-area">
                {mood != null && (
                  <div
                    className="mt-bar"
                    style={{ height: `${(mood / 5) * 100}%`, background: '#f5b940' }}
                    title={`${mood}/5`}
                  />
                )}
              </div>
              <span className="mt-day">{weekdayKo(d)}</span>
            </div>
          ))}
        </div>
        {stats.avgMood != null && <p className="muted center">평균 기분 {stats.avgMood.toFixed(1)} / 5</p>}
      </section>
    </div>
  )
}
