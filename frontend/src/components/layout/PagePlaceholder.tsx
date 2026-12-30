// 아직 만들지 않은 화면에 임시로 보여 주는 안내. 화면을 만들면 지웁니다.
import { getUser } from '../../auth/session.ts'
import PageTitle from './PageTitle.tsx'

export default function PagePlaceholder({ title }: { title: string }) {
  return (
    <>
      <PageTitle parent={getUser()?.institution} title={title} />
      <p>준비 중인 화면입니다.</p>
    </>
  )
}
