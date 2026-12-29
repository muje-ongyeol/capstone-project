import { Link } from 'react-router'

// 메뉴에 없는 주소로 들어왔을 때 보여 주는 화면
export default function NotFoundPage() {
  return (
    <section>
      <h1 className="text-title font-bold">페이지를 찾을 수 없습니다</h1>
      <p className="mt-2 text-muted">주소가 바뀌었거나 없는 페이지입니다.</p>
      <Link to="/artworks" className="mt-6 inline-block text-primary underline">
        작품 관리로 돌아가기
      </Link>
    </section>
  )
}
