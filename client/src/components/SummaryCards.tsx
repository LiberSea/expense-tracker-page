import type { MonthlySummary } from "../types";

const formatWon = (n: number) => `${n.toLocaleString("ko-KR")}원`;

export function SummaryCards({ summary }: { summary: MonthlySummary }) {
  return (
    <div className="summary-cards">
      <div className="summary-card summary-card--income">
        <span className="summary-card__label">수입</span>
        <span className="summary-card__value">{formatWon(summary.totalIncome)}</span>
      </div>
      <div className="summary-card summary-card--expense">
        <span className="summary-card__label">지출</span>
        <span className="summary-card__value">{formatWon(summary.totalExpense)}</span>
      </div>
      <div className="summary-card summary-card--balance">
        <span className="summary-card__label">잔액</span>
        <span className="summary-card__value">{formatWon(summary.balance)}</span>
      </div>
    </div>
  );
}
