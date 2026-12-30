// [인증] API (틀만)
import { notReady } from './client.ts'

// POST /auth/login : 로그인 (인증 No)
export function login() {
  return notReady('POST /auth/login')
}

// GET /users/me : 내 정보 조회
export function getMe() {
  return notReady('GET /users/me')
}
