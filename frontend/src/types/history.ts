// 작품 이력과 사슬 검증 데이터의 모양(타입). API 명세와 docs/artwork-api-proposal.md를 따릅니다.
// ⚠️ 제안한 부분(아직 합의 전): reportType, recordTypeCounts
import type { Page } from './page.ts'
import type { ReportType } from './report.ts'

export type RecordType = 'CONDITION_REPORT' | 'INVESTIGATION' | 'TREATMENT' | 'LOAN'

// 탭은 이 순서대로 보여 줍니다.
export const RECORD_TYPE_LABEL: Record<RecordType, string> = {
  CONDITION_REPORT: '컨디션 리포트',
  INVESTIGATION: '정밀조사',
  TREATMENT: '보존처리',
  LOAN: '대여',
}

// 블록체인에 기록하는 중 / 기록됨 / 실패
export type AnchorStatus = 'PENDING' | 'ANCHORED' | 'FAILED'

export interface HistoryRecord {
  recordId: number // 이력 사슬에서의 번호
  recordType: RecordType
  reportType: ReportType | null // 컨디션 리포트가 아니면 null
  targetId: number // 실제 기록의 번호 (리포트 번호, 대여 번호 등)
  title: string
  authorName: string
  recordedAt: string
  recordHash: string
  prevRecordHash: string | null // 첫 기록이면 null
  anchor: { status: AnchorStatus; txHash: string | null }
}

export interface HistorySearchParams {
  recordType?: RecordType
  page?: number // 0쪽부터
  size?: number
}

// 최신 기록이 먼저 옵니다.
export interface HistoryResponse extends Page<HistoryRecord> {
  // 유형별 개수. 고른 유형은 반영하지 않습니다.
  recordTypeCounts: Record<RecordType, number>
}

// 이력 사슬이 끊기지 않았는지 확인한 결과
export interface ArtworkVerification {
  artworkId: number
  recordCount: number
  chainValid: boolean
  brokenAtRecordId: number | null // 처음 문제가 생긴 기록
}
