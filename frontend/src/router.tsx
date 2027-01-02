// 주소(URL)와 화면을 짝지어 두는 곳입니다.
// 새 화면을 만들면 여기에 한 줄 추가합니다.
import { createBrowserRouter } from 'react-router'
import RequireLogin from './auth/RequireLogin.tsx'
import AppLayout from './components/layout/AppLayout.tsx'
import PagePlaceholder from './components/layout/PagePlaceholder.tsx'
import ArtworkDetailPage from './pages/ArtworkDetailPage.tsx'
import ArtworkNewPage from './pages/ArtworkNewPage.tsx'
import ArtworksPage from './pages/ArtworksPage.tsx'
import BorrowedPage from './pages/BorrowedPage.tsx'
import DashboardPage from './pages/DashboardPage.tsx'
import ErrorPage from './pages/ErrorPage.tsx'
import LoansPage from './pages/LoansPage.tsx'
import LoginPage from './pages/LoginPage.tsx'
import NotFoundPage from './pages/NotFoundPage.tsx'
import VerifyPage from './pages/VerifyPage.tsx'

export const router = createBrowserRouter([
  // 로그인 화면에는 상단 메뉴가 없습니다.
  { path: '/login', element: <LoginPage />, errorElement: <ErrorPage /> },
  {
    // 나머지 화면에는 공통 레이아웃(상단 메뉴)을 씌웁니다.
    path: '/',
    element: <AppLayout />,
    // 화면을 그리다 예상치 못한 에러가 나면 이 화면을 보여 줍니다.
    errorElement: <ErrorPage />,
    children: [
      {
        // 로그인해야 볼 수 있는 화면은 이 안에 넣습니다.
        element: <RequireLogin />,
        children: [
          // index: 첫 주소(/)에서 보여 줄 화면
          { index: true, element: <DashboardPage /> },
          { path: 'artworks', element: <ArtworksPage /> },
          { path: 'artworks/new', element: <ArtworkNewPage /> },
          { path: 'artworks/:artworkId', element: <ArtworkDetailPage /> },
          { path: 'loans', element: <LoansPage /> }, // 빌려준 작품
          { path: 'borrowed', element: <BorrowedPage /> }, // 빌린 작품
          // 아직 만들지 않은 화면. 대시보드에서 눌렀을 때 '준비 중'을 보여 줍니다.
          {
            path: 'artworks/:artworkId/reports/new',
            element: <PagePlaceholder parent="작품" title="컨디션 리포트 작성" />,
          },
          {
            path: 'artworks/:artworkId/records/new',
            element: <PagePlaceholder parent="작품" title="조사 · 처리 등록" />,
          },
          { path: 'reports/:id', element: <PagePlaceholder title="컨디션 리포트" /> },
          { path: 'loans/new', element: <PagePlaceholder title="대여 등록" /> },
          { path: 'loans/:id', element: <PagePlaceholder title="대여 상세" /> },
          {
            path: 'loans/:id/reports/after/photo',
            element: <PagePlaceholder title="반납 후 사진 등록" />,
          },
          { path: 'reports/:id/review', element: <PagePlaceholder title="손상 검토" /> },
          { path: 'reports/:id/compare', element: <PagePlaceholder title="대여 전·후 비교" /> },
        ],
      },
      { path: 'verify', element: <VerifyPage /> }, // 로그인 없이 쓰는 화면
      // 위에 없는 주소는 모두 "페이지를 찾을 수 없음"
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
