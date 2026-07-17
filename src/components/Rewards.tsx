import { useMemo, useState } from 'react'
import { REWARD_EMOJIS } from '../data/config'
import { useStore, type RewardDef } from '../lib/store'
import { totalEarnedPoints } from '../lib/scoring'
import { prettyDate } from '../lib/date'

/**
 * 보상 상점 + 버킷리스트.
 * 매일 기록으로 쌓은 포인트로 '나에게 주는 힐링 보상'을 교환한다.
 * 도자기 앱의 수집욕처럼, 목표를 향해 포인트가 차오르는 재미가 핵심이다.
 */

export default function Rewards() {
  const entries = useStore((s) => s.entries)
  const habits = useStore((s) => s.habits)
  const stepGoal = useStore((s) => s.stepGoal)
  const rewards = useStore((s) => s.rewards)
  const redemptions = useStore((s) => s.redemptions)
  const addReward = useStore((s) => s.addReward)
  const removeReward = useStore((s) => s.removeReward)
  const redeem = useStore((s) => s.redeem)

  const earned = useMemo(
    () => totalEarnedPoints(entries, habits, stepGoal),
    [entries, habits, stepGoal],
  )
  const spent = redemptions.reduce((sum, r) => sum + r.cost, 0)
  const available = earned - spent

  const [manage, setManage] = useState(false)
  const [label, setLabel] = useState('')
  const [emoji, setEmoji] = useState('🎁')
  const [cost, setCost] = useState(100)

  const submit = () => {
    const l = label.trim()
    if (!l) return
    addReward(l, emoji, Math.max(10, cost))
    setLabel('')
    setEmoji('🎁')
    setCost(100)
  }

  const claim = (r: RewardDef) => {
    if (available < r.cost) return
    if (confirm(`'${r.label}' 보상을 교환할까요? (${r.cost}P 사용)`)) redeem(r)
  }

  // 다음 목표: 아직 못 사는 가장 가까운 보상
  const nextGoal = [...rewards].filter((r) => r.cost > available).sort((a, b) => a.cost - b.cost)[0]

  return (
    <div className="rewards">
      <div className="points-hero">
        <span className="ph-label">사용 가능한 포인트</span>
        <span className="ph-num">{available.toLocaleString()}P</span>
        <span className="ph-sub">
          누적 {earned.toLocaleString()}P · 사용 {spent.toLocaleString()}P
        </span>
        {nextGoal && (
          <div className="ph-next">
            <div className="ph-next-bar">
              <div
                className="ph-next-fill"
                style={{ width: `${Math.min(100, (available / nextGoal.cost) * 100)}%` }}
              />
            </div>
            <span>
              {nextGoal.emoji} {nextGoal.label}까지 <b>{(nextGoal.cost - available).toLocaleString()}P</b>
            </span>
          </div>
        )}
      </div>

      <div className="section-head">
        <h2>🎁 보상 상점</h2>
        <button className="link-btn" onClick={() => setManage((m) => !m)}>
          {manage ? '완료' : '편집'}
        </button>
      </div>

      <div className="reward-grid">
        {rewards.map((r) => {
          const affordable = available >= r.cost
          return (
            <div key={r.id} className={`reward-card ${affordable ? 'ready' : ''}`}>
              {manage && (
                <button className="rc-del" onClick={() => removeReward(r.id)} aria-label="삭제">
                  ✕
                </button>
              )}
              <span className="rc-emoji">{r.emoji}</span>
              <span className="rc-label">{r.label}</span>
              <button className="rc-cost" disabled={!affordable || manage} onClick={() => claim(r)}>
                {affordable ? `${r.cost}P 교환` : `${r.cost}P`}
              </button>
            </div>
          )
        })}
      </div>

      {manage && (
        <div className="reward-add panel">
          <div className="emoji-pick">
            {REWARD_EMOJIS.map((em) => (
              <button key={em} className={`ep ${emoji === em ? 'on' : ''}`} onClick={() => setEmoji(em)}>
                {em}
              </button>
            ))}
          </div>
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="보상 이름 (예: 좋아하는 책 사기)"
            maxLength={20}
          />
          <div className="cost-row">
            <span>필요 포인트</span>
            <button className="btn" onClick={() => setCost((c) => Math.max(10, c - 10))}>
              −
            </button>
            <b>{cost}P</b>
            <button className="btn" onClick={() => setCost((c) => c + 10)}>
              +
            </button>
            <button className="btn primary" onClick={submit}>
              추가
            </button>
          </div>
        </div>
      )}

      {redemptions.length > 0 && (
        <section className="panel">
          <h2>받은 보상</h2>
          <div className="redeem-list">
            {redemptions.slice(0, 8).map((r) => (
              <div key={r.id} className="redeem-row">
                <span>{r.emoji}</span>
                <span className="rr-label">{r.label}</span>
                <span className="rr-date">{prettyDate(r.date)}</span>
                <span className="rr-cost">−{r.cost}P</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
