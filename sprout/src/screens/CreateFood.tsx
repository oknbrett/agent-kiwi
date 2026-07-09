import { useState } from 'react'
import { useStore } from '../store'
import type { Food } from '../types'
import { showToast } from '../components'
import { ChevronLeft } from '../icons'

const EMOJI_CHOICES = ['🍽️', '🥗', '🍎', '🍞', '🧀', '🍗', '🐟', '🥛', '🥤', '🍚', '🍝', '🍫', '🥜', '🍰', '🥦', '🍕']

export function CreateFoodScreen({ onBack, onCreated }: { onBack: () => void; onCreated: (food: Food) => void }) {
  const store = useStore()
  const [name, setName] = useState('')
  const [brand, setBrand] = useState('')
  const [emoji, setEmoji] = useState('🍽️')
  const [kcal, setKcal] = useState('')
  const [carbs, setCarbs] = useState('')
  const [protein, setProtein] = useState('')
  const [fat, setFat] = useState('')
  const [portionName, setPortionName] = useState('Portie')
  const [portionGrams, setPortionGrams] = useState('100')

  const num = (s: string) => {
    const n = parseFloat(s.replace(',', '.'))
    return isNaN(n) || n < 0 ? 0 : n
  }

  const valid = name.trim().length > 0 && num(kcal) > 0

  const save = () => {
    const pg = Math.max(1, Math.round(num(portionGrams)))
    const food = store.addCustomFood({
      name: name.trim(),
      brand: brand.trim() || undefined,
      emoji,
      kcal: num(kcal),
      carbs: num(carbs),
      protein: num(protein),
      fat: num(fat),
      portions: portionName.trim() ? [{ name: portionName.trim(), grams: pg }] : [],
      defaultPortion: portionName.trim() ? 0 : -1,
      defaultAmount: portionName.trim() ? 1 : 100,
    })
    showToast('Product created ✓')
    onCreated(food)
  }

  return (
    <div className="modal-page">
      <div className="inner">
        <div className="modal-head">
          <button className="icon-btn plain" onClick={onBack} aria-label="Back">
            <ChevronLeft size={26} />
          </button>
          <div className="title">Create product</div>
          <span />
        </div>

        <div className="form-field">
          <label>Product name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Mum's lasagna" />
        </div>
        <div className="form-field">
          <label>Brand (optional)</label>
          <input value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="e.g. Homemade" />
        </div>

        <div className="form-field">
          <label>Icon</label>
          <div className="chip-select-row">
            {EMOJI_CHOICES.map((e) => (
              <button key={e} className={'chip-select' + (e === emoji ? ' on' : '')} style={{ fontSize: 19, padding: '7px 12px' }} onClick={() => setEmoji(e)}>
                {e}
              </button>
            ))}
          </div>
        </div>

        <div className="section-label">Nutrition per 100 g / ml</div>
        <div className="form-grid">
          <div className="form-field">
            <label>Calories (kcal)</label>
            <input inputMode="decimal" value={kcal} onChange={(e) => setKcal(e.target.value)} placeholder="0" />
          </div>
          <div className="form-field">
            <label>Carbs (g)</label>
            <input inputMode="decimal" value={carbs} onChange={(e) => setCarbs(e.target.value)} placeholder="0" />
          </div>
          <div className="form-field">
            <label>Protein (g)</label>
            <input inputMode="decimal" value={protein} onChange={(e) => setProtein(e.target.value)} placeholder="0" />
          </div>
          <div className="form-field">
            <label>Fat (g)</label>
            <input inputMode="decimal" value={fat} onChange={(e) => setFat(e.target.value)} placeholder="0" />
          </div>
        </div>

        <div className="section-label">Default portion</div>
        <div className="form-grid">
          <div className="form-field">
            <label>Portion name</label>
            <input value={portionName} onChange={(e) => setPortionName(e.target.value)} placeholder="e.g. Slice" />
          </div>
          <div className="form-field">
            <label>Weight (g / ml)</label>
            <input inputMode="numeric" value={portionGrams} onChange={(e) => setPortionGrams(e.target.value.replace(/\D/g, ''))} />
          </div>
        </div>

        <button className="cta" onClick={save} disabled={!valid} style={{ opacity: valid ? 1 : 0.5 }}>
          Save product
        </button>
      </div>
    </div>
  )
}
