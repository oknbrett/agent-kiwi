import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { AppState, DayLog, DiaryEntry, Food, GroceryItem, MealKey, Settings, Workout } from './types'
import { SEED_FOODS } from './data'
import { uid } from './utils'

const STORAGE_KEY = 'sprout-state-v1'

const DEFAULT_SETTINGS: Settings = {
  name: 'there',
  calorieGoal: 2504,
  carbsGoal: 375,
  proteinGoal: 125,
  fatGoal: 55,
}

function emptyDay(): DayLog {
  return { meals: { breakfast: [], lunch: [], dinner: [], snacks: [] }, workouts: [] }
}

function initialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as AppState
      return { ...defaultState(), ...parsed, settings: { ...DEFAULT_SETTINGS, ...parsed.settings } }
    }
  } catch {
    // corrupted storage — start fresh
  }
  return defaultState()
}

function defaultState(): AppState {
  return {
    settings: DEFAULT_SETTINGS,
    customFoods: [],
    favorites: ['coconut-groove', 'banana-aldi'],
    recents: ['coconut-groove', 'pannenkoeken-jan', 'bavarois-vlaai', 'ah-pannenkoeken', 'ah-protein-vanille', 'volle-melk', 'banana-aldi', 'bananen-ah', 'stroopwafels'],
    diary: {},
    groceries: [
      { id: uid(), name: 'Kwark 500g', checked: false },
      { id: uid(), name: 'Bananen', checked: false },
      { id: uid(), name: 'Havermout', checked: true },
    ],
  }
}

export interface Store {
  state: AppState
  foods: Food[]
  foodById: (id: string) => Food | undefined
  dayFor: (iso: string) => DayLog
  addEntry: (iso: string, meal: MealKey, entry: Omit<DiaryEntry, 'id'>) => void
  updateEntry: (iso: string, meal: MealKey, entry: DiaryEntry) => void
  removeEntry: (iso: string, meal: MealKey, entryId: string) => void
  addWorkout: (iso: string, w: Omit<Workout, 'id'>) => void
  removeWorkout: (iso: string, id: string) => void
  toggleFavorite: (foodId: string) => void
  addCustomFood: (food: Omit<Food, 'id' | 'custom'>) => Food
  deleteCustomFood: (foodId: string) => void
  updateSettings: (patch: Partial<Settings>) => void
  addGrocery: (name: string) => void
  toggleGrocery: (id: string) => void
  removeGrocery: (id: string) => void
  clearCheckedGroceries: () => void
  resetAll: () => void
}

const StoreCtx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(initialState)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // storage full/unavailable — app still works in memory
    }
  }, [state])

  const store = useMemo<Store>(() => {
    const foods = [...state.customFoods, ...SEED_FOODS]
    const foodById = (id: string) => foods.find((f) => f.id === id)

    const mutateDay = (iso: string, fn: (day: DayLog) => DayLog) =>
      setState((s) => ({ ...s, diary: { ...s.diary, [iso]: fn(s.diary[iso] ?? emptyDay()) } }))

    return {
      state,
      foods,
      foodById,
      dayFor: (iso) => state.diary[iso] ?? emptyDay(),
      addEntry: (iso, meal, entry) => {
        mutateDay(iso, (d) => ({ ...d, meals: { ...d.meals, [meal]: [...d.meals[meal], { ...entry, id: uid() }] } }))
        setState((s) => ({ ...s, recents: [entry.foodId, ...s.recents.filter((r) => r !== entry.foodId)].slice(0, 30) }))
      },
      updateEntry: (iso, meal, entry) =>
        mutateDay(iso, (d) => ({ ...d, meals: { ...d.meals, [meal]: d.meals[meal].map((e) => (e.id === entry.id ? entry : e)) } })),
      removeEntry: (iso, meal, entryId) =>
        mutateDay(iso, (d) => ({ ...d, meals: { ...d.meals, [meal]: d.meals[meal].filter((e) => e.id !== entryId) } })),
      addWorkout: (iso, w) => mutateDay(iso, (d) => ({ ...d, workouts: [...d.workouts, { ...w, id: uid() }] })),
      removeWorkout: (iso, id) => mutateDay(iso, (d) => ({ ...d, workouts: d.workouts.filter((w) => w.id !== id) })),
      toggleFavorite: (foodId) =>
        setState((s) => ({
          ...s,
          favorites: s.favorites.includes(foodId) ? s.favorites.filter((f) => f !== foodId) : [foodId, ...s.favorites],
        })),
      addCustomFood: (food) => {
        const f: Food = { ...food, id: 'custom-' + uid(), custom: true }
        setState((s) => ({ ...s, customFoods: [f, ...s.customFoods] }))
        return f
      },
      deleteCustomFood: (foodId) =>
        setState((s) => ({ ...s, customFoods: s.customFoods.filter((f) => f.id !== foodId) })),
      updateSettings: (patch) => setState((s) => ({ ...s, settings: { ...s.settings, ...patch } })),
      addGrocery: (name) =>
        setState((s) => ({ ...s, groceries: [{ id: uid(), name, checked: false } as GroceryItem, ...s.groceries] })),
      toggleGrocery: (id) =>
        setState((s) => ({ ...s, groceries: s.groceries.map((g) => (g.id === id ? { ...g, checked: !g.checked } : g)) })),
      removeGrocery: (id) => setState((s) => ({ ...s, groceries: s.groceries.filter((g) => g.id !== id) })),
      clearCheckedGroceries: () => setState((s) => ({ ...s, groceries: s.groceries.filter((g) => !g.checked) })),
      resetAll: () => setState(defaultState()),
    }
  }, [state])

  return <StoreCtx.Provider value={store}>{children}</StoreCtx.Provider>
}

export function useStore(): Store {
  const s = useContext(StoreCtx)
  if (!s) throw new Error('useStore outside provider')
  return s
}
