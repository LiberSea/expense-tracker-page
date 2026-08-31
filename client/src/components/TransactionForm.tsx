import { useState } from "react";
import type { Category, TransactionType } from "../types";

interface Props {
  categories: Category[];
  onSubmit: (data: { amount: number; type: TransactionType; date: string; memo?: string; categoryId: number }) => Promise<void>;
}

const today = () => new Date().toISOString().slice(0, 10);

export function TransactionForm({ categories, onSubmit }: Props) {
  const [type, setType] = useState<TransactionType>("EXPENSE");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(today());
  const [memo, setMemo] = useState("");
  const [categoryId, setCategoryId] = useState<number | "">("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filteredCategories = categories.filter((c) => c.type === type);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const amountNum = Number(amount);
    if (!amountNum || amountNum <= 0) {
      setError("금액을 올바르게 입력해주세요.");
      return;
    }
    if (!categoryId) {
      setError("카테고리를 선택해주세요.");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        amount: amountNum,
        type,
        date: new Date(date).toISOString(),
        memo: memo.trim() || undefined,
        categoryId: Number(categoryId),
      });
      setAmount("");
      setMemo("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "등록에 실패했습니다.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="transaction-form" onSubmit={handleSubmit}>
      <div className="transaction-form__type-toggle">
        <button
          type="button"
          className={type === "EXPENSE" ? "active" : ""}
          onClick={() => {
            setType("EXPENSE");
            setCategoryId("");
          }}
        >
          지출
        </button>
        <button
          type="button"
          className={type === "INCOME" ? "active" : ""}
          onClick={() => {
            setType("INCOME");
            setCategoryId("");
          }}
        >
          수입
        </button>
      </div>

      <div className="transaction-form__row">
        <input
          type="number"
          placeholder="금액"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          min={1}
        />
        <select value={categoryId} onChange={(e) => setCategoryId(e.target.value ? Number(e.target.value) : "")}>
          <option value="">카테고리 선택</option>
          {filteredCategories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="transaction-form__row">
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <input type="text" placeholder="메모 (선택)" value={memo} onChange={(e) => setMemo(e.target.value)} />
      </div>

      {error && <p className="transaction-form__error">{error}</p>}

      <button type="submit" className="transaction-form__submit" disabled={submitting}>
        {submitting ? "등록 중..." : "등록"}
      </button>
    </form>
  );
}
