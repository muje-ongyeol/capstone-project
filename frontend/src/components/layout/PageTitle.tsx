// 화면 제목: 회색 상위 이름 아래에 검은 화면 이름
import './PageTitle.css'

interface PageTitleProps {
  parent?: string // 상위 이름 (예: 무제박물관). 없으면 화면 이름만 보입니다.
  title: string
}

export default function PageTitle({ parent, title }: PageTitleProps) {
  return (
    <div className="page-title">
      {parent && <div className="page-title__parent">{parent}</div>}
      <h1>{title}</h1>
    </div>
  )
}
