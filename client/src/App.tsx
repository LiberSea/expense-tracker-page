import { useCallback, useEffect, useState } from "react";
import "./App.css";
import { api, clearToken, getToken, UnauthorizedError } from "./api/client";
import { AuthForm } from "./components/AuthForm";
import { CategoryBreakdown } from "./components/CategoryBreakdown";
import { CategoryManager } from "./components/CategoryManager";
import { MonthSelector } from "./components/MonthSelector";
import { SummaryCards } from "./components/SummaryCards";
import { TransactionForm } from "./components/TransactionForm";
import { TransactionList } from "./components/TransactionList";
import type { AuthUser, Category, MonthlySummary, Transaction } from "./types";

function monthRangeIso(year: number, month: number) {
  const from = new Date(Date.UTC(year, month - 1, 1)).toISOString();
  const to = new Date(Date.UTC(year, month, 1)).toISOString();
  return { from, to };
}

function App() {
  const now = new Date();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [summary, setSummary] = useState<MonthlySummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCategoryManager, setShowCategoryManager] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  useEffect(() => {
    if (!getToken()) {
      setAuthChecked(true);
      return;
    }
    api
      .me()
      .then(setUser)
      .catch(() => clearToken())
      .finally(() => setAuthChecked(true));
  }, []);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const { from, to } = monthRangeIso(year, month);
      const [cats, txs, sum] = await Promise.all([
        api.getCategories(),
        api.getTransactions({ from, to }),
        api.getMonthlySummary(year, month),
      ]);
      setCategories(cats);
      setTransactions(txs);
      setSummary(sum);
    } catch (err) {
      if (err instanceof UnauthorizedError) {
        setUser(null);
        return;
      }
      setError(err instanceof Error ? err.message : "데이터를 불러오지 못했습니다.");
    } finally {
      setLoading(false);
    }
  }, [year, month, user]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (data: Parameters<typeof api.createTransaction>[0]) => {
    await api.createTransaction(data);
    await load();
  };

  const handleUpdate = async (id: number, data: Parameters<typeof api.updateTransaction>[1]) => {
    await api.updateTransaction(id, data);
    setEditingTransaction(null);
    await load();
  };

  const handleDelete = async (id: number) => {
    await api.deleteTransaction(id);
    if (editingTransaction?.id === id) setEditingTransaction(null);
    await load();
  };

  const handleLogout = () => {
    clearToken();
    setUser(null);
  };

  const handleCreateCategory = async (data: Parameters<typeof api.createCategory>[0]) => {
    await api.createCategory(data);
    await load();
  };

  const handleDeleteCategory = async (id: number) => {
    await api.deleteCategory(id);
    await load();
  };

  if (!authChecked) {
    return null;
  }

  if (!user) {
    return <AuthForm onAuthenticated={setUser} />;
  }

  return (
    <div className="app">
      <header className="app__header">
        <h1>가계부</h1>
        <div className="app__header-controls">
          <MonthSelector
            year={year}
            month={month}
            onChange={(y, m) => {
              setYear(y);
              setMonth(m);
            }}
          />
          <span className="app__user">{user.email}</span>
          <button type="button" className="app__logout" onClick={() => setShowCategoryManager(true)}>
            카테고리 관리
          </button>
          <button type="button" className="app__logout" onClick={handleLogout}>
            로그아웃
          </button>
        </div>
      </header>

      {showCategoryManager && (
        <CategoryManager
          categories={categories}
          onCreate={handleCreateCategory}
          onDelete={handleDeleteCategory}
          onClose={() => setShowCategoryManager(false)}
        />
      )}

      {error && <p className="app__error">{error}</p>}

      {loading && !summary ? (
        <p className="empty-state">불러오는 중...</p>
      ) : (
        summary && <SummaryCards summary={summary} />
      )}

      <div className="app__grid">
        <section className="app__panel">
          <h2>{editingTransaction ? "거래 수정" : "거래 추가"}</h2>
          <TransactionForm
            categories={categories}
            editingTransaction={editingTransaction}
            onSubmit={handleCreate}
            onUpdate={handleUpdate}
            onCancelEdit={() => setEditingTransaction(null)}
          />
        </section>

        <section className="app__panel">
          <h2>카테고리별 지출</h2>
          {summary && <CategoryBreakdown summary={summary} />}
        </section>
      </div>

      <section className="app__panel">
        <h2>거래 내역</h2>
        <TransactionList transactions={transactions} onEdit={setEditingTransaction} onDelete={handleDelete} />
      </section>
    </div>
  );
}

export default App;
