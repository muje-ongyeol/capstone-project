// 데이터를 불러오지 못했을 때의 안내와 '다시 시도' 버튼
interface LoadErrorProps {
  message: string
  onRetry: () => void
}

export default function LoadError({ message, onRetry }: LoadErrorProps) {
  return (
    <div role="alert">
      <p>{message}</p>
      <button type="button" className="btn btn--secondary" onClick={onRetry}>
        다시 시도
      </button>
    </div>
  )
}
