import { useState } from 'react'
import { useStore } from '../lib/store'

/** 습관 관리 + 데이터 초기화. 습관은 사용자가 자유롭게 추가/삭제한다. */

const EMOJI_CHOICES = ['🌱', '💧', '📵', '💳', '📚', '🏃', '🧘', '🥗', '☀️', '🛏️', '✍️', '🚭']

export default function Settings() {
  const habits = useStore((s) => s.habits)
  const addHabit = useStore((s) => s.addHabit)
  const removeHabit = useStore((s) => s.removeHabit)
  const resetAll = useStore((s) => s.resetAll)
  const stepGoal = useStore((s) => s.stepGoal)
  const setStepGoal = useStore((s) => s.setStepGoal)

  const [label, setLabel] = useState('')
  const [emoji, setEmoji] = useState('🌱')

  const submit = () => {
    const l = label.trim()
    if (!l) return
    addHabit(l, emoji)
    setLabel('')
    setEmoji('🌱')
  }

  return (
    <div className="settings">
      <h1>설정</h1>

      <section className="panel">
        <h2>내 습관 ({habits.length})</h2>
        <div className="habit-manage">
          {habits.map((h) => (
            <div key={h.id} className="hm-row">
              <span className="hm-emoji">{h.emoji}</span>
              <span className="hm-label">{h.label}</span>
              <button className="hm-del" onClick={() => removeHabit(h.id)} aria-label="삭제">
                ✕
              </button>
            </div>
          ))}
          {habits.length === 0 && <p className="muted">아직 습관이 없어요. 아래에서 추가하세요.</p>}
        </div>

        <div className="habit-add">
          <div className="emoji-pick">
            {EMOJI_CHOICES.map((em) => (
              <button
                key={em}
                className={`ep ${emoji === em ? 'on' : ''}`}
                onClick={() => setEmoji(em)}
              >
                {em}
              </button>
            ))}
          </div>
          <div className="add-row">
            <input
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && submit()}
              placeholder="새 습관 이름 (예: 아침 스트레칭)"
              maxLength={20}
            />
            <button className="btn primary" onClick={submit}>
              추가
            </button>
          </div>
        </div>
      </section>

      <section className="panel">
        <h2>🚶 하루 걸음 목표</h2>
        <div className="goal-edit">
          <button className="btn" onClick={() => setStepGoal(stepGoal - 500)}>
            −500
          </button>
          <div className="goal-val">
            <b>{stepGoal.toLocaleString()}</b>
            <span>걸음</span>
          </div>
          <button className="btn" onClick={() => setStepGoal(stepGoal + 500)}>
            +500
          </button>
        </div>
        <div className="goal-presets">
          {[3000, 6000, 8000, 10000].map((g) => (
            <button
              key={g}
              className={`preset ${stepGoal === g ? 'on' : ''}`}
              onClick={() => setStepGoal(g)}
            >
              {g.toLocaleString()}
            </button>
          ))}
        </div>
      </section>

      <section className="panel">
        <h2>데이터</h2>
        <p className="muted">모든 기록은 이 브라우저에만 저장됩니다. 서버로 전송되지 않아요.</p>
        <button
          className="btn danger"
          onClick={() => {
            if (confirm('모든 기록과 습관을 지울까요? 되돌릴 수 없어요.')) resetAll()
          }}
        >
          전체 초기화
        </button>
      </section>

      <p className="app-credit">하루 5H · Habit · Health · Happy · Hustle · Human</p>
    </div>
  )
}
