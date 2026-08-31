import type { Transaction } from "../types";

const formatWon = (n: number) => `${n.toLocaleString("ko-KR")}원`;
const formatDate = (iso: string) => {
  const d = new Date(iso);
  return `${d.getMonth() + 1}/${d.getDate()}`;
};

interface Props {
  transactions: Transaction[];
  onEdit: (transaction: Transaction) => void;
  onDelete: (id: number) => void;
}

export function TransactionList({ transactions, onEdit, onDelete }: Props) {
  if (transactions.length === 0) {
    return <p className="empty-state">거래 내역이 없습니다.</p>;
  }

  return (
    <ul className="transaction-list">
      {transactions.map((t) => (
        <li key={t.id} className="transaction-list__row">
          <span className="transaction-list__date">{formatDate(t.date)}</span>
          <span className="transaction-list__badge" style={{ backgroundColor: t.category.color }}>
            {t.category.name}
          </span>
          <span className="transaction-list__memo">{t.memo}</span>
          <span className={`transaction-list__amount transaction-list__amount--${t.type.toLowerCase()}`}>
            {t.type === "EXPENSE" ? "-" : "+"}
            {formatWon(t.amount)}
          </span>
          <div className="transaction-list__actions">
            <button type="button" className="transaction-list__edit" onClick={() => onEdit(t)} aria-label="수정">
              ✎
            </button>
            <button type="button" className="transaction-list__delete" onClick={() => onDelete(t.id)} aria-label="삭제">
              ✕
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
