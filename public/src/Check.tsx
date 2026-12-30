import { useState, useRef, useEffect } from 'react'
import {
  ArrowRight,
  ArrowLeft,
  Check,
  Pencil,
  Layers3,
  RotateCcw,
  ChevronDown,
  ScanBarcode,
} from 'lucide-react'
import { items, ids, isId, type Id } from './catalog'
import { stories } from './stories'
import { ItemComparison, PizzaSplit } from './Parts'
import { Residue } from './Residue'
import { skipRinse, hasPrep } from './food'
import { Cross } from './Marks'
import {
  Modal,
  Pic,
  Receipts,
  TextLink,
  LocationButton,
  type Here,
} from './common'
import { CartonLedger } from './CartonLedger'
import {
  Stats,
  CartonParts,
  FoilSplit,
  Endpoints,
  IncineratorYield,
} from './Stats'
import {
  checkBody,
  interpret,
  suggest,
  protectiveForm,
  validCode,
  type Scan,
} from './recognition'
import {
  estimate,
  materialName,
  materialGroup,
  scanParts,
  type Piece,
} from './inference'
import {
  Composition,
  MaterialEditor,
  SampleCredit,
  ScannedItem,
} from './Composition'
export type Review = {
  scan: Scan
  notes: string
  warnings: string[]
  code: string
  lookup?: Product
  pieces?: Piece[]
  traps?: Trap[]
}
type Checked = { id: Id | 'custom'; review: Review }
export function automaticVerdict(scan: Scan): Checked {
  const id = suggest(scan) ?? 'custom'
  const review: Review = {
    scan,
    notes: scan.text,
    code: scan.code,
    warnings: [],
    lookup: scan.code === known ? knownProduct : undefined,
  }
  return { id, review }
}
const wrapPlastic = (p: Piece) =>
  p.id === 'film' || materialGroup(p.id) === 'plastic'
