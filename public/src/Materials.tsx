import { useState } from 'react'
import { Search, ArrowUpRight, ArrowRight } from 'lucide-react'
import { categories, ids, items, type Id } from './catalog'
import { TableLink } from './PeriodicTable'
import { SymbolLink } from './SymbolPage'
import { RefillLink } from './RefillPage'
import { Pic } from './common'
import {
  materialIds,
  material,
  axes,
  axisTitle,
  itemMaterial,
  reportPath,
  reportMaterial,
} from './impact'
import { mass, useUS } from './units'
import { Relative } from './Comparison'
import { hasPrep } from './food'
import { verdict, landfillBasis, isReject } from './verdict'

const cleaning =
  /\b(wash(?:ed|ing)?|rins(?:e|ing|ed)|scrub(?:bing)?|residues?|dirty|clean(?:ing)?)\b/i
const questionWords =
  /\b(a|an|are|before|do|does|for|have|how|i|in|is|it|left|me|my|need|of|on|recycling|recycle|should|the|to|what|with)\b/g

// An explicit household format must not inherit a clean-resin comparison.
// Keep broader searches like "foil" open to lids, sheets, trays and wrappers.
export function kitchenFormat(query: string): Id | undefined {
  const name = query
    .toLowerCase()
    .replace(/[?,!.]/g, ' ')
    .replace(/^\s*can i /, '')
    .replace(questionWords, ' ')
    .replace(/\b(recyclable|used|clean|dirty|rolls?|sheets?|crumpled)\b/g, ' ')
    .trim()
    .replace(/\s+/g, ' ')
  if (
    /^(?:(?:aluminum|aluminium|kitchen|household|loose|tin) foil|tinfoil|reynolds wrap|alufolie|folia aluminiowa)$/.test(
      name,
    )
  )
    return 'foil'
  if (name === 'foil' && !/^\s*foil\s*$/i.test(query)) return 'foil'
  if (/^(?:(?:aluminum |aluminium )?foil (?:pan|tray)s?)$/.test(name))
    return 'foilpan'
  if (
    /^(?:(?:plastic )?cling(?: ?film| ?wrap)?|plastic (?:food )?wrap(?: foil)?|plastic foil|wrap|saran(?: wrap| cling plus)?|(?:kitchen|food|sandwich) wrap|frischhaltefolie|folia spo[zż]ywcza)$/.test(
      name,
    )
  )
    return 'cling'
}

