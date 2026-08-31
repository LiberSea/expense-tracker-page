import type { MonthlySummary } from "../types";

const formatWon = (n: number) => `${n.toLocaleString("ko-KR")}원`;

export function CategoryBreakdown({ summary }: { summary: MonthlySummary }) {
  const expenseItems = summary.byCategory.filter((c) => c.type === "EXPENSE");
  const maxTotal = Math.max(1, ...expenseItems.map((c) => c.total));

  if (expenseItems.length === 0) {
    return <p className="empty-state">이번 달 지출 내역이 없습니다.</p>;
  }

  return (
    <ul className="category-breakdown">
      {expenseItems.map((c) => (
        <li key={c.categoryId} className="category-breakdown__row">
          <span className="category-breakdown__name">{c.name}</span>
          <div className="category-breakdown__bar-track">
            <div
              className="category-breakdown__bar"
              style={{ width: `${(c.total / maxTotal) * 100}%`, backgroundColor: c.color }}
            />
          </div>
          <span className="category-breakdown__value">{formatWon(c.total)}</span>
        </li>
      ))}
    </ul>
  );
}
