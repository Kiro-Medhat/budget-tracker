export interface Expense {
  id?: number;
  userId: number;
  amount: number;
  categoryId: number;
  date: string; // "2026-12-13"
  description: string;
  recurring?: boolean;
}

export interface Income {
  id?: number;
  userId: number;
  amount: number;
  source: string;
  date: string;
  description: string;
}

export interface Budget {
  id?: number;
  userId: number;
  month: string; // "2026-12"
  totalLimit: number;
}

export interface Category {
  id?: number;
  userId: number;
  name: string;
  type: 'income' | 'expense';
}

export interface Goal {
  id?: number;
  userId: number;
  title: string;
  targetAmount: number;
  savedAmount: number;
  deadline: string;
}
