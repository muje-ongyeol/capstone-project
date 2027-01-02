// 주소(URL)와 화면을 짝지어 두는 곳입니다.
// 새 화면을 만들면 여기에 한 줄 추가합니다.
import { createBrowserRouter } from 'react-router'
import AppLayout from './components/layout/AppLayout.tsx'
import ArtworksPage from './pages/ArtworksPage.tsx'
import BorrowedPage from './pages/BorrowedPage.tsx'
import DashboardPage from './pages/DashboardPage.tsx'
import ErrorPage from './pages/ErrorPage.tsx'
import LoansPage from './pages/LoansPage.tsx'
import NotFoundPage from './pages/NotFoundPage.tsx'
import VerifyPage from './pages/VerifyPage.tsx'

export const router = createBrowserRouter([
  {
    // 모든 화면에 공통 레이아웃(상단 메뉴)을 씌웁니다.
    path: '/',
    element: <AppLayout />,
    // 화면을 그리다 예상치 못한 에러가 나면 이 화면을 보여 줍니다.
    errorElement: <ErrorPage />,
    children: [
      // index: 첫 주소(/)에서 보여 줄 화면
      { index: true, element: <DashboardPage /> },
      { path: 'artworks', element: <ArtworksPage /> },
      { path: 'loans', element: <LoansPage /> }, // 빌려준 작품
      { path: 'borrowed', element: <BorrowedPage /> }, // 빌린 작품
      { path: 'verify', element: <VerifyPage /> }, // 로그인 없이 쓰는 화면
      // 위에 없는 주소는 모두 "페이지를 찾을 수 없음"
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
