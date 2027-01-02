// 모든 API 파일이 함께 쓰는 공통 도구

// true: 가짜 데이터 사용 / false: 실제 백엔드 호출
export const USE_MOCK: boolean = true

const BASE_URL = '/api/v1'

export interface FieldError {
  field: string // 잘못된 입력 항목의 이름
  message: string
}

// 모든 응답을 감싸는 공통 형식 (docs/api/common-response.md)
type ApiResponse<T> =
  | { success: true; data: T; error: null }
  | {
      success: false
      data: null
      error: { code: string; message: string; fieldErrors: FieldError[] }
    }

// API 실패를 나타내는 에러. 화면에서는 code로 원인을 구분합니다. (예: ARTWORK_NOT_FOUND)
export class ApiError extends Error {
  status: number
  code: string
  fieldErrors: FieldError[]

  constructor(status: number, code: string, message: string, fieldErrors: FieldError[] = []) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.fieldErrors = fieldErrors
  }
}

// 실제 백엔드를 호출하는 함수 (USE_MOCK이 false일 때 사용)
// TODO: 인증 방식(JWT 예상)이 정해지면 여기에 로그인 토큰을 추가합니다.
export async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(BASE_URL + path, options)
  // 서버가 꺼져 있으면 JSON이 아닌 응답이 올 수 있습니다. 그때는 null로 둡니다.
  const body: ApiResponse<T> | null = await response.json().catch(() => null)
  if (!body) {
    throw new ApiError(response.status, 'UNKNOWN', `요청에 실패했습니다. (${response.status})`)
  }
  if (!body.success) {
    const { code, message, fieldErrors } = body.error
    throw new ApiError(response.status, code, message, fieldErrors)
  }
  return body.data // 공통 형식을 벗기고 내용만 돌려줍니다.
}

// 가짜 응답을 0.4초 늦게 돌려줍니다. 실제 서버처럼 로딩 화면을 확인하기 위해서입니다.
// structuredClone은 복사본을 만들어, 화면에서 값을 바꿔도 원본 데이터가 안 바뀌게 합니다.
export async function mockResponse<T>(getData: () => T): Promise<T> {
  await new Promise((resolve) => setTimeout(resolve, 400))
  return structuredClone(getData())
}

// 아직 안 만든 API를 부르면 바로 알 수 있게 에러를 냅니다.
export async function notReady(endpoint: string): Promise<never> {
  throw new ApiError(501, 'NOT_READY', `아직 만들지 않은 API입니다: ${endpoint}`)
}
