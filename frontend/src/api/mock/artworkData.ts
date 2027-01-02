// 가짜 작품 데이터. 앞의 10점은 A-2 시안의 예시이고, 나머지는 쪽 넘기기를 확인하려고 채운 것입니다.
// 작품 정보, 번호, 기관은 실제와 관계없습니다.
import type { ArtworkDetail } from '../../types/artwork.ts'
import type { DamageSummary, LatestConditionReport, ReportType } from '../../types/report.ts'

// 목록에만 있는 최근 기록 시각까지 함께 적어 둡니다.
export type MockArtwork = ArtworkDetail & { lastRecordAt: string | null }

const at = (date: string) => `${date}T10:00:00+09:00`

function report(
  reportId: number,
  reportType: ReportType,
  date: string,
  damageSummary: DamageSummary[],
): LatestConditionReport {
  return { reportId, reportType, confirmedAt: at(date), damageSummary }
}

// 모든 예시 작품에 똑같이 들어가는 값
const common = {
  artist: '미상',
  category: 'PAINTING',
  material: 'PAPER',
  thumbnailUrl: null,
  description: null,
} as const

const designArtworks: MockArtwork[] = [
  {
    ...common,
    artworkId: 1,
    managementNumber: 'OG-2024-0012',
    title: '광포도',
    era: '조선 19세기',
    widthCm: 56.1,
    heightCm: 112.9,
    thumbnailUrl: '/mock-images/art-001.svg',
    description: '하단 변색, 기존 보채 흔적',
    status: 'ON_LOAN',
    lastRecordAt: at('2026-12-17'),
    latestConditionReport: report(13, 'LOAN_RETURN_BEFORE', '2026-12-17', [
      { type: 'FLAKING', areaRatio: 0.009 },
      { type: 'TEAR', areaRatio: 0.002 },
      { type: 'DISCOLORATION', areaRatio: 0.031 },
    ]),
    recordCount: 10,
  },
  {
    ...common,
    artworkId: 2,
    managementNumber: 'OG-2025-0031',
    title: '노안도',
    era: '조선 후기',
    widthCm: 34.2,
    heightCm: 98,
    status: 'ON_LOAN',
    lastRecordAt: at('2026-12-15'),
    latestConditionReport: report(21, 'LOAN_RETURN_BEFORE', '2026-12-15', [
      { type: 'DISCOLORATION', areaRatio: 0.012 },
    ]),
    recordCount: 6,
  },
  {
    ...common,
    artworkId: 3,
    managementNumber: 'OG-2026-0027',
    title: '묵죽도',
    era: '조선 중기',
    material: 'SILK',
    widthCm: 48.5,
    heightCm: 120.4,
    status: 'IN_STORAGE',
    lastRecordAt: at('2026-08-20'),
    latestConditionReport: report(31, 'PERIODIC', '2026-08-20', [
      { type: 'FLAKING', areaRatio: 0.006 },
    ]),
    recordCount: 3,
  },
  {
    ...common,
    artworkId: 4,
    managementNumber: 'OG-2026-0052',
    title: '하경산수도',
    era: '조선 후기',
    widthCm: 182,
    heightCm: 41.3,
    status: 'IN_STORAGE',
    lastRecordAt: at('2026-08-11'),
    latestConditionReport: report(41, 'PERIODIC', '2026-08-11', [
      { type: 'DISCOLORATION', areaRatio: 0.023 },
    ]),
    recordCount: 4,
  },
  {
    ...common,
    artworkId: 5,
    managementNumber: 'OG-2026-0058',
    title: '초충도',
    era: '조선 중기',
    widthCm: 28.3,
    heightCm: 34,
    status: 'IN_STORAGE',
    lastRecordAt: at('2026-07-29'),
    latestConditionReport: report(51, 'PERIODIC', '2026-07-29', [
      { type: 'FLAKING', areaRatio: 0.004 },
    ]),
    recordCount: 2,
  },
  {
    ...common,
    artworkId: 6,
    managementNumber: 'OG-2024-0003',
    title: '산수도 8폭 병풍',
    era: '조선 후기',
    widthCm: 388,
    heightCm: 132.5,
    status: 'ON_LOAN',
    lastRecordAt: at('2026-10-06'),
    latestConditionReport: report(61, 'LOAN_IN_AFTER', '2026-10-06', [
      { type: 'TEAR', areaRatio: 0.003 },
    ]),
    recordCount: 9,
  },
  {
    ...common,
    artworkId: 7,
    managementNumber: 'OG-2026-0044',
    title: '행서 서첩',
    era: '조선 후기',
    category: 'CALLIGRAPHY',
    widthCm: 31,
    heightCm: 22.6,
    status: 'ON_LOAN',
    lastRecordAt: at('2026-11-10'),
    latestConditionReport: report(71, 'LOAN_IN_AFTER', '2026-11-10', [
      { type: 'DISCOLORATION', areaRatio: 0.008 },
    ]),
    recordCount: 3,
  },
  {
    ...common,
    artworkId: 8,
    managementNumber: 'OG-2025-0009',
    title: '책가도',
    era: '조선 19세기',
    widthCm: 360,
    heightCm: 128,
    status: 'ON_LOAN',
    lastRecordAt: at('2026-12-01'),
    latestConditionReport: report(81, 'LOAN_IN_AFTER', '2026-12-01', [
      { type: 'DISCOLORATION', areaRatio: 0.015 },
    ]),
    recordCount: 7,
  },
  {
    ...common,
    artworkId: 9,
    managementNumber: 'OG-2025-0017',
    title: '화조도',
    era: '조선 후기',
    material: 'SILK',
    widthCm: 44.7,
    heightCm: 110.2,
    status: 'ON_LOAN',
    lastRecordAt: at('2026-12-08'),
    latestConditionReport: report(91, 'LOAN_IN_AFTER', '2026-12-08', [
      { type: 'FLAKING', areaRatio: 0.002 },
    ]),
    recordCount: 5,
  },
  {
    ...common,
    artworkId: 10,
    managementNumber: 'OG-2026-0061',
    title: '매화도',
    era: '조선 19세기',
    widthCm: 39.8,
    heightCm: 105.6,
    status: 'IN_STORAGE',
    lastRecordAt: at('2026-12-15'),
    latestConditionReport: report(101, 'PERIODIC', '2026-12-15', []), // 손상 없음
    recordCount: 2,
  },
]

// 시안의 전체 128점(보관 중 122, 대여 중 6)에 맞춰 나머지 118점을 만듭니다.
const extraArtworks = Array.from({ length: 118 }, (_, index): MockArtwork => {
  const number = index + 11
  return {
    ...common,
    artworkId: number,
    managementNumber: `OG-2023-${String(number).padStart(4, '0')}`,
    title: `예시 작품 ${number}`,
    era: '조선 후기',
    widthCm: 40,
    heightCm: 100,
    status: 'IN_STORAGE',
    lastRecordAt: at('2026-03-04'),
    latestConditionReport: report(number * 10 + 1, 'INTAKE', '2026-03-04', []),
    recordCount: 1,
  }
})

export const artworkData: MockArtwork[] = [...designArtworks, ...extraArtworks]
