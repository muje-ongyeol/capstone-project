// 04 작품 등록
import { useId, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { createArtwork } from '../api/artworks.ts'
import { ApiError } from '../api/client.ts'
import Dialog from '../components/Dialog.tsx'
import InfoList from '../components/InfoList.tsx'
import PageTitle from '../components/layout/PageTitle.tsx'
import PhotoUpload from '../components/PhotoUpload.tsx'
import RadioField from '../components/RadioField.tsx'
import TextField from '../components/TextField.tsx'
import {
  ARTWORK_CATEGORY_LABEL,
  ARTWORK_MATERIAL_LABEL,
  type ArtworkCategory,
  type ArtworkMaterial,
} from '../types/artwork.ts'
import type { UploadedFile } from '../types/file.ts'
import './ArtworkNewPage.css'

// 입력칸에 적힌 그대로의 값. 숫자도 글자로 두었다가 보낼 때 바꿉니다.
const emptyForm = {
  title: '',
  managementNumber: '',
  category: null as ArtworkCategory | null,
  material: null as ArtworkMaterial | null,
  artist: '',
  era: '',
  widthCm: '',
  heightCm: '',
  description: '',
}

type Form = typeof emptyForm
type Errors = Partial<Record<keyof Form, string>>

export default function ArtworkNewPage() {
  const navigate = useNavigate()
  const formId = useId()
  const descriptionId = useId()
  const formRef = useRef<HTMLFormElement>(null)
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState<Errors>({})
  const [failMessage, setFailMessage] = useState('')
  const [photo, setPhoto] = useState<UploadedFile | null>(null)
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [createdId, setCreatedId] = useState<number | null>(null) // 등록이 끝나면 작품 번호

  // 칸 하나의 값을 바꾸고, 그 칸의 빨간 안내를 지웁니다.
  function change<K extends keyof Form>(key: K, value: Form[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  // 빨간 안내를 보여 주고, 처음 틀린 칸으로 커서를 옮깁니다.
  function showErrors(next: Errors) {
    setErrors(next)
    const firstKey = Object.keys(emptyForm).find((key) => next[key as keyof Form])
    formRef.current?.querySelector<HTMLElement>(`[name="${firstKey}"]`)?.focus()
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setFailMessage('')

    const found = findErrors(form)
    if (Object.keys(found).length > 0 || !form.category) {
      showErrors(found)
      return
    }

    setSaving(true)
    try {
      const { artworkId } = await createArtwork({
        title: form.title.trim(),
        managementNumber: form.managementNumber.trim(),
        category: form.category,
        // 적지 않은 값은 보내지 않습니다.
        material: form.material ?? undefined,
        artist: form.artist.trim() || undefined,
        era: form.era.trim() || undefined,
        widthCm: form.widthCm.trim() ? Number(form.widthCm) : undefined,
        heightCm: form.heightCm.trim() ? Number(form.heightCm) : undefined,
        description: form.description.trim() || undefined,
        thumbnailFileId: photo?.fileId,
      })
      setCreatedId(artworkId)
    } catch (error) {
      console.error(error)
      const fieldErrors = readFieldErrors(error)
      if (Object.keys(fieldErrors).length > 0) showErrors(fieldErrors)
      else if (error instanceof ApiError && error.code === 'NO_WRITE_PERMISSION')
        setFailMessage('작품을 등록할 권한이 없습니다. 기관 관리자에게 문의해 주세요.')
      else setFailMessage('작품을 등록하지 못했습니다. 잠시 후 다시 시도해 주세요.')
    }
    setSaving(false)
  }

  // 글자 입력칸에 똑같이 들어가는 값
  const text = (key: 'title' | 'managementNumber' | 'artist' | 'era' | 'widthCm' | 'heightCm') => ({
    name: key,
    value: form[key],
    error: errors[key],
    onChange: (value: string) => change(key, value),
  })

  return (
    <div className="page">
      <PageTitle
        parent="작품"
        parentTo="/artworks"
        title="작품 등록"
        actions={
          <>
            <Link to="/artworks" className="btn btn--ghost">
              취소
            </Link>
            {/* form: 버튼이 입력칸 묶음 밖에 있어서, 어느 묶음을 보낼지 알려 줍니다. */}
            <button
              type="submit"
              form={formId}
              className="btn btn--primary"
              disabled={saving || uploading}
            >
              {saving ? '등록 중' : '등록'}
            </button>
          </>
        }
      />

      {failMessage && (
        <p role="alert" className="artwork-new__fail">
          {failMessage}
        </p>
      )}

      <div className="columns">
        <section className="panel">
          <div className="panel__head">
            <h2 className="panel__title">기본 정보</h2>
          </div>
          <form
            id={formId}
            ref={formRef}
            noValidate
            className="artwork-new__form"
            onSubmit={handleSubmit}
          >
            <TextField label="작품명" required {...text('title')} />
            <TextField label="소장품 번호" required {...text('managementNumber')} />
            <RadioField
              label="분류"
              name="category"
              required
              options={ARTWORK_CATEGORY_LABEL}
              value={form.category}
              error={errors.category}
              onChange={(value) => change('category', value)}
            />
            <RadioField
              label="바탕재"
              name="material"
              options={ARTWORK_MATERIAL_LABEL}
              value={form.material}
              error={errors.material}
              onChange={(value) => change('material', value)}
            />
            <TextField label="작가" {...text('artist')} />
            <TextField label="시대" {...text('era')} />
            <TextField label="가로 (cm)" inputMode="decimal" {...text('widthCm')} />
            <TextField label="세로 (cm)" inputMode="decimal" {...text('heightCm')} />
            <div className="field artwork-new__wide">
              <label htmlFor={descriptionId} className="field__label">
                설명
              </label>
              <textarea
                id={descriptionId}
                name="description"
                rows={4}
                className="text-input"
                aria-invalid={Boolean(errors.description)}
                aria-describedby={errors.description ? `${descriptionId}-error` : undefined}
                value={form.description}
                onChange={(event) => change('description', event.target.value)}
              />
              {errors.description && (
                <span id={`${descriptionId}-error`} className="field__error">
                  {errors.description}
                </span>
              )}
            </div>
          </form>
        </section>

        <PhotoUpload
          file={photo}
          uploading={uploading}
          onUploadingChange={setUploading}
          onUpload={setPhoto}
        />
      </div>

      {createdId !== null && form.category && (
        <Dialog
          title="작품 등록을 완료했습니다"
          // 이미 등록됐으므로, 닫으면 같은 내용을 또 등록하지 않게 상세 화면으로 갑니다.
          onCancel={() => navigate(`/artworks/${createdId}`)}
          actions={
            <>
              <Link to={`/artworks/${createdId}`} className="btn btn--secondary">
                작품 상세 보기
              </Link>
              <Link to={`/artworks/${createdId}/reports/new`} className="btn btn--primary">
                입고 리포트 작성
              </Link>
            </>
          }
        >
          <InfoList
            items={[
              ['작품명', form.title.trim()],
              ['소장품 번호', form.managementNumber.trim()],
              ['분류', ARTWORK_CATEGORY_LABEL[form.category]],
            ]}
          />
          <p>처음 상태를 남기려면 입고 리포트를 이어서 작성</p>
        </Dialog>
      )}
    </div>
  )
}

// 보내기 전에 화면에서 먼저 확인합니다.
function findErrors(form: Form): Errors {
  const errors: Errors = {}
  if (!form.title.trim()) errors.title = '작품명을 입력해 주세요.'
  if (!form.managementNumber.trim()) errors.managementNumber = '소장품 번호를 입력해 주세요.'
  if (!form.category) errors.category = '분류를 골라 주세요.'
  for (const key of ['widthCm', 'heightCm'] as const) {
    const value = form[key].trim()
    // 56 또는 56.1처럼 숫자와 소수점만
    if (value && !(/^\d+(\.\d+)?$/.test(value) && Number(value) > 0)) {
      errors[key] = '0보다 큰 숫자로 입력해 주세요.'
    }
  }
  return errors
}

// 서버가 알려 준 잘못된 칸을 찾습니다.
function readFieldErrors(error: unknown): Errors {
  if (!(error instanceof ApiError)) return {}
  if (error.code === 'DUPLICATE_MANAGEMENT_NUMBER') {
    return { managementNumber: '이미 등록된 소장품 번호입니다.' }
  }
  const known = error.fieldErrors.filter(({ field }) => field in emptyForm)
  return Object.fromEntries(known.map(({ field, message }) => [field, message]))
}
