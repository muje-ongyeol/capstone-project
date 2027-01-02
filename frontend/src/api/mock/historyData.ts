// 가짜 이력 데이터. 사람, 기관, 번호, 해시 모두 지어낸 것이고 실제 Sepolia에는 없습니다.
import type { HistoryRecord, RecordType } from '../../types/history.ts'
import { REPORT_TYPE_LABEL, type ReportType } from '../../types/report.ts'
import type { MockArtwork } from './artworkData.ts'

// 시안에 보이는 앞뒤 네 글자를 살려 64자리 해시처럼 만듭니다.
const fakeHash = (head: string, tail: string) => `0x${head}${'0'.repeat(56)}${tail}`

type Row = [
  recordId: number,
  date: string,
  type: RecordType | ReportType,
  targetId: number,
  authorName: string,
  head: string,
  tail: string,
]

// 광포도의 이력 (A-2 시안). 최신 기록이 먼저입니다.
const gwangpoRows: Row[] = [
  [346, '2026-12-17', 'LOAN_RETURN_BEFORE', 13, '이대여', '83ce', '40fa'],
  [335, '2026-11-02', 'LOAN_IN_AFTER', 12, '이대여', '3ad7', '6e5a'],
  [333, '2026-10-30', 'LOAN', 1, '김학예', '5b2f', 'c418'],
  [331, '2026-10-28', 'LOAN_OUT_BEFORE', 11, '김학예', '7f3a', 'f709'],
  [305, '2026-09-15', 'TREATMENT', 2, '박연구', 'd21e', '8c40'],
  [274, '2026-06-02', 'TREATMENT', 1, '박연구', '88b1', 'f30a'],
  [231, '2026-03-20', 'INVESTIGATION', 1, '박연구', '3c9f', '716e'],
  [176, '2025-11-04', 'PERIODIC', 10, '김학예', 'e57a', 'd92f'],
  [142, '2025-07-11', 'DAMAGE', 9, '김학예', '0a46', '8d5c'],
  [58, '2024-03-12', 'INTAKE', 8, '김학예', '9d13', '60fb'],
]

const DAY_MS = 24 * 60 * 60 * 1000

// 대여 한 번에 남는 기록. 최신 기록이 먼저입니다.
const LOAN_STEPS: (RecordType | ReportType)[] = [
  'LOAN_RETURN_BEFORE',
  'LOAN_IN_AFTER',
  'LOAN',
  'LOAN_OUT_BEFORE',
]
const DASOL_ARTWORK_IDS = [2, 6] // 다솔박물관이 빌린 작품. 나머지는 누리미술관

// 나머지 작품은 기록 수에 맞춰 만듭니다. 최근 대여의 기록이 먼저 오고, 그 앞은 정기 점검과 입고입니다.
function makeRows({ artworkId, recordCount, latestConditionReport }: MockArtwork): Row[] {
  if (!latestConditionReport) return []
  const { reportId, reportType, confirmedAt } = latestConditionReport
  const firstStep = LOAN_STEPS.indexOf(reportType)
  const latest = firstStep >= 0 ? LOAN_STEPS.slice(firstStep) : [reportType]
  const borrowerName = DASOL_ARTWORK_IDS.includes(artworkId) ? '정다솔' : '이대여'
  return Array.from({ length: recordCount }, (_, index): Row => {
    const recordId = artworkId * 1000 + recordCount - index
    const date = new Date(Date.parse(confirmedAt) - index * 60 * DAY_MS).toISOString().slice(0, 10)
    const type = latest[index] ?? (index === recordCount - 1 ? 'INTAKE' : 'PERIODIC')
    const code = recordId.toString(16).padStart(4, '0').slice(-4)
    const targetId = index === 0 ? reportId : type === 'LOAN' ? artworkId : recordId
    // 인수 확인과 반납 전 리포트는 빌린 기관이 씁니다.
    const byBorrower = type === 'LOAN_IN_AFTER' || type === 'LOAN_RETURN_BEFORE'
    return [recordId, date, type, targetId, byBorrower ? borrowerName : '김학예', code, code]
  })
}

export function getHistoryRecords(artwork: MockArtwork): HistoryRecord[] {
  const rows = artwork.artworkId === 1 ? gwangpoRows : makeRows(artwork)
  return rows.map(([recordId, date, type, targetId, authorName, head, tail], index) => {
    const prev = rows[index + 1]
    const reportType = type in REPORT_TYPE_LABEL ? (type as ReportType) : null
    return {
      recordId,
      recordType: reportType ? 'CONDITION_REPORT' : (type as RecordType),
      reportType,
      targetId,
      title: type === 'LOAN' ? '대여 조건 확정' : '', // 나머지 이름은 화면에서 정합니다.
      authorName,
      recordedAt: `${date}T10:00:00+09:00`,
      recordHash: fakeHash(head, tail),
      prevRecordHash: prev ? fakeHash(prev[5], prev[6]) : null,
      anchor: { status: 'ANCHORED', txHash: fakeHash(tail, head) },
    }
  })
}
