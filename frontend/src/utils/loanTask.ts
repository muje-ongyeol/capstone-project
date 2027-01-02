// '다음 할 일'마다 화면에 보일 이름과 눌렀을 때 갈 주소
import type { LoanAction, LoanTask } from '../types/dashboard.ts'

export const LOAN_ACTION_LABEL: Record<LoanAction, string> = {
  CONFIRM_TERMS: '대여 조건 확정',
  WRITE_REPORT: '리포트 작성',
  REVIEW_REPORT: '리포트 검토',
  UPLOAD_RETURN_PHOTO: '사진 등록 필요',
  SIGN_COMPARISON: '서명 필요',
}

export function getLoanTaskPath({ action, loanId, reportId }: LoanTask) {
  switch (action) {
    case 'CONFIRM_TERMS':
      return `/loans/${loanId}`
    case 'WRITE_REPORT':
    case 'REVIEW_REPORT':
      return `/reports/${reportId}/review`
    case 'UPLOAD_RETURN_PHOTO':
      return `/loans/${loanId}/reports/after/photo`
    case 'SIGN_COMPARISON':
      return `/reports/${reportId}/compare`
  }
}
