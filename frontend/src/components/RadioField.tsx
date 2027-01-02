// 여러 개 중 하나를 고르는 칸
import { useId } from 'react'

interface RadioFieldProps<T extends string> {
  label: string
  name: string
  options: Record<T, string> // 코드와 화면에 보일 이름. 예: { PAINTING: '회화' }
  value: T | null // 아직 고르지 않았으면 null
  onChange: (value: T) => void
  required?: boolean
  error?: string
}

export default function RadioField<T extends string>({
  label,
  name,
  options,
  value,
  onChange,
  required,
  error,
}: RadioFieldProps<T>) {
  const errorId = useId()

  return (
    <fieldset className="field" aria-describedby={error ? errorId : undefined}>
      <legend className="field__label">
        {label}
        {required && <span className="field__required">필수</span>}
      </legend>
      <div className="field__options">
        {(Object.keys(options) as T[]).map((option) => (
          <label key={option}>
            <input
              type="radio"
              name={name}
              checked={option === value}
              onChange={() => onChange(option)}
            />
            {options[option]}
          </label>
        ))}
      </div>
      {error && (
        <span id={errorId} className="field__error">
          {error}
        </span>
      )}
    </fieldset>
  )
}
