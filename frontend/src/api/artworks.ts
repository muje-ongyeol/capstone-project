// [작품] API
import type {
  ArtworkDetail,
  ArtworkListResponse,
  ArtworkSearchParams,
} from '../types/artwork.ts'
import type { ArtworkHistoryResponse } from '../types/history.ts'
import { USE_MOCK, mockResponse, notReady, request } from './client.ts'
import { findArtwork, findHistory, searchArtworks } from './mock/artworks.ts'

// GET /artworks : 작품 목록·검색
export function getArtworks(
  params: ArtworkSearchParams = {},
): Promise<ArtworkListResponse> {
  if (USE_MOCK) return mockResponse(() => searchArtworks(params))

  // 검색 조건을 주소 뒤에 붙입니다. 예: /artworks?keyword=산수&status=ON_LOAN&page=0
  // ⚠️ 가정한 부분: 조건 이름(keyword, status, page, size)
  const query = new URLSearchParams()
  if (params.keyword) query.set('keyword', params.keyword)
  if (params.status) query.set('status', params.status)
  if (params.page !== undefined) query.set('page', String(params.page))
  if (params.size !== undefined) query.set('size', String(params.size))
  return request(query.size > 0 ? `/artworks?${query}` : '/artworks')
}

// GET /artworks/{artworkId} : 작품 상세
export function getArtwork(artworkId: string): Promise<ArtworkDetail> {
  if (USE_MOCK) return mockResponse(() => findArtwork(artworkId))
  return request(`/artworks/${encodeURIComponent(artworkId)}`)
}

// GET /artworks/{artworkId}/history : 작품 이력 타임라인
export function getArtworkHistory(
  artworkId: string,
): Promise<ArtworkHistoryResponse> {
  if (USE_MOCK) return mockResponse(() => findHistory(artworkId))
  return request(`/artworks/${encodeURIComponent(artworkId)}/history`)
}

// POST /artworks : 작품 등록 (틀만)
export function createArtwork() {
  return notReady('POST /artworks')
}
