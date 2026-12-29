// 주소(URL)와 화면을 짝지어 두는 곳입니다.
// 새 화면을 만들면 여기에 한 줄 추가합니다.
import { createBrowserRouter, Navigate } from 'react-router'
import AppLayout from './components/layout/AppLayout.tsx'
import ArtworksPage from './pages/ArtworksPage.tsx'
import ErrorPage from './pages/ErrorPage.tsx'
import LoansPage from './pages/LoansPage.tsx'
import NotFoundPage from './pages/NotFoundPage.tsx'
import RecordsPage from './pages/RecordsPage.tsx'
import VerifyPage from './pages/VerifyPage.tsx'

export const router = createBrowserRouter([
  {
    // 모든 화면에 공통 레이아웃(상단 메뉴)을 씌웁니다.
    path: '/',
    element: <AppLayout />,
    // 화면을 그리다 예상치 못한 에러가 나면 이 화면을 보여 줍니다.
    errorElement: <ErrorPage />,
    children: [
      // 첫 주소(/)로 오면 작품 관리로 보냅니다.
      { index: true, element: <Navigate to="/artworks" replace /> },
      { path: 'artworks', element: <ArtworksPage /> },
      { path: 'loans', element: <LoansPage /> },
      { path: 'records', element: <RecordsPage /> },
      { path: 'verify', element: <VerifyPage /> }, // 로그인 없이 쓰는 화면
      // 위에 없는 주소는 모두 "페이지를 찾을 수 없음"
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
