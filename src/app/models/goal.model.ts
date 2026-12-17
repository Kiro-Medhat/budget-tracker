export interface Goal {
  id?: string;
  userId: number | string;
  title: string;
  targetAmount: number;
  savedAmount: number;
  deadline: string;
}
