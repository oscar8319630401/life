import { useEffect, useRef, useState } from 'react'

/**
 * 앱 내 걷기 측정 (거꾸로 카운터).
 * 폰의 가속도 센서(DeviceMotion)로 걷는 동안 걸음을 세고, 목표까지 남은 걸음이
 * 줄어드는 걸 보여준다. 백그라운드 만보기가 아니라 '산책 세션' 측정용이다.
 * (앱을 켜고 폰을 지닌 채 걸을 때만 동작)
 *
 * 걸음 감지: 중력 포함 가속도 크기의 피크를 잡되 최소 간격·임계값으로
 * 흔들림 오탐을 줄인다. 정밀 만보기는 아니고 대략치다.
 */

type Perm = 'unknown' | 'denied' | 'unsupported'

export default function WalkCounter({
  goal,
  current,
  onCommit,
}: {
  goal: number
  current: number
  onCommit: (steps: number) => void
}) {
  const [open, setOpen] = useState(false)
  const [running, setRunning] = useState(false)
  const [walked, setWalked] = useState(0) // 이번 세션에 걸은 수
  const [perm, setPerm] = useState<Perm>('unknown')

  const last = useRef({ rising: false, lastStepAt: 0, avg: 9.8 })

  useEffect(() => {
    if (typeof DeviceMotionEvent === 'undefined') setPerm('unsupported')
  }, [])

  const handler = (e: DeviceMotionEvent) => {
    const a = e.accelerationIncludingGravity
    if (!a || a.x == null || a.y == null || a.z == null) return
    const mag = Math.sqrt(a.x * a.x + a.y * a.y + a.z * a.z)
    const s = last.current
    s.avg = s.avg * 0.9 + mag * 0.1
    const dev = mag - s.avg
    const now = Date.now()
    const THRESH = 1.8
    const MIN_GAP = 300
    if (dev > THRESH && !s.rising) {
      s.rising = true
      if (now - s.lastStepAt > MIN_GAP) {
        s.lastStepAt = now
        setWalked((c) => c + 1)
      }
    } else if (dev < THRESH * 0.5) {
      s.rising = false
    }
  }

  const start = async () => {
    const DME = DeviceMotionEvent as unknown as { requestPermission?: () => Promise<string> }
    if (typeof DME?.requestPermission === 'function') {
      try {
        if ((await DME.requestPermission()) !== 'granted') return setPerm('denied')
      } catch {
        return setPerm('denied')
      }
    }
    setWalked(0)
    last.current = { rising: false, lastStepAt: 0, avg: 9.8 }
    window.addEventListener('devicemotion', handler)
    setRunning(true)
  }

  const stop = (commit: boolean) => {
    window.removeEventListener('devicemotion', handler)
    setRunning(false)
    if (commit && walked > 0) onCommit(walked)
    setWalked(0)
    setOpen(false)
  }

  useEffect(() => () => window.removeEventListener('devicemotion', handler), [])

  if (!open) {
    return (
      <button className="walk-open" onClick={() => setOpen(true)}>
        🚶 걷기 측정 시작
      </button>
    )
  }

  // 거꾸로 카운터: 목표 - (이미 걸은 것 + 이번 세션) 만큼 남음
  const remain = Math.max(0, goal - current - walked)
  const reached = remain === 0

  return (
    <div className="walk-panel">
      {perm === 'unsupported' ? (
        <p className="walk-msg">이 기기·브라우저는 걷기 측정을 지원하지 않아요. 걸음수를 직접 입력해 주세요.</p>
      ) : perm === 'denied' ? (
        <p className="walk-msg">센서 권한이 거부됐어요. 폰 설정에서 동작·방향 접근을 허용해 주세요.</p>
      ) : (
        <>
          <div className="walk-count">
            {reached ? (
              <span className="wc-num done">🎉 목표 달성!</span>
            ) : (
              <>
                <span className="wc-num">{remain.toLocaleString()}</span>
                <span className="wc-label">걸음 남음</span>
              </>
            )}
          </div>
          <p className="walk-session">이번 세션 +{walked}걸음</p>
          <p className="walk-msg">앱을 켠 채 폰을 들고 걸어보세요. 정밀 만보기는 아니에요.</p>
        </>
      )}
      <div className="walk-btns">
        {!running && perm !== 'unsupported' && perm !== 'denied' && (
          <button className="btn primary" onClick={start}>
            측정 시작
          </button>
        )}
        {running && (
          <button className="btn primary" onClick={() => stop(true)}>
            멈추고 +{walked} 추가
          </button>
        )}
        <button className="btn" onClick={() => stop(false)}>
          닫기
        </button>
      </div>
    </div>
  )
}
