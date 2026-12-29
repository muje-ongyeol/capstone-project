// [검증] API (틀만, 인증 No)
// 주의: CLAUDE.md에는 검증 화면이 백엔드를 거치지 않는다고 되어 있습니다.
// 이 API를 어디에 쓸지 백엔드 담당자에게 확인한 뒤 만듭니다.
import { notReady } from './client.ts'

// POST /verifications : 기록 검증 (체인 대조)
export function verifyRecord() {
  return notReady('POST /verifications')
}

// GET /artworks/{artworkId}/verification : 작품 이력 연속성 검증
export function getArtworkVerification(artworkId: string) {
  return notReady(`GET /artworks/${artworkId}/verification`)
}
