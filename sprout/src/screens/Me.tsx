import { useState } from 'react'
import { useStore } from '../store'
import { addDays, dayTotals, fmt, todayISO, weekdayShort } from '../utils'
import { Sheet, showToast } from '../components'
import { ChevronRight, Pencil, SproutLogo } from '../icons'

type EditKey = 'name' | 'calorieGoal' | 'carbsGoal' | 'proteinGoal' | 'fatGoal'

const FIELDS: { key: EditKey; label: string; unit: string; numeric: boolean }[] = [
  { key: 'calorieGoal', label: 'Daily calorie goal', unit: 'kcal', numeric: true },
  { key: 'carbsGoal', label: 'Carbs goal', unit: 'g', numeric: true },
  { key: 'proteinGoal', label: 'Protein goal', unit: 'g', numeric: true },
  { key: 'fatGoal', label: 'Fat goal', unit: 'g', numeric: true },
]

export function MeScreen() {
  const store = useStore()
  const { settings, diary } = store.state
  const [edit, setEdit] = useState<{ key: EditKey; label: string; numeric: boolean } | null>(null)
  const [draft, setDraft] = useState('')
  const [confirmReset, setConfirmReset] = useState(false)

  const today = todayISO()
  const week = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6))
  const weekTotals = week.map((d) => dayTotals(diary[d], store.foodById).kcal)
  const maxBar = Math.max(settings.calorieGoal * 1.15, ...weekTotals, 1)

  const daysLogged = Object.entries(diary).filter(([, d]) => Object.values(d.meals).some((m) => m.length > 0)).length
  let streak = 0
  for (let d = today; ; d = addDays(d, -1)) {
    const day = diary[d]
    const has = day && Object.values(day.meals).some((m) => m.length > 0)
    if (has) streak++
    else if (d !== today) break
    else if (!has) break
  }
  const loggedDays = weekTotals.filter((k) => k > 0)
  const avg = loggedDays.length ? loggedDays.reduce((a, b) => a + b, 0) / loggedDays.length : 0

  const openEdit = (key: EditKey, label: string, numeric: boolean) => {
    setDraft(String(settings[key] ?? ''))
    setEdit({ key, label, numeric })
  }

  return (
    <div className="screen">
      <div className="header-row">
        <h1 className="page-title">Me</h1>
        <SproutLogo size={34} />
      </div>

      <div className="card profile-card">
        <div className="avatar">{settings.name === 'there' ? '🌱' : (settings.name || 'S').trim().charAt(0).toUpperCase()}</div>
        <div style={{ flex: 1 }}>
          <div className="profile-name">Hi, {settings.name}!</div>
          <div className="profile-sub">Eating well since day one 🌱</div>
        </div>
        <button className="icon-btn" aria-label="Edit name" onClick={() => openEdit('name', 'Your name', false)}>
          <Pencil size={20} />
        </button>
      </div>

      <div className="section-label">This week</div>
      <div className="stat-tiles">
        <div className="stat-tile">
          <div className="n">{streak}</div>
          <div className="l">day streak</div>
        </div>
        <div className="stat-tile">
          <div className="n">{fmt(avg)}</div>
          <div className="l">avg kcal / day</div>
        </div>
        <div className="stat-tile">
          <div className="n">{daysLogged}</div>
          <div className="l">days logged</div>
        </div>
      </div>

      <div className="card week-card">
        <div className="week-bars">
          {week.map((d, i) => {
            const kcal = weekTotals[i]
            const h = Math.min(100, (kcal / maxBar) * 100)
            return (
              <div className="week-col" key={d}>
                <div className="week-bar-track">
                  <div className={'week-bar-fill' + (kcal > settings.calorieGoal ? ' over' : '')} style={{ height: `${h}%` }} />
                </div>
                <div className={'week-day' + (d === today ? ' today' : '')}>{weekdayShort(d).slice(0, 2)}</div>
              </div>
            )
          })}
        </div>
        <div className="goal-line-note">Daily goal: {fmt(settings.calorieGoal)} kcal</div>
      </div>

      <div className="section-label">Goals</div>
      {FIELDS.map((f) => (
        <button className="setting-row" key={f.key} onClick={() => openEdit(f.key, f.label, f.numeric)}>
          <span>{f.label}</span>
          <span className="val">
            {fmt(settings[f.key] as number)} {f.unit}
            <ChevronRight size={17} color="var(--text-3)" />
          </span>
        </button>
      ))}

      <div className="section-label">App</div>
      <button className="setting-row" onClick={() => setConfirmReset(true)}>
        <span style={{ color: 'var(--burn-fg)' }}>Reset all data</span>
        <span className="val muted">
          <ChevronRight size={17} color="var(--text-3)" />
        </span>
      </button>
      <div className="goal-line-note" style={{ marginTop: 18 }}>
        Sprout · your data never leaves this device 🌱
      </div>

      <Sheet open={!!edit} onClose={() => setEdit(null)} title={edit?.label}>
        <div className="form-field" style={{ marginTop: 4 }}>
          <input
            inputMode={edit?.numeric ? 'numeric' : 'text'}
            value={draft}
            autoFocus
            onChange={(e) => setDraft(edit?.numeric ? e.target.value.replace(/\D/g, '') : e.target.value)}
          />
        </div>
        <button
          className="cta"
          style={{ position: 'static', marginTop: 18 }}
          onClick={() => {
            if (!edit) return
            if (edit.numeric) {
              const n = parseInt(draft) || 0
              if (n > 0) store.updateSettings({ [edit.key]: n })
            } else if (draft.trim()) {
              store.updateSettings({ name: draft.trim() })
            }
            setEdit(null)
            showToast('Saved ✓')
          }}
        >
          Save
        </button>
      </Sheet>

      <Sheet open={confirmReset} onClose={() => setConfirmReset(false)} title="Reset all data?">
        <p style={{ color: 'var(--text-2)', fontWeight: 600, padding: '2px 2px 8px' }}>
          This clears your diary, custom products, groceries and goals. There is no undo.
        </p>
        <button
          className="cta"
          style={{ position: 'static', marginTop: 12, background: 'var(--burn-fg)' }}
          onClick={() => {
            store.resetAll()
            setConfirmReset(false)
            showToast('Everything reset')
          }}
        >
          Yes, reset everything
        </button>
        <button className="cta secondary" style={{ position: 'static', marginTop: 10 }} onClick={() => setConfirmReset(false)}>
          Keep my data
        </button>
      </Sheet>
    </div>
  )
}
