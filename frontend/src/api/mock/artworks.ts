// 가짜 데이터에서 필요한 것을 찾아 주는, 백엔드 흉내를 내는 파일
import type {
  ArtworkDetail,
  ArtworkListResponse,
  ArtworkSearchParams,
  ArtworkStatus,
  ArtworkSummary,
} from '../../types/artwork.ts'
import { ApiError } from '../client.ts'
import { artworkData, type MockArtwork } from './artworkData.ts'

// 목록에 필요한 정보만 골라냅니다.
function toSummary(artwork: MockArtwork): ArtworkSummary {
  const { artworkId, managementNumber, title, artist, era, thumbnailUrl, status, lastRecordAt } =
    artwork
  return { artworkId, managementNumber, title, artist, era, thumbnailUrl, status, lastRecordAt }
}

export function searchArtworks(params: ArtworkSearchParams): ArtworkListResponse {
  const keyword = (params.keyword ?? '').trim().toLowerCase()
  const page = params.page ?? 0
  const size = params.size ?? 20

  const found = artworkData.filter((artwork) =>
    [artwork.title, artwork.managementNumber].some((text) => text.toLowerCase().includes(keyword)),
  )
  const countOf = (status: ArtworkStatus) => found.filter((item) => item.status === status).length
  const filtered = found.filter((item) => !params.status || item.status === params.status)

  return {
    items: filtered.slice(page * size, (page + 1) * size).map(toSummary),
    page,
    size,
    totalElements: filtered.length,
    totalPages: Math.ceil(filtered.length / size),
    statusCounts: { IN_STORAGE: countOf('IN_STORAGE'), ON_LOAN: countOf('ON_LOAN') },
  }
}

export function findArtwork(artworkId: number): ArtworkDetail {
  const artwork = artworkData.find((item) => item.artworkId === artworkId)
  if (!artwork) throw new ApiError(404, '작품을 찾을 수 없습니다.')
  const { lastRecordAt: _, ...detail } = artwork // 상세 응답에는 없는 값
  return detail
}
