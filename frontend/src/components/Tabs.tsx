// 개수가 붙은 탭. 누르면 아래 목록을 걸러 봅니다. (예: 전체 128 / 보관 중 122 / 대여 중 6)
import './Tabs.css'

export interface Tab<T> {
  value: T
  label: string
  count: number
}

interface TabsProps<T> {
  label: string // 화면을 읽어 주는 프로그램이 읽는 이름
  tabs: Tab<T>[]
  selected: T
  onSelect: (value: T) => void
}

export default function Tabs<T>({ label, tabs, selected, onSelect }: TabsProps<T>) {
  return (
    <div role="group" aria-label={label} className="tabs">
      {tabs.map((tab) => (
        <button
          key={tab.label}
          type="button"
          aria-pressed={tab.value === selected}
          onClick={() => onSelect(tab.value)}
        >
          {tab.label} <span className="tabs__count">{tab.count}</span>
        </button>
      ))}
    </div>
  )
}
