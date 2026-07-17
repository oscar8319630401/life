import { AXES, MOODS, HEALTH_TARGET } from '../data/config'
import { useStore } from '../lib/store'
import { axisScore } from '../lib/scoring'
import { prettyDate, isToday, addDays, type DayId } from '../lib/date'
import VoiceField from './VoiceField'
import WalkCounter from './WalkCounter'

/**
 * 오늘 체크 화면. 축마다 카드 하나. 상단에 링 5개로 오늘 채운 정도를 보여준다.
 * 입력은 전부 탭/슬라이더라 키보드 없이 30초 안에 끝난다.
 */

/** 분 → "1시간 30분" 표기 (0/미입력이면 —) */
function fmtDuration(min: number | undefined): string {
  if (!min) return '—'
  const h = Math.floor(min / 60)
  const m = min % 60
  return [h ? `${h}시간` : '', m ? `${m}분` : ''].filter(Boolean).join(' ')
}

function Ring({ value, color, emoji }: { value: number | null; color: string; emoji: string }) {
  const r = 15
  const c = 2 * Math.PI * r
  const pct = value ?? 0
  return (
    <div className="ring">
      <svg viewBox="0 0 40 40">
        <circle cx="20" cy="20" r={r} className="ring-bg" />
        <circle
          cx="20"
          cy="20"
          r={r}
          stroke={color}
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          strokeLinecap="round"
          transform="rotate(-90 20 20)"
          fill="none"
          strokeWidth="4"
          opacity={value == null ? 0.25 : 1}
        />
      </svg>
      <span className="ring-emoji">{emoji}</span>
    </div>
  )
}

