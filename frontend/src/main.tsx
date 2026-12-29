import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import './index.css'
import { router } from './router.tsx'

// 앱의 시작점: index.html의 <div id="root">에 화면을 그립니다.
// RouterProvider는 주소(URL)를 보고 router.tsx에 적힌 화면을 골라 보여 줍니다.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
