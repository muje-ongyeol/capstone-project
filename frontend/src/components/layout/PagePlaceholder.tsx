// 아직 만들지 않은 화면에 임시로 보여 주는 안내. 화면을 만들면 지웁니다.
import { currentUser } from '../../api/mock/currentUser.ts'
import PageTitle from './PageTitle.tsx'

export default function PagePlaceholder({ title }: { title: string }) {
  return (
    <>
      <PageTitle parent={currentUser.institution} title={title} />
      <p>준비 중인 화면입니다.</p>
    </>
  )
}
