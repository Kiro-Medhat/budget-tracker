export interface Goal {
  id?: string;
  userId: number;
  title: string;
  targetAmount: number;
  savedAmount: number;
  deadline: string;
}
