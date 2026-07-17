import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { DEFAULT_HABITS, DEFAULT_REWARDS, HEALTH_TARGET } from '../data/config'
import { todayId, type DayId } from './date'

/**
 * 하루치 기록. 모든 필드는 선택적이다 — 사용자가 채운 만큼만 저장한다.
 * 빈 하루와 "기록은 열었지만 아무것도 안 채운 하루"를 구분하려고, 저장은
 * 실제로 값이 하나라도 있을 때만 남긴다(setEntry에서 처리).
 */
export interface DayEntry {
  // Habit
  habits: Record<string, boolean> // habitId -> 완료 여부
  spend?: number // 오늘 쓴 돈
  // Health
  sleep?: number // 수면 시간
  exercised?: boolean // (구버전 호환) 운동 여부 토글
  exerciseMin?: number // 운동 시간(분). 30분 단위, 최대 180
  water?: number // 물(컵)
  steps?: number // 걸음수 (직접 입력 또는 앱 내 걷기 측정 누적)
  // Happy
  mood?: number // 1..5
  gratitude?: string // 한 줄 감사/일기
  // Hustle
  grew?: boolean // 오늘 배우거나 성장했나
  growNote?: string
  readPages?: number // 오늘 읽은 페이지 수
  readBook?: string // 읽은 책 제목
  // Human
  connected?: boolean // 의미있는 관계를 나눴나
  connectNote?: string
}

export interface HabitDef {
  id: string
  label: string
  emoji: string
}

export interface RewardDef {
  id: string
  label: string
  emoji: string
  cost: number
}

/** 보상 교환 기록 */
export interface Redemption {
  id: string
  label: string
  emoji: string
  cost: number
  date: DayId
}

/** 버킷리스트 항목 */
export interface BucketItem {
  id: string
  label: string
  emoji: string
  done: boolean
  doneDate?: DayId
}

/** 일정/할 일 — 날짜와 (선택) 시간에 잊지 않도록 */
export interface Plan {
  id: string
  date: DayId
  time?: string // 'HH:MM'
  title: string
  done: boolean
}

interface Store {
  habits: HabitDef[]
  entries: Record<DayId, DayEntry>
  /** 사용자가 정하는 하루 걸음 목표 (거꾸로 카운트다운 기준) */
  stepGoal: number
  rewards: RewardDef[]
  redemptions: Redemption[]
  bucket: BucketItem[]
  plans: Plan[]

  /** 특정 날짜 기록을 부분 갱신 (얕은 병합) */
  patchEntry: (day: DayId, patch: Partial<DayEntry>) => void
  toggleHabit: (day: DayId, habitId: string) => void
  addSteps: (day: DayId, delta: number) => void
  setStepGoal: (goal: number) => void

  addHabit: (label: string, emoji: string) => void
  removeHabit: (id: string) => void
  renameHabit: (id: string, label: string, emoji: string) => void

  addReward: (label: string, emoji: string, cost: number) => void
  removeReward: (id: string) => void
  redeem: (reward: RewardDef) => void

  addBucket: (label: string, emoji: string) => void
  toggleBucket: (id: string) => void
  removeBucket: (id: string) => void

  addPlan: (date: DayId, title: string, time?: string) => void
  togglePlan: (id: string) => void
  removePlan: (id: string) => void

  resetAll: () => void
}

const emptyEntry = (): DayEntry => ({ habits: {} })

let seq = 0
const uid = (p: string) => `${p}-${Date.now().toString(36)}-${seq++}`

export const useStore = create<Store>()(
  persist(
    (set) => ({
      habits: DEFAULT_HABITS,
      entries: {},
      stepGoal: HEALTH_TARGET.steps,
      rewards: DEFAULT_REWARDS,
      redemptions: [],
      bucket: [],
      plans: [],

      patchEntry: (day, patch) =>
        set((s) => {
          const prev = s.entries[day] ?? emptyEntry()
          return { entries: { ...s.entries, [day]: { ...prev, ...patch } } }
        }),

      toggleHabit: (day, habitId) =>
        set((s) => {
          const prev = s.entries[day] ?? emptyEntry()
          const habits = { ...prev.habits, [habitId]: !prev.habits[habitId] }
          return { entries: { ...s.entries, [day]: { ...prev, habits } } }
        }),

      addSteps: (day, delta) =>
        set((s) => {
          const prev = s.entries[day] ?? emptyEntry()
          const steps = Math.max(0, (prev.steps ?? 0) + delta)
          return { entries: { ...s.entries, [day]: { ...prev, steps } } }
        }),

      setStepGoal: (goal) => set({ stepGoal: Math.max(1000, Math.round(goal / 500) * 500) }),

      addHabit: (label, emoji) =>
        set((s) => ({ habits: [...s.habits, { id: uid('h'), label, emoji }] })),

      removeHabit: (id) => set((s) => ({ habits: s.habits.filter((h) => h.id !== id) })),

      renameHabit: (id, label, emoji) =>
        set((s) => ({
          habits: s.habits.map((h) => (h.id === id ? { ...h, label, emoji } : h)),
        })),

      addReward: (label, emoji, cost) =>
        set((s) => ({ rewards: [...s.rewards, { id: uid('r'), label, emoji, cost }] })),

      removeReward: (id) => set((s) => ({ rewards: s.rewards.filter((r) => r.id !== id) })),

      redeem: (reward) =>
        set((s) => ({
          redemptions: [
            { id: uid('rd'), label: reward.label, emoji: reward.emoji, cost: reward.cost, date: todayId() },
            ...s.redemptions,
          ],
        })),

      addBucket: (label, emoji) =>
        set((s) => ({ bucket: [...s.bucket, { id: uid('b'), label, emoji, done: false }] })),

      toggleBucket: (id) =>
        set((s) => ({
          bucket: s.bucket.map((b) =>
            b.id === id ? { ...b, done: !b.done, doneDate: !b.done ? todayId() : undefined } : b,
          ),
        })),

      removeBucket: (id) => set((s) => ({ bucket: s.bucket.filter((b) => b.id !== id) })),

      addPlan: (date, title, time) =>
        set((s) => ({ plans: [...s.plans, { id: uid('p'), date, title, time, done: false }] })),

      togglePlan: (id) =>
        set((s) => ({ plans: s.plans.map((p) => (p.id === id ? { ...p, done: !p.done } : p)) })),

      removePlan: (id) => set((s) => ({ plans: s.plans.filter((p) => p.id !== id) })),

      resetAll: () =>
        set({
          habits: DEFAULT_HABITS,
          entries: {},
          stepGoal: HEALTH_TARGET.steps,
          rewards: DEFAULT_REWARDS,
          redemptions: [],
          bucket: [],
          plans: [],
        }),
    }),
    { name: 'five-h-tracker', version: 1 },
  ),
)
