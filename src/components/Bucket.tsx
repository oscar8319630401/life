import { useMemo, useState } from 'react'
import { useStore } from '../lib/store'
import { prettyDate } from '../lib/date'

/** 버킷리스트 — 언젠가 이루고 싶은 것들. 이루면 체크하고 날짜가 남는다. */

const BUCKET_EMOJIS = ['🌍', '🏔️', '🏝️', '🎿', '🪂', '🎸', '🎨', '📷', '🍳', '🏃', '💍', '🏡', '🚗', '📖', '🐾', '⭐']

export default function Bucket() {
  const bucket = useStore((s) => s.bucket)
  const addBucket = useStore((s) => s.addBucket)
  const toggleBucket = useStore((s) => s.toggleBucket)
  const removeBucket = useStore((s) => s.removeBucket)

  const [label, setLabel] = useState('')
  const [emoji, setEmoji] = useState('⭐')

  const submit = () => {
    const l = label.trim()
    if (!l) return
    addBucket(l, emoji)
    setLabel('')
    setEmoji('⭐')
  }

  const { doneCount } = useMemo(
    () => ({ doneCount: bucket.filter((b) => b.done).length }),
    [bucket],
  )

  return (
    <div className="bucket">
      <div className="section-head">
        <h1>버킷리스트</h1>
        {bucket.length > 0 && (
          <span className="bucket-count">
            {doneCount} / {bucket.length} 달성
          </span>
        )}
      </div>

      <div className="bucket-add panel">
        <div className="emoji-pick">
          {BUCKET_EMOJIS.map((em) => (
            <button key={em} className={`ep ${emoji === em ? 'on' : ''}`} onClick={() => setEmoji(em)}>
              {em}
            </button>
          ))}
        </div>
        <div className="add-row">
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
            placeholder="이루고 싶은 것 (예: 오로라 보기)"
            maxLength={30}
          />
          <button className="btn primary" onClick={submit}>
            추가
          </button>
        </div>
      </div>

      {bucket.length === 0 ? (
        <p className="empty-note">
          🌱 아직 버킷리스트가 비어 있어요.
          <br />
          이루고 싶은 꿈을 하나씩 적어보세요.
        </p>
      ) : (
        <div className="bucket-list">
          {bucket.map((b) => (
            <div key={b.id} className={`bucket-item ${b.done ? 'done' : ''}`}>
              <button className="bi-check" onClick={() => toggleBucket(b.id)}>
                {b.done ? '✓' : ''}
              </button>
              <span className="bi-emoji">{b.emoji}</span>
              <div className="bi-body">
                <span className="bi-label">{b.label}</span>
                {b.done && b.doneDate && <span className="bi-date">🎉 {prettyDate(b.doneDate)} 달성</span>}
              </div>
              <button className="bi-del" onClick={() => removeBucket(b.id)} aria-label="삭제">
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
