import { useState } from 'react'
import { StoreProvider, useStore } from './store'
import { DiaryScreen } from './screens/Diary'
import { LogFoodScreen } from './screens/LogFood'
import { FoodDetailScreen, type EditTarget } from './screens/FoodDetail'
import { CreateFoodScreen } from './screens/CreateFood'
import { GroceriesScreen } from './screens/Groceries'
import { MeScreen } from './screens/Me'
import { ToastHost } from './components'
import { Cart, DiaryIcon, Person } from './icons'
import { todayISO } from './utils'
import type { Food, MealKey } from './types'

type Tab = 'diary' | 'groceries' | 'me'

interface Overlay {
  kind: 'log' | 'detail' | 'create'
  food?: Food
  meal?: MealKey
  edit?: EditTarget
}

function AppInner() {
  const store = useStore()
  const [tab, setTab] = useState<Tab>('diary')
  const [date, setDate] = useState(todayISO())
  const [stack, setStack] = useState<Overlay[]>([])

  const push = (o: Overlay) => setStack((s) => [...s, o])
  const pop = () => setStack((s) => s.slice(0, -1))
  const closeAll = () => setStack([])

  return (
    <div className="app">
      {tab === 'diary' && (
        <DiaryScreen
          date={date}
          setDate={setDate}
          onLogFood={(meal) => push({ kind: 'log', meal })}
          onOpenEntry={(meal, entryId) => {
            const entry = store.dayFor(date).meals[meal].find((e) => e.id === entryId)
            const food = entry && store.foodById(entry.foodId)
            if (food) push({ kind: 'detail', food, edit: { meal, entryId } })
          }}
          onGroceries={() => setTab('groceries')}
        />
      )}
      {tab === 'groceries' && <GroceriesScreen />}
      {tab === 'me' && <MeScreen />}

      <nav className="bottom-nav">
        <button className={'nav-item' + (tab === 'diary' ? ' active' : '')} onClick={() => setTab('diary')}>
          <DiaryIcon size={24} />
          Diary
        </button>
        <button className={'nav-item' + (tab === 'groceries' ? ' active' : '')} onClick={() => setTab('groceries')}>
          <Cart size={24} />
          Groceries
        </button>
        <button className={'nav-item' + (tab === 'me' ? ' active' : '')} onClick={() => setTab('me')}>
          <Person size={24} />
          Me
        </button>
      </nav>

      {stack.map((o, i) => {
        const isTop = i === stack.length - 1
        // keep lower overlays mounted so back returns to them with state intact
        return (
          <div key={i} style={isTop ? undefined : { display: 'none' }}>
            {o.kind === 'log' && (
              <LogFoodScreen
                onClose={pop}
                onPickFood={(food) => push({ kind: 'detail', food, meal: o.meal })}
                onCreateFood={() => push({ kind: 'create' })}
              />
            )}
            {o.kind === 'detail' && o.food && (
              <FoodDetailScreen food={o.food} date={date} initialMeal={o.meal} edit={o.edit} onBack={pop} onDone={closeAll} />
            )}
            {o.kind === 'create' && (
              <CreateFoodScreen
                onBack={pop}
                onCreated={(food) => {
                  const mealFromLog = stack.find((s) => s.kind === 'log')?.meal
                  setStack((s) => [...s.slice(0, -1), { kind: 'detail', food, meal: mealFromLog }])
                }}
              />
            )}
          </div>
        )
      })}

      <ToastHost />
    </div>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <AppInner />
    </StoreProvider>
  )
}
