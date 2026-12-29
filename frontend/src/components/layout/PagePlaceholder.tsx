// 아직 만들지 않은 화면에 임시로 보여 주는 안내
interface PagePlaceholderProps {
  title: string
  description: string
  plans: string[] // 이 화면에 앞으로 만들 기능
}

export default function PagePlaceholder({ title, description, plans }: PagePlaceholderProps) {
  return (
    <section>
      <h1 className="text-title font-bold">{title}</h1>
      <p className="mt-2 text-muted">{description}</p>

      <div className="mt-8 rounded-lg border border-dashed border-border p-6">
        <p className="font-semibold">준비 중인 화면입니다</p>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-muted">
          {plans.map((plan) => (
            <li key={plan}>{plan}</li>
          ))}
        </ul>
      </div>
    </section>
  )
}
