export interface Expense {
    id?: string;
    userId?: string | number;
    amount: number;
    categoryId: number;
    date: string;
    description: string;
    recurring?: boolean;
}