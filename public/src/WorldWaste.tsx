import { useEffect, useRef, useState, type PointerEvent } from 'react'
import {
  ArrowDown,
  ChevronDown,
  Pause,
  Play,
  RotateCcw,
  Rotate3D,
} from 'lucide-react'
import { SearchBox } from './Materials'
import { Modal, Receipts, TextLink } from './common'
import { useUS, number, mass } from './units'
import {
  RAMP,
  heat,
  economies,
  ranking,
  wasteRate,
  orbitBy,
  type Orbit,
  perSecond,
  worldTonnes,
} from './waste'

const countryList = economies
  .map((_, i) => i)
  .sort((a, b) => economies[a].name.localeCompare(economies[b].name, 'en'))
const face = (id: number) => ({ az: -economies[id].lon, el: economies[id].lat })
function CountryTable({
  capita,
  selected,
  go,
  close,
}: {
  capita: boolean
  selected: number
  go: (i: number) => void
  close: () => void
}) {
  const us = useUS()
  const [input, search] = useState('')
  const needle = input
    .toLowerCase()
    .trim()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
  const rows = ranking(capita)
    .map((idx, k) => ({ idx, rank: k + 1, ...economies[idx] }))
    .filter((e) =>
      (e.name + ' ' + e.code)
        .toLowerCase()
        .normalize('NFD')
        .replace(/\p{Diacritic}/gu, '')
        .includes(needle),
    )
  return (
    <Modal
      title={capita ? 'Waste per person' : 'Waste by country'}
      close={close}
    >
      <SearchBox
        placeholder="Find a country or economy"
        value={input}
        set={search}
      />
      <div className="map-key">
        <span>Less</span>
        {RAMP.slice(1).map((color) => (
          <i
            key={color.join()}
            style={{ background: 'rgb(' + color.join() + ')' }}
          />
        ))}
        <span>More</span>
        <small>World Bank · 2022</small>
      </div>
      <div className="waste-list">
        {rows.map((r) => (
          <button
            key={r.code}
            aria-pressed={selected === r.idx}
            onClick={() => {
              go(r.idx)
              close()
            }}
          >
            <span>{r.rank}</span>
            <i
              style={{
                background: 'rgb(' + RAMP[heat(r.idx, capita)].join() + ')',
              }}
            />
            <span>{r.name}</span>
            <b>{wasteRate(r, capita, us)}</b>
          </button>
        ))}
        {!rows.length && <p>No match in the World Bank data.</p>}
      </div>
    </Modal>
  )
}
function WasteGlobe() {
  const us = useUS()
  const [selected, select] = useState(0),
    [capita, perPerson] = useState(false)
  const [hover, hoverOn] = useState(-1)
  const [table, showTable] = useState(false)
  const [orbit, turn] = useState<Orbit>(() => ({ az: -94, el: 25 }))
  const [engine, ready] = useState<typeof import('./globe')>()
  const globe = useRef<HTMLCanvasElement>(null)
  const pick = useRef<(x: number, y: number) => number>(() => -1)
  const held = useRef<{
    x: number
    y: number
    id: number
    start: Orbit
    moved: boolean
  } | null>(null)
  const anim = useRef(0)
  const focus = hover < 0 ? selected : hover
  const r = economies[focus]
  const top = ranking(capita).slice(0, 3)
  useEffect(() => {
    let live = true
    import('./globe')
      .then((m) => {
        if (live) ready(m)
      })
      .catch(() => {})
    return () => {
      live = false
      cancelAnimationFrame(anim.current)
    }
  }, [])
  useEffect(() => {
    if (!engine || !globe.current) return
    const c = globe.current
    const raf = requestAnimationFrame(() => {
      pick.current = engine.paint(c, orbit, selected, capita)
    })
    return () => cancelAnimationFrame(raf)
  }, [engine, orbit, selected, capita])
  function choose(idx: number) {
    if (idx < 0) return
    hoverOn(-1)
    select(idx)
    cancelAnimationFrame(anim.current)
    const target = face(idx)
    const dx = ((((target.az - orbit.az) % 360) + 540) % 360) - 180
    const dy = target.el - orbit.el
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      turn(target)
      return
    }
    const start = performance.now()
    const frame = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - start) / 510))
      const t = p * p * (3 - 2 * p)
      turn(orbitBy(orbit, dx * t, dy * t))
      if (p < 1) anim.current = requestAnimationFrame(frame)
    }
    anim.current = requestAnimationFrame(frame)
  }
  function hit(e: PointerEvent<HTMLCanvasElement>) {
    const b = e.currentTarget.getBoundingClientRect()
    return pick.current(
      (e.clientX - b.left) / b.width,
      (e.clientY - b.top) / b.height,
    )
  }
  return (
    <div className="globe-panel">
      <div className="globe-header">
        <h2>Who makes it?</h2>
        <div className="waste-toggle">
          <button aria-pressed={!capita} onClick={() => perPerson(false)}>
            Total
          </button>
          <button aria-pressed={capita} onClick={() => perPerson(true)}>
            Per person
          </button>
        </div>
      </div>
      <div className="planet">
        <canvas
          ref={globe}
          width="790"
          height="790"
          role="application"
          tabIndex={0}
          aria-label="Waste generation globe. Drag or use arrow keys to rotate. Tap a country to inspect it."
          data-azimuth={orbit.az.toFixed(2)}
          data-elevation={orbit.el.toFixed(2)}
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0) return
            cancelAnimationFrame(anim.current)
            hoverOn(-1)
            e.currentTarget.setPointerCapture(e.pointerId)
            held.current = {
              x: e.clientX,
              y: e.clientY,
              id: e.pointerId,
              start: orbit,
              moved: false,
            }
          }}
          onLostPointerCapture={() => {
            held.current = null
          }}
          onPointerMove={(e) => {
            const d = held.current
            if (!d) {
              if (e.pointerType === 'mouse') hoverOn(hit(e))
              return
            }
            if (e.pointerId !== d.id) return
            const dx = e.clientX - d.x,
              dy = e.clientY - d.y,
              scale = 180 / e.currentTarget.clientWidth
            if (!d.moved && Math.hypot(dx, dy) < 4) return
            d.moved = true
            turn(orbitBy(d.start, dx * scale, dy * scale))
          }}
          onPointerLeave={() => hoverOn(-1)}
          onPointerUp={(e) => {
            const d = held.current
            if (!d || d.id !== e.pointerId) return
            held.current = null
            if (!d.moved) choose(hit(e))
          }}
          onPointerCancel={() => {
            held.current = null
          }}
          onKeyDown={(e) => {
            if (e.key === 'Home') {
              e.preventDefault()
              choose(selected)
              return
            }
            const step: Record<string, [number, number]> = {
              ArrowRight: [12, 0],
              ArrowLeft: [-12, 0],
              ArrowUp: [0, -12],
              ArrowDown: [0, 12],
            }
            if (!step[e.key]) return
            e.preventDefault()
            cancelAnimationFrame(anim.current)
            turn((o) => orbitBy(o, ...step[e.key]))
          }}
        >
          Use the country selector to explore the same national estimates.
        </canvas>
        <button
          className="globe-reset"
          title="Center selected country"
          aria-label="Center selected country"
          onClick={() => choose(selected)}
        >
          <RotateCcw size={15} />
        </button>
        <span className="globe-grab">
          <Rotate3D size={16} /> Drag
        </span>
      </div>
      <div className="country-stat">
        <div>
          <strong>{r.name}</strong>
          <ChevronDown size={16} />
          <select
            aria-label="Waste by country or economy"
            value={economies[selected].code}
            onChange={(e) =>
              choose(economies.findIndex((o) => o.code === e.target.value))
            }
          >
            {countryList.map((i) => (
              <option key={i} value={economies[i].code}>
                {economies[i].name}
              </option>
            ))}
          </select>
        </div>
        <b>{wasteRate(r, capita, us)}</b>
      </div>
      <div className="rankings" aria-label="Highest national rates">
        {top.map((i, j) => (
          <button
            onClick={() => choose(i)}
            key={i}
            aria-pressed={selected === i}
          >
            <span>{j + 1}.</span> {economies[i].name}
          </button>
        ))}
        <button className="see-ranks" onClick={() => showTable(true)}>
          All {economies.length} <ChevronDown size={14} />
        </button>
      </div>
      {table && (
        <CountryTable
          capita={capita}
          selected={selected}
          go={choose}
          close={() => showTable(false)}
        />
      )}
    </div>
  )
}

