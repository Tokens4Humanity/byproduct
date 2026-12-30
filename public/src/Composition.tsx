import { useState } from 'react'
import { Check, ChevronDown, RotateCcw } from 'lucide-react'
import {
  materialName,
  materialGroup,
  type Piece,
  type Component,
} from './inference'
import { details } from './advice'
import type { Scan } from './recognition'
import { Modal, TextLink } from './common'
import { PartIcon } from './PartIcon'
import sources from '../data/sources.json'
export function SampleCredit({ example }: { example: Scan['example'] }) {
  if (example === 'scissors')
    return (
      <small className="photo-credit">
        <TextLink to={sources.scissors[1]}>Photo by Srini297</TextLink> ·{' '}
        <TextLink to="https://creativecommons.org/licenses/by-sa/4.0/">
          CC BY-SA 4.0
        </TextLink>
      </small>
    )
  if (example === 'sleeve')
    return (
      <small className="photo-credit">
        <TextLink to={sources.skyr[1]}>
          Photo by elbin · Open Food Facts
        </TextLink>{' '}
        ·{' '}
        <TextLink to="https://creativecommons.org/licenses/by-sa/3.0/">
          CC BY-SA 3.0
        </TextLink>
      </small>
    )
  return null
}
export function summary(pieces: Piece[]) {
  const names = pieces.map((p) => materialName(p.id))
  if (!names.length) return 'Material unclear'
  return (
    names.slice(0, 3).join(' + ') +
    (names.length > 3 ? ' + ' + (names.length - 3) + ' more' : '')
  )
}
export function Composition({
  pieces,
  name,
}: {
  pieces: Piece[]
  name?: string
}) {
  return (
    <div aria-live="polite">
      <strong>
        {name
          ? 'Looks like ' + name.toLowerCase()
          : pieces.length
            ? 'Likely materials'
            : 'Which materials can you see?'}
      </strong>
      {pieces.length > 0 && (
        <div className="inferred">
          {pieces.map(({ id, source }) => (
            <div key={id}>
              <PartIcon kind={details[id].icon} />
              <span>
                <b>{materialName(id)}</b>
                <small>{source}</small>
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
const all = Object.keys(details) as Component[]
export function MaterialEditor({
  value,
  alternatives,
  change,
  reset,
  startOpen = false,
}: {
  value: Piece[]
  alternatives?: Component[]
  change: (list: Piece[]) => void
  reset: () => void
  startOpen?: boolean
}) {
  const [open, setOpen] = useState(startOpen)
  const [more, setMore] = useState(false)
  const [pinned, pin] = useState<Component[]>(value.map((p) => p.id))
  const ids = value.map((p) => p.id)
  const priority: Component[] = Array.from(
    new Set<Component>([
      ...pinned,
      ...(alternatives ?? []),
      'plastic',
      'metal',
      'paper',
      'glass',
      'board',
      'electronics',
    ]),
  ).slice(0, 6)
  const marks: Component[] =
    priority.includes('plastic') ||
    ids.some((i) => materialGroup(i) === 'plastic')
      ? ['pet', 'hdpe', 'pp']
      : []
  const common = Array.from(new Set([...priority, ...marks]))
  const others = all.filter((id) => !common.includes(id))
  function select(id: Component) {
    if (ids.includes(id)) {
      change(value.filter((p) => p.id !== id))
      return
    }
    const remaining = value.filter(
      (p) => id !== materialGroup(p.id) && p.id !== materialGroup(id),
    )
    change([...remaining, { id, source: 'You' }])
  }
  function option(id: Component) {
    const selected = ids.includes(id)
    return (
      <button aria-pressed={selected} key={id} onClick={() => select(id)}>
        <PartIcon kind={details[id].icon} />
        {materialName(id)}
        {selected && <Check size={12} />}
      </button>
    )
  }
  function toggle() {
    if (!open) {
      pin(ids)
      setMore(false)
    }
    setOpen(!open)
  }
  return (
    <div className="edit-materials">
      <button className="photo-switch" aria-expanded={open} onClick={toggle}>
        Edit materials <ChevronDown size={16} />
      </button>
      {open && (
        <>
          <div
            className="choose-materials"
            role="group"
            aria-label="Choose materials"
          >
            {common.map(option)}
            {more && others.map(option)}
          </div>
          <div className="editor-actions">
            <button onClick={() => setMore(!more)} aria-expanded={more}>
              {more ? 'Fewer' : 'More materials'}
              <ChevronDown size={14} />
            </button>
            <button
              onClick={() => {
                reset()
                pin([])
              }}
            >
              <RotateCcw size={14} />
              Reset
            </button>
            <button onClick={toggle}>Done</button>
          </div>
        </>
      )}
    </div>
  )
}

export function ScannedItem({
  image,
  name,
  description,
  pieces,
  change,
  reset,
  open,
  alternatives,
}: {
  image: string
  name: string
  description?: string
  pieces: Piece[]
  change: (parts: Piece[]) => void
  reset: () => void
  open?: boolean
  alternatives?: Component[]
}) {
  const [zoom, setZoom] = useState(false)
  return (
    <div className="scan-object">
      <button
        type="button"
        className="scan-thumbnail"
        aria-label="Enlarge photo"
        onClick={() => setZoom(true)}
      >
        <img src={image} alt="Your chosen photo" />
      </button>
      <div className="scan-product">
        <strong>{name}</strong>
        {description && <div>{description}</div>}
      </div>
      <MaterialEditor
        value={pieces}
        change={change}
        reset={reset}
        startOpen={open}
        alternatives={alternatives}
      />
      {zoom && (
        <Modal title={name} close={() => setZoom(false)} wide>
          <img className="scan-full" src={image} alt={name} />
        </Modal>
      )}
    </div>
  )
}
