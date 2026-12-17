export interface Expense {
    id?: string;
    userId?: number;
    amount: number;
    categoryId: number;
    date: string;
    description: string;
    recurring?: boolean;
}