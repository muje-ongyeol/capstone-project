// [대여] API (틀만)
import { notReady } from './client.ts'

// POST /artworks/{artworkId}/loans : 대여 등록
export function createLoan(artworkId: string) {
  return notReady(`POST /artworks/${artworkId}/loans`)
}

// GET /loans/{loanId} : 대여 상세
export function getLoan(loanId: string) {
  return notReady(`GET /loans/${loanId}`)
}

// POST /loans/{loanId}/condition-draft : 대여 조건 AI 초안 생성
export function createLoanConditionDraft(loanId: string) {
  return notReady(`POST /loans/${loanId}/condition-draft`)
}

// POST /loans/{loanId}/confirm : 대여 조건 확정
export function confirmLoan(loanId: string) {
  return notReady(`POST /loans/${loanId}/confirm`)
}
