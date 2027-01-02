// 화면 가운데에 뜨는 창. 뒤쪽은 어두워지고 누를 수 없습니다.
import { useEffect, useId, useRef, type ReactNode } from 'react'
import './Dialog.css'

interface DialogProps {
  title: string
  children: ReactNode
  actions: ReactNode // 아래 오른쪽에 놓을 버튼
  onCancel: () => void // Esc 키를 눌렀을 때
}

// 화면에 그려지면 바로 열립니다. 닫으려면 그리지 않으면 됩니다.
export default function Dialog({ title, children, actions, onCancel }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  // showModal: 창 밖으로 키보드 이동이 나가지 않게 브라우저가 막아 줍니다.
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        onCancel()
      }}
    >
      <h2 id={titleId}>{title}</h2>
      {children}
      <div className="dialog__actions">{actions}</div>
    </dialog>
  )
}
