// [권한] API (틀만)
import { notReady } from './client.ts'

// POST /institutions/{institutionId}/permissions : 작성 권한 부여
export function grantPermission(institutionId: string) {
  return notReady(`POST /institutions/${institutionId}/permissions`)
}

// DELETE /institutions/{institutionId}/permissions/{userId} : 작성 권한 회수
export function revokePermission(institutionId: string, userId: string) {
  return notReady(`DELETE /institutions/${institutionId}/permissions/${userId}`)
}
