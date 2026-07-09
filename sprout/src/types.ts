export type MealKey = 'breakfast' | 'lunch' | 'dinner' | 'snacks'

export interface Portion {
  name: string
  grams: number
}

/** Nutrition values are per 100 g / 100 ml. */
export interface Food {
  id: string
  name: string
  brand?: string
  emoji: string
  kcal: number
  carbs: number
  protein: number
  fat: number
  fiber?: number
  sugar?: number
  satFat?: number
  salt?: number
  portions: Portion[]
  /** index into portions used when quick-adding, or -1 for plain gram/ml */
  defaultPortion: number
  /** default count for the default portion (or grams when defaultPortion is -1) */
  defaultAmount: number
  liquid?: boolean
  isMeal?: boolean
  custom?: boolean
}

export interface DiaryEntry {
  id: string
  foodId: string
  /** total grams/ml consumed */
  grams: number
  /** portion label at time of logging, '' when plain gram/ml */
  portionName: string
  /** number of portions (or grams when portionName is '') */
  count: number
}

export interface Workout {
  id: string
  activity: string
  minutes: number
  kcal: number
}

export interface DayLog {
  meals: Record<MealKey, DiaryEntry[]>
  workouts: Workout[]
}

export interface GroceryItem {
  id: string
  name: string
  checked: boolean
}

export interface Settings {
  name: string
  calorieGoal: number
  carbsGoal: number
  proteinGoal: number
  fatGoal: number
  tipHiddenOn?: string
}

export interface AppState {
  settings: Settings
  customFoods: Food[]
  favorites: string[]
  recents: string[]
  diary: Record<string, DayLog>
  groceries: GroceryItem[]
}

export const MEALS: { key: MealKey; label: string; emoji: string }[] = [
  { key: 'breakfast', label: 'Breakfast', emoji: '🌅' },
  { key: 'lunch', label: 'Lunch', emoji: '🥪' },
  { key: 'dinner', label: 'Dinner', emoji: '🍽️' },
  { key: 'snacks', label: 'Snacks', emoji: '🍿' },
]
