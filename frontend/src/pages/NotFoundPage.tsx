import { Link } from 'react-router'
import PageTitle from '../components/layout/PageTitle.tsx'

// 메뉴에 없는 주소로 들어왔을 때 보여 주는 화면
export default function NotFoundPage() {
  return (
    <>
      <PageTitle title="페이지를 찾을 수 없습니다" />
      <Link to="/">대시보드로 돌아가기</Link>
    </>
  )
}
