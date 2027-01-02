// 작품 정보를 화면에 맞게 바꾸는 함수들
import { DAMAGE_TYPE_LABEL, type DamageSummary, type DamageType } from '../types/report.ts'

export const EMPTY_TEXT = '–' // 적지 않은 값 자리에 보여 줄 글자

// 56.1, 112.9 → 56.1 × 112.9 cm
export function formatSize(widthCm: number | null, heightCm: number | null) {
  if (widthCm !== null && heightCm !== null) return `${widthCm} × ${heightCm} cm`
  if (widthCm !== null) return `가로 ${widthCm} cm`
  if (heightCm !== null) return `세로 ${heightCm} cm`
  return EMPTY_TEXT
}

// 0.009 → 0.9%
export function formatRatio(ratio: number) {
  return `${(ratio * 100).toFixed(1)}%`
}

// 손상을 박락, 찢김, 변색, 기타 순서로 늘어놓습니다.
export function sortDamages(damages: DamageSummary[]) {
  const order = Object.keys(DAMAGE_TYPE_LABEL) as DamageType[]
  return damages.toSorted((a, b) => order.indexOf(a.type) - order.indexOf(b.type))
}
