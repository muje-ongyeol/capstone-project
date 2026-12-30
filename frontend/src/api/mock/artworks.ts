// 가짜 데이터에서 필요한 것을 찾아 주는, 백엔드 흉내를 내는 파일
import type {
  ArtworkDetail,
  ArtworkListResponse,
  ArtworkSearchParams,
  ArtworkSummary,
} from '../../types/artwork.ts'
import type { ArtworkHistoryResponse } from '../../types/history.ts'
import { ApiError } from '../client.ts'
import { artworkData } from './artworkData.ts'
import { historyData } from './historyData.ts'

// 상세 정보에서 목록에 필요한 정보만 골라냅니다.
function toSummary(artwork: ArtworkDetail): ArtworkSummary {
  const { id, managementNumber, title, artist, period, format, status, image } = artwork
  return { id, managementNumber, title, artist, period, format, status, image }
}

export function searchArtworks(params: ArtworkSearchParams): ArtworkListResponse {
  const keyword = (params.keyword ?? '').trim().toLowerCase()

  const items = artworkData
    .filter((artwork) => !params.format || artwork.format === params.format)
    .filter((artwork) =>
      [artwork.title, artwork.artist, artwork.managementNumber].some((text) =>
        text.toLowerCase().includes(keyword),
      ),
    )
    .map(toSummary)

  return { items, totalCount: items.length }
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
