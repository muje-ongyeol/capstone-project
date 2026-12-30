// [인증] API
import type { LoginRequest, LoginResponse } from '../types/auth.ts'
import { USE_MOCK, mockResponse, notReady, request } from './client.ts'
import { checkLogin } from './mock/auth.ts'

// POST /auth/login : 로그인 (인증 No)
export function login(body: LoginRequest): Promise<LoginResponse> {
  if (USE_MOCK) return mockResponse(() => checkLogin(body))
  return request('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

// GET /users/me : 내 정보 조회 (틀만)
export function getMe() {
  return notReady('GET /users/me')
}
