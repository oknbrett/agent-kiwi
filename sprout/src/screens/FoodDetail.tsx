import { useMemo, useState } from 'react'
import { useStore } from '../store'
import { BURN_RATES, defaultEntryFor, fmt, fmtAmount, per } from '../utils'
import { MEALS, type Food, type MealKey } from '../types'
import { Sheet, StatChip, showToast } from '../components'
import { Bike, CarbsIcon, CartPlus, Check, ChevronDown, ChevronLeft, DropIcon, FatIcon, Flame, Heart, Run, Trash, Walk } from '../icons'

export interface EditTarget {
  meal: MealKey
  entryId: string
}

export function FoodDetailScreen({
  food,
  date,
  initialMeal,
  edit,
  onBack,
  onDone,
}: {
  food: Food
  date: string
  initialMeal?: MealKey
  edit?: EditTarget
  onBack: () => void
  onDone: () => void
}) {
  const store = useStore()
  const day = store.dayFor(date)
  const editEntry = edit ? day.meals[edit.meal].find((e) => e.id === edit.entryId) : undefined

  const init = useMemo(() => {
    if (editEntry) {
      return { count: editEntry.count, portionName: editEntry.portionName }
    }
    const d = defaultEntryFor(food)
    return { count: d.count, portionName: d.portionName }
  }, [food, editEntry])

  const [countStr, setCountStr] = useState(fmtAmount(init.count))
  const [portionName, setPortionName] = useState(init.portionName)
  const [meal, setMeal] = useState<MealKey>(edit?.meal ?? initialMeal ?? guessMeal())
  const [portionSheet, setPortionSheet] = useState(false)
  const [mealSheet, setMealSheet] = useState(false)
  const [nutriOpen, setNutriOpen] = useState(true)
  const [newPortion, setNewPortion] = useState(false)
  const [npName, setNpName] = useState('')
  const [npGrams, setNpGrams] = useState('')
  const [extraPortions, setExtraPortions] = useState<{ name: string; grams: number }[]>([])

  const portions = [...food.portions, ...extraPortions]
  const count = parseAmount(countStr)
  const portion = portions.find((p) => p.name === portionName)
  const grams = portion ? portion.grams * count : count
  const kcal = per(food, grams, 'kcal')
  const favorite = store.state.favorites.includes(food.id)

  const save = () => {
    const entry = { foodId: food.id, grams, portionName: portion ? portion.name : '', count }
    if (edit && editEntry) {
      store.updateEntry(date, edit.meal, { ...editEntry, ...entry })
      if (meal !== edit.meal) {
        store.removeEntry(date, edit.meal, editEntry.id)
        store.addEntry(date, meal, entry)
      }
      showToast('Diary updated')
    } else {
      store.addEntry(date, meal, entry)
      showToast(`Added to ${MEALS.find((m) => m.key === meal)?.label.toLowerCase()} ✓`)
    }
    onDone()
  }

  return (
    <div className="modal-page">
      <div className="inner">
        <div className="modal-head">
          <button className="icon-btn plain" onClick={onBack} aria-label="Back">
            <ChevronLeft size={26} />
          </button>
          <span />
          <div style={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
            <button
              className="icon-btn"
              aria-label="Favorite"
              onClick={() => {
                store.toggleFavorite(food.id)
                showToast(favorite ? 'Removed from favorites' : 'Saved to favorites ♥')
              }}
            >
              <Heart size={24} filled={favorite} />
            </button>
            <button
              className="icon-btn"
              aria-label="Add to groceries"
              onClick={() => {
                store.addGrocery(food.name)
                showToast('Added to groceries 🛒')
              }}
            >
              <CartPlus size={24} />
            </button>
          </div>
        </div>

        <div className="detail-hero">
          <div className="art">{food.emoji}</div>
        </div>
        <h1 className="detail-title">{food.name}</h1>

        <div className="chip-row">
          <StatChip icon={<Flame size={20} />} label="Calories" value={fmt(kcal)} color="var(--green)" />
          <StatChip icon={<CarbsIcon size={20} />} label="Carbs" value={fmtAmount(per(food, grams, 'carbs'))} unit="g" color="var(--carbs)" />
          <StatChip icon={<DropIcon size={20} />} label="Protein" value={fmtAmount(per(food, grams, 'protein'))} unit="g" color="var(--protein)" />
          <StatChip icon={<FatIcon size={20} />} label="Fat" value={fmtAmount(per(food, grams, 'fat'))} unit="g" color="var(--fat)" />
        </div>

        <div className="field-row">
          <input
            className="amount-field"
            inputMode="decimal"
            value={countStr}
            onChange={(e) => setCountStr(e.target.value)}
            onBlur={() => setCountStr(fmtAmount(parseAmount(countStr)))}
            aria-label="Amount"
          />
          <button className="select-field" onClick={() => setPortionSheet(true)}>
            <span className="grow value">{portion ? portion.name : food.liquid ? 'gram / ml' : 'gram'}</span>
            <ChevronDown size={20} color="var(--text-2)" />
          </button>
        </div>

        <button className="select-field block" onClick={() => setMealSheet(true)}>
          <span className="grow">
            <span className="label">Eaten for</span>
            <span className="value">{MEALS.find((m) => m.key === meal)?.label}</span>
          </span>
          <ChevronDown size={20} color="var(--text-2)" />
        </button>

        <div className="info-card">
          <button className="info-card-head" onClick={() => setNutriOpen(!nutriOpen)}>
            Nutrition info
            <ChevronDown size={20} style={{ transform: nutriOpen ? 'rotate(180deg)' : 'none', transition: 'transform 200ms' }} />
          </button>
          {nutriOpen && (
            <div className="nutri-grid">
              <span>Sugars, total: {fmtAmount(((food.sugar ?? 0) * grams) / 100)} g</span>
              <span>Alcohol: 0 g</span>
              <span>Kilojoule: {fmt(kcal * 4.184)} kJ</span>
              <span>Fiber: {fmtAmount(((food.fiber ?? 0) * grams) / 100)} g</span>
              <span>Saturated fat: {fmtAmount(((food.satFat ?? 0) * grams) / 100)} g</span>
              <span>Salt: {fmtAmount(((food.salt ?? 0) * grams) / 100)} g</span>
            </div>
          )}
        </div>

        <div className="burn-card">
          <h3>
            How to burn <span className="n">{fmt(kcal)}</span> calories
          </h3>
          <div className="burn-row">
            <div className="burn-item">
              <Walk size={26} />
              <span>{fmt(kcal / BURN_RATES.walk)} min</span>
            </div>
            <div className="burn-item">
              <Bike size={26} />
              <span>{fmt(kcal / BURN_RATES.bike)} min</span>
            </div>
            <div className="burn-item">
              <Run size={26} />
              <span>{fmt(kcal / BURN_RATES.run)} min</span>
            </div>
          </div>
        </div>

        {edit && editEntry && (
          <button
            className="cta secondary"
            style={{ position: 'static', marginTop: 16, color: 'var(--burn-fg)' }}
            onClick={() => {
              store.removeEntry(date, edit.meal, editEntry.id)
              showToast('Removed from diary')
              onDone()
            }}
          >
            <Trash size={18} style={{ verticalAlign: '-3px', marginRight: 8 }} />
            Remove from diary
          </button>
        )}

        <button className="cta" onClick={save} disabled={grams <= 0} style={{ opacity: grams <= 0 ? 0.5 : 1 }}>
          {edit ? 'Update diary' : 'Add to diary'}
        </button>
      </div>

      <Sheet open={portionSheet} onClose={() => setPortionSheet(false)}>
        {!newPortion ? (
          <>
            {portions.map((p) => (
              <button
                key={p.name}
                className="sheet-option"
                onClick={() => {
                  setPortionName(p.name)
                  if (parseAmount(countStr) > 20) setCountStr('1')
                  setPortionSheet(false)
                }}
              >
                {p.name} ({fmt(p.grams)} {food.liquid ? 'ml' : 'gram'})
                {portionName === p.name && <Check size={22} color="var(--green)" />}
              </button>
            ))}
            <button
              className="sheet-option"
              onClick={() => {
                setPortionName('')
                if (parseAmount(countStr) <= 20) setCountStr('100')
                setPortionSheet(false)
              }}
            >
              {food.liquid ? 'gram / ml' : 'gram'}
              {!portionName && <Check size={22} color="var(--green)" />}
            </button>
            <button className="sheet-option" style={{ color: 'var(--green)', fontWeight: 700 }} onClick={() => setNewPortion(true)}>
              Add a new portion
            </button>
          </>
        ) : (
          <>
            <div className="sheet-title">New portion</div>
            <div className="form-field">
              <label>Name (e.g. Bowl, Slice)</label>
              <input value={npName} onChange={(e) => setNpName(e.target.value)} />
            </div>
            <div className="form-field">
              <label>Weight ({food.liquid ? 'ml' : 'gram'})</label>
              <input inputMode="numeric" value={npGrams} onChange={(e) => setNpGrams(e.target.value.replace(/\D/g, ''))} />
            </div>
            <button
              className="cta"
              style={{ position: 'static', marginTop: 18 }}
              onClick={() => {
                const g = parseInt(npGrams) || 0
                if (npName.trim() && g > 0) {
                  setExtraPortions([...extraPortions, { name: npName.trim(), grams: g }])
                  setPortionName(npName.trim())
                  setCountStr('1')
                  setNewPortion(false)
                  setNpName('')
                  setNpGrams('')
                  setPortionSheet(false)
                }
              }}
            >
              Save portion
            </button>
          </>
        )}
      </Sheet>

      <Sheet open={mealSheet} onClose={() => setMealSheet(false)} title="Eaten for">
        {MEALS.map((m) => (
          <button
            key={m.key}
            className="sheet-option"
            onClick={() => {
              setMeal(m.key)
              setMealSheet(false)
            }}
          >
            {m.emoji}&nbsp;&nbsp;{m.label}
            {meal === m.key && <Check size={22} color="var(--green)" />}
          </button>
        ))}
      </Sheet>
    </div>
  )
}

function guessMeal(): MealKey {
  const h = new Date().getHours()
  if (h < 11) return 'breakfast'
  if (h < 15) return 'lunch'
  if (h < 21) return 'dinner'
  return 'snacks'
}

/** Accepts "1", "1,5", "1.5" and Dutch "1.000" (thousands). */
function parseAmount(s: string): number {
  const t = s.trim().replace(/\s/g, '')
  if (!t) return 0
  // "1.000" style thousands (dot followed by exactly 3 digits, no comma)
  if (/^\d{1,3}(\.\d{3})+$/.test(t)) return parseFloat(t.replace(/\./g, ''))
  const n = parseFloat(t.replace(',', '.'))
  return isNaN(n) || n < 0 ? 0 : n
}
