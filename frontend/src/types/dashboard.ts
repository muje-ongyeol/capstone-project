// 대시보드 데이터의 모양(타입)
// ⚠️ 가정한 부분: 이 파일 전체. API 명세 v0에는 대시보드 API가 없습니다.
// 날짜는 모두 'YYYY-MM-DD' 형식입니다.

// 담당자가 다음에 해야 할 일
export type LoanAction =
  | 'CONFIRM_TERMS' // 대여 조건 확정
  | 'WRITE_REPORT' // 리포트 작성
  | 'REVIEW_REPORT' // 리포트 검토
  | 'UPLOAD_RETURN_PHOTO' // 반납 후 사진 등록
  | 'SIGN_COMPARISON' // 비교 결과 확인 후 서명

export interface LoanTask {
  action: LoanAction
  loanId: string
  reportId?: string // 리포트를 쓰거나 검토·비교하는 일에만 있음
}

export interface Todo {
  id: string
  label: string
  task: LoanTask | null // 직접 적은 할 일이면 null (연결할 화면이 없음)
  done: boolean
}

export interface Notice {
  id: string
  label: string
  date: string
  read: boolean
}

// 대여 한 건의 공통 정보
export interface LoanSummary {
  loanId: string
  artworkTitle: string
  borrower: string // 대여처
  startDate: string
  endDate: string
}

// 반출 준비 중, 반납 후 확인: 할 일이 남아 있는 대여
export interface PendingLoan extends LoanSummary {
  task: LoanTask
  note: string // 참고
}

// 반납 후 확인
export interface ReturnedLoan extends PendingLoan {
  returnedAt: string // 실제로 반납한 날. 예정일(endDate)과 다를 수 있음
}

export interface LoanRequest {
  requestId: string
  artworkTitle: string
  requester: string // 요청 기관
  startDate: string
  endDate: string
  available: boolean // false면 다른 대여와 일정이 겹침
  requestedAt: string
}

export interface DashboardResponse {
  today: string // 남은 날을 세는 기준일
  todos: Todo[]
  notices: Notice[]
  preparing: PendingLoan[] // 반출 준비 중
  returned: ReturnedLoan[] // 반납 후 확인
  requests: LoanRequest[] // 새 대여 요청
  onLoan: LoanSummary[] // 대여 중
}
