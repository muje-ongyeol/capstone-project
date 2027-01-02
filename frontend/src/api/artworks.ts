// [작품] API
import type {
  ArtworkDetail,
  ArtworkListResponse,
  ArtworkSearchParams,
  CreateArtworkRequest,
  CreateArtworkResponse,
} from '../types/artwork.ts'
import { USE_MOCK, mockResponse, request } from './client.ts'
import { addArtwork, findArtwork, searchArtworks } from './mock/artworks.ts'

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

// POST /artworks : 작품 등록
export function createArtwork(body: CreateArtworkRequest): Promise<CreateArtworkResponse> {
  if (USE_MOCK) return mockResponse(() => addArtwork(body))
  return request('/artworks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}
