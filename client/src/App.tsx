import { useCallback, useEffect, useState } from "react";
import "./App.css";
import { api } from "./api/client";
import { CategoryBreakdown } from "./components/CategoryBreakdown";
import { MonthSelector } from "./components/MonthSelector";
import { SummaryCards } from "./components/SummaryCards";
import { TransactionForm } from "./components/TransactionForm";
import { TransactionList } from "./components/TransactionList";
import type { Category, MonthlySummary, Transaction } from "./types";

function monthRangeIso(year: number, month: number) {
  const from = new Date(Date.UTC(year, month - 1, 1)).toISOString();
  const to = new Date(Date.UTC(year, month, 1)).toISOString();
  return { from, to };
}

function App() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [summary, setSummary] = useState<MonthlySummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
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
      setError(err instanceof Error ? err.message : "데이터를 불러오지 못했습니다.");
    } finally {
      setLoading(false);
    }
  }, [year, month]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (data: Parameters<typeof api.createTransaction>[0]) => {
    await api.createTransaction(data);
    await load();
  };

  const handleDelete = async (id: number) => {
    await api.deleteTransaction(id);
    await load();
  };

  return (
    <div className="app">
      <header className="app__header">
        <h1>가계부</h1>
        <MonthSelector
          year={year}
          month={month}
          onChange={(y, m) => {
            setYear(y);
            setMonth(m);
          }}
        />
      </header>

      {error && <p className="app__error">{error}</p>}

      {loading && !summary ? (
        <p className="empty-state">불러오는 중...</p>
      ) : (
        summary && <SummaryCards summary={summary} />
      )}

      <div className="app__grid">
        <section className="app__panel">
          <h2>거래 추가</h2>
          <TransactionForm categories={categories} onSubmit={handleCreate} />
        </section>

        <section className="app__panel">
          <h2>카테고리별 지출</h2>
          {summary && <CategoryBreakdown summary={summary} />}
        </section>
      </div>

      <section className="app__panel">
        <h2>거래 내역</h2>
        <TransactionList transactions={transactions} onDelete={handleDelete} />
      </section>
    </div>
  );
}

export default App;
