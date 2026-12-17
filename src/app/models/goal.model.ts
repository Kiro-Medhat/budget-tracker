export interface Goal {
  id?: string;
  userId: string | number;
  title: string;
  targetAmount: number;
  savedAmount: number;
  deadline: string;
}
