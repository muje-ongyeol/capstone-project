// 03 작품 목록·검색
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { getArtworks } from '../api/artworks.ts'
import { getUser } from '../auth/session.ts'
import ArtworkPreview from '../components/artwork/ArtworkPreview.tsx'
import PageTitle from '../components/layout/PageTitle.tsx'
import LoadError from '../components/LoadError.tsx'
import Pager from '../components/Pager.tsx'
import Table, { type Column } from '../components/Table.tsx'
import Tabs from '../components/Tabs.tsx'
import { useLoad } from '../hooks/useLoad.ts'
import {
  ARTWORK_STATUS_LABEL,
  type ArtworkStatus,
  type ArtworkSummary,
} from '../types/artwork.ts'
import { EMPTY_TEXT } from '../utils/artwork.ts'
import { formatDate } from '../utils/date.ts'
import './ArtworksPage.css'

const PAGE_SIZE = 10
const SEARCH_DELAY_MS = 300
const STATUSES = Object.keys(ARTWORK_STATUS_LABEL) as ArtworkStatus[]

export default function ArtworksPage() {
  // 검색 조건을 주소에 적어 둡니다. 예: /artworks?keyword=산수&status=ON_LOAN&page=2
  // 그래서 새로고침하거나 뒤로 가도 조건이 남아 있습니다.
  const [searchParams, setSearchParams] = useSearchParams()
  const keyword = searchParams.get('keyword') ?? ''
  const status = STATUSES.find((item) => item === searchParams.get('status')) ?? null // null = 전체
  const page = Math.max(1, Math.floor(Number(searchParams.get('page'))) || 1) // 주소에는 1쪽부터

  const load = useCallback(
    () =>
      getArtworks({ keyword, status: status ?? undefined, page: page - 1, size: PAGE_SIZE }),
    [keyword, status, page],
  )
  const { data, failed, retry } = useLoad(load)

  // 고른 작품이 지금 목록에 없으면 첫 줄을 보여 줍니다.
  const [pickedId, setPickedId] = useState<number | null>(null)
  const selected = data?.items.find((item) => item.artworkId === pickedId) ?? data?.items[0]

  // 바꿀 조건만 받아서 주소를 고칩니다. 쪽 번호를 따로 주지 않으면 1쪽으로 돌아갑니다.
  function changeSearch(
    next: { keyword?: string; status?: ArtworkStatus | null; page?: number },
    options?: { replace: boolean },
  ) {
    const nextKeyword = next.keyword ?? keyword
    const nextStatus = next.status === undefined ? status : next.status
    const query = new URLSearchParams()
    if (nextKeyword) query.set('keyword', nextKeyword)
    if (nextStatus) query.set('status', nextStatus)
    if (next.page && next.page > 1) query.set('page', String(next.page))
    setSearchParams(query, options)
  }

  return (
    <div className="page">
      <PageTitle
        parent={getUser()?.institution}
        title="작품"
        actions={
          <Link to="/artworks/new" className="btn btn--primary">
            작품 등록
          </Link>
        }
      />

      <div className="columns">
        <section aria-label="작품 목록" className="panel">
          {/* replace: 글자를 칠 때마다 뒤로 가기 기록이 쌓이지 않게 합니다. */}
          <SearchBox
            keyword={keyword}
            onSearch={(next) => changeSearch({ keyword: next }, { replace: true })}
          />
          {failed ? (
            <LoadError message="작품 목록을 불러오지 못했습니다." onRetry={retry} />
          ) : data ? (
            <>
              <Tabs
                label="작품 상태"
                tabs={[
                  {
                    value: null,
                    label: '전체',
                    count: STATUSES.reduce((sum, item) => sum + data.statusCounts[item], 0),
                  },
                  ...STATUSES.map((item) => ({
                    value: item,
                    label: ARTWORK_STATUS_LABEL[item],
                    count: data.statusCounts[item],
                  })),
                ]}
                selected={status}
                onSelect={(next) => changeSearch({ status: next })}
              />
              {selected ? (
                <>
                  <Table
                    label="작품 목록"
                    columns={columns}
                    rows={data.items}
                    getKey={(artwork) => String(artwork.artworkId)}
                    emptyText=""
                    selectedKey={String(selected.artworkId)}
                    onRowClick={(artwork) => setPickedId(artwork.artworkId)}
                  />
                  {/* 서버는 0쪽부터, 주소는 1쪽부터 셉니다. */}
                  <Pager data={data} onMove={(next) => changeSearch({ page: next + 1 })} />
                </>
              ) : data.totalElements > 0 ? (
                // 작품은 있는데 이 쪽만 비어 있으면, 주소의 쪽 번호가 마지막 쪽보다 큰 것입니다.
                <>
                  <p>없는 쪽입니다.</p>
                  <button
                    type="button"
                    className="btn btn--secondary"
                    onClick={() => changeSearch({ page: 1 })}
                  >
                    첫 쪽으로
                  </button>
                </>
              ) : (
                <p className="artworks__empty">조건에 맞는 작품이 없습니다.</p>
              )}
            </>
          ) : (
            <p role="status">불러오는 중입니다.</p>
          )}
        </section>

        {!failed && selected && <ArtworkPreview artworkId={selected.artworkId} />}
      </div>
    </div>
  )
}

