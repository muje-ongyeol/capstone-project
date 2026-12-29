import { useRouteError } from 'react-router'

// 화면을 그리는 중 예상치 못한 에러가 났을 때 보여 주는 화면
// (상단 메뉴까지 같이 멈출 수 있어서 메뉴 없이 단독으로 보여 줍니다)
export default function ErrorPage() {
  const error = useRouteError()
  // 개발 중에는 원인을 찾기 쉽게 브라우저 콘솔에 에러를 남깁니다.
  console.error(error)

  return (
    <main className="mx-auto max-w-6xl px-6 py-16">
      <h1 className="text-title font-bold text-danger">문제가 발생했습니다</h1>
      <p className="mt-2 text-muted">잠시 후 다시 시도해 주세요.</p>
      <a href="/artworks" className="mt-6 inline-block text-primary underline">
        처음 화면으로
      </a>
    </main>
  )
}
