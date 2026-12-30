// [컨디션 리포트] API (틀만)
import { notReady } from './client.ts'

// POST /artworks/{artworkId}/condition-reports : 컨디션 리포트 생성
export function createConditionReport(artworkId: string) {
  return notReady(`POST /artworks/${artworkId}/condition-reports`)
}

// GET /condition-reports/{reportId} : 컨디션 리포트 상세
export function getConditionReport(reportId: string) {
  return notReady(`GET /condition-reports/${reportId}`)
}

// POST /condition-reports/{reportId}/screening : AI 스크리닝 요청
export function requestScreening(reportId: string) {
  return notReady(`POST /condition-reports/${reportId}/screening`)
}

// PATCH /condition-reports/{reportId} : 컨디션 리포트 수정 (검토)
export function updateConditionReport(reportId: string) {
  return notReady(`PATCH /condition-reports/${reportId}`)
}

// POST /condition-reports/{reportId}/confirm : 컨디션 리포트 확정
export function confirmConditionReport(reportId: string) {
  return notReady(`POST /condition-reports/${reportId}/confirm`)
}

// POST /condition-reports/{reportId}/comparison : 대여 전·후 비교
export function compareConditionReport(reportId: string) {
  return notReady(`POST /condition-reports/${reportId}/comparison`)
}
