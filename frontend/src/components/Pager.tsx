// 표 아래의 쪽 넘기기: 1–10 / 128   이전  다음
import type { Page } from '../types/page.ts'
import './Pager.css'

interface PagerProps {
  data: Page<unknown>
  onMove: (page: number) => void // 0쪽부터
}

export default function Pager({ data, onMove }: PagerProps) {
  const { items, page, size, totalElements, totalPages } = data
  const first = page * size + 1

  return (
    <div className="pager">
      <span>
        {first}–{first + items.length - 1} / {totalElements}
      </span>
      <button
        type="button"
        className="btn btn--ghost"
        disabled={page <= 0}
        onClick={() => onMove(page - 1)}
      >
        이전
      </button>
      <button
        type="button"
        className="btn btn--ghost"
        disabled={page >= totalPages - 1}
        onClick={() => onMove(page + 1)}
      >
        다음
      </button>
    </div>
  )
}
