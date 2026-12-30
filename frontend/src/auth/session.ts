// 로그인한 사람을 기억해 두는 곳
// sessionStorage: 새로고침해도 남아 있고, 브라우저 탭을 닫으면 지워지는 저장 공간입니다.
// 비밀번호는 저장하지 않습니다.
// TODO: 백엔드 인증 방식(JWT 예상)이 정해지면 여기서 함께 관리합니다.
import type { User } from '../types/auth.ts'

const KEY = 'ongyeol.user'

export function saveUser(user: User) {
  sessionStorage.setItem(KEY, JSON.stringify(user))
}

// 로그인하지 않았으면 null
export function getUser(): User | null {
  const saved = sessionStorage.getItem(KEY)
  return saved ? JSON.parse(saved) : null
}
