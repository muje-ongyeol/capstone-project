// 해시를 짧게 보여 주고(0x1e64…d3a5), 옆의 버튼으로 전체 값을 복사합니다.
import { useEffect, useState } from 'react'
import './HashText.css'

const COPIED_MS = 1500 // '복사됨' 표시를 보여 주는 시간

export default function HashText({ hash }: { hash: string }) {
  const [copied, setCopied] = useState(false)
  const full = hash.startsWith('0x') ? hash : `0x${hash}`

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), COPIED_MS)
    return () => clearTimeout(timer)
  }, [copied])

  async function copy() {
    try {
      await navigator.clipboard.writeText(full)
      setCopied(true)
    } catch (error) {
      console.error(error) // 브라우저가 복사를 막은 경우
    }
  }

  return (
    <span className="hash-text">
      <span className="hash-text__value" title={full}>
        {full.slice(0, 6)}…{full.slice(-4)}
      </span>
      <button type="button" aria-label={copied ? '복사됨' : '해시 복사'} onClick={copy}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          {copied ? <path d="m5 12.5 4.5 4.5L19 7.5" /> : <path d="M9 9h11v11H9zM5 15H4V4h11v1" />}
        </svg>
      </button>
    </span>
  )
}
