// 이름과 값을 나란히 보여 주는 목록 (예: 소장품 번호  OG-2024-0012)
import { Fragment, type ReactNode } from 'react'
import './InfoList.css'

export default function InfoList({ items }: { items: [label: string, value: ReactNode][] }) {
  return (
    <dl className="info-list">
      {items.map(([label, value]) => (
        <Fragment key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </Fragment>
      ))}
    </dl>
  )
}