// Each timed drop represents one more second of the same annual flow.
// The pile is an illustration, never a physical volume calculated from mass.
const random = (i: number) => {
  const x = Math.sin(789.3 * i + 22.1) * 25674.67
  return x - Math.floor(x)
}
function drawPile(
  c: CanvasRenderingContext2D,
  base: HTMLImageElement,
  loose: HTMLImageElement,
  seconds: number,
) {
  const w = c.canvas.width,
    h = c.canvas.height
  c.clearRect(0, 0, w, h)
  const factor = w / 1000
  c.save()
  c.scale(factor, factor)
  const bottom = h / factor - 12
  const age = Math.floor(seconds * 3)
  // Monotonic growth, gradually fitting the heap to the viewer.
  const growth = 1 - 1 / Math.pow(1 + seconds / 9, 0.62)
  const width = 790 + growth * 207,
    left = (1000 - width) / 2
  const top = bottom - width / 2
  const fresh = Math.max(0, age - 59)
  const draw = (j: number, front: boolean) => {
    const t = seconds - j / 3
    const amt = Math.min(1, t / 0.79)
    const p = random(j * 9 + 1)
    const side = (p - 0.5) * 0.84
    const rot = (random(j * 9 + 2) - 0.5) * 1.25
    const id = (Math.floor(random(j * 9 + 3) * 5) + j) % 6
    const s = (0.084 + random(j * 9 + 5) * 0.093) * width
    const level = 1 - Math.pow(Math.abs(side) * 1.98, 1.3)
    const atRest =
      bottom -
      width * (0.09 + 0.344 * level) +
      (random(j * 9 + 8) - 0.5) * 0.044 * width
    const rise = front ? s * 0.47 : 0
    const bounce = Math.max(0, 1 - (t - 0.79) * 2.8)
    const x = 500 + width * side + (1 - amt) * rot * s * 0.9
    const y =
      amt * amt * (atRest + s + rise) -
      s -
      (amt === 1 ? Math.abs(Math.sin((t - 0.79) * 10)) * bounce * 19 : 0)
    const size = s * (front ? 1.12 : 1)
    c.save()
    c.translate(x, y)
    c.rotate(rot + (amt - 1) * 3 * rot + (amt === 1 ? bounce * 0.16 : 0))
    // Let each falling piece appear below the type without a hard canvas edge.
    if (amt < 1)
      c.globalAlpha = Math.max(0, Math.min(1, (y / size - 0.18) / 0.4))
    if (age - j >= (front ? 14 : 44))
      c.globalAlpha = Math.max(
        0,
        Math.min(1, ((front ? 23 : 59) + j - seconds * 3) / (front ? 9 : 15)),
      )
    c.drawImage(
      loose,
      (id % 3) * 300,
      Math.floor(id / 3) * 300,
      300,
      300,
      -size * 0.5,
      -size * 0.5,
      size,
      size,
    )
    c.restore()
  }
  // Older layers sit behind the nearer, higher-contrast heap.
  for (let j = fresh; j <= age; j++) if (j % 4 !== 1) draw(j, false)
  c.drawImage(base, left, top, width, width / 2)
  for (let j = Math.max(fresh, age - 23); j <= age; j++)
    if (j % 4 === 1) draw(j, true)
  c.restore()
}
function Pile() {
  const us = useUS()
  const pile = useRef<HTMLCanvasElement>(null)
  const counter = useRef<HTMLElement>(null)
  const start = useRef(0),
    elapsed = useRef(0)
  const [pause, setPause] = useState(false)
  const [still, reduced] = useState(false)
  const [loaded, show] = useState(false)
  const rate = perSecond(worldTonnes, us)
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const apply = () => reduced(media.matches)
    apply()
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [])
  useEffect(() => {
    const canvas = pile.current!
    const ctx = canvas.getContext('2d')
    const a = new Image(),
      b = new Image()
    a.src = '/watch/heap.webp'
    b.src = '/watch/debris.webp'
    let raf = 0,
      live = true,
      canDraw = false,
      inView = true,
      last = -100,
      lastNumber = -1000
    start.current = performance.now()
    const update = (now: number) => {
      const seconds =
        elapsed.current + (pause ? 0 : Math.max(0, now - start.current) / 1000)
      if (
        counter.current &&
        (now - lastNumber >= (still ? 1000 : 88) || pause)
      ) {
        const total = seconds * rate
        counter.current.textContent =
          total < 1e8
            ? number(total, 0)
            : total < 1e9
              ? number(total / 1e6, 2) + 'M'
              : number(total / 1e9, 3) + 'B'
        lastNumber = now
      }
      if (canDraw && ctx && (now - last >= 40 || pause)) {
        drawPile(ctx, a, b, still ? 0 : seconds)
        last = now
      }
      if (!pause && inView && live) raf = requestAnimationFrame(update)
    }
    const refresh = () => {
      cancelAnimationFrame(raf)
      last = -100
      lastNumber = -1000
      update(performance.now())
    }
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      if (inView) refresh()
    })
    observer.observe(canvas)
    Promise.all([a.decode(), b.decode()])
      .then(() => {
        if (!live || !ctx) return
        canDraw = true
        refresh()
        show(true)
      })
      .catch(() => {})
    refresh()
    return () => {
      if (!pause) elapsed.current += (performance.now() - start.current) / 1000
      observer.disconnect()
      live = false
      cancelAnimationFrame(raf)
    }
  }, [rate, pause, still])
  return (
    <div className="waste-left">
      <p className="waste-lead">Trash generated since you got here</p>
      <div className="waste-number">
        <span>
          <b ref={counter}>0</b> {mass(us)}
        </span>
        <button
          aria-label={pause ? 'Resume waste counter' : 'Pause waste counter'}
          onClick={() => setPause(!pause)}
        >
          {pause ? (
            <Play size={16} fill="currentColor" />
          ) : (
            <Pause size={16} fill="currentColor" />
          )}
        </button>
      </div>
      <p className="waste-flow">
        About{' '}
        <strong>
          {number(rate, 0)} {mass(us)} every second
        </strong>{' '}
        worldwide.
      </p>
      <div
        className="trash-stage"
        role="img"
        aria-label="A growing pile of bags, broken boxes and discarded packaging"
      >
        {!loaded && <img src="/watch/heap.webp" alt="" />}
        <canvas width="1470" height="780" aria-hidden="true" ref={pile} />
      </div>
    </div>
  )
}
export function WorldWaste() {
  return (
    <>
      <div className="world-title">
        <h1>Landfill watch</h1>
        <a href="#satellites">
          Satellite images <ArrowDown size={17} />
        </a>
      </div>
      <div className="waste-world">
        <Pile />
        <WasteGlobe />
      </div>
      <details className="world-note">
        <summary>
          Municipal waste generated · World Bank, 2022 <ChevronDown size={15} />
        </summary>
        <p>
          A new load every second. The counter spreads the World Bank’s annual
          global estimate across 365 days. The pile illustrates waste generated,
          including material later recovered or burned.
        </p>
        <p>
          The globe uses separate 2022 estimates for 217 economies. Darker,
          taller tiles mean more waste. Each country has one rate. Gray means no
          estimate. The Bank adjusts aggregate totals separately for missing
          flows.
        </p>
        <p>
          Country data adapted from the World Bank under{' '}
          <TextLink to="https://creativecommons.org/licenses/by/4.0/">
            CC BY 4.0
          </TextLink>
          .
        </p>
        <Receipts
          ids={['worldWaste', 'wasteData', 'wasteAdjust', 'geography']}
        />
      </details>
    </>
  )
}