export function itemPath(id: Id, q = '') {
  return '/check/' + id + (hasPrep(id) && cleaning.test(q) ? '?wash=1' : '')
}
export function matches(id: Id, query: string) {
  const exact = kitchenFormat(query)
  if (exact) return id === exact
  const it = items[id]
  const text = [it.name, it.category, it.material, it.keywords]
    .join(' ')
    .toLowerCase()
  const q = query
    .toLowerCase()
    .replace(/[?,!.]/g, ' ')
    .replace(/\b(bottle|jug|jar|cup|tub|carton|tray|can|lid)s\b/g, '$1')
  const hasWords = (input: string) =>
    input
      .trim()
      .split(/\s+/)
      .every((w) => text.includes(w))
  if (hasWords(q)) return true
  if (!hasPrep(id) || !cleaning.test(q)) return false
  const topic = q
    .replace(/^\s*can i /, '')
    .replace(questionWords, ' ')
    .replace(cleaning, ' ')
  return hasWords(topic)
}
export function SearchBox({
  value,
  set,
  placeholder = 'Find an item or material',
}: {
  value: string
  set: (s: string) => void
  placeholder?: string
}) {
  return (
    <label className="searchbox">
      <Search size={19} />
      <input
        aria-label={placeholder}
        placeholder={placeholder}
        type="search"
        value={value}
        onChange={(e) => set(e.target.value)}
      />
    </label>
  )
}
export function matchingItems(query: string): Id[] {
  // A package can contain foil without being a sheet, lid or tray.
  if (/^\s*foil\s*$/i.test(query)) return ['foil', 'lid', 'foilpan']
  return ids.filter((id) => matches(id, query))
}
export function Finder({ photo }: { photo: () => void }) {
  const [q, set] = useState('')
  const rows = matchingItems(q)
  return (
    <>
      <SearchBox value={q} set={set} />
      <div className="optionList">
        {rows.map((k) => (
          <a href={itemPath(k, q)} key={k}>
            <Pic id={k} />
            <span>
              {items[k].name}
              <small>{items[k].material}</small>
            </span>
            <ArrowRight size={17} />
          </a>
        ))}
        {!rows.length && (
          <div className="miss">
            <p>No match. A photo can still tell us the likely materials.</p>
            <button className="primary" onClick={photo}>
              Check a photo <ArrowRight size={17} />
            </button>
          </div>
        )}
      </div>
    </>
  )
}
export function Materials() {
  const unit = mass(useUS())
  const [q, set] = useState(''),
    [category, choose] = useState('All')
  const exact = kitchenFormat(q)
  const found = matchingItems(q)
  const query = q.trim().toLowerCase()
  const rows = materialIds.flatMap((id) => {
    const m = material(id)
    if (category !== 'All' && category !== m.group) return []
    const examples = found.filter((x) => itemMaterial[x] === id)
    return m.reports.flatMap((r, i) => {
      if (exact && r.format !== exact) return []
      const name = reportMaterial(id, r)
      const match =
        [name, m.group].some((s) => s.toLowerCase().includes(query)) ||
        examples.some((x) =>
          r.format
            ? r.format === x || (x === 'lid' && r.format === 'foil')
            : !m.reports.some((other) => other.format === x),
        )
      const call = verdict(id, r)
      return match ||
        [r.route, r.ruling, call.label].some((text) =>
          (' ' + text.toLowerCase()).includes(' ' + query),
        )
        ? [{ name, r, call, href: reportPath(id, i) }]
        : []
    })
  })
  return (
    <main className="wrap sub guide">
      <div className="guide-call">
        <div>
          <h1>Is recycling worth it?</h1>
          <p className="lead">Made from scrap vs. made from scratch.</p>
          <div className="guide-links">
            <SymbolLink />
            <RefillLink />
          </div>
        </div>
        <TableLink />
      </div>
      <div className="spotlights">
        <a href="/materials/paper">
          <Pic id="paper" />
          <span>
            <b>40.3 {unit} lost</b>per 100 {unit} of office paper collected
          </span>
          <ArrowUpRight />
        </a>
        <a href="/materials/pet?route=enzymatic">
          <Pic id="bottle" />
          <span>
            <b>16% more CO₂e</b>for one enzymatic PET process
          </span>
          <ArrowUpRight />
        </a>
        <a href="/materials/aluminum">
          <Pic id="can" />
          <span>
            <b>80% less energy</b>to make cans with scrap
          </span>
          <ArrowUpRight />
        </a>
      </div>
      <div className="split filters">
        <h2>Material guide</h2>
        <SearchBox value={q} set={set} placeholder="Find a material or item" />
      </div>
      <div className="chips category">
        {['All', ...categories].map((c) => (
          <button
            key={c}
            aria-pressed={category === c}
            onClick={() => choose(c)}
          >
            {c}
          </button>
        ))}
      </div>
      <p className="table-note">
        Change vs. new unless marked. Blue is lower. Red is higher. A dash means
        no comparison.
      </p>
      <table className="material-table">
        <thead>
          <tr>
            <th>Material</th>
            {axes.map((k) => (
              <th key={k} scope="col">
                {axisTitle[k]}
              </th>
            ))}
            <th scope="col">
              Lost<small>by weight</small>
            </th>
            <th>Verdict</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ name, r, call, href }) => (
            <tr key={href} onClick={() => location.assign(href)}>
              <td>
                <a href={href} onClick={(e) => e.stopPropagation()}>
                  {name}
                  <ArrowUpRight size={15} />
                </a>
                <small>{r.route}</small>
              </td>
              {axes.map((k) => (
                <td key={k} data-field={axisTitle[k]}>
                  <Relative k={k} r={r} />
                </td>
              ))}
              <td data-field="Lost">
                {r.loss == null ? (
                  <span className="unknown" aria-label="Unknown">
                    —
                  </span>
                ) : (
                  <strong>{r.loss}%</strong>
                )}
              </td>
              <td data-field="Verdict">
                <strong
                  className={
                    r.ruling === 'Bad trade' || isReject(call) ? 'worse' : ''
                  }
                >
                  {call.label}
                </strong>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && (
        <p>
          No match.{' '}
          <button
            className="link"
            onClick={() => {
              choose('All')
              set('')
            }}
          >
            Reset filters
          </button>
        </p>
      )}
      <details className="explain">
        <summary>What’s being compared?</summary>
        <p>{landfillBasis}</p>
        <p>
          Compare within each row. Chemicals track potential human toxicity or
          AOX pollution in water. Plastic costs use modeled minimum selling
          prices. A net credit includes avoided emissions or energy. Tap a row
          for quantities, comparisons and sources.
        </p>
        <p>
          Lower burden means both energy and emissions fall with no measured
          increase on the other axes. <a href="/methods">Methods and sources</a>
        </p>
      </details>
    </main>
  )
}
