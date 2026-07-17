import { useMemo, useState } from 'react'
import { useStore } from '../lib/store'
import { dayScore } from '../lib/scoring'
import { fromDayId, toDayId, todayId, prettyDate, type DayId } from '../lib/date'

/**
 * 잔디 캘린더. 한 달을 주 단위 격자로 그리고, 하루 종합 점수로 칸 색을 채운다.
 * 도자기 앱의 '수집욕'처럼, 빈 칸이 채워지는 걸 보는 재미가 매일 오게 만든다.
 */

function scoreColor(score: number | null): string {
  if (score == null) return 'var(--cell-empty)'
  // 점수가 높을수록 진한 초록. 4단계.
  if (score >= 0.75) return '#3fb950'
  if (score >= 0.5) return '#2ea043'
  if (score >= 0.25) return '#2b6a34'
  return '#26492c'
}

export default function Heatmap({ onPickDay }: { onPickDay: (d: DayId) => void }) {
  const entries = useStore((s) => s.entries)
  const habits = useStore((s) => s.habits)
  const stepGoal = useStore((s) => s.stepGoal)
  const [monthOffset, setMonthOffset] = useState(0)

  const { grid, label, canGoNext } = useMemo(() => {
    const now = new Date()
    const base = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1)
    const year = base.getFullYear()
    const month = base.getMonth()
    const first = new Date(year, month, 1)
    const daysInMonth = new Date(year, month + 1, 0).getDate()

    // 앞쪽 빈칸(요일 맞추기) + 실제 날짜
    const cells: (DayId | null)[] = []
    for (let i = 0; i < first.getDay(); i++) cells.push(null)
    for (let d = 1; d <= daysInMonth; d++) cells.push(toDayId(new Date(year, month, d)))
    while (cells.length % 7 !== 0) cells.push(null)

    const weeks: (DayId | null)[][] = []
    for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))

    return {
      grid: weeks,
      label: `${year}년 ${month + 1}월`,
      canGoNext: monthOffset < 0,
    }
  }, [monthOffset])

  const today = todayId()

  return (
    <div className="heatmap">
      <div className="hm-head">
        <button className="hm-nav" onClick={() => setMonthOffset((m) => m - 1)}>
          ‹
        </button>
        <h2>{label}</h2>
        <button className="hm-nav" onClick={() => setMonthOffset((m) => m + 1)} disabled={!canGoNext}>
          ›
        </button>
      </div>

      <div className="hm-weekdays">
        {['일', '월', '화', '수', '목', '금', '토'].map((w) => (
          <span key={w}>{w}</span>
        ))}
      </div>

      <div className="hm-grid">
        {grid.flat().map((d, i) => {
          if (!d) return <span key={i} className="hm-cell empty" />
          const score = dayScore(entries[d], habits, stepGoal)
          const isFuture = fromDayId(d).getTime() > fromDayId(today).getTime()
          return (
            <button
              key={i}
              className={`hm-cell ${d === today ? 'today' : ''} ${isFuture ? 'future' : ''}`}
              style={{ background: isFuture ? undefined : scoreColor(score) }}
              disabled={isFuture}
              onClick={() => onPickDay(d)}
              title={`${prettyDate(d)}${score != null ? ` · ${Math.round(score * 100)}점` : ' · 기록 없음'}`}
            >
              <span className="hm-num">{fromDayId(d).getDate()}</span>
            </button>
          )
        })}
      </div>

      <div className="hm-legend">
        <span>적음</span>
        <i style={{ background: 'var(--cell-empty)' }} />
        <i style={{ background: '#26492c' }} />
        <i style={{ background: '#2b6a34' }} />
        <i style={{ background: '#2ea043' }} />
        <i style={{ background: '#3fb950' }} />
        <span>많음</span>
      </div>
      <p className="hm-hint">날짜를 누르면 그날 기록을 볼 수 있어요</p>
    </div>
  )
}
