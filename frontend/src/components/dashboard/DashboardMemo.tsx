// 대시보드 위쪽 메모장: 왼쪽은 할 일, 오른쪽은 알림
// TODO: 저장하는 API가 없어서, 체크하거나 적은 내용은 새로고침하면 처음으로 돌아갑니다.
import { useState } from 'react'
import { Link } from 'react-router'
import type { Notice, Todo } from '../../types/dashboard.ts'
import { formatRecentDate } from '../../utils/date.ts'
import { getLoanTaskPath } from '../../utils/loanTask.ts'
import './DashboardMemo.css'

interface DashboardMemoProps {
  initialTodos: Todo[]
  initialNotices: Notice[]
  today: string
}

export default function DashboardMemo({ initialTodos, initialNotices, today }: DashboardMemoProps) {
  const [todos, setTodos] = useState(initialTodos)
  const [notices, setNotices] = useState(initialNotices)
  const [draft, setDraft] = useState('')

  function addTodo() {
    const label = draft.trim()
    if (!label) return
    setTodos([{ id: `todo-${Date.now()}`, label, task: null, done: false }, ...todos])
    setDraft('')
  }

  function toggleTodo(id: string) {
    setTodos(todos.map((todo) => (todo.id === id ? { ...todo, done: !todo.done } : todo)))
  }

  function readNotice(id: string) {
    setNotices(notices.map((notice) => (notice.id === id ? { ...notice, read: true } : notice)))
  }

  return (
    <section aria-label="메모장" className="memo">
      <div className="memo__column">
        <h2>할 일 {todos.filter((todo) => !todo.done).length}</h2>
        <div className="memo__body">
          <ul>
            {todos.length === 0 && <li className="memo__empty">할 일이 없습니다.</li>}
            {todos.map((todo) => (
              <li key={todo.id} className={todo.done ? 'memo__todo memo__todo--done' : 'memo__todo'}>
                <input
                  type="checkbox"
                  aria-label={todo.label}
                  checked={todo.done}
                  onChange={() => toggleTodo(todo.id)}
                />
                {todo.task ? (
                  <Link to={getLoanTaskPath(todo.task)}>{todo.label}</Link>
                ) : (
                  <span>{todo.label}</span>
                )}
              </li>
            ))}
          </ul>
          <div className="memo__add">
            <input
              aria-label="할 일 적기"
              placeholder="할 일 적기"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                // isComposing: 한글을 조합하는 중에 누른 Enter는 무시합니다. (두 번 추가되는 것 방지)
                if (event.key === 'Enter' && !event.nativeEvent.isComposing) addTodo()
              }}
            />
            <button type="button" onClick={addTodo}>
              추가
            </button>
          </div>
        </div>
      </div>

      <div className="memo__column">
        <h2>알림 {notices.filter((notice) => !notice.read).length}</h2>
        <div className="memo__body">
          <ul>
            {notices.length === 0 && <li className="memo__empty">알림이 없습니다.</li>}
            {notices.map((notice) => (
              <li key={notice.id}>
                {/* 누르면 읽은 알림으로 바뀝니다. */}
                <button
                  type="button"
                  className={notice.read ? 'memo__notice memo__notice--read' : 'memo__notice'}
                  onClick={() => readNotice(notice.id)}
                >
                  <span>{notice.label}</span>
                  <span className="memo__date">{formatRecentDate(notice.date, today)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
