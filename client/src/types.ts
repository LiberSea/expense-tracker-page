export type TransactionType = "INCOME" | "EXPENSE";

export interface AuthUser {
  id: number;
  email: string;
}

export interface Category {
  id: number;
  name: string;
  type: TransactionType;
  color: string;
}

export interface Transaction {
  id: number;
  amount: number;
  type: TransactionType;
  date: string;
  memo: string | null;
  categoryId: number;
  category: Category;
}

export interface MonthlySummary {
  year: number;
  month: number;
  totalIncome: number;
  totalExpense: number;
  balance: number;
  byCategory: {
    categoryId: number;
    name: string;
    color: string;
    type: TransactionType;
    total: number;
  }[];
}
