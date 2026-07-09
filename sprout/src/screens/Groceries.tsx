import { useState } from 'react'
import { useStore } from '../store'
import { Check, Plus, Trash } from '../icons'

export function GroceriesScreen() {
  const store = useStore()
  const [name, setName] = useState('')
  const items = store.state.groceries
  const open = items.filter((i) => !i.checked)
  const done = items.filter((i) => i.checked)

  const add = () => {
    if (name.trim()) {
      store.addGrocery(name.trim())
      setName('')
    }
  }

  return (
    <div className="screen">
      <div className="header-row">
        <h1 className="page-title">Groceries</h1>
      </div>

      <div className="add-row">
        <input
          placeholder="Add a grocery…"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && add()}
        />
        <button onClick={add} aria-label="Add grocery">
          <Plus size={24} />
        </button>
      </div>

      {items.length === 0 && (
        <div className="empty-state">
          <div className="big">🛒</div>
          Your grocery list is empty.
          <br />
          Add items here or from any product page.
        </div>
      )}

      {open.map((i) => (
        <div className="grocery-row" key={i.id}>
          <button className="grocery-check" onClick={() => store.toggleGrocery(i.id)} aria-label="Check off" />
          <span className="grocery-name">{i.name}</span>
          <button className="entry-del" onClick={() => store.removeGrocery(i.id)} aria-label="Remove">
            <Trash size={19} />
          </button>
        </div>
      ))}

      {done.length > 0 && (
        <>
          <div className="section-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>In the basket ({done.length})</span>
            <button style={{ color: 'var(--green)', fontWeight: 800, fontSize: 13.5 }} onClick={store.clearCheckedGroceries}>
              Clear
            </button>
          </div>
          {done.map((i) => (
            <div className="grocery-row" key={i.id} style={{ opacity: 0.75 }}>
              <button className="grocery-check on" onClick={() => store.toggleGrocery(i.id)} aria-label="Uncheck">
                <Check size={17} />
              </button>
              <span className="grocery-name done">{i.name}</span>
              <button className="entry-del" onClick={() => store.removeGrocery(i.id)} aria-label="Remove">
                <Trash size={19} />
              </button>
            </div>
          ))}
        </>
      )}
    </div>
  )
}
