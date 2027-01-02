// 로그인 데이터의 모양(타입)
// 요청은 API 명세(POST /auth/login)와 같습니다.
// ⚠️ 가정한 부분: 응답. 명세에는 기관 이름 대신 institutionId만 있어서, 이름을 어떻게 받을지 정해야 합니다.
// TODO: 실제 API를 연결할 때 명세의 accessToken도 받습니다.

export interface LoginRequest {
  email: string
  password: string
}

// 로그인한 사람
export interface User {
  name: string
  institution: string // 소속 기관
}

export interface LoginResponse {
  user: User
}
