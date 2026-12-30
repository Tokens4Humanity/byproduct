import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react'
import { Check, ChevronDown, Search, X } from 'lucide-react'

type Choice = {
  id: string
  label: string
  group?: string
  keywords?: string
}

type Props = {
  label: string
  options: Choice[]
  value: string
  onChange: (value: string) => void
  disabled?: boolean
}

function normalize(input: string) {
  return input
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/ł/g, 'l')
}

// Keep the list in the top layer, including inside the photo editor's modal.
function anchor(
  trigger: HTMLButtonElement,
  menu: HTMLDivElement,
  close: () => void,
) {
  const view = window.visualViewport
  const position = () => {
    const rect = trigger.getBoundingClientRect()
    const left = (view?.offsetLeft ?? 0) + 8
    const top = (view?.offsetTop ?? 0) + 8
    const right = left + (view?.width ?? window.innerWidth) - 16
    const bottom = top + (view?.height ?? window.innerHeight) - 16
    const grouped = !!menu.querySelector('.select-group')
    const width = Math.min(
      right - left,
      Math.max(rect.width, grouped ? 348 : 272),
    )
    const above = rect.top - top - 6
    const below = bottom - rect.bottom - 6
    const up = below < 285 && above > below
    // Leave room for complete rows wherever the viewport allows it.
    const rowHeight = window.matchMedia('(pointer:coarse)').matches ? 44 : 40
    // Account for the search field, frame, list padding and first group label.
    const inset = 58 + (grouped ? 34 : 0)
    const maxRows = Math.floor((350 - inset) / rowHeight)
    const availableRows = Math.floor(((up ? above : below) - inset) / rowHeight)
    const rows = Math.max(2, Math.min(availableRows, maxRows))
    const height = Math.min(bottom - top, inset + rows * rowHeight)
    const y = up ? rect.top - 6 - height : rect.bottom + 6
    Object.assign(menu.style, {
      left: Math.max(left, Math.min(rect.left, right - width)) + 'px',
      top: Math.max(top, Math.min(y, bottom - height)) + 'px',
      maxHeight: height + 'px',
      width: width + 'px',
      transform: up ? 'translateY(calc(' + height + 'px - 100%))' : '',
    })
  }
  const outside = (event: Event) => {
    const target = event.target as Node
    if (!trigger.contains(target) && !menu.contains(target)) close()
  }
  const scroll = (e: Event) => {
    if (menu.contains(e.target as Node)) return
    const rect = trigger.getBoundingClientRect()
    if (rect.bottom < 0 || rect.top > window.innerHeight) close()
    else position()
  }
  menu.showPopover?.()
  position()
  const observer = new ResizeObserver(position)
  observer.observe(trigger)
  window.addEventListener('resize', position)
  document.addEventListener('scroll', scroll, true)
  document.addEventListener('pointerdown', outside, true)
  document.addEventListener('focusin', outside, true)
  view?.addEventListener('resize', position)
  view?.addEventListener('scroll', position)
  return () => {
    observer.disconnect()
    window.removeEventListener('resize', position)
    document.removeEventListener('scroll', scroll, true)
    document.removeEventListener('pointerdown', outside, true)
    document.removeEventListener('focusin', outside, true)
    view?.removeEventListener('resize', position)
    view?.removeEventListener('scroll', position)
  }
}

