// 로그인 데이터의 모양(타입)
// ⚠️ 가정한 부분: 이 파일 전체. 백엔드 응답 형식이 정해지면 여기부터 맞춥니다.

export interface LoginRequest {
  loginId: string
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
