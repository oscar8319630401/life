import { useState } from 'react'
import Today from './components/Today'
import Heatmap from './components/Heatmap'
import Insights from './components/Insights'
import Settings from './components/Settings'
import Rewards from './components/Rewards'
import Bucket from './components/Bucket'
import Plans from './components/Plans'
import { todayId, type DayId } from './lib/date'
import { useStore } from './lib/store'
import { currentStreak } from './lib/scoring'

type Tab = 'today' | 'plans' | 'report' | 'rewards' | 'settings'

/** 허브 안에서 두 화면을 전환하는 세그먼트 토글 */
function Segmented({ options, value, onChange }: { options: [string, string]; value: 0 | 1; onChange: (v: 0 | 1) => void }) {
  return (
    <div className="segmented">
      {options.map((label, i) => (
        <button key={label} className={value === i ? 'on' : ''} onClick={() => onChange(i as 0 | 1)}>
          {label}
        </button>
      ))}
    </div>
  )
}

export default function App() {
  const [tab, setTab] = useState<Tab>('today')
  const [viewDay, setViewDay] = useState<DayId>(todayId())
  const [reportSub, setReportSub] = useState<0 | 1>(0)
  const [rewardSub, setRewardSub] = useState<0 | 1>(0)
  const entries = useStore((s) => s.entries)
  const streak = currentStreak(entries)

  const openDay = (d: DayId) => {
    setViewDay(d)
    setTab('today')
  }

  return (
    <div className="app">
      <div className="screen">
        {tab === 'today' && <Today day={viewDay} />}
        {tab === 'plans' && <Plans />}
        {tab === 'report' && (
          <>
            <Segmented options={['캘린더', '인사이트']} value={reportSub} onChange={setReportSub} />
            {reportSub === 0 ? <Heatmap onPickDay={openDay} /> : <Insights />}
          </>
        )}
        {tab === 'rewards' && (
          <>
            <Segmented options={['보상', '버킷리스트']} value={rewardSub} onChange={setRewardSub} />
            {rewardSub === 0 ? <Rewards /> : <Bucket />}
          </>
        )}
        {tab === 'settings' && <Settings />}
      </div>

      <nav className="tabbar">
        <button
          className={tab === 'today' ? 'on' : ''}
          onClick={() => {
            setViewDay(todayId())
            setTab('today')
          }}
        >
          <span className="ico">✅</span>
          오늘
          {streak > 0 && <span className="streak-dot">🔥{streak}</span>}
        </button>
        <button className={tab === 'plans' ? 'on' : ''} onClick={() => setTab('plans')}>
          <span className="ico">🗓️</span>
          일정
        </button>
        <button className={tab === 'report' ? 'on' : ''} onClick={() => setTab('report')}>
          <span className="ico">📊</span>
          기록
        </button>
        <button className={tab === 'rewards' ? 'on' : ''} onClick={() => setTab('rewards')}>
          <span className="ico">🎁</span>
          보상
        </button>
        <button className={tab === 'settings' ? 'on' : ''} onClick={() => setTab('settings')}>
          <span className="ico">⚙️</span>
          설정
        </button>
      </nav>
    </div>
  )
}
