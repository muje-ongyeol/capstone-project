// 이름표가 붙은 입력칸. 잘못 입력하면 아래에 빨간 안내가 나옵니다.
import { useId } from 'react'

interface TextFieldProps {
  label: string
  name: string
  value: string
  onChange: (value: string) => void
  required?: boolean
  error?: string
  inputMode?: 'decimal'
}

export default function TextField({
  label,
  name,
  value,
  onChange,
  required,
  error,
  inputMode,
}: TextFieldProps) {
  const id = useId()

  return (
    <div className="field">
      <label htmlFor={id} className="field__label">
        {label}
        {required && <span className="field__required">필수</span>}
      </label>
      <input
        id={id}
        type="text"
        name={name}
        className="text-input"
        inputMode={inputMode}
        aria-required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {error && (
        <span id={`${id}-error`} className="field__error">
          {error}
        </span>
      )}
    </div>
  )
}
