// 작품 이력(타임라인) 데이터의 모양(타입)
// ⚠️ 가정한 부분: 이 파일 전체. 백엔드 응답 형식이 정해지면 여기부터 맞춥니다.

export type HistoryType =
  | 'CONDITION_REPORT'
  | 'INVESTIGATION'
  | 'TREATMENT'
  | 'LOAN'

export const HISTORY_TYPE_LABEL: Record<HistoryType, string> = {
  CONDITION_REPORT: '컨디션 리포트',
  INVESTIGATION: '정밀조사',
  TREATMENT: '보존처리',
  LOAN: '대여',
}

// 블록체인 대조 결과
// NOT_RECORDED: 아직 확정 전이라 체인에 없음
// VERIFIED: 체인 값과 일치 ('검증됨' 뱃지)
// MISMATCH: 체인 값과 다름 (정합 실패)
export type VerificationStatus = 'NOT_RECORDED' | 'VERIFIED' | 'MISMATCH'

// 체인에 고정된 정보
export interface ChainRecord {
  recordHash: string // 기록의 SHA-256 해시
  txHash: string // 체인에 기록한 거래 번호
  authorAddress: string // 작성자 지갑 주소 (컨트랙트의 msg.sender)
  recordedAt: string // 체인 기록 시각 (컨트랙트의 block.timestamp)
}

// 네 가지 이력에 공통으로 들어가는 정보
interface HistoryBase {
  id: string
  artworkId: string
  title: string
  summary: string
  authorName: string
  occurredAt: string // 조사·처리·대여 시작 날짜 (YYYY-MM-DD)
  verificationStatus: VerificationStatus
  chain: ChainRecord | null // 확정 전이면 null(없음)
}

// 종류마다 다른 정보. type 값을 보고 어떤 정보가 있는지 구분합니다.
export interface ConditionReportHistory extends HistoryBase {
  type: 'CONDITION_REPORT'
  phase: 'REGULAR' | 'BEFORE_LOAN' | 'AFTER_LOAN' // 정기 / 대여 전 / 대여 후
  damageRatio: number // 손상 면적 비율 (%)
}

export interface InvestigationHistory extends HistoryBase {
  type: 'INVESTIGATION'
  method: string // 조사 방법
}

export interface TreatmentHistory extends HistoryBase {
  type: 'TREATMENT'
  endedAt: string | null // 처리 완료일. 진행 중이면 null
}

export interface LoanHistory extends HistoryBase {
  type: 'LOAN'
  borrower: string // 대여처
  dueDate: string // 반납 예정일
  returnedAt: string | null // 실제 반납일. 대여 중이면 null
}

export type HistoryItem =
  | ConditionReportHistory
  | InvestigationHistory
  | TreatmentHistory
  | LoanHistory

// 이력 응답. 최신 기록이 먼저 온다고 가정했습니다.
export interface ArtworkHistoryResponse {
  items: HistoryItem[]
}
