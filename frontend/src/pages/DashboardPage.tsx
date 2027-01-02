// 02 대시보드
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { getDashboard } from '../api/dashboard.ts'
import { getUser } from '../auth/session.ts'
import DashboardMemo from '../components/dashboard/DashboardMemo.tsx'
import PageTitle from '../components/layout/PageTitle.tsx'
import Table, { type Column } from '../components/Table.tsx'
import { useLoad } from '../hooks/useLoad.ts'
import type {
  DashboardResponse,
  LoanRequest,
  LoanSummary,
  PendingLoan,
} from '../types/dashboard.ts'
import { formatDate, formatDaysLeft, formatPeriod, formatRecentDate } from '../utils/date.ts'
import { getLoanTaskPath, LOAN_ACTION_LABEL } from '../utils/loanTask.ts'
import './DashboardPage.css'

export default function DashboardPage() {
  const { data, failed, retry } = useLoad(getDashboard)

  return (
    <>
      <PageTitle parent={getUser()?.institution} title="대시보드" />
      {data ? (
        <DashboardContent data={data} />
      ) : failed ? (
        <div role="alert">
          <p>대시보드를 불러오지 못했습니다.</p>
          <button type="button" className="btn btn--secondary" onClick={retry}>
            다시 시도
          </button>
        </div>
      ) : (
        <p role="status">불러오는 중입니다.</p>
      )}
    </>
  )
}

// 여러 표에 똑같이 들어가는 칸
const loanColumns: Column<LoanSummary>[] = [
  { header: '작품', width: '16%', render: (loan) => loan.artworkTitle },
  { header: '대여처', width: '12%', render: (loan) => loan.borrower },
  {
    header: '대여 기간',
    width: '22%',
    render: (loan) => formatPeriod(loan.startDate, loan.endDate),
  },
]

function taskColumns(taskHeader: string): Column<PendingLoan>[] {
  return [
    ...loanColumns,
    {
      header: taskHeader,
      width: '15%',
      render: ({ task }) => (
        <Link to={getLoanTaskPath(task)} className="dashboard__task">
          {LOAN_ACTION_LABEL[task.action]}
        </Link>
      ),
    },
    {
      header: '참고',
      width: '24%',
      render: (loan) => <span className="dashboard__note">{loan.note}</span>,
    },
  ]
}

function DashboardContent({ data }: { data: DashboardResponse }) {
  const { today } = data

  const requestColumns: Column<LoanRequest>[] = [
    { header: '작품', width: '16%', render: (item) => item.artworkTitle },
    { header: '요청 기관', width: '12%', render: (item) => item.requester },
    {
      header: '희망 기간',
      width: '22%',
      render: (item) => formatPeriod(item.startDate, item.endDate),
    },
    {
      header: '일정',
      width: '39%',
      render: (item) =>
        item.available ? '일정 가능' : <span className="dashboard__conflict">일정 충돌</span>,
    },
    {
      header: '요청일',
      width: '11%',
      align: 'right',
      render: (item) => formatRecentDate(item.requestedAt, today),
    },
  ]

  return (
    <>
      <DashboardMemo initialTodos={data.todos} initialNotices={data.notices} today={today} />

      <Section title="반출 준비 중">
        <Table
          label="반출 준비 중"
          columns={[
            ...taskColumns('다음 할 일'),
            {
              header: '반출까지',
              width: '11%',
              align: 'right',
              render: (loan) => formatDaysLeft(today, loan.startDate),
            },
          ]}
          rows={data.preparing}
          getKey={(loan) => loan.loanId}
          emptyText="반출을 준비 중인 작품이 없습니다."
        />
      </Section>

      <Section title="반납 후 확인">
        <Table
          label="반납 후 확인"
          columns={[
            ...taskColumns('확인할 것'),
            {
              header: '반납일',
              width: '11%',
              align: 'right',
              render: (loan) => formatDate(loan.returnedAt),
            },
          ]}
          rows={data.returned}
          getKey={(loan) => loan.loanId}
          emptyText="확인할 작품이 없습니다."
        />
      </Section>

      <Section title="새 대여 요청">
        <Table
          label="새 대여 요청"
          columns={requestColumns}
          rows={data.requests}
          getKey={(item) => item.requestId}
          emptyText="새 대여 요청이 없습니다."
        />
        <Link to="/loans/new" className="btn btn--secondary btn--wide dashboard__more">
          대여 등록
        </Link>
      </Section>

      <Section title="대여 중">
        <Table
          label="대여 중"
          columns={[
            ...loanColumns,
            {
              header: '반납까지',
              width: '50%',
              align: 'right',
              render: (loan) => formatDaysLeft(today, loan.endDate),
            },
          ]}
          rows={data.onLoan}
          getKey={(loan) => loan.loanId}
          emptyText="대여 중인 작품이 없습니다."
        />
        <Link to="/loans" className="btn btn--secondary btn--wide dashboard__more">
          모든 대여
        </Link>
      </Section>
    </>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="dashboard__section">
      <h2>{title}</h2>
      {children}
    </section>
  )
}
