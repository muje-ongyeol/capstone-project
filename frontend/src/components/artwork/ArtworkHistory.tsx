// 작품 상세 오른쪽: 이력 사슬. 번호가 든 네모를 선으로 이어 보여 줍니다.
import { useCallback, useState } from 'react'
import { Link } from 'react-router'
import { getArtworkHistory, getArtworkVerification } from '../../api/artworks.ts'
import { useLoad } from '../../hooks/useLoad.ts'
import { RECORD_TYPE_LABEL, type HistoryRecord, type RecordType } from '../../types/history.ts'
import { reportTitle } from '../../types/report.ts'
import { formatDate } from '../../utils/date.ts'
import HashText from '../HashText.tsx'
import LoadError from '../LoadError.tsx'
import Pager from '../Pager.tsx'
import Tabs from '../Tabs.tsx'
import VerifyText from '../VerifyText.tsx'
import './ArtworkHistory.css'

const PAGE_SIZE = 20
const RECORD_TYPES = Object.keys(RECORD_TYPE_LABEL) as RecordType[]

export default function ArtworkHistory({ artworkId }: { artworkId: number }) {
  const [type, setType] = useState<RecordType | null>(null) // null = 전체
  const [page, setPage] = useState(0)

  const load = useCallback(
    () => getArtworkHistory(artworkId, { recordType: type ?? undefined, page, size: PAGE_SIZE }),
    [artworkId, type, page],
  )
  const { data, failed, retry } = useLoad(load)
  const total = data ? RECORD_TYPES.reduce((sum, item) => sum + data.recordTypeCounts[item], 0) : 0

  return (
    <section aria-label="이력" className="panel">
      <div className="panel__head">
        <h2 className="panel__title">
          이력
          {data && <span className="artwork-history__count">{total}</span>}
        </h2>
        {total > 0 && <ChainStatus artworkId={artworkId} />}
      </div>

      {failed ? (
        <LoadError message="이력을 불러오지 못했습니다." onRetry={retry} />
      ) : !data ? (
        <p role="status">불러오는 중입니다.</p>
      ) : total === 0 ? (
        <p className="artwork-history__empty">아직 기록이 없습니다.</p>
      ) : (
        <>
          <Tabs
            label="기록 유형"
            tabs={[
              { value: null, label: '전체', count: total },
              ...RECORD_TYPES.map((item) => ({
                value: item,
                label: RECORD_TYPE_LABEL[item],
                count: data.recordTypeCounts[item],
              })),
            ]}
            selected={type}
            onSelect={(next) => {
              setType(next)
              setPage(0)
            }}
          />
          {data.items.length > 0 ? (
            // 한 유형만 골라 보면 서로 이어진 기록이 아니라서 잇는 선을 그리지 않습니다.
            <ol aria-label="이력 사슬" className={data.totalElements === total ? 'trail trail--linked' : 'trail'}>
              {data.items.map((record) => (
                <HistoryRow key={record.recordId} record={record} />
              ))}
            </ol>
          ) : (
            <p className="artwork-history__empty">해당하는 기록이 없습니다.</p>
          )}
          {data.totalPages > 1 && <Pager data={data} onMove={setPage} />}
        </>
      )}
    </section>
  )
}

// 사슬 전체가 블록체인 기록과 맞는지
function ChainStatus({ artworkId }: { artworkId: number }) {
  const load = useCallback(() => getArtworkVerification(artworkId), [artworkId])
  const { data, failed } = useLoad(load)

  if (failed) return <span className="artwork-history__empty">사슬 연결을 확인하지 못함</span>
  if (!data) return null
  if (data.chainValid) return <VerifyText ok>사슬 연결 확인</VerifyText>
  return (
    <VerifyText ok={false}>
      {data.brokenAtRecordId === null
        ? '사슬 연결 끊김'
        : `${data.brokenAtRecordId}번에서 사슬 연결 끊김`}
    </VerifyText>
  )
}

function HistoryRow({ record }: { record: HistoryRecord }) {
  const name = recordName(record)
  const path = recordPath(record)

  return (
    <li>
      <span className="trail__number">{record.recordId}</span>
      <div className="trail__body">
        <span className="trail__date">{formatDate(record.recordedAt)}</span>
        <div>
          {path ? (
            <Link to={path} className="trail__name">
              {name}
            </Link>
          ) : (
            <span className="trail__name">{name}</span>
          )}{' '}
          <span className="trail__author">{record.authorName}</span>
        </div>
        <HashText hash={record.recordHash} />
        <AnchorText status={record.anchor.status} />
      </div>
    </li>
  )
}

function AnchorText({ status }: { status: HistoryRecord['anchor']['status'] }) {
  if (status === 'ANCHORED') return <VerifyText ok>기록됨</VerifyText>
  if (status === 'FAILED') return <VerifyText ok={false}>기록 실패</VerifyText>
  return <span>기록하는 중</span>
}

function recordName({ recordType, reportType, title }: HistoryRecord) {
  if (reportType) return reportTitle(reportType)
  return recordType === 'LOAN' ? title : RECORD_TYPE_LABEL[recordType]
}

// 눌렀을 때 갈 주소. 시안대로 대여에 관한 기록만 연결합니다.
function recordPath({ recordType, reportType, targetId }: HistoryRecord) {
  if (reportType?.startsWith('LOAN_')) return `/reports/${targetId}`
  if (recordType === 'LOAN') return `/loans/${targetId}`
  return null
}
