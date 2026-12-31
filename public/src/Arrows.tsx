import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { HAIRLINE, type Share, type Shares } from './symbol'

// The arrow of the byproduct logo, turned three times around its center. The blue
// line runs down the middle of it, so its width reads against the full arrow.
const OUTLINE =
  'M17.7 17.45 23.8 6.9C27.4.6 36.6.6 40.2 6.9L45.6 16.25l5-2.9-2.8 16.25-15.4-5.8 5-2.9L32 11.6l-6.15 10.55z'
const LINE = 'M21.775 19.8 27.925 9.25A4.705 4.705 0 0 1 36.075 9.25L47.8 29.6'
const TIP = 'M47.8 29.6 50.6 13.35 32.4 23.8z'
const SMALLEST_TIP = 0.16

export function ArrowShapes() {
  return (
    <svg className="arrow-shapes" width="0" height="0" aria-hidden="true">
      <defs>
        <path id="arrow" d={OUTLINE} />
        <clipPath id="arrow-edge">
          <path d={OUTLINE} />
        </clipPath>
      </defs>
    </svg>
  )
}
function kind(share: Share) {
  if (share == null) return 'unknown'
  // More than everything has no width inside the arrow. Say so, don't draw it.
  if (share > 1) return 'over'
  return share === 1 ? 'full' : share === 0 ? 'none' : 'known'
}
export function Arrows({
  shares,
  hairline = HAIRLINE,
}: {
  shares: Shares
  hairline?: number
}) {
  return (
    <svg className="arrows" viewBox="0 0 64 60" aria-hidden="true">
      {shares.map((share, i) => {
        const drawn = share == null || share > 1 ? 0 : share
        const width = {
          '--share': drawn,
          '--tip': Math.max(drawn, SMALLEST_TIP),
        } as CSSProperties
        return (
          <g
            key={i}
            className={kind(share)}
            style={width}
            transform={`rotate(${i * 120} 32 34.6)`}
          >
            <use href="#arrow" className="lost" />
            <g className="kept" clipPath="url(#arrow-edge)">
              <path d={LINE} className="line" />
              <path d={LINE} className="hairline" strokeWidth={hairline} />
              <path d={TIP} className="tip" />
            </g>
            <use
              href="#arrow"
              className="outline"
              clipPath="url(#arrow-edge)"
            />
          </g>
        )
      })}
    </svg>
  )
}
// Screen pixels per unit of the drawing, for saying when a line is not to scale.
// The first tile can be larger than the others, and the last one never is.
export function usePixels<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [pixels, measure] = useState(0)
  useEffect(() => {
    const drawing = Array.from(ref.current!.querySelectorAll('.arrows')).at(-1)
    if (!drawing) return
    const observer = new ResizeObserver(([entry]) =>
      measure(entry.contentRect.width / 64),
    )
    observer.observe(drawing)
    return () => observer.disconnect()
  }, [])
  return [ref, pixels] as const
}
