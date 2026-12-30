import type { CSSProperties } from 'react'
import { ArrowLeft, ArrowRight, Download, FileSpreadsheet } from 'lucide-react'
import { Pic, Receipts } from './common'
import { cells, colors, delta, compactOrder, type Cell } from './periodic'
import { materialIds, material } from './impact'
import { landfillBasis, isReject } from './verdict'

const path = '/materials/periodic'
export const tableImage = '/images/periodic-table.png'
export function TableLink({ compact = false }: { compact?: boolean }) {
  return (
    <a
      className={compact ? 'periodic-link compact' : 'periodic-link'}
      href={path}
    >
      <span className="periodic-preview" aria-hidden="true">
        {cells.map(({ href, symbol, r }) => (
          <span key={href} className={colors[r.ruling]}>
            {!compact && symbol}
          </span>
        ))}
      </span>
      {compact ? (
        <>
          Periodic table <ArrowRight size={18} />
        </>
      ) : (
        <span className="periodic-invite">
          The Periodic Table <b>of Recycling</b>
          <span>
            Open table <ArrowRight size={20} />
          </span>
        </span>
      )}
    </a>
  )
}

function Tile({ cell, position }: { cell: Cell; position: number }) {
  const { id, m, r, pic, href, symbol, process, detail, call } = cell
  const fuel = r.refs.includes('warm')
  const fallback = !r.carbon && !r.trend?.carbon
  const value = delta(r, 'carbon')
  const cost = delta(r, 'cost'),
    tox = delta(r, 'chemicals')
  const label = m.name + ', ' + r.route + '. ' + call.label + '. ' + call.reason
  return (
    <a
      href={href}
      style={{ '--pair': position } as CSSProperties}
      className={'element ' + colors[r.ruling]}
      data-id={id}
      title={label}
    >
      <span className="element-symbol">
        <b>{symbol}</b>
        <Pic id={pic} />
      </span>
      <span className="element-route">{process}</span>
      {fallback ? (
        <>
          <strong
            className={'element-action' + (isReject(call) ? ' disposal' : '')}
          >
            {call.label}
          </strong>
          <span className="element-detail">{detail}</span>
        </>
      ) : (
        <>
          <strong className="element-carbon">
            <span>{r.trend?.carbon || value}</span>
            <small>{fuel ? 'fuel CO₂e' : 'CO₂e'}</small>
          </strong>
          {detail && <span className="element-condition">{detail}</span>}
          <span className="element-values">
            <span>
              {r.energyMetric === 'Fossil'
                ? 'Fossil E'
                : r.energyMetric === 'Net'
                  ? 'Net E'
                  : 'Energy'}
              <b>{delta(r, 'energy')}</b>
            </span>
            <span>
              Price<b>{cost}</b>
            </span>
            <span>
              Tox<b className={tox.length > 5 ? 'wide-value' : ''}>{tox}</b>
            </span>
          </span>
        </>
      )}
      <span className="element-sr">
        {r.ruling}. {call.reason} See study.
      </span>
    </a>
  )
}

export function Poster() {
  return (
    <div className="periodic-canvas">
      <article
        className="periodic-poster"
        aria-label="The Periodic Table of Recycling"
      >
        <div className="periodic-grid">
          <div className="periodic-caption">
            <h1>
              The Periodic Table <span>of Recycling</span>
            </h1>
            <p>Change vs. new production unless marked.</p>
          </div>
          <div className="periodic-key">
            <div className="key-colors">
              <span>
                <i className="lower" />
                Lower burden
              </span>
              <span>
                <i className="mixed" />
                Mixed
              </span>
              <span>
                <i className="higher" />
                Bad trade
              </span>
              <span>
                <i className="open" />
                Limited data
              </span>
            </div>
            <div className="key-notes">
              <b>↓ ↑</b> Direction only <span>·</span> <b>—</b> No estimate
            </div>
          </div>
          {cells.map((cell, i) => (
            <Tile
              key={cell.href}
              cell={cell}
              position={i < compactOrder.length ? compactOrder.indexOf(i) : i}
            />
          ))}
        </div>
        <div className="periodic-base">
          <div className="periodic-terms">
            <p>
              <b>Price</b> = minimum selling price <span>·</span> <b>Tox</b> =
              modeled human toxicity
            </p>
            <p>
              <b>Landfill</b> = default without a recovery route <span>·</span>{' '}
              <b>Fuel CO₂e</b> = process energy only
            </p>
          </div>
          <a href={path}>
            <img src="/logo.svg" alt="" width="34" height="34" />
            byproduct.io
          </a>
        </div>
      </article>
    </div>
  )
}
export function Periodic() {
  const reports = materialIds.flatMap((id) => material(id).reports)
  return (
    <main className="wrap periodic-page">
      <div className="periodic-nav">
        <a className="return" href="/materials">
          <ArrowLeft size={17} />
          All materials
        </a>
        <div>
          <a href="/research/recycling.csv" download>
            <FileSpreadsheet size={17} />
            Data CSV
          </a>
          <a
            className="table-save"
            href={tableImage}
            download="the-periodic-table-of-recycling.png"
          >
            <Download size={17} />
            Save PNG
          </a>
        </div>
      </div>
      <Poster />
      <div className="periodic-info">
        <p>
          Open any tile for the study and its assumptions. See{' '}
          <a href="/materials">all {reports.length} comparisons</a>.
        </p>
        <details>
          <summary>How to read the table</summary>
          <p>
            Each tile compares a process with its alternative. A minus sign
            means less for the same amount of product, waste or use. Compare
            within each pair. The studies cover different stages. Loss is the
            share of the incoming weight missing from the recovered output.
            Collection rates are shown on the item pages.
          </p>
          <p>
            Lower burden means energy and emissions fall without a measured
            increase on the other two measures. Bad trade means emissions and
            either energy or cost rise. Mixed means the measures disagree or the
            result depends on the scenario. Gray tiles lack enough data for a
            full comparison.
          </p>
          <p>
            For cans, wire, remelted glass and US paper products, EPA counts
            only production energy and the emissions from that energy. In the
            plastic models, Price is the minimum selling price of resin. Tox
            measures potential human toxicity across the process. It cannot tell
            you whether a package is safe to touch. The plastic estimates
            exclude collection and sorting. The toxicity estimates in Table S27
            have substantial uncertainty. Chemical inputs appear in the full
            report.
          </p>
          <p>
            Oregon’s road fill case includes a dedicated car trip. Its carton
            study compares tissue and roofing with disposal. Fossil E refers to
            fossil energy or resource use. Net E counts energy used minus energy
            recovered. The phone comparison covers one year of use.{' '}
            {landfillBasis}
          </p>
        </details>
        <details>
          <summary>Research and data</summary>
          <p>
            Download{' '}
            <a href="/research/recycling.csv" download>
              the source data
            </a>{' '}
            for all {materialIds.length} material groups. The file includes
            original units, comparison values, the calculation basis and a link
            for each process.
          </p>
          <Receipts
            ids={[
              'warm',
              'polyData',
              'oregonGlass',
              'oregonCarton',
              'fiberLab',
              'laminate',
              'foamNL',
              'cottonLC',
              'repairFR',
              'foodReview',
              'podReturns',
            ]}
          />
          <a className="textlink" href="/methods">
            All methods and sources
          </a>
        </details>
      </div>
    </main>
  )
}
