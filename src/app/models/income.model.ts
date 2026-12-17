export interface Income {
  id?: number;
  userId?: string | number;
  amount: number;
  source: string;
  date: string;
  description: string;
}