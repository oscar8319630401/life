/**
 * 하루 5H — 축 정의와 기본값.
 *
 * 설계 원칙: 하루 입력이 30초를 넘으면 안 된다. 그래서 각 축은
 * "토글 몇 개 + 숫자 1개 + 짧은 메모" 수준으로 최소화한다.
 * 축마다 accent 색을 줘서 잔디 캘린더와 주간 그래프에서 한눈에 구분된다.
 */

export type AxisId = 'habit' | 'health' | 'happy' | 'hustle' | 'human'

export interface Axis {
  id: AxisId
  name: string
  emoji: string
  tagline: string
  accent: string
}

export const AXES: Axis[] = [
  { id: 'habit', name: 'Habit', emoji: '🌱', tagline: '생활·소비 습관', accent: '#5ec26a' },
  { id: 'health', name: 'Health', emoji: '💪', tagline: '수면·운동·물', accent: '#3fa7d6' },
  { id: 'happy', name: 'Happy', emoji: '😊', tagline: '기분·감사', accent: '#f5b940' },
  { id: 'hustle', name: 'Hustle', emoji: '🚀', tagline: '성장·자기계발', accent: '#a071e8' },
  { id: 'human', name: 'Human', emoji: '🤝', tagline: '관계·연결', accent: '#ef6f8e' },
]

export const axisById = (id: AxisId) => AXES.find((a) => a.id === id)!

/** 처음 시작할 때 채워 넣는 예시 습관. 사용자가 자유롭게 추가·삭제한다. */
export const DEFAULT_HABITS: { id: string; label: string; emoji: string }[] = [
  { id: 'h-water', label: '물 충분히 마시기', emoji: '💧' },
  { id: 'h-nosnack', label: '야식·군것질 참기', emoji: '🍫' },
  { id: 'h-budget', label: '불필요한 소비 안 하기', emoji: '💳' },
  { id: 'h-phone', label: '자기 전 폰 안 보기', emoji: '📵' },
]

/** 기분 5단계 */
export const MOODS = [
  { level: 1, emoji: '😣', label: '힘듦' },
  { level: 2, emoji: '😕', label: '별로' },
  { level: 3, emoji: '😐', label: '보통' },
  { level: 4, emoji: '🙂', label: '좋음' },
  { level: 5, emoji: '😄', label: '최고' },
] as const

/** Health 목표 기준값 (점수 계산에 쓰인다) */
export const HEALTH_TARGET = {
  sleepMin: 7, // 이 이상 자면 만점
  sleepMax: 9,
  waterCups: 6, // 하루 물 목표(컵)
  steps: 6000, // 하루 걸음 목표
}

/**
 * 포인트 규칙. 매일의 기록이 포인트로 쌓이고, 그 포인트로 보상을 교환한다.
 * 투명하게: 하루 종합점수 × 10 (최대 10P) + 걸음 목표 달성 보너스.
 */
export const POINTS = {
  perDayMax: 10, // 하루 완벽 기록 시
  stepGoalBonus: 5, // 걸음 목표 달성 보너스
}

/**
 * 처음 제공되는 보상 예시. 나에게 주는 선물과 '힐링' 보상을 함께 담았다.
 * 사용자가 자유롭게 추가/삭제한다. 값이 쌀수록 자주, 비쌀수록 큰 보상.
 */
export const DEFAULT_REWARDS: { id: string; label: string; emoji: string; cost: number }[] = [
  { id: 'r-cafe', label: '좋아하는 카페에서 쉬기', emoji: '☕', cost: 50 },
  { id: 'r-treat', label: '맛있는 거 사먹기', emoji: '🍰', cost: 60 },
  { id: 'r-bath', label: '반신욕·스파로 힐링', emoji: '🛁', cost: 90 },
  { id: 'r-movie', label: '영화 보기', emoji: '🎬', cost: 120 },
  { id: 'r-massage', label: '마사지 받기', emoji: '💆', cost: 150 },
  { id: 'r-clothes', label: '옷 사기', emoji: '👕', cost: 180 },
  { id: 'r-play', label: '연극·공연 보기', emoji: '🎭', cost: 250 },
  { id: 'r-nature', label: '자연·숲으로 나들이', emoji: '🌳', cost: 300 },
  { id: 'r-trip', label: '여행 가기', emoji: '✈️', cost: 600 },
]

export const REWARD_EMOJIS = [
  '☕', '🍰', '🛁', '🎬', '💆', '👕', '🎭', '🌳', '✈️', '🍜', '🎮', '📚', '🎁', '🛍️', '🧘', '🌸',
]
