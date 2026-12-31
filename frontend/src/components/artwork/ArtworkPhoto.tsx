// 작품 사진: 검은 바탕 가운데에 자르지 않고 원본 비율로 보여 줍니다.
import { useState } from 'react'
import type { ArtworkSummary } from '../../types/artwork.ts'
import './ArtworkPhoto.css'

// 사진이 없을 때 그리는 회색 칸의 최대 크기 (px)
const EMPTY_MAX_WIDTH = 300
const EMPTY_MAX_HEIGHT = 380

export default function ArtworkPhoto({ artwork }: { artwork: ArtworkSummary }) {
  const { image, title, widthCm, heightCm } = artwork
  const [brokenUrl, setBrokenUrl] = useState('') // 불러오지 못한 사진 주소
  // 사진이 없으면 작품의 실제 비율로 회색 칸을 그립니다.
  const scale = Math.min(EMPTY_MAX_WIDTH / widthCm, EMPTY_MAX_HEIGHT / heightCm)

  return (
    <div className="artwork-photo">
      {image && image.url !== brokenUrl ? (
        // key: 다른 작품을 고르면 이전 사진이 잠깐 남지 않게 새로 그립니다.
        <img
          key={image.url}
          src={image.url}
          alt={`${title} 정면`}
          width={image.width}
          height={image.height}
          onError={() => setBrokenUrl(image.url)}
        />
      ) : (
        <div
          className="artwork-photo__empty"
          style={{ width: Math.round(widthCm * scale), height: Math.round(heightCm * scale) }}
        >
          {image ? '사진을 불러오지 못함' : '사진 없음'}
        </div>
      )}
    </div>
  )
}
