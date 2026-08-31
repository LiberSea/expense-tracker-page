import type { Category, MonthlySummary, Transaction, TransactionType } from "../types";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ? JSON.stringify(body.error) : `요청 실패 (${res.status})`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  getCategories: () => request<Category[]>("/categories"),
  createCategory: (data: { name: string; type: TransactionType; color?: string }) =>
    request<Category>("/categories", { method: "POST", body: JSON.stringify(data) }),
  deleteCategory: (id: number) => request<void>(`/categories/${id}`, { method: "DELETE" }),

  getTransactions: (params?: { from?: string; to?: string }) => {
    const qs = new URLSearchParams();
    if (params?.from) qs.set("from", params.from);
    if (params?.to) qs.set("to", params.to);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return request<Transaction[]>(`/transactions${suffix}`);
  },
  createTransaction: (data: {
    amount: number;
    type: TransactionType;
    date: string;
    memo?: string;
    categoryId: number;
  }) => request<Transaction>("/transactions", { method: "POST", body: JSON.stringify(data) }),
  deleteTransaction: (id: number) => request<void>(`/transactions/${id}`, { method: "DELETE" }),

  getMonthlySummary: (year: number, month: number) =>
    request<MonthlySummary>(`/summary/monthly?year=${year}&month=${month}`),
};
