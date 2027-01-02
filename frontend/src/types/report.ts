// 컨디션 리포트와 손상 데이터의 모양(타입). 코드 값은 API 명세와 같습니다.

export type ReportType =
  | 'INTAKE'
  | 'PERIODIC'
  | 'DAMAGE'
  | 'LOAN_OUT_BEFORE'
  | 'LOAN_IN_AFTER'
  | 'LOAN_RETURN_BEFORE'
  | 'LOAN_RETURN_AFTER'

export const REPORT_TYPE_LABEL: Record<ReportType, string> = {
  INTAKE: '입고',
  PERIODIC: '정기 점검',
  DAMAGE: '손상 발생',
  LOAN_OUT_BEFORE: '반출 전',
  LOAN_IN_AFTER: '인수 확인',
  LOAN_RETURN_BEFORE: '반납 전',
  LOAN_RETURN_AFTER: '반납 후',
}

// 예: 반출 전 리포트
export function reportTitle(type: ReportType) {
  return `${REPORT_TYPE_LABEL[type]} 리포트`
}

export type DamageType = 'FLAKING' | 'TEAR' | 'DISCOLORATION' | 'OTHER'

// 화면에는 이 순서대로 보여 줍니다.
export const DAMAGE_TYPE_LABEL: Record<DamageType, string> = {
  FLAKING: '박락',
  TEAR: '찢김',
  DISCOLORATION: '변색',
  OTHER: '기타',
}

export interface DamageSummary {
  type: DamageType
  areaRatio: number // 작품 면적에서 차지하는 비율. 0~1 (0.012 = 1.2%)
}

// 작품 상세에 함께 오는 최근 확정 리포트 요약
export interface LatestConditionReport {
  reportId: number
  reportType: ReportType
  confirmedAt: string
  damageSummary: DamageSummary[] // 손상이 없으면 빈 목록
}
