import { useEffect, useState } from 'react'
import { ChevronDown, Droplets } from 'lucide-react'
import type { Id } from './catalog'
import type { Place } from './rules'
import { Modal, Receipts } from './common'
import { FoodPictures } from './FoodPictures'
import { foodPrep } from './food'
import { mass, useUS } from './units'

export function Residue({ id, place }: { id: Id; place: Place }) {
  const [open, setOpen] = useState(false)
  const item = foodPrep(id, place)
  const unit = mass(useUS())
  useEffect(() => {
    const link = new URL(location.href)
    if (
      link.pathname === '/check/' + id &&
      link.searchParams.get('wash') === '1'
    )
      setOpen(true)
  }, [id])
  if (!item) return null
  function toggle(value: boolean) {
    setOpen(value)
    const link = new URL(location.href)
    // A personal scan stays on its current page. Never put its data in a URL.
    if (link.pathname !== '/check/' + id) return
    if (value) link.searchParams.set('wash', '1')
    else link.searchParams.delete('wash')
    history.replaceState(history.state, '', link)
  }
  return (
    <>
      <button
        className="wash-question"
        aria-haspopup="dialog"
        onClick={() => toggle(true)}
      >
        <Droplets size={18} aria-hidden="true" />
        Do I need to wash it?
      </button>
      {open && (
        <Modal title={item.answer} close={() => toggle(false)}>
          <div className="wash-answer">
            <FoodPictures item={item} />
            <p>
              {item.rinse && <>{item.rinse} </>}
              {item.sorting}
            </p>
            <h3>Where does the residue go?</h3>
            <p>{item.process}</p>
            <details
              onToggle={({ currentTarget: section }) => {
                if (section.open) section.scrollIntoView({ block: 'start' })
              }}
            >
              <summary>
                See the evidence <ChevronDown size={16} />
              </summary>
              {id === 'jug' && (
                <p>
                  ReMA’s 2025 specification calls for empty bottles. Liquid
                  residue can be up to 2% of the weight of an entire bale of
                  uncolored HDPE. No per-jug limit is given.
                </p>
              )}
              {id === 'yogurt' && (
                <p>
                  Ölbronn, Germany, January 2023. Researchers weighed each cup,
                  then washed, dried and weighed it again. Relative to the clean
                  packaging, the residue averaged 11.7&nbsp;{unit} per 100&nbsp;
                  {unit}. The study didn’t measure rejection rates.
                </p>
              )}
              <Receipts ids={item.refs} />
            </details>
          </div>
        </Modal>
      )}
    </>
  )
}
