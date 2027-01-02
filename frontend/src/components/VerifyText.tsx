// 검증 결과 글자. 성공은 초록, 문제는 빨강이고 앞에 방패 그림이 붙습니다.
// 초록은 실제로 확인된 것에만 씁니다.
import type { ReactNode } from 'react'
import './VerifyText.css'

export default function VerifyText({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <span className={ok ? 'verify-text' : 'verify-text verify-text--bad'}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2.5 4.5 5.5v6c0 4.8 3.1 8.3 7.5 10 4.4-1.7 7.5-5.2 7.5-10v-6z" />
        <path d={ok ? 'm8.5 12 2.5 2.5 4.5-5' : 'm9.5 9.5 5 5m0-5-5 5'} />
      </svg>
      {children}
    </span>
  )
}
