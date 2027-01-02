// 가짜 데이터에서 필요한 것을 찾아 주는, 백엔드 흉내를 내는 파일
import type {
  ArtworkDetail,
  ArtworkListResponse,
  ArtworkSearchParams,
  ArtworkStatus,
  ArtworkSummary,
  CreateArtworkRequest,
  CreateArtworkResponse,
} from '../../types/artwork.ts'
import type {
  ArtworkVerification,
  HistoryResponse,
  HistorySearchParams,
  RecordType,
} from '../../types/history.ts'
import { ApiError } from '../client.ts'
import { artworkData, type MockArtwork } from './artworkData.ts'
import { findFileUrl } from './files.ts'
import { getHistoryRecords } from './historyData.ts'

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

function getMockArtwork(artworkId: number): MockArtwork {
  const artwork = artworkData.find((item) => item.artworkId === artworkId)
  if (!artwork) throw new ApiError(404, 'ARTWORK_NOT_FOUND', '작품을 찾을 수 없습니다.')
  return artwork
}

export function findArtwork(artworkId: number): ArtworkDetail {
  const { lastRecordAt: _, ...detail } = getMockArtwork(artworkId) // 상세 응답에는 없는 값
  return detail
}

export function findHistory(artworkId: number, params: HistorySearchParams): HistoryResponse {
  const records = getHistoryRecords(getMockArtwork(artworkId))
  const page = params.page ?? 0
  const size = params.size ?? 20
  const countOf = (type: RecordType) => records.filter((item) => item.recordType === type).length
  const filtered = records.filter(
    (item) => !params.recordType || item.recordType === params.recordType,
  )

  return {
    items: filtered.slice(page * size, (page + 1) * size),
    page,
    size,
    totalElements: filtered.length,
    totalPages: Math.ceil(filtered.length / size),
    recordTypeCounts: {
      CONDITION_REPORT: countOf('CONDITION_REPORT'),
      INVESTIGATION: countOf('INVESTIGATION'),
      TREATMENT: countOf('TREATMENT'),
      LOAN: countOf('LOAN'),
    },
  }
}

// 각 기록의 앞 기록 해시가 실제 앞 기록과 같은지 봅니다.
export function verifyHistory(artworkId: number): ArtworkVerification {
  const records = getHistoryRecords(getMockArtwork(artworkId))
  const broken = records.findLast(
    (record, index) => record.prevRecordHash !== (records[index + 1]?.recordHash ?? null),
  )
  return {
    artworkId,
    recordCount: records.length,
    chainValid: !broken,
    brokenAtRecordId: broken?.recordId ?? null,
  }
}

// 새로 등록한 작품은 새로고침하면 사라집니다.
export function addArtwork(body: CreateArtworkRequest): CreateArtworkResponse {
  if (artworkData.some((item) => item.managementNumber === body.managementNumber)) {
    throw new ApiError(409, 'DUPLICATE_MANAGEMENT_NUMBER', '이미 등록된 소장품 번호입니다.')
  }

  const artworkId = Math.max(...artworkData.map((item) => item.artworkId)) + 1
  artworkData.unshift({
    artworkId,
    title: body.title,
    managementNumber: body.managementNumber,
    category: body.category,
    material: body.material ?? null,
    artist: body.artist ?? null,
    era: body.era ?? null,
    widthCm: body.widthCm ?? null,
    heightCm: body.heightCm ?? null,
    description: body.description ?? null,
    thumbnailUrl: findFileUrl(body.thumbnailFileId),
    status: 'IN_STORAGE',
    lastRecordAt: null,
    latestConditionReport: null,
    recordCount: 0,
  })
  return { artworkId, createdAt: new Date().toISOString() }
}
