// [작품] API
import type {
  ArtworkDetail,
  ArtworkListResponse,
  ArtworkSearchParams,
  CreateArtworkRequest,
  CreateArtworkResponse,
} from '../types/artwork.ts'
import type {
  ArtworkVerification,
  HistoryResponse,
  HistorySearchParams,
} from '../types/history.ts'
import { USE_MOCK, mockResponse, request } from './client.ts'
import {
  addArtwork,
  findArtwork,
  findHistory,
  searchArtworks,
  verifyHistory,
} from './mock/artworks.ts'

// GET /artworks : 작품 목록·검색
export function getArtworks(params: ArtworkSearchParams = {}): Promise<ArtworkListResponse> {
  if (USE_MOCK) return mockResponse(() => searchArtworks(params))

  // 검색 조건을 주소 뒤에 붙입니다. 예: /artworks?keyword=산수&status=ON_LOAN&page=0
  const query = new URLSearchParams()
  if (params.keyword) query.set('keyword', params.keyword)
  if (params.status) query.set('status', params.status)
  if (params.page !== undefined) query.set('page', String(params.page))
  if (params.size !== undefined) query.set('size', String(params.size))
  return request(query.size > 0 ? `/artworks?${query}` : '/artworks')
}

// GET /artworks/{artworkId} : 작품 상세
export function getArtwork(artworkId: number): Promise<ArtworkDetail> {
  if (USE_MOCK) return mockResponse(() => findArtwork(artworkId))
  return request(`/artworks/${artworkId}`)
}

// GET /artworks/{artworkId}/history : 작품 이력 (최신 기록 먼저)
export function getArtworkHistory(
  artworkId: number,
  params: HistorySearchParams = {},
): Promise<HistoryResponse> {
  if (USE_MOCK) return mockResponse(() => findHistory(artworkId, params))

  const query = new URLSearchParams()
  if (params.recordType) query.set('recordType', params.recordType)
  if (params.page !== undefined) query.set('page', String(params.page))
  if (params.size !== undefined) query.set('size', String(params.size))
  return request(`/artworks/${artworkId}/history${query.size > 0 ? `?${query}` : ''}`)
}

// GET /artworks/{artworkId}/verification : 이력 사슬이 끊기지 않았는지 확인
export function getArtworkVerification(artworkId: number): Promise<ArtworkVerification> {
  if (USE_MOCK) return mockResponse(() => verifyHistory(artworkId))
  return request(`/artworks/${artworkId}/verification`)
}

// POST /artworks : 작품 등록
export function createArtwork(body: CreateArtworkRequest): Promise<CreateArtworkResponse> {
  if (USE_MOCK) return mockResponse(() => addArtwork(body))
  return request('/artworks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}
