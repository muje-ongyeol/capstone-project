// 가짜 대시보드 데이터. A-2 시안의 예시이며 모두 지어낸 것입니다.
import type { DashboardResponse, LoanTask } from '../../types/dashboard.ts'

const tasks = {
  gwangpo: { action: 'UPLOAD_RETURN_PHOTO', loanId: 'loan-001' },
  noan: { action: 'SIGN_COMPARISON', loanId: 'loan-002', reportId: 'report-002' },
  hagyeong: { action: 'CONFIRM_TERMS', loanId: 'loan-003' },
  chochung: { action: 'WRITE_REPORT', loanId: 'loan-004', reportId: 'report-004' },
  mukjuk: { action: 'REVIEW_REPORT', loanId: 'loan-005', reportId: 'report-005' },
} satisfies Record<string, LoanTask>

export const dashboardData: DashboardResponse = {
  today: '2026-12-23', // 시안의 기준일. 실제 오늘 날짜가 아닙니다.
  todos: [
    { id: 'todo-1', label: '광포도 반납 후 사진 등록', task: tasks.gwangpo, done: false },
    { id: 'todo-2', label: '노안도 리포트 서명', task: tasks.noan, done: false },
    { id: 'todo-3', label: '하경산수도 대여 조건 확정', task: tasks.hagyeong, done: false },
    { id: 'todo-4', label: '초충도 리포트 작성', task: tasks.chochung, done: false },
    { id: 'todo-5', label: '묵죽도 리포트 검토', task: tasks.mukjuk, done: false },
  ],
  notices: [
    { id: 'notice-1', label: '매화도 대여 요청, 다솔박물관', date: '2026-12-22', read: false },
    { id: 'notice-2', label: '화조도 대여 요청, 누리미술관', date: '2026-12-19', read: false },
    { id: 'notice-3', label: '광포도 반납, 누리미술관', date: '2026-12-18', read: true },
    { id: 'notice-4', label: '노안도 반납, 다솔박물관', date: '2026-12-13', read: true },
  ],
  preparing: [
    {
      loanId: 'loan-003',
      artworkTitle: '하경산수도',
      borrower: '누리미술관',
      startDate: '2027-01-15',
      endDate: '2027-03-14',
      task: tasks.hagyeong,
      note: 'AI 초안 검토 필요',
    },
    {
      loanId: 'loan-004',
      artworkTitle: '초충도',
      borrower: '다솔박물관',
      startDate: '2027-01-20',
      endDate: '2027-04-18',
      task: tasks.chochung,
      note: '박락 영역 2곳 경계 다시 확인',
    },
    {
      loanId: 'loan-005',
      artworkTitle: '묵죽도',
      borrower: '누리미술관',
      startDate: '2027-02-03',
      endDate: '2027-05-02',
      task: tasks.mukjuk,
      note: 'AI 손상 의심 2곳',
    },
  ],
  returned: [
    {
      loanId: 'loan-001',
      artworkTitle: '광포도',
      borrower: '누리미술관',
      startDate: '2026-11-02',
      endDate: '2026-12-18',
      returnedAt: '2026-12-18',
      task: tasks.gwangpo,
      note: '반납 후 사진 없음',
    },
    {
      loanId: 'loan-002',
      artworkTitle: '노안도',
      borrower: '다솔박물관',
      startDate: '2026-09-15',
      endDate: '2026-12-13',
      returnedAt: '2026-12-13',
      task: tasks.noan,
      note: '반출 전과 변화 없음',
    },
  ],
  requests: [
    {
      requestId: 'request-1',
      artworkTitle: '매화도',
      requester: '다솔박물관',
      startDate: '2027-04-01',
      endDate: '2027-05-30',
      available: true,
      requestedAt: '2026-12-22',
    },
    {
      requestId: 'request-2',
      artworkTitle: '화조도',
      requester: '누리미술관',
      startDate: '2027-02-20',
      endDate: '2027-04-20',
      available: false,
      requestedAt: '2026-12-19',
    },
  ],
  onLoan: [
    {
      loanId: 'loan-006',
      artworkTitle: '산수도 8폭 병풍',
      borrower: '다솔박물관',
      startDate: '2026-10-06',
      endDate: '2027-01-17',
    },
    {
      loanId: 'loan-007',
      artworkTitle: '행서 서첩',
      borrower: '누리미술관',
      startDate: '2026-11-10',
      endDate: '2027-02-07',
    },
    {
      loanId: 'loan-008',
      artworkTitle: '책가도',
      borrower: '누리미술관',
      startDate: '2026-12-01',
      endDate: '2027-02-28',
    },
    {
      loanId: 'loan-009',
      artworkTitle: '화조도',
      borrower: '누리미술관',
      startDate: '2026-12-08',
      endDate: '2027-03-07',
    },
  ],
}
