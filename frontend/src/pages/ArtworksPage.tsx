// 03 작품 목록·검색
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { getArtworks } from '../api/artworks.ts'
import { getUser } from '../auth/session.ts'
import ArtworkPreview from '../components/artwork/ArtworkPreview.tsx'
import ArtworkStatusText from '../components/artwork/ArtworkStatusText.tsx'
import PageTitle from '../components/layout/PageTitle.tsx'
import Table, { type Column } from '../components/Table.tsx'
import { useLoad } from '../hooks/useLoad.ts'
import {
  ARTWORK_STATUS_LABEL,
  type ArtworkListResponse,
  type ArtworkStatus,
  type ArtworkSummary,
} from '../types/artwork.ts'
import { formatDate } from '../utils/date.ts'
import './ArtworksPage.css'

const PAGE_SIZE = 10
const STATUSES = Object.keys(ARTWORK_STATUS_LABEL) as ArtworkStatus[]

export default function ArtworksPage() {
  // 검색 조건을 주소에 적어 둡니다. 예: /artworks?keyword=산수&status=ON_LOAN&page=2
  // 그래서 새로고침하거나 뒤로 가도 조건이 남아 있습니다.
  const [searchParams, setSearchParams] = useSearchParams()
  const keyword = searchParams.get('keyword') ?? ''
  const status = STATUSES.find((item) => item === searchParams.get('status'))
  const page = Math.max(1, Math.floor(Number(searchParams.get('page'))) || 1) // 주소에는 1쪽부터

  const load = useCallback(
    () => getArtworks({ keyword, status, page: page - 1, size: PAGE_SIZE }),
    [keyword, status, page],
  )
  const { data, failed, retry } = useLoad(load)

  // 뒤로 가기 등으로 검색어가 바뀌면 입력칸의 글자도 맞춰 바꿉니다.
  const inputRef = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (inputRef.current) inputRef.current.value = keyword
  }, [keyword])

  // 바꿀 조건만 받아서 주소를 고칩니다. 쪽 번호를 따로 주지 않으면 1쪽으로 돌아갑니다.
  function changeSearch(next: { keyword?: string; status?: ArtworkStatus | null; page?: number }) {
    const nextKeyword = next.keyword ?? keyword
    const nextStatus = next.status === undefined ? status : next.status
    const query = new URLSearchParams()
    if (nextKeyword) query.set('keyword', nextKeyword)
    if (nextStatus) query.set('status', nextStatus)
    if (next.page && next.page > 1) query.set('page', String(next.page))
    setSearchParams(query)
  }

  return (
    <div className="artworks">
      <PageTitle parent={getUser()?.institution} title="작품" />

      <div className="artworks__top">
        <form
          role="search"
          className="artworks__search"
          onSubmit={(event) => {
            event.preventDefault()
            const input = new FormData(event.currentTarget).get('keyword')
            changeSearch({ keyword: String(input).trim() })
          }}
        >
          <input
            ref={inputRef}
            name="keyword"
            aria-label="작품 검색"
            placeholder="작품명, 작품 ID, 소장번호"
            defaultValue={keyword}
          />
          <button type="submit">검색</button>
        </form>
        <div className="artworks__new">
          <Link to="/artworks/new" className="btn btn--secondary btn--wide">
            작품 등록
          </Link>
        </div>
      </div>

      {failed ? (
        <div role="alert">
          <p>작품 목록을 불러오지 못했습니다.</p>
          <button type="button" className="btn btn--secondary" onClick={retry}>
            다시 시도
          </button>
        </div>
      ) : data ? (
        <>
          <StatusFilter
            counts={data.statusCounts}
            selected={status}
            onSelect={(next) => changeSearch({ status: next })}
          />
          <ArtworkList data={data} onMovePage={(next) => changeSearch({ page: next })} />
        </>
      ) : (
        <p role="status">불러오는 중입니다.</p>
      )}
    </div>
  )
}

interface StatusFilterProps {
  counts: Record<ArtworkStatus, number>
  selected: ArtworkStatus | undefined // 없으면 '전체'
  onSelect: (status: ArtworkStatus | null) => void
}

function StatusFilter({ counts, selected, onSelect }: StatusFilterProps) {
  const total = STATUSES.reduce((sum, status) => sum + counts[status], 0)

  return (
    <div role="group" aria-label="상태별 분류" className="artworks__filter">
      <button type="button" aria-pressed={!selected} onClick={() => onSelect(null)}>
        전체 {total}
      </button>
      {STATUSES.map((status) => (
        <button
          key={status}
          type="button"
          aria-pressed={status === selected}
          onClick={() => onSelect(status)}
        >
          {ARTWORK_STATUS_LABEL[status]} {counts[status]}
        </button>
      ))}
    </div>
  )
}

interface ArtworkListProps {
  data: ArtworkListResponse
  onMovePage: (page: number) => void
}

// 왼쪽은 표, 오른쪽은 고른 작품
function ArtworkList({ data, onMovePage }: ArtworkListProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  // 고른 작품이 지금 목록에 없으면 첫 줄을 보여 줍니다.
  const selected = data.items.find((item) => item.id === selectedId) ?? data.items[0]
  if (!selected) {
    // 작품은 있는데 이 쪽만 비어 있으면, 주소의 쪽 번호가 마지막 쪽보다 큰 것입니다.
    return data.totalElements > 0 ? (
      <div className="artworks__empty">
        <p>없는 쪽입니다.</p>
        <button type="button" className="btn btn--secondary" onClick={() => onMovePage(1)}>
          첫 쪽으로
        </button>
      </div>
    ) : (
      <p className="artworks__empty">조건에 맞는 작품이 없습니다.</p>
    )
  }

  const columns: Column<ArtworkSummary>[] = [
    {
      header: '작품명',
      width: '20%',
      render: (artwork) => (
        <button
          type="button"
          className="artworks__pick"
          aria-pressed={artwork.id === selected.id}
          onClick={() => setSelectedId(artwork.id)}
        >
          {artwork.title}
        </button>
      ),
    },
    { header: '작품 ID', width: '19%', render: (artwork) => artwork.artworkCode },
    { header: '시대', width: '16%', render: (artwork) => artwork.period },
    { header: '재질', width: '17%', render: (artwork) => artwork.material },
    { header: '최근 기록', width: '15%', render: (artwork) => formatDate(artwork.lastRecordedOn) },
    {
      header: '상태',
      width: '13%',
      align: 'right',
      render: (artwork) => <ArtworkStatusText artwork={artwork} />,
    },
  ]

  const page = data.page + 1 // 서버는 0쪽부터, 화면은 1쪽부터 셉니다.
  const first = data.page * data.size + 1
  const last = first + data.items.length - 1

  return (
    <div className="artworks__content">
      <div className="artworks__list">
        <Table
          label="작품 목록"
          columns={columns}
          rows={data.items}
          getKey={(artwork) => artwork.id}
          emptyText=""
          selectedKey={selected.id}
        />
        <div className="artworks__pages">
          <span>
            {first}–{last} / {data.totalElements}
          </span>
          <div>
            <button type="button" disabled={page <= 1} onClick={() => onMovePage(page - 1)}>
              이전
            </button>
            <button
              type="button"
              disabled={page >= data.totalPages}
              onClick={() => onMovePage(page + 1)}
            >
              다음
            </button>
          </div>
        </div>
      </div>
      <ArtworkPreview artwork={selected} />
    </div>
  )
}
