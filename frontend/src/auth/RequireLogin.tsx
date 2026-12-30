// 로그인해야 볼 수 있는 화면을 감싸는 문지기. 로그인하지 않았으면 로그인 화면으로 보냅니다.
import { Navigate, Outlet } from 'react-router'
import { getUser } from './session.ts'

export default function RequireLogin() {
  return getUser() ? <Outlet /> : <Navigate to="/login" replace />
}
