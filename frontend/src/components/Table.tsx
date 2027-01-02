// 공통 표: 검은 가로선만 있고, 첫 칸은 굵은 글씨
import type { ReactNode } from 'react'
import './Table.css'

export interface Column<T> {
  header: string
  width: string // 예: '16%'
  align?: 'right'
  render: (row: T) => ReactNode // 이 칸에 보여 줄 내용
}

interface TableProps<T> {
  label: string // 화면을 읽어 주는 프로그램이 읽는 표 이름
  columns: Column<T>[]
  rows: T[]
  getKey: (row: T) => string // 줄마다 다른 값 (예: 대여 번호)
  emptyText: string // 줄이 하나도 없을 때 보여 줄 문구
  selectedKey?: string // 줄을 고를 수 있는 표에서, 지금 고른 줄의 getKey 값
  onRowClick?: (row: T) => void // 줄을 고를 수 있는 표에서, 줄을 눌렀을 때
}

export default function Table<T>({
  label,
  columns,
  rows,
  getKey,
  emptyText,
  selectedKey,
  onRowClick,
}: TableProps<T>) {
  if (rows.length === 0) return <p className="table-empty">{emptyText}</p>

  return (
    <div className="table-scroll">
      <table className="table" aria-label={label}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.header}
                scope="col"
                style={{ width: column.width, textAlign: column.align }}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={getKey(row)}
              className={onRowClick ? 'table__pickable' : undefined}
              aria-current={getKey(row) === selectedKey ? 'true' : undefined}
              onClick={onRowClick && (() => onRowClick(row))}
            >
              {columns.map((column, index) =>
                index === 0 ? (
                  <th key={column.header} scope="row">
                    {column.render(row)}
                  </th>
                ) : (
                  <td key={column.header} style={{ textAlign: column.align }}>
                    {column.render(row)}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
