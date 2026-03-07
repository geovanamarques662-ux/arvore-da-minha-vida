import { AppState, Habit, Meal, PhysicalGoals } from './types';
import { DEFAULT_HABITS } from './habits-data';

const STORAGE_KEY = 'arvore-da-minha-vida-v1';

const DEFAULT_STATE: AppState = {
  points: 0,
  treeStage: 0,
  habits: DEFAULT_HABITS,
  meals: [],
  physicalGoals: {
    currentWeight: 0,
    targetWeight: 0,
    dailyProteinGoal: 120,
    weeklyWorkoutGoal: 4,
    workoutsDoneThisWeek: 0,
  },
  fruits: [],
  consecutiveDays: 0,
  lastResetDate: new Date().toDateString(),
  streakStartDate: new Date().toISOString(),
  totalDaysCompleted: 0,
};

export function loadState(): AppState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as AppState;
    // merge new default habits if any were added
    const existingIds = new Set(parsed.habits.map((h) => h.id));
    const newHabits = DEFAULT_HABITS.filter((h) => !existingIds.has(h.id));
    return { ...DEFAULT_STATE, ...parsed, habits: [...parsed.habits, ...newHabits] };
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveState(state: AppState): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function resetDailyHabits(state: AppState): AppState {
  const todayDone = state.habits.every((h) => h.completed);
  const newConsecutive = todayDone ? state.consecutiveDays + 1 : 0;
  const newTotal = todayDone ? state.totalDaysCompleted + 1 : state.totalDaysCompleted;
  return {
    ...state,
    habits: state.habits.map((h) => ({ ...h, completed: false })),
    meals: [],
    consecutiveDays: newConsecutive,
    totalDaysCompleted: newTotal,
    lastResetDate: new Date().toDateString(),
  };
}
