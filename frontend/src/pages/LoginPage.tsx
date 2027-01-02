// 01 로그인
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { login } from '../api/auth.ts'
import { ApiError } from '../api/client.ts'
import landscape from '../assets/login-landscape.svg'
import { saveUser } from '../auth/session.ts'
import './LoginPage.css'

export default function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault() // 브라우저가 화면을 새로고침하지 않게 막습니다.
    if (!email.trim() || !password) {
      setError('이메일과 비밀번호를 입력해 주세요.')
      return
    }

    setError('')
    setLoading(true)
    try {
      const { user } = await login({ email: email.trim(), password })
      saveUser(user)
      navigate('/', { replace: true })
    } catch (e) {
      // 401: 이메일이나 비밀번호가 틀림. 나머지는 서버·인터넷 문제로 봅니다.
      setError(
        e instanceof ApiError && e.status === 401
          ? '이메일 또는 비밀번호가 맞지 않습니다.'
          : '로그인하지 못했습니다. 잠시 후 다시 시도해 주세요.',
      )
      setLoading(false)
    }
  }

  return (
    <main className="login">
      <div className="login__intro">
        <img src={landscape} alt="" className="login__landscape" />

        <div className="login__intro-block">
          <div className="login__brand">
            <svg
              width="54"
              height="54"
              viewBox="62 60 536 536"
              fill="none"
              stroke="currentColor"
              strokeWidth="19"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M543 466A255 255 0 1 0 520 498H362V453H462V112M85 296H402Q392 388 290 388H190V320M243 259V296M402 312H462M405 356H462M350 410H462" />
              <circle cx="245" cy="212" r="47" />
            </svg>
            <div>
              <div className="login__logo">온결</div>
              <div lang="en" className="login__logo-en">
                ON-GYEOL
              </div>
            </div>
          </div>
          <p className="login__tagline">서화문화재 보존·검증</p>
        </div>

        <div className="login__intro-block">
          <span className="login__feature">
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 12h10M10 8.5h4M10 15.5h4" />
            </svg>
            AI 상태 분석 · 블록체인 검증
          </span>
          <p className="login__headline">서화 대여 통합관리시스템</p>
          <p className="login__description">서화 문화재의 안전한 대여와 무결성 검증 시스템</p>
          <p lang="en" className="login__note">
            Museum conservation system &nbsp;|&nbsp; Blockchain integrity validation
          </p>
          <p lang="en" className="login__secured">
            SHA-256 secured
          </p>
        </div>
      </div>

      <div className="login__panel">
        {/* noValidate: 브라우저 기본 말풍선 대신 아래 안내 문구를 씁니다. */}
        <form className="login__form" onSubmit={handleSubmit} noValidate>
          <h1>로그인</h1>

          <div className="login__field">
            <label htmlFor="login-email">이메일</label>
            <span className="login__input">
              <input
                id="login-email"
                type="email"
                autoComplete="username"
                placeholder="이메일 입력"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </span>
          </div>

          <div className="login__field">
            <label htmlFor="login-password">비밀번호</label>
            <span className="login__input">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="비밀번호 입력"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
              <button
                type="button"
                className="login__eye"
                aria-label="비밀번호 표시"
                aria-pressed={showPassword}
                onClick={() => setShowPassword(!showPassword)}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              </button>
            </span>
          </div>

          {/* role="alert": 화면을 읽어 주는 프로그램이 에러를 바로 알려 줍니다. */}
          {error && (
            <p role="alert" className="login__error">
              {error}
            </p>
          )}

          <button type="submit" className="btn btn--primary login__submit" disabled={loading}>
            {loading ? '로그인 중' : '로그인'}
          </button>

          <div className="login__divider">외부 검증자</div>

          <Link to="/verify" className="btn btn--secondary login__verify">
            로그인 없이 기록 검증
          </Link>
        </form>
      </div>
    </main>
  )
}
