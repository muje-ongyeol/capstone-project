// 대표 사진 고르기. 파일을 고르면 바로 올리고, 저장된 결과와 파일 해시를 보여 줍니다.
import { useRef, useState } from 'react'
import { ApiError } from '../api/client.ts'
import { uploadFile } from '../api/files.ts'
import type { UploadedFile } from '../types/file.ts'
import ArtworkPhoto from './artwork/ArtworkPhoto.tsx'
import HashText from './HashText.tsx'
import InfoList from './InfoList.tsx'
import './PhotoUpload.css'

interface PhotoUploadProps {
  file: UploadedFile | null
  uploading: boolean
  onUploadingChange: (uploading: boolean) => void
  onUpload: (file: UploadedFile) => void
}

export default function PhotoUpload({
  file,
  uploading,
  onUploadingChange,
  onUpload,
}: PhotoUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState('')

  async function handleSelect(selected: File) {
    setError('')
    onUploadingChange(true)
    try {
      onUpload(await uploadFile(selected, 'ARTWORK_THUMBNAIL'))
    } catch (e) {
      console.error(e)
      setError(uploadErrorText(e))
    }
    onUploadingChange(false)
  }

  // 시안의 버튼 모양을 쓰려고, 브라우저의 파일 칸은 숨기고 버튼이 대신 눌러 줍니다.
  const pickButton = (
    <button
      type="button"
      className="btn btn--secondary"
      disabled={uploading}
      onClick={() => inputRef.current?.click()}
    >
      {uploading ? '올리는 중' : file ? '사진 바꾸기' : '파일 선택'}
    </button>
  )

  return (
    <section className="panel photo-upload">
      <div className="panel__head">
        <h2 className="panel__title">대표 사진</h2>
        {file && pickButton}
      </div>
      <input
        ref={inputRef}
        type="file"
        hidden
        accept="image/jpeg,image/png,image/tiff"
        onChange={(event) => {
          const selected = event.target.files?.[0]
          event.target.value = '' // 같은 파일을 다시 골라도 동작하게 비웁니다.
          if (selected) handleSelect(selected)
        }}
      />

      {file ? (
        <>
          {/* TIFF는 대부분의 브라우저가 그리지 못합니다. */}
          <ArtworkPhoto url={file.url} title="대표 사진" brokenText="미리보기를 지원하지 않는 형식" />
          <div className="photo-upload__info">
            <InfoList
              items={[
                ['파일', file.fileName],
                ['저장', storageText(file.storage)],
                ['파일 해시', <HashText key="hash" hash={file.sha256} />],
              ]}
            />
          </div>
        </>
      ) : (
        <div className="photo-upload__empty">
          <b>작품 전체가 나온 정면 사진</b>
          <span>JPG · PNG · TIFF</span>
          {pickButton}
        </div>
      )}
      {error && (
        <p role="alert" className="field__error">
          {error}
        </p>
      )}
    </section>
  )
}

function storageText({ primary, backup }: UploadedFile['storage']) {
  if (primary !== 'STORED') return '저장 중'
  return backup === 'STORED' ? '서버 · 외부 저장소 저장 완료' : '서버 저장 완료 · 외부 저장소 저장 중'
}

function uploadErrorText(error: unknown) {
  if (error instanceof ApiError) {
    if (error.code === 'UNSUPPORTED_FILE_TYPE') return 'JPG, PNG, TIFF 사진만 올릴 수 있습니다.'
    if (error.code === 'FILE_TOO_LARGE') return '파일이 너무 큽니다. 더 작은 사진을 골라 주세요.'
  }
  return '사진을 올리지 못했습니다. 다시 시도해 주세요.'
}
