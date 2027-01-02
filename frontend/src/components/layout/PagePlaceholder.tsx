// 아직 만들지 않은 화면에 임시로 보여 주는 안내. 화면을 만들면 지웁니다.
import { currentUser } from '../../api/mock/currentUser.ts'
import PageTitle from './PageTitle.tsx'

interface PagePlaceholderProps {
  parent?: string // 상위 이름. 적지 않으면 기관명이 보입니다.
  title: string
}

export default function PagePlaceholder({ parent, title }: PagePlaceholderProps) {
  return (
    <>
      <PageTitle parent={parent ?? currentUser.institution} title={title} />
      <p>준비 중인 화면입니다.</p>
    </>
  )
}
