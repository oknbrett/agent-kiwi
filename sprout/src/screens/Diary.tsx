import { useState } from 'react'
import { useStore } from '../store'
import { addDays, dateLabel, dayTotals, entryTotals, fmt, portionText, todayISO } from '../utils'
import { MEALS, type MealKey } from '../types'
import { Ring, Sheet } from '../components'
import { CaretDown, CarbsIcon, CartPlus, ChevronLeft, ChevronRight, Close, DropIcon, FatIcon, Flame, HeartBeat, Plus, Trash } from '../icons'
import { tipForDate } from '../data'

const ACTIVITIES: { name: string; kcalPerMin: number }[] = [
  { name: 'Walking', kcalPerMin: 3.2 },
  { name: 'Running', kcalPerMin: 11.2 },
  { name: 'Cycling', kcalPerMin: 6.4 },
  { name: 'Strength', kcalPerMin: 5.0 },
  { name: 'Swimming', kcalPerMin: 8.0 },
]

export function DiaryScreen({
  date,
  setDate,
  onLogFood,
  onOpenEntry,
  onGroceries,
}: {
  date: string
  setDate: (d: string) => void
  onLogFood: (meal?: MealKey) => void
  onOpenEntry: (meal: MealKey, entryId: string) => void
  onGroceries: () => void
}) {
  const store = useStore()
  const { settings } = store.state
  const day = store.dayFor(date)
  const totals = dayTotals(day, store.foodById)
  const remaining = settings.calorieGoal - totals.kcal + totals.burned
  const over = remaining < 0
  const pctEaten = settings.calorieGoal > 0 ? (totals.kcal / (settings.calorieGoal + totals.burned)) * 100 : 0

  const [dateSheet, setDateSheet] = useState(false)
  const [workoutSheet, setWorkoutSheet] = useState(false)
  const [tipHidden, setTipHidden] = useState(store.state.settings.tipHiddenOn === date)
  const tip = tipForDate(date)

  const macro = (label: string, icon: React.ReactNode, color: string, eaten: number, goal: number) => {
    const pct = goal > 0 ? Math.round((eaten / goal) * 100) : 0
    return (
      <div className="macro-card">
        <div className="macro-head">
          <span>{label}</span>
          <span style={{ color }}>{icon}</span>
        </div>
        <Ring pct={pct} color={color} size={84} stroke={8}>
          <span style={{ color }}>
            {pct}
            <sup>%</sup>
          </span>
        </Ring>
        <div className="macro-amount">
          {fmt(eaten)}
          <span>/{fmt(goal)}g</span>
        </div>
      </div>
    )
  }

  return (
    <div className="screen diary">
      <div className="header-row">
        <button className="date-btn" onClick={() => setDateSheet(true)}>
          {dateLabel(date)} <CaretDown size={17} />
        </button>
        <button className="icon-btn" onClick={onGroceries} aria-label="Groceries">
          <CartPlus size={27} />
        </button>
      </div>

      <div className="card">
        <div className="budget-line">
          <div className="budget-text">
            {over ? (
              <>
                You ate <b>{fmt(-remaining)}</b> calories too much
              </>
            ) : (
              <>
                You can still eat <b>{fmt(remaining)}</b> calories
              </>
            )}
          </div>
          <div className="budget-flame">
            <Flame size={26} />
          </div>
        </div>
        <div className="progress-track">
          <div className={'progress-fill' + (over ? ' over' : '')} style={{ width: `${Math.min(100, pctEaten)}%` }} />
        </div>
        <div className="budget-sub">
          <span className="budget-eaten">{fmt(totals.kcal)} calories eaten</span>
          <span className="budget-goal">Goal: {fmt(settings.calorieGoal)}</span>
        </div>
        <div>
          <button className="burned-pill" onClick={() => setWorkoutSheet(true)}>
            <span className="pill-icon">
              <HeartBeat size={17} />
            </span>
            {fmt(totals.burned)} calories burned
          </button>
        </div>
      </div>

      <div className="macro-row">
        {macro('Carbs', <CarbsIcon size={19} />, 'var(--carbs)', totals.carbs, settings.carbsGoal)}
        {macro('Protein', <DropIcon size={19} />, 'var(--protein)', totals.protein, settings.proteinGoal)}
        {macro('Fat', <FatIcon size={19} />, 'var(--fat)', totals.fat, settings.fatGoal)}
      </div>

      {!tipHidden && (
        <div className="tip-card">
          <div className="eyebrow">Tip of the day</div>
          <h3>{tip.title}</h3>
          <p>{tip.body}</p>
          <button
            className="tip-close"
            aria-label="Dismiss tip"
            onClick={() => {
              setTipHidden(true)
              store.updateSettings({ tipHiddenOn: date })
            }}
          >
            <Close size={19} />
          </button>
        </div>
      )}

      {MEALS.map((m) => {
        const entries = day.meals[m.key]
        return (
          <div className="meal-card" key={m.key}>
            <div className="meal-head">
              <div className="meal-head-label">
                <span>{m.emoji}</span>
                <span>{m.label}</span>
                {totals.byMeal[m.key] > 0 && <span className="meal-head-kcal">{fmt(totals.byMeal[m.key])} kcal</span>}
              </div>
              <button className="meal-add" onClick={() => onLogFood(m.key)}>
                <Plus size={16} /> Add
              </button>
            </div>
            {entries.map((e) => {
              const f = store.foodById(e.foodId)
              const t = entryTotals(e, store.foodById)
              return (
                <div className="entry-row" key={e.id}>
                  <button className="entry-emoji" onClick={() => onOpenEntry(m.key, e.id)}>
                    {f?.emoji ?? '🍽️'}
                  </button>
                  <button className="entry-info" style={{ textAlign: 'left' }} onClick={() => onOpenEntry(m.key, e.id)}>
                    <div className="entry-name">{f?.name ?? 'Unknown'}</div>
                    <div className="entry-sub">
                      <span className="kcal">{fmt(t.kcal)} kcal</span> · {portionText(e, f?.liquid)}
                    </div>
                  </button>
                  <button className="entry-del" aria-label="Remove" onClick={() => store.removeEntry(date, m.key, e.id)}>
                    <Trash size={19} />
                  </button>
                </div>
              )
            })}
          </div>
        )
      })}

      {day.workouts.length > 0 && (
        <div className="meal-card">
          <div className="meal-head">
            <div className="meal-head-label">
              <span>🔥</span>
              <span>Workouts</span>
              <span className="meal-head-kcal">{fmt(totals.burned)} kcal</span>
            </div>
            <button className="meal-add" onClick={() => setWorkoutSheet(true)}>
              <Plus size={16} /> Add
            </button>
          </div>
          {day.workouts.map((w) => (
            <div className="entry-row" key={w.id}>
              <div className="entry-emoji">🏃</div>
              <div className="entry-info">
                <div className="entry-name">{w.activity}</div>
                <div className="entry-sub">
                  <span className="kcal" style={{ color: 'var(--burn-fg)' }}>
                    −{fmt(w.kcal)} kcal
                  </span>{' '}
                  · {w.minutes} min
                </div>
              </div>
              <button className="entry-del" aria-label="Remove" onClick={() => store.removeWorkout(date, w.id)}>
                <Trash size={19} />
              </button>
            </div>
          ))}
        </div>
      )}

      <button className="fab" aria-label="Log food" onClick={() => onLogFood()}>
        <Plus size={30} />
      </button>

      <DateSheet open={dateSheet} onClose={() => setDateSheet(false)} date={date} setDate={setDate} />
      <WorkoutSheet open={workoutSheet} onClose={() => setWorkoutSheet(false)} date={date} />
    </div>
  )
}

