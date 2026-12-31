// 가짜 데이터에서 필요한 것을 찾아 주는, 백엔드 흉내를 내는 파일
import type {
  ArtworkDetail,
  ArtworkListResponse,
  ArtworkSearchParams,
  ArtworkStatus,
  ArtworkSummary,
} from '../../types/artwork.ts'
import type { ArtworkHistoryResponse } from '../../types/history.ts'
import { ApiError } from '../client.ts'
import { artworkData } from './artworkData.ts'
import { historyData } from './historyData.ts'

// 상세 정보에서 목록에 필요한 정보만 골라냅니다. (상세에만 있는 세 가지를 뺍니다)
function toSummary(artwork: ArtworkDetail): ArtworkSummary {
  const { institution: _i, description: _d, registeredAt: _r, ...summary } = artwork
  return summary
}

export function searchArtworks(params: ArtworkSearchParams): ArtworkListResponse {
  const keyword = (params.keyword ?? '').trim().toLowerCase()
  const page = params.page ?? 0
  const size = params.size ?? 10

  const found = artworkData.filter((artwork) =>
    [artwork.title, artwork.artworkCode, artwork.accessionNumber].some((text) =>
      text.toLowerCase().includes(keyword),
    ),
  )
  const countOf = (status: ArtworkStatus) => found.filter((item) => item.status === status).length
  const filtered = found.filter((item) => !params.status || item.status === params.status)

  return {
    items: filtered.slice(page * size, (page + 1) * size).map(toSummary),
    page,
    size,
    totalElements: filtered.length,
    totalPages: Math.ceil(filtered.length / size),
    statusCounts: {
      IN_STORAGE: countOf('IN_STORAGE'),
      PREPARING_LOAN: countOf('PREPARING_LOAN'),
      ON_LOAN: countOf('ON_LOAN'),
      CHECKING_RETURN: countOf('CHECKING_RETURN'),
      IN_TREATMENT: countOf('IN_TREATMENT'),
    },
  }
}

export function findArtwork(artworkId: string): ArtworkDetail {
  const artwork = artworkData.find((item) => item.id === artworkId)
  if (!artwork) throw new ApiError(404, '작품을 찾을 수 없습니다.')
  return artwork
}

export function findHistory(artworkId: string): ArtworkHistoryResponse {
  findArtwork(artworkId) // 없는 작품이면 여기서 404 에러

  // 날짜가 최신인 기록부터 정렬합니다.
  const items = historyData
    .filter((item) => item.artworkId === artworkId)
    .sort((a, b) => b.occurredAt.localeCompare(a.occurredAt))
  return { items }
}
