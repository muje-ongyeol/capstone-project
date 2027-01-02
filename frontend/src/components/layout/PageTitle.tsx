// 화면 제목: 회색 상위 이름 아래에 검은 화면 이름
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import './PageTitle.css'

interface PageTitleProps {
  parent?: string // 상위 이름 (예: 무제박물관). 없으면 화면 이름만 보입니다.
  parentTo?: string // 상위 이름을 누르면 갈 주소
  title: string
  actions?: ReactNode // 오른쪽 끝에 놓을 버튼
}

export default function PageTitle({ parent, parentTo, title, actions }: PageTitleProps) {
  return (
    <div className="page-title">
      <div>
        {parent && (
          <div className="page-title__parent">
            {parentTo ? <Link to={parentTo}>{parent}</Link> : parent}
          </div>
        )}
        <h1>{title}</h1>
      </div>
      {actions && <div className="page-title__actions">{actions}</div>}
    </div>
  )
}
