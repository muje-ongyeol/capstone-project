// 가짜 파일 저장소. 올린 파일은 이 브라우저 탭에만 있고, 새로고침하면 사라집니다.
import type { UploadedFile } from '../../types/file.ts'
import { ApiError } from '../client.ts'

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/tiff', 'application/pdf']
const files: UploadedFile[] = []

export async function storeFile(file: File): Promise<UploadedFile> {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new ApiError(400, 'UNSUPPORTED_FILE_TYPE', '지원하지 않는 파일 형식입니다.')
  }

  const stored: UploadedFile = {
    fileId: files.length + 1,
    fileName: file.name,
    contentType: file.type,
    size: file.size,
    sha256: await sha256(file), // 가짜가 아니라 실제 파일로 계산한 값입니다.
    url: URL.createObjectURL(file), // 이 탭에서만 열리는 임시 주소
    uploadedAt: new Date().toISOString(),
    storage: { primary: 'STORED', backup: 'STORED' },
  }
  files.push(stored)
  return stored
}

export function findFileUrl(fileId: number | undefined) {
  return files.find((file) => file.fileId === fileId)?.url ?? null
}

async function sha256(file: File) {
  const hash = await crypto.subtle.digest('SHA-256', await file.arrayBuffer())
  return [...new Uint8Array(hash)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}