function DateSheet({ open, onClose, date, setDate }: { open: boolean; onClose: () => void; date: string; setDate: (d: string) => void }) {
  const store = useStore()
  const days = Array.from({ length: 10 }, (_, i) => addDays(todayISO(), -i))
  if (!days.includes(date)) days.unshift(date)
  return (
    <Sheet open={open} onClose={onClose} title="Pick a day">
      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0 10px' }}>
        <button className="icon-btn" onClick={() => setDate(addDays(date, -1))} aria-label="Previous day">
          <ChevronLeft size={22} />
        </button>
        <button
          className="icon-btn"
          onClick={() => setDate(addDays(date, 1))}
          aria-label="Next day"
          disabled={date >= todayISO()}
          style={{ opacity: date >= todayISO() ? 0.3 : 1 }}
        >
          <ChevronRight size={22} />
        </button>
      </div>
      {days.map((d) => {
        const t = dayTotals(store.state.diary[d], store.foodById)
        return (
          <button
            key={d}
            className={'date-row' + (d === date ? ' selected' : '')}
            onClick={() => {
              setDate(d)
              onClose()
            }}
          >
            <span>{dateLabel(d)}</span>
            <span className="kcal">{t.kcal > 0 ? `${fmt(t.kcal)} kcal` : '—'}</span>
          </button>
        )
      })}
    </Sheet>
  )
}

function WorkoutSheet({ open, onClose, date }: { open: boolean; onClose: () => void; date: string }) {
  const store = useStore()
  const [activity, setActivity] = useState(ACTIVITIES[0])
  const [minutes, setMinutes] = useState('30')
  const mins = parseInt(minutes) || 0
  const kcal = Math.round(mins * activity.kcalPerMin)
  return (
    <Sheet open={open} onClose={onClose} title="Log a workout">
      <div className="chip-select-row">
        {ACTIVITIES.map((a) => (
          <button key={a.name} className={'chip-select' + (a.name === activity.name ? ' on' : '')} onClick={() => setActivity(a)}>
            {a.name}
          </button>
        ))}
      </div>
      <div className="form-field">
        <label>Duration (minutes)</label>
        <input inputMode="numeric" value={minutes} onChange={(e) => setMinutes(e.target.value.replace(/\D/g, ''))} />
      </div>
      <button
        className="cta"
        style={{ position: 'static', marginTop: 18 }}
        onClick={() => {
          if (kcal > 0) {
            store.addWorkout(date, { activity: activity.name, minutes: mins, kcal })
            onClose()
          }
        }}
      >
        Burn {fmt(kcal)} calories
      </button>
    </Sheet>
  )
}
