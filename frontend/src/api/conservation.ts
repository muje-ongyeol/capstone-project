// [정밀조사·보존처리] API (틀만)
import { notReady } from './client.ts'

// POST /artworks/{artworkId}/investigations : 정밀조사 등록
export function createInvestigation(artworkId: string) {
  return notReady(`POST /artworks/${artworkId}/investigations`)
}

// POST /artworks/{artworkId}/treatments : 보존처리 등록
export function createTreatment(artworkId: string) {
  return notReady(`POST /artworks/${artworkId}/treatments`)
}
