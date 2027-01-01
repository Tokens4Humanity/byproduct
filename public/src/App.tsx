import { useEffect, useRef, useState, type DragEvent } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Camera,
  Search,
  Upload,
  LockKeyhole,
  ScanLine,
  LoaderCircle,
  ImagePlus,
  Menu,
  X,
} from 'lucide-react'
import { items, isId, type Id, ids, categories } from './catalog'
import { type Here, LocationButton, Modal, Pic, TextLink } from './common'
import {
  type Review,
  ReviewPanel,
  Verdict,
  automaticVerdict,
  customResult,
} from './Check'
import { country, places, type Place } from './rules'
import {
  Finder,
  Materials,
  SearchBox,
  matchingItems,
  itemPath,
} from './Materials'
import { Landfills } from './Landfills'
import { Periodic, TableLink } from './PeriodicTable'
import { SymbolPage } from './SymbolPage'
import { RefillPage } from './RefillPage'
import { Methods } from './Methods'
import { normalize, REPO } from './routes'
import type { Scan } from './recognition'
import type { ScanMode } from './reading'
import { stories } from './stories'
import { Strike } from './Marks'
import { UsUnits } from './units'
import { MaterialPage } from './Comparison'
import { MaterialVerdict } from './MaterialVerdict'
import { SampleCredit } from './Composition'
import { isMaterial } from './impact'
const examples: Id[] = [
  'pizza',
  'carton',
  'pouch',
  'yogurt',
  'cup',
  'tray',
  'bag',
  'jug',
  'pump',
  'mailer',
  'pod',
  'earbuds',
]
const links = [
  ['/', 'Item checker'],
  ['/materials', 'Material guide'],
  ['/landfills', 'Landfill watch'],
]
function Header({ path, place, changePlace }: Here & { path: string }) {
  const [open, setOpen] = useState(false)
  return (
    <header>
      <div className="wrap head">
        <a className="brand" href="/">
          <img src="/logo.svg" alt="" />
          byproduct
        </a>
        <nav className={open ? 'open' : ''}>
          {links.map(([href, t]) => (
            <a
              href={href}
              key={href}
              aria-current={
                path === href ||
                (href === '/materials' && path.startsWith('/materials/')) ||
                (href === '/' &&
                  (path === '/items' || path.startsWith('/check/')))
                  ? 'page'
                  : undefined
              }
            >
              {t}
            </a>
          ))}
        </nav>
        <div className="head-right">
          <LocationButton place={place} changePlace={changePlace} />
          <button
            className="mobile iconbtn"
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  )
}
function LocationModal({
  place,
  close,
  select,
}: {
  place: Place
  close: () => void
  select: (p: Place) => void
}) {
  const [q, set] = useState('')
  const query = q.trim().toLowerCase()
  const hits = places.filter((p) =>
    [
      p.name,
      p.key,
      p.key === 'us'
        ? 'USA America'
        : p.key === 'EU27_2020'
          ? 'EU-27 Europe'
          : p.key === 'PL'
            ? 'Polska'
            : '',
    ]
      .join(' ')
      .toLowerCase()
      .includes(query),
  )
  return (
    <Modal title="Which market?" close={close}>
      <SearchBox value={q} set={set} placeholder="Search countries" />
      <div className="optionList regions">
        {hits.map((p) => (
          <button
            key={p.key}
            aria-pressed={p.key === place.key}
            onClick={() => select(p)}
          >
            {p.name}
            {p.key === place.key && <Check size={17} />}
          </button>
        ))}
        {!hits.length && <p>No match. Try the US or an EU country.</p>}
      </div>
    </Modal>
  )
}
function Cards({
  rows,
  home = false,
  query = '',
}: {
  rows: Id[]
  home?: boolean
  query?: string
}) {
  return (
    <div className="cards">
      {rows.map((id) => (
        <a className="item-card" key={id} href={itemPath(id, query)}>
          <Pic id={id} />
          <div>
            <span>{items[id].name}</span>
            <ArrowUpRight size={18} />
          </div>
          <p>{home ? stories[id].hint : stories[id].title}</p>
        </a>
      ))}
    </div>
  )
}
function Items({ photo }: { photo: () => void }) {
  const [query, search] = useState('')
  const [category, choose] = useState('All')
  const rows = matchingItems(query).filter(
    (id) => category === 'All' || items[id].category === category,
  )
  return (
    <main className="wrap sub browse">
      <div className="split">
        <h1>Everyday items</h1>
        <button className="primary" onClick={photo}>
          <Camera size={19} />
          Check a photo
        </button>
      </div>
      <SearchBox
        value={query}
        set={search}
        placeholder="Find an item or material"
      />
      <div
        className="chips category"
        role="group"
        aria-label="Filter by material"
      >
        {['All', ...categories].map((option) => (
          <button
            key={option}
            aria-pressed={category === option}
            onClick={() => choose(option)}
          >
            {option}
          </button>
        ))}
      </div>
      {rows.length ? (
        <Cards rows={rows} query={query} />
      ) : (
        <div className="miss">
          <h2>
            No match in{' '}
            {category === 'All' ? 'the list' : category.toLowerCase()}.
          </h2>
          <p>Try a photo. We can still check the parts.</p>
          <button className="secondary" onClick={photo}>
            <Camera size={20} />
            Scan this item
          </button>
          {(category !== 'All' || query) && (
            <button
              className="photo-switch"
              onClick={() => {
                choose('All')
                search('')
              }}
            >
              Clear filters
            </button>
          )}
        </div>
      )}
    </main>
  )
}
function Home({
  photo,
  find,
  drop,
  mode,
}: {
  mode: ScanMode
  photo: () => void
  find: () => void
  drop: (f: File) => void
}) {
  const [drag, set] = useState(false)
  function dropped(e: DragEvent) {
    e.preventDefault()
    set(false)
    if (e.dataTransfer.files[0]) drop(e.dataTransfer.files[0])
  }
  return (
    <main className="wrap home">
      <section
        className={'hero' + (drag ? ' dragging' : '')}
        onDragOver={(e) => {
          e.preventDefault()
          set(true)
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null))
            set(false)
        }}
        onDrop={dropped}
      >
        <div className="hero-copy">
          <h1>
            <span>
              Recyclable.
              <Strike />
            </span>
            <br />
            Says who?
          </h1>
          <p>Scan it. See what gets recycled, burned or buried.</p>
          <div className="cta">
            <button className="primary" onClick={photo}>
              <Camera size={21} />
              Check a photo
            </button>
            <button className="secondary" onClick={find}>
              <Search size={20} />
              Find an item
            </button>
          </div>
          <div className="privacy">
            {mode === 'device' ? (
              <>
                <LockKeyhole size={14} />
                Photos stay on your device
              </>
            ) : (
              <>
                <ScanLine size={15} />
                Gemini via OpenRouter · On-device option
              </>
            )}
          </div>
        </div>
        <a className="hero-focus" href="/check/yogurt">
          <div className="feature-cup">
            <img
              src="/images/breakfast.webp"
              fetchPriority="high"
              alt="Opened yogurt cup with a dab of yogurt on the peeled foil lid"
            />
            <img
              className="wrap-print"
              alt=""
              src="/images/sleeve.webp"
              fetchPriority="high"
            />
            <svg
              className="hook"
              viewBox="0 0 1000 1000"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path
                className="wide-arrow"
                d="M966 772 C1093 602 997 469 823 348 M837 417 L823 348 L898 352"
              />
              <path
                className="narrow-arrow"
                d="M1610 533 C1555 162 1120 107 851 315 M895 182 L851 315 L989 315"
              />
            </svg>
          </div>
          <span className="hero-note">Don’t lick the lid.</span>
        </a>
        {drag && (
          <div className="drop">
            <ImagePlus size={38} />
            {mode === 'device'
              ? 'Drop to scan on this device'
              : 'Drop to scan with Gemini via OpenRouter'}
          </div>
        )}
      </section>
      <section className="examples">
        <div className="split">
          <h2>Everyday items</h2>
          <a href="/items" className="all">
            See all {ids.length} <ArrowRight size={17} />
          </a>
        </div>
        <Cards rows={examples} home />
      </section>
      <section className="discover">
        <TableLink />
        <div className="further">
          <a href="/materials/pet?route=enzymatic">
            <img
              src="/images/bottle.webp"
              loading="lazy"
              alt="Crushed PET water bottle"
            />
            <div>
              <h3>More CO₂ than new plastic?</h3>
              <span>
                Compare processes <ArrowRight size={16} />
              </span>
            </div>
          </a>
          <a href="/landfills">
            <img
              src="/watch/fairless-1.png"
              loading="lazy"
              alt="Satellite image of Fairless Landfill"
            />
            <div>
              <h3>Where did the rejects go?</h3>
              <span>
                Watch the landfills <ArrowRight size={16} />
              </span>
            </div>
          </a>
        </div>
      </section>
    </main>
  )
}
function Footer() {
  return (
    <footer>
      <div className="wrap foot">
        <a
          href="https://tokens4humanity.com/"
          target="_blank"
          rel="noreferrer"
          className="creator"
        >
          <span>Created by</span>
          <img src="/tokens.webp" alt="Tokens4Humanity" />
        </a>
        <div>
          <a href="/methods">Methods &amp; sources</a>
          <TextLink to={REPO}>GitHub</TextLink>
        </div>
      </div>
    </footer>
  )
}
export default function App({ path }: { path: string }) {
  path = normalize(path)
  const [place, select] = useState<Place>(places[0])
  const [modal, toggle] = useState<'' | 'location' | 'find' | 'photo'>('')
  const [mode, setMode] = useState<ScanMode>('gemini')
  function chooseMode(next: ScanMode) {
    setMode(next)
    try {
      localStorage.setItem('byproduct.scan', next)
    } catch {}
  }
  const [scan, setScan] = useState<Scan>(),
    [busy, update] = useState(''),
    [error, fail] = useState('')
  const [result, setResult] = useState<{ id: Id | 'custom'; review: Review }>()
  const input = useRef<HTMLInputElement>(null),
    camera = useRef<HTMLInputElement>(null)
  const ctrl = useRef<AbortController | null>(null)
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const linked = params.get('place')
    if (path === '/' && params.get('scan') === '1') toggle('photo')
    try {
      if (
        import.meta.env?.DEV ||
        localStorage.getItem('byproduct.scan') === 'device'
      )
        setMode('device')
      const p = country(linked || localStorage.getItem('byproduct.place'))
      if (p) {
        select(p)
        if (linked) localStorage.setItem('byproduct.place', p.key)
      }
    } catch {}
    return () => ctrl.current?.abort()
  }, [])
  const changePlace = () => toggle('location')
  const here = { place, changePlace }
  const setPlace = (p: Place) => {
    select(p)
    toggle('')
    try {
      localStorage.setItem('byproduct.place', p.key)
      const u = new URL(location.href)
      if (
        u.searchParams.has('place') ||
        path === '/materials/symbol' ||
        path === '/materials/refill'
      ) {
        u.searchParams.set('place', p.key)
        history.replaceState(null, '', u)
      }
    } catch {}
  }
  async function sample(example: 'scissors' | 'sleeve') {
    try {
      const abort = new AbortController()
      ctrl.current = abort
      update('Opening the example…')
      const response = await fetch('/product/' + example + '.jpg', {
        signal: abort.signal,
      })
      if (!response.ok) throw Error()
      const blob = await response.blob()
      if (!abort.signal.aborted)
        await enqueue(
          new File([blob], example + '.jpg', { type: 'image/jpeg' }),
          example,
        )
    } catch {
      if (ctrl.current && !ctrl.current.signal.aborted) {
        fail('Could not load the example. Choose your own file.')
        update('')
      }
    }
  }
  function close() {
    ctrl.current?.abort()
    ctrl.current = null
    toggle('')
    setScan(undefined)
    update('')
    fail('')
  }
  async function enqueue(file?: File, example?: Scan['example']) {
    if (!file) return
    close()
    const abort = new AbortController()
    ctrl.current = abort
    toggle('photo')
    update('Opening your photo…')
    const active = () => !abort.signal.aborted
    try {
      const { scanPhoto } = await import('./scan')
      const read = await scanPhoto(
        file,
        (s) => {
          if (active()) update(s)
        },
        abort.signal,
        mode,
      )
      if (active()) {
        setResult(automaticVerdict({ ...read, example }))
        close()
        window.scrollTo(0, 0)
      }
    } catch (e) {
      if (active())
        fail(
          e instanceof Error
            ? e.message
            : 'Could not read the file. Try another image.',
        )
    } finally {
      if (active()) update('')
    }
  }
  const key = result?.id ?? (path.startsWith('/check/') ? path.slice(7) : '')
  const material = path.startsWith('/materials/') ? path.slice(11) : ''
  function edit() {
    if (!result) return
    setScan(result.review.scan)
    toggle('photo')
  }
  function reset() {
    if (result) {
      setResult(undefined)
      window.scrollTo(0, 0)
    } else location.assign('/')
  }
  const updatePieces = (pieces?: Review['pieces']) => {
    if (result) setResult({ ...result, review: { ...result.review, pieces } })
  }
  const page =
    result && customResult(result) ? (
      <MaterialVerdict
        review={result.review}
        edit={edit}
        reset={reset}
        update={updatePieces}
        fromCatalog={result.id !== 'custom'}
        {...here}
      />
    ) : path === '/materials/periodic' ? (
      <Periodic />
    ) : path === '/materials/symbol' ? (
      <SymbolPage place={place} setPlace={setPlace} />
    ) : path === '/materials/refill' ? (
      <RefillPage place={place} setPlace={setPlace} />
    ) : isMaterial(material) ? (
      <MaterialPage id={material} />
    ) : isId(key) ? (
      <Verdict
        id={key}
        review={result?.review}
        reset={reset}
        edit={edit}
        update={updatePieces}
        {...here}
      />
    ) : path === '/' ? (
      <Home
        drop={enqueue}
        mode={mode}
        photo={() => toggle('photo')}
        find={() => toggle('find')}
      />
    ) : path === '/items' ? (
      <Items photo={() => toggle('photo')} />
    ) : path === '/materials' ? (
      <Materials />
    ) : path === '/landfills' ? (
      <Landfills />
    ) : path === '/methods' ? (
      <Methods />
    ) : (
      <main className="wrap sub">
        <h1>Page not found</h1>
        <a href="/">Return to the item checker</a>
      </main>
    )
  return (
    <UsUnits.Provider value={place.region === 'US'}>
      <Header {...here} path={path} />
      {page}
      <Footer />
      <input
        type="file"
        accept="image/*"
        ref={input}
        hidden
        onChange={(e) => {
          enqueue(e.target.files?.[0])
          e.target.value = ''
        }}
      />
      <input
        type="file"
        accept="image/*"
        capture="environment"
        ref={camera}
        hidden
        onChange={(e) => {
          enqueue(e.target.files?.[0])
          e.target.value = ''
        }}
      />
      {modal === 'location' && (
        <LocationModal place={place} close={close} select={setPlace} />
      )}
      {modal === 'find' && (
        <Modal title="Find an item" close={close}>
          <Finder photo={() => toggle('photo')} />
        </Modal>
      )}
      {modal === 'photo' &&
        (scan ? (
          <ReviewPanel
            scan={scan}
            initial={result?.review.scan === scan ? result : undefined}
            close={close}
            submit={(id, review) => {
              setResult({ id, review })
              close()
              window.scrollTo(0, 0)
            }}
          />
        ) : (
          <Modal
            title={busy ? 'Reading your photo' : 'Check a photo'}
            close={close}
          >
            {busy ? (
              <div className="busy">
                <LoaderCircle className="spin" size={38} />
                <p role="status">{busy}</p>
                {mode === 'device' && (
                  <small>First scan · ~110 MB download.</small>
                )}
                <button className="softbtn" onClick={close}>
                  Cancel
                </button>
              </div>
            ) : (
              <div
                className="upload"
                onDrop={(e) => {
                  e.preventDefault()
                  enqueue(e.dataTransfer.files[0])
                }}
                onDragOver={(e) => e.preventDefault()}
              >
                <div
                  className="scan-mode"
                  role="group"
                  aria-label="Scan method"
                >
                  <button
                    aria-pressed={mode === 'gemini'}
                    onClick={() => chooseMode('gemini')}
                  >
                    <ScanLine size={17} />
                    Gemini
                  </button>
                  <button
                    aria-pressed={mode === 'device'}
                    onClick={() => chooseMode('device')}
                  >
                    <LockKeyhole size={15} />
                    On device
                  </button>
                </div>
                <p className="scan-route" aria-live="polite">
                  {mode === 'gemini'
                    ? 'Sends a smaller photo to Google Gemini via OpenRouter.'
                    : 'Photo stays on your device. First scan downloads 110 MB.'}
                </p>
                {error && (
                  <p role="alert" className="warning">
                    {error}
                  </p>
                )}
                <button
                  className="filezone"
                  onClick={() => input.current?.click()}
                >
                  <Upload />
                  <b>Choose a photo</b>
                  <span>or drop it here · up to 25 MB</span>
                </button>
                <button
                  className="secondary camera"
                  onClick={() => camera.current?.click()}
                >
                  <Camera size={19} />
                  Take a photo
                </button>

                <button className="try-scan" onClick={() => sample('sleeve')}>
                  <img src="/product/sleeve.jpg" alt="" />
                  <span>
                    Try a real barcode photo
                    <small>Exquisa skyr · Open Food Facts</small>
                  </span>
                  <ArrowRight size={17} />
                </button>
                <button
                  className="try-scan unlisted"
                  onClick={() => sample('scissors')}
                >
                  <img src="/product/scissors.jpg" alt="" />
                  <span>
                    Try an unlisted item
                    <small>Scissors · metal and plastic</small>
                  </span>
                  <ArrowRight size={17} />
                </button>
                <SampleCredit example="scissors" />
              </div>
            )}
          </Modal>
        ))}
    </UsUnits.Provider>
  )
}
