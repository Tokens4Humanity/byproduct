import { useEffect, useRef, type ReactNode } from 'react'
import { ArrowUpRight, Globe2, X, ChevronDown } from 'lucide-react'
import { type Id, type Source } from './catalog'
import type { Place } from './rules'
import sources from '../data/sources.json'
export function Pic({ id }: { id: Id }) {
  return <img alt="" className="item-pic" src={'/images/' + id + '.webp'} />
}
export function Receipts({ ids }: { ids: Source[] }) {
  return (
    <div className="receipts">
      {[...new Set(ids)].map((id) => (
        <a target="_blank" rel="noreferrer" key={id} href={sources[id][1]}>
          {sources[id][0]}
          <ArrowUpRight size={14} />
        </a>
      ))}
    </div>
  )
}
export function Modal({
  title,
  children,
  close,
  wide = false,
}: {
  title: string
  children: ReactNode
  close: () => void
  wide?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      el.close()
      document.body.style.overflow = ''
    }
  }, [])
  return (
    <dialog
      ref={ref}
      className={wide ? 'wide' : ''}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
      aria-label={title}
    >
      <div className="modal-body">
        <div className="split modal-title">
          <h2>{title}</h2>
          <button className="iconbtn" aria-label="Close dialog" onClick={close}>
            <X size={21} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
export type Here = { place: Place; changePlace: () => void }
export function LocationButton({ place, changePlace }: Here) {
  return (
    <button
      className="location"
      aria-label={'Choose country, ' + place.name}
      onClick={changePlace}
    >
      <Globe2 size={17} />
      <span>{place.name}</span>
      <ChevronDown size={15} />
    </button>
  )
}
export function TextLink({
  to,
  children,
}: {
  to: string
  children: ReactNode
}) {
  return (
    <a className="textlink" target="_blank" rel="noreferrer" href={to}>
      {children}
      <ArrowUpRight size={15} />
    </a>
  )
}
