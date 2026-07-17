import { useMemo, useState } from 'react'
import { useStore, type Plan } from '../lib/store'
import { todayId, prettyDate, diffDays, type DayId } from '../lib/date'

/** 일정표 — 날짜·시간에 할 일/약속을 적어 잊지 않게. 지난 일정과 다가올 일정을 나눠 보여준다. */

function whenLabel(date: DayId): string {
  const d = diffDays(date, todayId())
  if (d === 0) return '오늘'
  if (d === 1) return '내일'
  if (d === -1) return '어제'
  if (d > 1 && d <= 7) return `${d}일 뒤`
  return prettyDate(date)
}

export default function Plans() {
  const plans = useStore((s) => s.plans)
  const addPlan = useStore((s) => s.addPlan)
  const togglePlan = useStore((s) => s.togglePlan)
  const removePlan = useStore((s) => s.removePlan)

  const [date, setDate] = useState<DayId>(todayId())
  const [time, setTime] = useState('')
  const [title, setTitle] = useState('')

  const submit = () => {
    const t = title.trim()
    if (!t) return
    addPlan(date, t, time || undefined)
    setTitle('')
    setTime('')
  }

  const sorted = useMemo(() => {
    const key = (p: Plan) => `${p.date} ${p.time ?? '99:99'}`
    const today = todayId()
    const upcoming = plans.filter((p) => p.date >= today).sort((a, b) => key(a).localeCompare(key(b)))
    const past = plans.filter((p) => p.date < today).sort((a, b) => key(b).localeCompare(key(a)))
    return { upcoming, past }
  }, [plans])

  const row = (p: Plan) => (
    <div key={p.id} className={`plan-item ${p.done ? 'done' : ''}`}>
      <button className="pi-check" onClick={() => togglePlan(p.id)}>
        {p.done ? '✓' : ''}
      </button>
      <div className="pi-when">
        <span className="pi-day">{whenLabel(p.date)}</span>
        {p.time && <span className="pi-time">{p.time}</span>}
      </div>
      <span className="pi-title">{p.title}</span>
      <button className="pi-del" onClick={() => removePlan(p.id)} aria-label="삭제">
        ✕
      </button>
    </div>
  )

  return (
    <div className="plans">
      <h1>일정표</h1>

      <div className="plan-add panel">
        <div className="plan-add-top">
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="plan-date" />
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="plan-time" />
        </div>
        <div className="add-row">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
            placeholder="할 일·약속 (예: 치과 예약)"
            maxLength={40}
          />
          <button className="btn primary" onClick={submit}>
            추가
          </button>
        </div>
      </div>

      {plans.length === 0 ? (
        <p className="empty-note">
          🗓️ 아직 일정이 없어요.
          <br />
          잊지 말아야 할 약속을 적어두세요.
        </p>
      ) : (
        <>
          {sorted.upcoming.length > 0 && (
            <section>
              <h2 className="plan-h">다가오는 일정</h2>
              <div className="plan-list">{sorted.upcoming.map(row)}</div>
            </section>
          )}
          {sorted.past.length > 0 && (
            <section>
              <h2 className="plan-h muted-h">지난 일정</h2>
              <div className="plan-list dim">{sorted.past.slice(0, 10).map(row)}</div>
            </section>
          )}
        </>
      )}
    </div>
  )
}