const sheetMetal = (p: Piece) => p.id === 'alu' || p.id === 'foil'
export function customResult({ id, review }: Checked) {
  if (id === 'custom') return true
  if (review.pieces) {
    const parts = review.pieces.map((p) => p.id)
    // Changing the polymer does not turn kitchen wrap into a rigid package.
    if (id === 'cling' && parts.length && review.pieces.every(wrapPlastic))
      return false
    if (id === 'foil' && parts.length === 1 && review.pieces.every(sheetMetal))
      return false
    if (
      id === 'carton' &&
      parts.includes('board') &&
      parts.includes('plastic') &&
      parts.every((k) => ['board', 'plastic', 'alu'].includes(k))
    )
      return false
    return true
  }
  const conflict = checkBody(id, review.notes)
  return !!conflict && !conflict.found.includes(conflict.expected)
}
type Product = { name: string; parts: string[]; description: string }
const known = '4019300170005'
const knownProduct = {
  name: 'Exquisa Mild Skyr',
  parts: ['PP 05 tub', 'ALU 41 seal', 'PAP 21 sleeve'],
  description: 'Marks on the example cup.',
}
const codes = ['Front', 'Foil seal', 'Tub base', 'Sleeve']
const paths = ['front', 'lid', 'base', 'sleeve']
const authors = [
  'kiliweb',
  'foodvisor',
  'Open Food Facts contributors',
  'elbin',
]
const captions = [
  'Exquisa Mild Skyr, product 4019300170005.',
  'ALU 41 appears near the lower edge of the seal.',
  'PP 05 marks the plastic base.',
  'PAP 21 appears beside the barcode on the paper sleeve.',
]
export function ProductPhotos() {
  const [n, set] = useState(1)
  return (
    <section className="source-photos">
      <h3>One package, three materials</h3>
      <p>Exquisa Mild Skyr</p>
      <a
        className="photo-proof"
        href={'/product/' + paths[n] + '.jpg'}
        target="_blank"
        rel="noreferrer"
        aria-label={'Open the ' + codes[n] + ' photo at full size'}
      >
        <img src={'/product/' + paths[n] + '.jpg'} alt={captions[n]} />
      </a>
      <div className="gallery" aria-label="Product photos">
        {paths.map((path, i) => (
          <button key={path} aria-pressed={i === n} onClick={() => set(i)}>
            {codes[i]}
          </button>
        ))}
      </div>
      <p aria-live="polite">{captions[n]}</p>
      <small>
        Photo by {authors[n]} ·{' '}
        <TextLink to="https://world.openfoodfacts.org/product/4019300170005">
          Open Food Facts
        </TextLink>{' '}
        ·{' '}
        <TextLink to="https://creativecommons.org/licenses/by-sa/3.0/">
          CC BY-SA 3.0
        </TextLink>
      </small>
    </section>
  )
}
export function LabelCheck({ review }: { review: Review }) {
  const result = interpret(review.notes)
  return (
    <details className="photo-notes" open={!!result.claims.length}>
      <summary>
        Your label <ChevronDown size={16} />
      </summary>
      <SampleCredit example={review.scan.example} />
      {review.lookup && (
        <p>
          <b>{review.lookup.name}</b>{' '}
          {review.lookup.parts.join(', ') || 'No packaging listed.'}{' '}
          <TextLink
            to={'https://world.openfoodfacts.org/product/' + review.code}
          >
            Open Food Facts
          </TextLink>
        </p>
      )}
      {result.materials.length > 0 && (
        <p>Markings · {result.materials.join(', ')}</p>
      )}
      {result.claims.map((hit) => (
        <p key={hit.label}>
          <b>“{hit.quote}”</b> · {hit.explanation}
        </p>
      ))}
      {review.notes && <p className="transcript">{review.notes}</p>}
      <Receipts ids={['claims', 'apr', 'black']} />
    </details>
  )
}
export function Verdict({
  id,
  review,
  place,
  changePlace,
  reset,
  edit,
  update,
}: {
  id: Id
  review?: Review
  reset: () => void
  edit?: () => void
  update?: (pieces?: Piece[]) => void
} & Here) {
  const item = items[id],
    story = stories[id]
  const foil = id === 'yogurt' || id === 'lid'
  const [chilled, setChilled] = useState(false)
  const eu = place.region === 'EU'
  const reading = review?.scan.reading
  const defaults = scanParts(id, review?.notes ?? '', reading).map((part) => ({
    id: part,
    source: 'Shape' as const,
  }))
  const pieces = review?.pieces ?? defaults
  function changeParts(next: Piece[]) {
    // When the user names the polymer or metal in one sheet, replace its
    // generic description. Keep distinct materials for multilayer wraps.
    const last = next.at(-1)
    if (last && next.length > 1) {
      if (id === 'foil' && next.every(sheetMetal)) return update?.([last])
      if (id === 'cling' && next.every(wrapPlastic)) {
        return update?.(
          last.id === 'film' || last.id === 'plastic'
            ? [last]
            : next.filter((p) => p.id !== 'film' && p.id !== 'plastic'),
        )
      }
    }
    update?.(next)
  }
  const fresh =
    id === 'carton' && (review ? !pieces.some((p) => p.id === 'alu') : chilled)
  function setFresh(next: boolean) {
    if (!review) return setChilled(next)
    update?.(
      scanParts('carton', next ? 'chilled' : '').map((id) => ({
        id,
        source: 'You',
      })),
    )
  }
  const title = (
    (review?.lookup &&
      (review.code !== known || id === 'yogurt') &&
      review.lookup.name) ||
    (reading &&
      (reading.item === id || (review && suggest(review.scan) === id)) &&
      reading.name) ||
    item.name
  ).replace(
    /(\d)\s*(ml|l)[e℮]?(?=\s|$|[.,)])/i,
    (_, n, unit) => n + (unit.length === 1 ? ' L' : ' mL'),
  )
  const plasticPod = id === 'pod' && defaults[0]?.id !== 'alu'
  const print = review?.notes ?? ''
  const packageType =
    id === 'carton' &&
    /tetra\s*(pak|brik)|protects? what[’']s good/i.test(print)
      ? 'Tetra Pak carton'
      : id === 'carton' && !fresh
        ? 'Tetra Pak–style carton'
        : item.name
  const mix =
    id === 'carton'
      ? [
          'Paperboard',
          'plastic lining',
          !fresh && 'aluminum',
          reading?.cap && 'plastic cap',
        ]
          .filter(Boolean)
          .join(' + ')
      : pieces.map((p) => materialName(p.id)).join(' + ')
  const words =
    id === 'carton' && review
      ? fresh
        ? 'A mill can recover the paper. The plastic lining still needs a buyer.'
        : 'A mill can recover the paper. Without another buyer, the plastic and aluminum can get burned or buried.'
      : eu && foil
        ? place.key === 'FR'
          ? 'France sends some seals for heat treatment before melting. Ordinary can furnaces can burn them away.'
          : 'A loose seal can slip through a screen. France rescues some. A can’s recycling rate tells you zilch about lids.'
        : story.reality

  return (
    <main className="wrap sub verdict">
      <div className="split crumbs">
        {review ? (
          <button className="return" onClick={edit}>
            <Pencil size={15} />
            Correct scan
          </button>
        ) : (
          <a href="/" className="return">
            <ArrowLeft size={16} />
            {item.name}
          </a>
        )}
        <button onClick={reset}>
          <RotateCcw size={15} /> Check another item
        </button>
      </div>
      <div className="story-grid">
        {review ? (
          <ScannedItem
            image={review.scan.preview}
            name={title}
            description={[
              packageType.toLowerCase() === title.toLowerCase()
                ? ''
                : packageType,
              mix,
            ]
              .filter(Boolean)
              .join(' · ')}
            pieces={pieces}
            change={changeParts}
            reset={() => update?.()}
          />
        ) : (
          <div className={'story-photo ' + id}>
            {foil ? (
              <img
                src="/images/lid.webp"
                alt="Peel-off foil with a smear of yogurt"
              />
            ) : id === 'carton' && fresh ? (
              <img
                alt="Chilled gable-top milk carton"
                src="/images/chilled.webp"
              />
            ) : (
              <Pic id={id} />
            )}
            {story.stamp === 'cross' && <Cross />}
            {story.stamp === 'tick' && (
              <Check className="tick" strokeWidth={3.5} />
            )}
          </div>
        )}
        <div className="story-copy">
          <h1>{story.title}</h1>
          <p className="action-line">
            {id === 'jug' && skipRinse(id, place)
              ? 'Drain the last drops. A thin film is fine.'
              : id === 'jar' && skipRinse(id, place)
                ? 'Scrape out the food. Leave the last streak.'
                : story.move}
          </p>
          <dl className="reality">
            <div>
              <dt>Theory</dt>
              <dd>{plasticPod ? 'A little plastic cup.' : story.theory}</dd>
            </div>
            <div>
              <dt>Practice</dt>
              <dd>{words}</dd>
            </div>
          </dl>
          {review?.scan.failures.map((t) => (
            <p className="warning" key={t} role="status">
              {t}
            </p>
          ))}
          {review?.warnings.length ? (
            <p className="warning">{review.warnings.join(' ')}</p>
          ) : null}
          <div className={hasPrep(id) ? 'story-help' : undefined}>
            <Residue key={id} id={id} place={place} />
            <details className="receipts-fold">
              <summary>
                See the evidence <ChevronDown size={16} />
              </summary>
              <p>{item.practice}</p>
              {review && (
                <p>
                  Material estimates use the standard construction for this
                  product type and the marks on the package.
                </p>
              )}
              <Receipts
                ids={[
                  ...story.evidence,
                  ...item.refs,
                  ...(eu && foil ? ['frSmall' as const] : []),
                ]}
              />
            </details>
          </div>
        </div>
      </div>
      {review && (review.notes || review.lookup || review.scan.example) && (
        <LabelCheck review={review} />
      )}
      <div className="readout">
        <section>
          <div className="split market">
            <LocationButton place={place} changePlace={changePlace} />
          </div>
          <Stats id={id} place={place} plasticPod={plasticPod} />
          <Endpoints id={id} place={place} />
        </section>
        {foil ? (
          <FoilSplit />
        ) : id === 'foil' || id === 'foilpan' ? (
          <IncineratorYield />
        ) : id === 'pizza' ? (
          <PizzaSplit />
        ) : id === 'carton' ? (
          <CartonParts fresh={fresh} set={setFresh} />
        ) : (
          <section className="fate">
            <h2>Where it ends up</h2>
            <p>
              {plasticPod
                ? 'Small pods can fall through sorting screens. A dedicated return program can separate the plastic and grounds.'
                : item.endpoint}
            </p>
            <details>
              <summary>
                What trips up the sorter? <ChevronDown size={16} />
              </summary>
              <p>{item.trap}</p>
              <Receipts ids={item.refs} />
            </details>
          </section>
        )}
      </div>
      {id === 'carton' && (
        <CartonLedger
          key={place.key}
          place={place}
          fresh={fresh}
          set={setFresh}
        />
      )}
      {foil && (
        <details className="proof-details">
          <summary>
            Inspect a real yogurt cup <ChevronDown size={17} />
          </summary>
          <ProductPhotos />
        </details>
      )}
      <ItemComparison
        key={id + ':' + fresh}
        id={id}
        fresh={fresh}
        notes={review?.notes}
        inferred={review ? pieces[0]?.id : undefined}
      />
      <a className="more-item" href={'/check/' + story.next}>
        <Pic id={story.next} />
        <div>
          <span>{items[story.next].name}</span>
          <b>{stories[story.next].title}</b>
        </div>
        <ArrowRight size={22} />
      </a>
    </main>
  )
}
export function Lookup({
  code,
  onLookup,
}: {
  code: string
  onLookup: (p?: Product) => void
}) {
  const [pending, setPending] = useState(false),
    [msg, setMsg] = useState('')
  const ref = useRef<AbortController | null>(null)
  useEffect(() => {
    setMsg('')
    setPending(false)
    return () => ref.current?.abort()
  }, [code])
  async function fetchCode() {
    if (!validCode(code)) {
      setMsg('Check the barcode digits and checksum.')
      return
    }
    if (code === known) {
      onLookup(knownProduct)
      setMsg('Matched on device.')
      return
    }
    const abort = new AbortController()
    ref.current = abort
    setPending(true)
    try {
      const res = await fetch('/api/product/' + code, { signal: abort.signal })
      if (!res.ok) {
        setMsg(
          res.status === 404
            ? 'No matching Open Food Facts entry.'
            : 'Open Food Facts is unavailable. Check the printed label.',
        )
        return
      }
      const data = (await res.json()) as Product
      if (!abort.signal.aborted) {
        onLookup(data)
        setMsg('Check against the label.')
      }
    } catch {
      if (!abort.signal.aborted) setMsg('Could not reach the product database.')
    } finally {
      if (!abort.signal.aborted) setPending(false)
    }
  }
  return (
    <>
      <button
        type="button"
        className="softbtn"
        disabled={!code || pending}
        onClick={fetchCode}
      >
        {pending ? 'Looking up…' : 'Look up'}
      </button>
      {msg && <small role="status">{msg}</small>}
    </>
  )
}
const trapNames = {
  dark: 'Dark plastic',
  layers: 'Bonded layers',
  sleeve: 'Sleeve or glue',
  grease: 'Food or grease',
  coating: 'Coating',
}
type Trap = keyof typeof trapNames
// Only offer relevant checks. An empty string means the main verdict already
// addresses this condition. Re-evaluate the selection after a correction.
const dark = 'Dark pigments can fool the sorter.'
const layers = 'Fused layers need a specialist.'
const sleeve = 'A glued sleeve can hide the resin.'
const grease = 'Empty it and scrape out leftover food.'
const coating = 'Waterproof coatings fight the pulper.'
const seal = 'Shiny plastic can pass for foil. Look for ALU 41.'
const checks: Record<Id, Partial<Record<Trap, string>>> = {
  yogurt: {
    grease: '',
    sleeve: 'Pull the paper sleeve off the tub.',
    layers: seal,
    dark,
  },
  lid: {
    grease: '',
    layers: seal,
    coating: 'Some plants strip coatings before melting.',
  },
  pizza: { grease: '', coating, layers },
  box: {
    grease: 'Scrape off food. An oil spot alone rarely ruins the box.',
    coating,
    layers,
  },
  cup: { grease, coating: '', layers },
  carton: { grease: '', coating: '', layers: '' },
  pouch: {
    grease,
    layers: '',
    coating:
      'That silver coating can be a very thin layer of metal on plastic.',
  },
  bottle: { dark, sleeve, grease, layers },
  jug: { dark, sleeve, grease: '', layers },
  tray: { dark, sleeve, grease, layers },
  bag: { grease: 'Food residue can spoil a clean film batch.', layers },
  foam: {
    grease: 'Food-soiled foam is outside the clean foam comparison.',
    dark,
  },
  paper: {
    coating,
    layers,
    grease: 'Keep heavily soiled sheets out of clean paper.',
  },
  glass: {
    grease,
    sleeve: 'Remove a loose sleeve so the sorter can see the glass.',
  },
  can: { grease, sleeve: 'Peel off any loose plastic sleeve.' },
  steel: { grease },
  pump: { dark, sleeve },
  spray: { dark, sleeve },
  tube: { layers, coating },
  brush: {},
  razor: {},
  deodorant: { dark, sleeve },
  jar: { grease, sleeve },
  clamshell: { grease, sleeve, dark },
  pod: { layers },
  crisptube: { layers, coating },
  foil: {
    grease: 'Grease can rule out a separate foil collection.',
    layers: seal,
  },
  cling: { grease: 'Used food film belongs in the trash.', layers },
  foilpan: { grease, coating: 'The coating has to come off before remelting.' },
  cereal: { layers, coating },
  mailer: { layers },
  envelope: {},
  eggs: { grease: 'Tear away the wet section.', coating },
  receipt: { coating: '' },
  paperbag: { grease, coating, layers },
  news: { sleeve },
  earbuds: {},
  battery: {},
  shoe: {},
  jeans: {},
  tea: { layers },
  grounds: {},
  shirt: {},
  cable: {},
  phone: {},
  peel: {},
}
export function ReviewPanel({
  scan,
  initial,
  close,
  submit,
}: {
  scan: Scan
  initial?: { id: Id | 'custom'; review: Review }
  close: () => void
  submit: (id: Id | 'custom', review: Review) => void
}) {
  const previous = initial?.review
  const [code, setCode] = useState(previous?.code ?? scan.code),
    [notes, setNotes] = useState(previous?.notes ?? scan.text),
    [manual, setManual] = useState<Id | '' | undefined>(
      initial?.id === 'custom' ? '' : initial?.id,
    )
  const [lookup, setLookup] = useState<Product | undefined>(
    previous?.lookup ?? (code === known ? knownProduct : undefined),
  )
  const [traps, setTraps] = useState<Trap[]>(previous?.traps ?? [])
  const [pieces, setPieces] = useState<Piece[] | undefined>(previous?.pieces)
  const read = { ...scan, code }
  const auto = suggest({ ...read, text: notes })
  const protective = protectiveForm({ ...read, text: notes })
  const id = protective ? '' : (manual ?? auto)
  const guess = estimate(read, notes, lookup)
  const inferred = pieces ?? guess.pieces
  function select(next: Id | '') {
    setManual(next)
    setPieces(undefined)
    // Keep observations for this photo. Only relevant traps reach a verdict.
  }
  const relevant = id ? (Object.keys(checks[id]) as Trap[]) : []
  const result = interpret(notes)
  const conflict = id && checkBody(id, notes)
  const clues = [
    scan.dark && relevant.includes('dark') && 'dark area',
    result.layers && relevant.includes('layers') && 'multiple layers',
    result.coated && relevant.includes('coating') && 'coating',
    result.sleeve && relevant.includes('sleeve') && 'sleeve or glue',
  ].filter(Boolean)
  function accept(product?: Product) {
    setLookup(product)
    setPieces(undefined)
    if (product && manual === undefined) {
      const match = interpret([product.name, ...product.parts].join(' ')).hint
      if (match) select(match)
    }
  }
  return (
    <Modal title="Correct scan" close={close} wide>
      <div className="review-grid">
        <div>
          <img className="preview" alt="Selected photo" src={scan.preview} />
          {id ? (
            <>
              {lookup && code === known && id === 'yogurt' && (
                <small>Barcode match · Yogurt cup</small>
              )}
              <button className="photo-switch" onClick={() => select('')}>
                <Layers3 size={17} />
                Check by material
              </button>
            </>
          ) : (
            <div className="detected">
              <Composition
                pieces={inferred}
                name={pieces ? undefined : guess.name}
              />
              {guess.warning && !pieces && (
                <p className="warning">{guess.warning}</p>
              )}
              {!inferred.length && guess.alternatives?.length === 2 && (
                <small>
                  Could be{' '}
                  {guess.alternatives
                    .map((id) => materialName(id).toLowerCase())
                    .join(' or ')}
                  .
                </small>
              )}
              <MaterialEditor
                alternatives={guess.alternatives}
                value={inferred}
                change={setPieces}
                reset={() => setPieces(undefined)}
              />
            </div>
          )}
          {scan.example === 'scissors' && (
            <SampleCredit example={scan.example} />
          )}
          {scan.failures.map((t) => (
            <p key={t} role="alert">
              {t}
            </p>
          ))}
          <details className="edit-print">
            <summary>
              {scan.text ? 'Review label text' : 'Add label text'}{' '}
              <ChevronDown size={16} />
            </summary>
            <label className="form">
              <textarea
                aria-label="Label text"
                rows={3}
                value={notes}
                onChange={(e) => {
                  setNotes(e.target.value)
                  setPieces(undefined)
                }}
                placeholder="No clear print. Add a material code or claim."
              />
            </label>
          </details>
          {result.materials.length > 0 && (
            <small>Possible markings · {result.materials.join(', ')}</small>
          )}
          {result.claims.map((hit) => (
            <small key={hit.label}>
              “{hit.quote}” · {hit.label}
            </small>
          ))}
        </div>
        <div>
          <label className="form">
            Item type
            <select
              disabled={!!protective}
              value={id || ''}
              onChange={(e) =>
                select(isId(e.target.value) ? e.target.value : '')
              }
            >
              <option value="">By material · Unlisted item</option>
              {[...ids]
                .sort((a, b) => items[a].name.localeCompare(items[b].name))
                .map((k) => (
                  <option key={k} value={k}>
                    {items[k].name}
                  </option>
                ))}
            </select>
          </label>

          {protective && (
            <small>
              Special handling flagged. Check the label text if that’s wrong.
            </small>
          )}
          {conflict && <p className="warning">{conflict.warning}</p>}
          <label className="form" htmlFor="code">
            <ScanBarcode size={17} /> Barcode
          </label>
          <div className="barcode">
            <input
              id="code"
              inputMode="numeric"
              placeholder="UPC or EAN"
              maxLength={14}
              value={code}
              onChange={(e) => {
                setCode(e.target.value.replace(/\D/g, ''))
                setLookup(undefined)
                setPieces(undefined)
              }}
            />
            <Lookup code={code} onLookup={accept} />
          </div>
          <small>
            {code === known
              ? 'This example is saved on your device.'
              : 'Lookup sends only the code to Open Food Facts.'}
          </small>
          {lookup && (
            <p className="hint">
              <b>{lookup.name}</b>{' '}
              {lookup.parts.join(', ') || 'Material unknown'}
            </p>
          )}
          {relevant.length > 0 && (
            <>
              <h4>Anything else?</h4>
              {clues.length > 0 && (
                <small>
                  Possible clues · {clues.join(', ')}. Confirm below.
                </small>
              )}
              <div className="chips">
                {relevant.map((t) => (
                  <button
                    key={t}
                    aria-pressed={traps.includes(t)}
                    onClick={() =>
                      setTraps((old) =>
                        old.includes(t)
                          ? old.filter((x) => x !== t)
                          : [...old, t],
                      )
                    }
                  >
                    {traps.includes(t) && <Check size={14} />}
                    {trapNames[t]}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
      <div className="submitrow">
        <button className="softbtn" onClick={close}>
          Cancel
        </button>
        <button
          className="primary"
          onClick={() =>
            submit(id || 'custom', {
              scan,
              notes,
              code,
              lookup,
              pieces: id ? undefined : pieces,
              traps,
              warnings: id
                ? relevant
                    .filter((k) => traps.includes(k) && checks[id][k])
                    .map((k) => checks[id][k]!)
                : [],
            })
          }
        >
          See verdict <ArrowRight size={18} />
        </button>
      </div>
    </Modal>
  )
}