interface SearchBoxProps {
  keyword: string // 지금 주소에 적힌 검색어
  onSearch: (keyword: string) => void
}

// 시안에 검색 버튼이 없어서, 입력을 잠깐 멈추면 바로 찾습니다.
function SearchBox({ keyword, onSearch }: SearchBoxProps) {
  const [text, setText] = useState(keyword)
  const searched = useRef(keyword) // 마지막으로 찾은 검색어
  const timer = useRef<number>(undefined)

  // 뒤로 가기 등으로 주소의 검색어가 바뀌면 입력칸의 글자도 맞춰 바꿉니다.
  useEffect(() => {
    if (keyword === searched.current) return
    clearTimeout(timer.current)
    searched.current = keyword
    setText(keyword)
  }, [keyword])

  // 다른 화면으로 떠나면 기다리던 검색을 취소합니다.
  useEffect(() => () => clearTimeout(timer.current), [])

  // 기다리는 동안 탭을 눌러도 최신 조건으로 찾도록, 가장 최근의 onSearch를 기억해 둡니다.
  const latestSearch = useRef(onSearch)
  useEffect(() => {
    latestSearch.current = onSearch
  })

  function handleChange(next: string) {
    setText(next)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      const trimmed = next.trim()
      if (trimmed === searched.current) return
      searched.current = trimmed
      latestSearch.current(trimmed)
    }, SEARCH_DELAY_MS)
  }

  return (
    <input
      type="text"
      className="text-input artworks__search"
      aria-label="작품 검색"
      placeholder="작품명, 소장품 번호"
      value={text}
      onChange={(event) => handleChange(event.target.value)}
    />
  )
}

const columns: Column<ArtworkSummary>[] = [
  {
    header: '작품명',
    width: '32%',
    // 누르면 줄 전체의 onRowClick이 실행됩니다. 버튼이라서 키보드로도 고를 수 있습니다.
    render: (artwork) => (
      <button type="button" className="artworks__pick">
        {artwork.title}
      </button>
    ),
  },
  { header: '작가', width: '16%', render: (artwork) => artwork.artist ?? EMPTY_TEXT },
  { header: '시대', width: '20%', render: (artwork) => artwork.era ?? EMPTY_TEXT },
  {
    header: '최근 기록',
    width: '18%',
    render: (artwork) => (artwork.lastRecordAt ? formatDate(artwork.lastRecordAt) : EMPTY_TEXT),
  },
  { header: '상태', width: '14%', render: (artwork) => ARTWORK_STATUS_LABEL[artwork.status] },
]