export function Select({ label, options, value, onChange, disabled }: Props) {
  const id = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [index, setIndex] = useState(0)
  const selected = options.findIndex((o) => o.id === value)
  const current = options[selected]?.label ?? label
  const terms = normalize(query.trim()).split(/\s+/)
  const matches =
    open && query
      ? options.filter((o) => {
          const text = normalize([o.label, o.group, o.keywords, o.id].join(' '))
          return terms.every((term) => text.includes(term))
        })
      : options
  const active = Math.max(0, Math.min(index, matches.length - 1))
  const visible = open && !disabled

  useLayoutEffect(() => {
    if (!visible) return
    const cleanup = anchor(trigger.current!, menu.current!, () =>
      setOpen(false),
    )
    input.current!.focus({ preventScroll: true })
    return cleanup
  }, [visible])

  useLayoutEffect(() => {
    if (!visible) return
    const row = list.current?.querySelector<HTMLElement>('[data-active="true"]')
    if (!row || !list.current) return
    const box = list.current.getBoundingClientRect()
    const item = row.getBoundingClientRect()
    const margin = 5
    if (item.top < box.top + margin)
      list.current.scrollTop += item.top - box.top - margin
    else if (item.bottom > box.bottom - margin)
      list.current.scrollTop += item.bottom - box.bottom + margin
  }, [active, query, visible])

  function show(seed = '', start = selected) {
    setIndex(seed ? 0 : Math.max(0, start))
    setQuery(seed)
    setOpen(true)
  }

  function dismiss() {
    setOpen(false)
    trigger.current?.focus({ preventScroll: true })
  }

  function commit(choice: Choice) {
    dismiss()
    if (choice.id !== value) onChange(choice.id)
  }

  function navigate(e: KeyboardEvent<HTMLInputElement>) {
    if (e.nativeEvent.isComposing) return
    if (e.key === 'Tab') {
      dismiss()
      return
    }
    const last = matches.length - 1
    const step: Record<string, number> = {
      ArrowDown: active === last ? 0 : active + 1,
      ArrowUp: active <= 0 ? last : active - 1,
      PageDown: Math.min(last, active + 6),
      PageUp: Math.max(0, active - 6),
      Home: 0,
      End: last,
    }
    if (e.key === 'Escape') dismiss()
    else if (e.key === 'Enter') {
      if (matches[active]) commit(matches[active])
    } else if (Object.hasOwn(step, e.key)) setIndex(step[e.key])
    else return
    e.preventDefault()
    e.stopPropagation()
  }

  return (
    <div className="select-field">
      <button
        type="button"
        ref={trigger}
        className="select-trigger"
        aria-label={label}
        aria-description={current}
        aria-haspopup="dialog"
        aria-expanded={visible}
        aria-controls={visible ? id : undefined}
        value={value}
        disabled={disabled}
        onClick={() => (visible ? dismiss() : show())}
        onKeyDown={(e) => {
          if (e.ctrlKey || e.metaKey || e.altKey) return
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') show()
          else if (e.key === 'Home') show('', 0)
          else if (e.key === 'End') show('', options.length - 1)
          else if (e.key.length === 1 && e.key !== ' ') show(e.key)
          else return
          e.preventDefault()
        }}
      >
        <span>{current}</span>
        <ChevronDown size={16} aria-hidden />
      </button>
      {visible && (
        <div
          ref={menu}
          className="select-menu"
          id={id}
          role="dialog"
          aria-label={label}
          popover="manual"
          onMouseDown={(e) => {
            // A modal dialog steals focus from non-focusable rows on mousedown
            // and would dismiss the picker before their click can be delivered.
            if (e.target !== input.current) e.preventDefault()
          }}
        >
          <div className="select-search">
            <Search size={17} aria-hidden />
            <input
              ref={input}
              role="combobox"
              aria-expanded="true"
              aria-controls={id + '-list'}
              aria-autocomplete="list"
              aria-activedescendant={
                matches.length ? id + '-' + active : undefined
              }
              aria-label={'Search ' + label.toLowerCase()}
              placeholder="Search…"
              autoComplete="off"
              spellCheck={false}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setIndex(0)
              }}
              onKeyDown={navigate}
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                tabIndex={-1}
                onClick={() => {
                  setQuery('')
                  setIndex(Math.max(0, selected))
                  input.current?.focus()
                }}
              >
                <X size={15} />
              </button>
            )}
          </div>
          <div
            id={id + '-list'}
            className="select-list"
            ref={list}
            role="listbox"
            aria-label={label}
          >
            {matches.map((choice, i) => (
              <div key={choice.id} role="presentation">
                {choice.group && choice.group !== matches[i - 1]?.group && (
                  <div className="select-group" aria-hidden>
                    {choice.group}
                  </div>
                )}
                <div
                  role="option"
                  id={id + '-' + i}
                  aria-selected={choice.id === value}
                  aria-description={choice.group}
                  data-active={active === i}
                  data-value={choice.id}
                  onPointerMove={(e) => {
                    if (e.pointerType === 'mouse' && i !== active) setIndex(i)
                  }}
                  onClick={() => commit(choice)}
                >
                  {choice.label}
                  {choice.id === value && <Check size={16} aria-hidden />}
                </div>
              </div>
            ))}
          </div>
          {!matches.length && <div role="status">No matches</div>}
        </div>
      )}
    </div>
  )
}
