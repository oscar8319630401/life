import { useEffect, useRef, useState } from 'react'

/**
 * 브라우저 내장 음성 인식(Web Speech API) 래퍼.
 * 크롬·엣지·삼성인터넷에서 동작하고, 마이크 권한과 HTTPS가 필요하다.
 * 지원하지 않는 브라우저(사파리 데스크톱 등)에서는 supported=false를 주고
 * 호출부가 마이크 버튼을 숨긴다.
 *
 * 표준 DOM 타입에 SpeechRecognition이 아직 완전히 없어서 최소한으로 선언한다.
 */

interface SpeechRecognitionResult {
  isFinal: boolean
  0: { transcript: string }
}
interface SpeechRecognitionEvent {
  resultIndex: number
  results: { length: number; [i: number]: SpeechRecognitionResult }
}
interface SpeechRecognitionLike {
  lang: string
  continuous: boolean
  interimResults: boolean
  onresult: ((e: SpeechRecognitionEvent) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
  abort: () => void
}
type SpeechCtor = new () => SpeechRecognitionLike

function getCtor(): SpeechCtor | null {
  const w = window as unknown as {
    SpeechRecognition?: SpeechCtor
    webkitSpeechRecognition?: SpeechCtor
  }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

export interface SpeechHandlers {
  /** 확정된 문장 (한 발화가 끝날 때마다) */
  onFinal: (text: string) => void
  /** 말하는 도중의 임시 텍스트 (미리보기용) */
  onInterim?: (text: string) => void
}

export function useSpeech() {
  const [supported] = useState(() => getCtor() != null)
  const [listening, setListening] = useState(false)
  const recRef = useRef<SpeechRecognitionLike | null>(null)
  const handlers = useRef<SpeechHandlers | null>(null)

  // 언마운트 시 확실히 정리
  useEffect(() => {
    return () => {
      recRef.current?.abort()
      recRef.current = null
    }
  }, [])

  const stop = () => {
    recRef.current?.stop()
    setListening(false)
  }

  const start = (h: SpeechHandlers) => {
    const Ctor = getCtor()
    if (!Ctor) return
    // 이미 듣고 있으면 토글로 종료
    if (recRef.current) {
      stop()
      return
    }
    const rec = new Ctor()
    rec.lang = 'ko-KR'
    rec.continuous = true
    rec.interimResults = true
    handlers.current = h

    rec.onresult = (e) => {
      let interim = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i]
        const text = r[0].transcript
        if (r.isFinal) handlers.current?.onFinal(text.trim())
        else interim += text
      }
      if (interim) handlers.current?.onInterim?.(interim)
    }
    rec.onerror = () => {
      setListening(false)
      recRef.current = null
    }
    rec.onend = () => {
      setListening(false)
      recRef.current = null
    }

    recRef.current = rec
    rec.start()
    setListening(true)
  }

  return { supported, listening, start, stop }
}
