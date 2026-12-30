// 가짜 로그인: 아무 아이디·비밀번호나 넣으면 김학예로 로그인됩니다.
// 실패 화면을 확인하려면 아이디에 fail을 넣습니다.
import type { LoginRequest, LoginResponse } from '../../types/auth.ts'
import { ApiError } from '../client.ts'

export function checkLogin({ loginId }: LoginRequest): LoginResponse {
  if (loginId === 'fail') throw new ApiError(401, '아이디 또는 비밀번호가 맞지 않습니다.')
  return { user: { name: '김학예', institution: '무제박물관' } }
}
