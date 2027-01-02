// 파일 업로드 데이터의 모양(타입). API 명세(POST /files)와 같습니다.

export type FilePurpose =
  | 'CONDITION_PHOTO'
  | 'INVESTIGATION_FILE'
  | 'TREATMENT_PHOTO'
  | 'ARTWORK_THUMBNAIL'

export interface UploadedFile {
  fileId: number
  fileName: string
  contentType: string
  size: number
  sha256: string // 0x 없이 온다고 가정했습니다.
  url: string
  uploadedAt: string
  storage: {
    primary: 'STORED' | 'PENDING' // 서버
    backup: 'STORED' | 'PENDING' // 외부 저장소
  }
}
