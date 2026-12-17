export interface Expense {
  id?: number;
  userId: string | number;
  amount: number;
  categoryId: number;
  date: string;
  description: string;
  recurring?: boolean;
}

export interface Income {
  id?: number;
  userId: string | number;
  amount: number;
  source: string;
  date: string;
  description: string;
}

export interface Budget {
  id?: number;
  userId: string | number;
  month: string;
  totalLimit: number;
}

export interface Category {
  id?: number;
  userId: string | number;
  name: string;
  type: 'income' | 'expense';
}

export interface Goal {
  id?: number;
  userId: string | number;
  title: string;
  targetAmount: number;
  savedAmount: number;
  deadline: string;
}
