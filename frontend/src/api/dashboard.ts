// [대시보드] API
import type { DashboardResponse } from '../types/dashboard.ts'
import { USE_MOCK, mockResponse, request } from './client.ts'
import { dashboardData } from './mock/dashboardData.ts'

// GET /dashboard : 대시보드에 필요한 정보 한 번에 조회
// ⚠️ 가정한 부분: 이 주소는 API 명세 v0에 없습니다.
export function getDashboard(): Promise<DashboardResponse> {
  if (USE_MOCK) return mockResponse(() => dashboardData)
  return request('/dashboard')
}
