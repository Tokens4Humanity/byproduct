import { useState } from 'react'
import { Search, ArrowUpRight, ArrowRight } from 'lucide-react'
import { categories, ids, items, type Id } from './catalog'
import { Pic } from './common'
import { materialIds, material, axes, axisTitle, itemMaterial } from './impact'
import { mass, useUS } from './units'
import { Relative } from './Comparison'
export function matches(id: Id, query: string) {
  const it = items[id]
  const text = [it.name, it.category, it.material, it.keywords]
    .join(' ')
    .toLowerCase()
  return query
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .every((w) => text.includes(w))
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
export function Finder() {
  const [q, set] = useState('')
  const rows = ids.filter((id) => matches(id, q))
  return (
    <>
      <SearchBox value={q} set={set} />
      <div className="optionList">
        {rows.map((k) => (
          <a href={'/check/' + k} key={k}>
            <Pic id={k} />
            <span>
              {items[k].name}
              <small>{items[k].material}</small>
            </span>
            <ArrowRight size={17} />
          </a>
        ))}
        {!rows.length && <p>No match. Try a material name.</p>}
      </div>
    </>
  )
}
export function Materials() {
  const unit = mass(useUS())
  const [q, set] = useState(''),
    [category, choose] = useState('All')
  const rows = materialIds.filter(
    (k) =>
      (category === 'All' || category === material(k).group) &&
      [
        material(k).name,
        material(k).group,
        ...material(k).reports.map((r) => r.route),
        ...ids.filter((x) => itemMaterial[x] === k).map((x) => items[x].name),
      ]
        .join(' ')
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  )
  return (
    <main className="wrap sub guide">
      <h1>Is recycling worth it?</h1>
      <p className="lead">Made from scrap vs. made from scratch.</p>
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
        Change vs. new material · Blue is lower, red is higher. Tap for
        quantities and sources.
      </p>
      <table className="material-table">
        <thead>
          <tr>
            <th>Material</th>
            {axes.map((k) => (
              <th key={k}>
                {axisTitle[k]}
                {k === 'chemicals' && <small>toxicity estimate</small>}
              </th>
            ))}
            <th>Verdict</th>
          </tr>
        </thead>
        <tbody>
          {rows.flatMap((id) => {
            const m = material(id)
            return m.reports.map((r, i) => {
              const href =
                '/materials/' +
                id +
                (i ? '?route=' + r.route.toLowerCase() : '')
              return (
                <tr key={href} onClick={() => location.assign(href)}>
                  <td>
                    <a href={href} onClick={(e) => e.stopPropagation()}>
                      {m.name}
                      <ArrowUpRight size={15} />
                    </a>
                    <small>{r.route}</small>
                  </td>
                  {axes.map((k) => (
                    <td key={k} data-field={axisTitle[k]}>
                      <Relative k={k} r={r} />
                    </td>
                  ))}
                  <td data-field="Verdict">
                    <strong className={r.ruling === 'Bad trade' ? 'worse' : ''}>
                      {r.ruling}
                    </strong>
                  </td>
                </tr>
              )
            })
          })}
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
        <p>
          US models use different units by study. Compare within each row.
          Chemicals use estimated human toxicity where available. Plastic costs
          use modeled minimum selling prices. Food compares composting with
          burial.
        </p>
        <p>
          Lower burden means the measured energy and emissions favor recycling
          with no measured reversal. Missing columns stay open.{' '}
          <a href="/methods">Methods and sources</a>
        </p>
      </details>
    </main>
  )
}
