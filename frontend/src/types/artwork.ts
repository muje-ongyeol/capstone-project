// 작품 데이터의 모양(타입). API 명세와 docs/artwork-api-proposal.md를 따릅니다.
// ⚠️ 제안한 부분(아직 합의 전): 목록의 managementNumber와 statusCounts, 상세의 description
import type { Page } from './page.ts'
import type { LatestConditionReport } from './report.ts'

export type ArtworkStatus = 'IN_STORAGE' | 'ON_LOAN'
export type ArtworkCategory = 'PAINTING' | 'CALLIGRAPHY'
export type ArtworkMaterial = 'PAPER' | 'SILK' | 'OTHER'

// 서버는 영어 코드로 보내고, 화면에는 아래 한글을 보여 줍니다.
export const ARTWORK_STATUS_LABEL: Record<ArtworkStatus, string> = {
  IN_STORAGE: '보관 중',
  ON_LOAN: '대여 중',
}

export const ARTWORK_CATEGORY_LABEL: Record<ArtworkCategory, string> = {
  PAINTING: '회화',
  CALLIGRAPHY: '서예',
}

export const ARTWORK_MATERIAL_LABEL: Record<ArtworkMaterial, string> = {
  PAPER: '지본',
  SILK: '견본',
  OTHER: '기타',
}

// 목록과 상세에 모두 있는 정보. 등록할 때 적지 않은 값은 null입니다.
interface ArtworkBase {
  artworkId: number
  managementNumber: string // 소장품 번호
  title: string
  artist: string | null
  era: string | null // 시대
  thumbnailUrl: string | null
  status: ArtworkStatus
}

export interface ArtworkSummary extends ArtworkBase {
  lastRecordAt: string | null // 기록이 없으면 null
}

export interface ArtworkDetail extends ArtworkBase {
  category: ArtworkCategory
  material: ArtworkMaterial | null // 바탕재
  widthCm: number | null
  heightCm: number | null
  description: string | null
  latestConditionReport: LatestConditionReport | null
  recordCount: number
}

// 목록·검색 조건. 물음표(?)는 "없어도 된다"는 뜻입니다.
export interface ArtworkSearchParams {
  keyword?: string // 작품명, 소장품 번호에서 찾기
  status?: ArtworkStatus
  page?: number // 0쪽부터
  size?: number
}

export interface ArtworkListResponse extends Page<ArtworkSummary> {
  // 상태별 개수. 검색어는 반영하고, 고른 상태는 반영하지 않습니다.
  statusCounts: Record<ArtworkStatus, number>
}

// 등록할 때 보내는 정보. 작품명, 소장품 번호, 분류만 꼭 있어야 합니다.
export interface CreateArtworkRequest {
  title: string
  managementNumber: string
  category: ArtworkCategory
  material?: ArtworkMaterial
  artist?: string
  era?: string
  widthCm?: number
  heightCm?: number
  description?: string
  thumbnailFileId?: number // 대표 사진. 파일 업로드로 받은 번호
}

export interface CreateArtworkResponse {
  artworkId: number
  createdAt: string
}
