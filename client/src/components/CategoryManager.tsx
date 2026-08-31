import { useState } from "react";
import type { Category, TransactionType } from "../types";

interface Props {
  categories: Category[];
  onCreate: (data: { name: string; type: TransactionType; color?: string }) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
  onClose: () => void;
}

const swatches = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#06b6d4", "#6366f1", "#8b5cf6", "#ec4899", "#64748b"];

export function CategoryManager({ categories, onCreate, onDelete, onClose }: Props) {
  const [type, setType] = useState<TransactionType>("EXPENSE");
  const [name, setName] = useState("");
  const [color, setColor] = useState(swatches[0]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim()) {
      setError("카테고리 이름을 입력해주세요.");
      return;
    }
    setSubmitting(true);
    try {
      await onCreate({ name: name.trim(), type, color });
      setName("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "카테고리를 추가하지 못했습니다.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    setError(null);
    setDeletingId(id);
    try {
      await onDelete(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "카테고리를 삭제하지 못했습니다.");
    } finally {
      setDeletingId(null);
    }
  };

  const expenseCategories = categories.filter((c) => c.type === "EXPENSE");
  const incomeCategories = categories.filter((c) => c.type === "INCOME");

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <h2>카테고리 관리</h2>
          <button type="button" className="modal__close" onClick={onClose} aria-label="닫기">
            ✕
          </button>
        </div>

        <form className="category-manager__form" onSubmit={handleSubmit}>
          <div className="transaction-form__type-toggle">
            <button type="button" className={type === "EXPENSE" ? "active" : ""} onClick={() => setType("EXPENSE")}>
              지출
            </button>
            <button type="button" className={type === "INCOME" ? "active" : ""} onClick={() => setType("INCOME")}>
              수입
            </button>
          </div>
          <div className="transaction-form__row">
            <input type="text" placeholder="카테고리 이름" value={name} onChange={(e) => setName(e.target.value)} />
            <div className="category-manager__swatches">
              {swatches.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`category-manager__swatch ${color === s ? "selected" : ""}`}
                  style={{ backgroundColor: s }}
                  onClick={() => setColor(s)}
                  aria-label={s}
                />
              ))}
            </div>
          </div>
          {error && <p className="transaction-form__error">{error}</p>}
          <button type="submit" className="transaction-form__submit" disabled={submitting}>
            {submitting ? "추가 중..." : "카테고리 추가"}
          </button>
        </form>

        <div className="category-manager__list">
          <h3>지출</h3>
          {expenseCategories.length === 0 && <p className="empty-state">지출 카테고리가 없습니다.</p>}
          <ul>
            {expenseCategories.map((c) => (
              <li key={c.id}>
                <span className="category-breakdown__bar" style={{ backgroundColor: c.color, width: 12, height: 12, borderRadius: "50%", display: "inline-block" }} />
                <span>{c.name}</span>
                <button type="button" onClick={() => handleDelete(c.id)} disabled={deletingId === c.id}>
                  {deletingId === c.id ? "삭제 중..." : "삭제"}
                </button>
              </li>
            ))}
          </ul>

          <h3>수입</h3>
          {incomeCategories.length === 0 && <p className="empty-state">수입 카테고리가 없습니다.</p>}
          <ul>
            {incomeCategories.map((c) => (
              <li key={c.id}>
                <span className="category-breakdown__bar" style={{ backgroundColor: c.color, width: 12, height: 12, borderRadius: "50%", display: "inline-block" }} />
                <span>{c.name}</span>
                <button type="button" onClick={() => handleDelete(c.id)} disabled={deletingId === c.id}>
                  {deletingId === c.id ? "삭제 중..." : "삭제"}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
