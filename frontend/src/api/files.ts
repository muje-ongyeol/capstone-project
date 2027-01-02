// [파일] API
import type { FilePurpose, UploadedFile } from '../types/file.ts'
import { USE_MOCK, mockResponse, request } from './client.ts'
import { storeFile } from './mock/files.ts'

// POST /files : 파일 업로드
export async function uploadFile(file: File, purpose: FilePurpose): Promise<UploadedFile> {
  if (USE_MOCK) {
    const stored = await storeFile(file)
    return mockResponse(() => stored)
  }

  // FormData: 파일을 보낼 때 쓰는 형식. 형식 이름(Content-Type)은 브라우저가 알아서 붙입니다.
  const body = new FormData()
  body.set('file', file)
  body.set('purpose', purpose)
  return request('/files', { method: 'POST', body })
}
