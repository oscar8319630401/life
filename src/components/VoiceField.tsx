import { useState } from 'react'
import { useSpeech } from '../lib/useSpeech'

/**
 * 마이크 버튼이 달린 텍스트 입력. 눌러서 말하면 인식된 문장이 기존 값 뒤에 붙는다.
 * 음성 미지원 브라우저에서는 마이크 버튼을 숨기고 평범한 입력으로 동작한다.
 */
export default function VoiceField({
  value,
  onChange,
  placeholder,
  rows = 2,
  singleLine = false,
  maxLength,
}: {
  value: string
  onChange: (v: string) => void
  placeholder?: string
  rows?: number
  singleLine?: boolean
  maxLength?: number
}) {
  const { supported, listening, start, stop } = useSpeech()
  const [interim, setInterim] = useState('')

  const toggle = () => {
    if (listening) {
      stop()
      setInterim('')
      return
    }
    start({
      onFinal: (text) => {
        if (!text) return
        onChange(value ? `${value} ${text}`.slice(0, maxLength) : text.slice(0, maxLength))
        setInterim('')
      },
      onInterim: (text) => setInterim(text),
    })
  }

  const shown = listening && interim ? (value ? `${value} ${interim}` : interim) : value

  return (
    <div className={`voice-field ${listening ? 'listening' : ''}`}>
      {singleLine ? (
        <input
          className="vf-input"
          value={shown}
          placeholder={placeholder}
          maxLength={maxLength}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <textarea
          className="vf-input"
          value={shown}
          placeholder={placeholder}
          rows={rows}
          maxLength={maxLength}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
      {supported && (
        <button
          type="button"
          className={`mic ${listening ? 'on' : ''}`}
          onClick={toggle}
          aria-label={listening ? '음성 입력 멈추기' : '음성으로 입력'}
          title={listening ? '멈추기' : '말해서 입력'}
        >
          {listening ? '⏹' : '🎤'}
        </button>
      )}
    </div>
  )
}
