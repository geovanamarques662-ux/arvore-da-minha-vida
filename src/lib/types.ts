export interface Habit {
  id: string;
  label: string;
  points: number;
  icon: string;
  completed: boolean;
  category: 'health' | 'spirit' | 'mind' | 'body' | 'discipline';
}

export interface Meal {
  id: string;
  name: string;
  quantity: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  time: string;
  notes?: string;
}

export interface PhysicalGoals {
  currentWeight: number;
  targetWeight: number;
  dailyProteinGoal: number;
  weeklyWorkoutGoal: number;
  workoutsDoneThisWeek: number;
}

export interface FruitRecord {
  id: string;
  reason: string;
  earnedAt: string;
  emoji: string;
}

export interface AppState {
  points: number;
  treeStage: number;
  habits: Habit[];
  meals: Meal[];
  physicalGoals: PhysicalGoals;
  fruits: FruitRecord[];
  consecutiveDays: number;
  lastResetDate: string;
  streakStartDate: string;
  totalDaysCompleted: number;
}

export type TreeStage =
  | 'semente'
  | 'broto'
  | 'muda'
  | 'arvore-pequena'
  | 'arvore-jovem'
  | 'arvore-forte'
  | 'arvore-frondosa'
  | 'arvore-iluminada'
  | 'arvore-com-frutos'
  | 'arvore-exuberante';
