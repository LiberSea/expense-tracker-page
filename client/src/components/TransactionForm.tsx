import { useEffect, useState } from "react";
import type { Category, Transaction, TransactionType } from "../types";

interface Props {
  categories: Category[];
  editingTransaction: Transaction | null;
  onSubmit: (data: { amount: number; type: TransactionType; date: string; memo?: string; categoryId: number }) => Promise<void>;
  onUpdate: (id: number, data: { amount: number; type: TransactionType; date: string; memo?: string; categoryId: number }) => Promise<void>;
  onCancelEdit: () => void;
}

const today = () => new Date().toISOString().slice(0, 10);

export function TransactionForm({ categories, editingTransaction, onSubmit, onUpdate, onCancelEdit }: Props) {
  const [type, setType] = useState<TransactionType>("EXPENSE");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(today());
  const [memo, setMemo] = useState("");
  const [categoryId, setCategoryId] = useState<number | "">("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (editingTransaction) {
      setType(editingTransaction.type);
      setAmount(String(editingTransaction.amount));
      setDate(editingTransaction.date.slice(0, 10));
      setMemo(editingTransaction.memo ?? "");
      setCategoryId(editingTransaction.categoryId);
    } else {
      setType("EXPENSE");
      setAmount("");
      setDate(today());
      setMemo("");
      setCategoryId("");
    }
    setError(null);
  }, [editingTransaction]);

  const filteredCategories = categories.filter((c) => c.type === type);
  const isEditing = Boolean(editingTransaction);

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

    const payload = {
      amount: amountNum,
      type,
      date: new Date(date).toISOString(),
      memo: memo.trim() || undefined,
      categoryId: Number(categoryId),
    };

    setSubmitting(true);
    try {
      if (editingTransaction) {
        await onUpdate(editingTransaction.id, payload);
      } else {
        await onSubmit(payload);
        setAmount("");
        setMemo("");
      }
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

      <div className="transaction-form__actions">
        <button type="submit" className="transaction-form__submit" disabled={submitting}>
          {submitting ? "저장 중..." : isEditing ? "수정 저장" : "등록"}
        </button>
        {isEditing && (
          <button type="button" className="transaction-form__cancel" onClick={onCancelEdit}>
            취소
          </button>
        )}
      </div>
    </form>
  );
}