export default function Today({ day }: { day: DayId }) {
  const entry = useStore((s) => s.entries[day])
  const habits = useStore((s) => s.habits)
  const patch = useStore((s) => s.patchEntry)
  const toggleHabit = useStore((s) => s.toggleHabit)
  const addSteps = useStore((s) => s.addSteps)
  const stepGoal = useStore((s) => s.stepGoal)
  const plans = useStore((s) => s.plans)

  const e = entry ?? { habits: {} }
  const steps = e.steps ?? 0
  const remaining = Math.max(0, stepGoal - steps)
  const stepPct = Math.min(1, steps / stepGoal)

  // 오늘·내일의 아직 안 끝난 일정 (잊지 않게 상단에 알림)
  const tomorrow = addDays(day, 1)
  const todayPlans = plans
    .filter((p) => !p.done && (p.date === day || p.date === tomorrow))
    .sort((a, b) => `${a.date} ${a.time ?? '99'}`.localeCompare(`${b.date} ${b.time ?? '99'}`))

  return (
    <div className="today">
      <header className="today-head">
        <p className="today-date">{prettyDate(day)}</p>
        <h1>{isToday(day) ? '오늘의 나는 어땠나요?' : '이 날의 기록'}</h1>
        <div className="rings">
          {AXES.map((a) => (
            <Ring key={a.id} value={axisScore(a.id, entry, habits, stepGoal)} color={a.accent} emoji={a.emoji} />
          ))}
        </div>
      </header>

      {isToday(day) && todayPlans.length > 0 && (
        <div className="plan-reminder">
          <span className="pr-title">🗓️ 오늘·내일 일정</span>
          {todayPlans.map((p) => (
            <div key={p.id} className="pr-item">
              <span className="pr-when">{p.date === day ? '오늘' : '내일'}{p.time ? ` ${p.time}` : ''}</span>
              <span>{p.title}</span>
            </div>
          ))}
        </div>
      )}

      {/* Habit */}
      <section className="axis-card" style={{ borderColor: '#5ec26a44' }}>
        <div className="axis-title">
          <span className="axis-emoji">🌱</span>
          <div>
            <h2>Habit</h2>
            <p>오늘 지킨 습관을 눌러주세요</p>
          </div>
        </div>
        <div className="habit-list">
          {habits.map((h) => (
            <button
              key={h.id}
              className={`habit-chip ${e.habits[h.id] ? 'on' : ''}`}
              onClick={() => toggleHabit(day, h.id)}
            >
              <span>{h.emoji}</span>
              {h.label}
            </button>
          ))}
          {habits.length === 0 && <p className="muted">설정에서 습관을 추가해보세요.</p>}
        </div>
        <label className="field">
          <span>오늘 쓴 돈 (선택)</span>
          <div className="spend-input">
            <input
              type="number"
              inputMode="numeric"
              placeholder="0"
              value={e.spend ?? ''}
              onChange={(ev) =>
                patch(day, { spend: ev.target.value === '' ? undefined : Number(ev.target.value) })
              }
            />
            <span className="won">원</span>
          </div>
        </label>
      </section>

      {/* Health */}
      <section className="axis-card" style={{ borderColor: '#3fa7d644' }}>
        <div className="axis-title">
          <span className="axis-emoji">💪</span>
          <div>
            <h2>Health</h2>
            <p>수면·운동·물</p>
          </div>
        </div>
        <label className="field">
          <span>
            잠 <b>{e.sleep != null ? `${e.sleep}시간` : '—'}</b>
          </span>
          <input
            type="range"
            min={0}
            max={12}
            step={0.5}
            value={e.sleep ?? 7}
            onChange={(ev) => patch(day, { sleep: Number(ev.target.value) })}
            style={{ accentColor: '#3fa7d6' }}
          />
        </label>
        <label className="field">
          <span>
            🏃 운동 <b>{fmtDuration(e.exerciseMin)}</b>
          </span>
          <div className="stepper">
            <button
              onClick={() => patch(day, { exerciseMin: Math.max(0, (e.exerciseMin ?? 0) - 30) })}
              disabled={(e.exerciseMin ?? 0) <= 0}
            >
              −30분
            </button>
            <div className="ex-track">
              {[30, 60, 90, 120, 150, 180].map((m) => (
                <span key={m} className={`ex-seg ${(e.exerciseMin ?? 0) >= m ? 'on' : ''}`} />
              ))}
            </div>
            <button
              onClick={() => patch(day, { exerciseMin: Math.min(180, (e.exerciseMin ?? 0) + 30) })}
              disabled={(e.exerciseMin ?? 0) >= 180}
            >
              +30분
            </button>
          </div>
        </label>
        <label className="field">
          <span>
            물 <b>{e.water ?? 0}컵</b> / {HEALTH_TARGET.waterCups}컵
          </span>
          <div className="stepper">
            <button onClick={() => patch(day, { water: Math.max(0, (e.water ?? 0) - 1) })}>−</button>
            <div className="cups">
              {Array.from({ length: HEALTH_TARGET.waterCups }, (_, i) => (
                <span key={i} className={i < (e.water ?? 0) ? 'cup on' : 'cup'}>
                  💧
                </span>
              ))}
            </div>
            <button onClick={() => patch(day, { water: (e.water ?? 0) + 1 })}>+</button>
          </div>
        </label>

        {/* 걸음: 목표까지 거꾸로 카운트다운 */}
        <div className="steps-block">
          <div className="steps-top">
            <span className="steps-label">🚶 걸음</span>
            {remaining > 0 ? (
              <span className="steps-remain">
                목표까지 <b>{remaining.toLocaleString()}</b>걸음
              </span>
            ) : (
              <span className="steps-done">🎉 목표 달성!</span>
            )}
          </div>
          <div className="steps-bar">
            <div className="steps-fill" style={{ width: `${stepPct * 100}%` }} />
            <span className="steps-count">
              {steps.toLocaleString()} / {stepGoal.toLocaleString()}
            </span>
          </div>
          <div className="steps-input-row">
            <input
              type="number"
              inputMode="numeric"
              className="steps-input"
              placeholder="걸음수 직접 입력"
              value={e.steps ?? ''}
              onChange={(ev) =>
                patch(day, { steps: ev.target.value === '' ? undefined : Math.max(0, Number(ev.target.value)) })
              }
            />
            <span className="steps-hint">걷기앱 숫자를 보고 입력</span>
          </div>
          {isToday(day) && <WalkCounter goal={stepGoal} current={steps} onCommit={(n) => addSteps(day, n)} />}
        </div>
      </section>

      {/* Happy */}
      <section className="axis-card" style={{ borderColor: '#f5b94044' }}>
        <div className="axis-title">
          <span className="axis-emoji">😊</span>
          <div>
            <h2>Happy</h2>
            <p>오늘 기분과 감사한 일</p>
          </div>
        </div>
        <div className="mood-row">
          {MOODS.map((m) => (
            <button
              key={m.level}
              className={`mood ${e.mood === m.level ? 'on' : ''}`}
              onClick={() => patch(day, { mood: m.level })}
              title={m.label}
            >
              {m.emoji}
            </button>
          ))}
        </div>
        <VoiceField
          placeholder="오늘 감사한 일 한 가지 ✍️ (🎤 눌러 말해도 돼요)"
          value={e.gratitude ?? ''}
          onChange={(v) => patch(day, { gratitude: v })}
        />
      </section>

      {/* Hustle */}
      <section className="axis-card" style={{ borderColor: '#a071e844' }}>
        <div className="axis-title">
          <span className="axis-emoji">🚀</span>
          <div>
            <h2>Hustle</h2>
            <p>오늘의 성장·배움</p>
          </div>
        </div>
        <div className="toggle-row">
          <button
            className={`big-toggle ${e.grew ? 'on' : ''}`}
            onClick={() => patch(day, { grew: !e.grew })}
          >
            📈 오늘 뭔가 배우거나 나아갔어요
          </button>
        </div>

        {/* 독서 기록: 오늘 무슨 책 몇 페이지 */}
        <div className="reading">
          <span className="reading-label">📖 오늘의 독서</span>
          <VoiceField
            singleLine
            placeholder="책 제목 (선택)"
            value={e.readBook ?? ''}
            maxLength={40}
            onChange={(v) => patch(day, { readBook: v })}
          />
          <label className="field">
            <span>
              읽은 분량 <b>{e.readPages != null ? `${e.readPages}쪽` : '—'}</b>
            </span>
            <div className="stepper">
              <button onClick={() => patch(day, { readPages: Math.max(0, (e.readPages ?? 0) - 5) })}>
                −5
              </button>
              <input
                type="number"
                inputMode="numeric"
                className="page-input"
                placeholder="0"
                value={e.readPages ?? ''}
                onChange={(ev) =>
                  patch(day, { readPages: ev.target.value === '' ? undefined : Math.max(0, Number(ev.target.value)) })
                }
              />
              <button onClick={() => patch(day, { readPages: (e.readPages ?? 0) + 5 })}>+5</button>
            </div>
          </label>
        </div>

        <VoiceField
          placeholder="그 밖에 배운 것 (선택)"
          value={e.growNote ?? ''}
          onChange={(v) => patch(day, { growNote: v })}
        />
      </section>

      {/* Human */}
      <section className="axis-card" style={{ borderColor: '#ef6f8e44' }}>
        <div className="axis-title">
          <span className="axis-emoji">🤝</span>
          <div>
            <h2>Human</h2>
            <p>오늘의 관계·연결</p>
          </div>
        </div>
        <div className="toggle-row">
          <button
            className={`big-toggle ${e.connected ? 'on' : ''}`}
            onClick={() => patch(day, { connected: !e.connected })}
          >
            💬 의미있는 시간을 나눴어요
          </button>
        </div>
        <VoiceField
          placeholder="누구와? (선택)"
          value={e.connectNote ?? ''}
          onChange={(v) => patch(day, { connectNote: v })}
        />
      </section>

      <p className="save-hint">✓ 입력하는 대로 자동 저장돼요</p>
    </div>
  )
}
