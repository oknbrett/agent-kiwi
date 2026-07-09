import type { DayLog, DiaryEntry, Food, MealKey } from './types'

/** European-style integer formatting: 2504 -> "2.504" (matches the original app). */
export function fmt(n: number): string {
  const r = Math.round(n)
  return r.toLocaleString('nl-NL')
}

/** Format grams/ml amounts; keeps one decimal only when needed. */
export function fmtAmount(n: number): string {
  const rounded = Math.round(n * 10) / 10
  return rounded.toLocaleString('nl-NL', { maximumFractionDigits: 1 })
}

export function todayISO(): string {
  return toISO(new Date())
}

export function toISO(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function addDays(iso: string, delta: number): string {
  const d = new Date(iso + 'T12:00:00')
  d.setDate(d.getDate() + delta)
  return toISO(d)
}

export function dateLabel(iso: string): string {
  const today = todayISO()
  if (iso === today) return 'Today'
  if (iso === addDays(today, -1)) return 'Yesterday'
  if (iso === addDays(today, 1)) return 'Tomorrow'
  const d = new Date(iso + 'T12:00:00')
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}

export function weekdayShort(iso: string): string {
  return new Date(iso + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short' })
}

export function per(food: Food, grams: number, key: 'kcal' | 'carbs' | 'protein' | 'fat'): number {
  return (food[key] * grams) / 100
}

export interface Totals {
  kcal: number
  carbs: number
  protein: number
  fat: number
}

export function entryTotals(entry: DiaryEntry, foodById: (id: string) => Food | undefined): Totals {
  const f = foodById(entry.foodId)
  if (!f) return { kcal: 0, carbs: 0, protein: 0, fat: 0 }
  return {
    kcal: per(f, entry.grams, 'kcal'),
    carbs: per(f, entry.grams, 'carbs'),
    protein: per(f, entry.grams, 'protein'),
    fat: per(f, entry.grams, 'fat'),
  }
}

export function dayTotals(day: DayLog | undefined, foodById: (id: string) => Food | undefined): Totals & { burned: number; byMeal: Record<MealKey, number> } {
  const t = { kcal: 0, carbs: 0, protein: 0, fat: 0, burned: 0, byMeal: { breakfast: 0, lunch: 0, dinner: 0, snacks: 0 } as Record<MealKey, number> }
  if (!day) return t
  for (const meal of Object.keys(day.meals) as MealKey[]) {
    for (const e of day.meals[meal]) {
      const et = entryTotals(e, foodById)
      t.kcal += et.kcal
      t.carbs += et.carbs
      t.protein += et.protein
      t.fat += et.fat
      t.byMeal[meal] += et.kcal
    }
  }
  t.burned = day.workouts.reduce((s, w) => s + w.kcal, 0)
  return t
}

/** "5x pannenkoek (68 gram)" or "1.000 gram / ml" — mirrors the original list rows. */
export function portionText(entry: { portionName: string; count: number; grams: number }, liquid?: boolean): string {
  if (!entry.portionName) return `${fmtAmount(entry.grams)} ${liquid ? 'gram / ml' : 'gram'}`
  const per = entry.grams / entry.count
  return `${fmtAmount(entry.count)}x ${entry.portionName} (${fmtAmount(per)} gram)`
}

export function defaultEntryFor(food: Food): { grams: number; portionName: string; count: number } {
  if (food.defaultPortion >= 0 && food.portions[food.defaultPortion]) {
    const p = food.portions[food.defaultPortion]
    return { grams: p.grams * food.defaultAmount, portionName: p.name, count: food.defaultAmount }
  }
  return { grams: food.defaultAmount, portionName: '', count: food.defaultAmount }
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10)
}

/** kcal burn rates per minute for the "How to burn" card. */
export const BURN_RATES = { walk: 3.2, bike: 6.4, run: 11.2 }
