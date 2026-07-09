import { useMemo, useState } from 'react'
import { useStore } from '../store'
import { defaultEntryFor, fmt, per, portionText } from '../utils'
import type { Food } from '../types'
import { showToast } from '../components'
import { AiScan, Barcode, Close, Plus, SearchIcon } from '../icons'

const TABS = ['All products', 'Meals', 'Favorites', 'Created by me'] as const
type Tab = (typeof TABS)[number]

export function LogFoodScreen({ onClose, onPickFood, onCreateFood }: { onClose: () => void; onPickFood: (food: Food) => void; onCreateFood: () => void }) {
  const store = useStore()
  const [query, setQuery] = useState('')
  const [tab, setTab] = useState<Tab>('All products')

  const results = useMemo(() => {
    let list = store.foods
    if (tab === 'Meals') list = list.filter((f) => f.isMeal)
    if (tab === 'Favorites') list = list.filter((f) => store.state.favorites.includes(f.id))
    if (tab === 'Created by me') list = list.filter((f) => f.custom)
    const q = query.trim().toLowerCase()
    if (q) {
      list = list.filter((f) => (f.name + ' ' + (f.brand ?? '')).toLowerCase().includes(q))
    } else if (tab === 'All products') {
      // recents first, like the original's recently-logged ordering
      const rank = new Map(store.state.recents.map((id, i) => [id, i]))
      list = [...list].sort((a, b) => (rank.get(a.id) ?? 999) - (rank.get(b.id) ?? 999))
    }
    return list
  }, [store.foods, store.state.favorites, store.state.recents, query, tab])

  return (
    <div className="modal-page">
      <div className="inner">
        <div className="modal-head">
          <button className="icon-btn plain" onClick={onClose} aria-label="Close">
            <Close size={24} />
          </button>
          <div className="title">Log food</div>
          <span />
        </div>

        <div className="search-bar">
          <SearchIcon size={21} />
          <input
            placeholder="Search products"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus={false}
          />
          {query && (
            <button onClick={() => setQuery('')} aria-label="Clear search">
              <Close size={18} />
            </button>
          )}
        </div>

        <div className="tab-row">
          {TABS.map((t) => (
            <button key={t} className={'tab' + (t === tab ? ' active' : '')} onClick={() => setTab(t)}>
              {t}
            </button>
          ))}
        </div>

        <div className="food-list">
          {tab === 'Created by me' && (
            <button className="food-row" onClick={onCreateFood}>
              <div className="food-thumb" style={{ background: 'var(--green-soft)', color: 'var(--green-deep)' }}>
                <Plus size={26} />
              </div>
              <div className="food-row-info">
                <div className="food-row-name">Create a new product</div>
                <div className="food-row-sub">Add your own food with custom nutrition</div>
              </div>
            </button>
          )}
          {results.map((f) => (
            <FoodRow key={f.id} food={f} onClick={() => onPickFood(f)} />
          ))}
          {results.length === 0 && tab !== 'Created by me' && (
            <div className="empty-state">
              <div className="big">🔍</div>
              No products found{query ? ` for “${query}”` : ''}.
              <div style={{ marginTop: 14 }}>
                <button className="tab active" onClick={onCreateFood}>
                  Create it yourself
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="pill-nav">
        <button className="ai" onClick={() => showToast('AI scan needs a camera — try the real thing 😉')}>
          <AiScan size={20} /> AI scan
        </button>
        <button className="active">
          <SearchIcon size={19} /> Search
        </button>
        <button onClick={() => showToast('Barcode scanning is not available in this demo')}>
          <Barcode size={20} /> Barcode
        </button>
      </div>
    </div>
  )
}

function FoodRow({ food, onClick }: { food: Food; onClick: () => void }) {
  const d = defaultEntryFor(food)
  const kcal = per(food, d.grams, 'kcal')
  return (
    <button className="food-row" onClick={onClick}>
      <div className="food-thumb">{food.emoji}</div>
      <div className="food-row-info">
        <div className="food-row-name">
          {food.name}
          {food.brand && <span className="brand">{food.brand}</span>}
        </div>
        <div className="food-row-sub">
          <span className="kcal">{fmt(kcal)} kcal</span>
          <span className="dot">•</span>
          {portionText(d, food.liquid)}
        </div>
      </div>
    </button>
  )
}
