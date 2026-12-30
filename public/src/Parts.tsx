import { useState } from 'react'
import { Check, X } from 'lucide-react'
import { type Id } from './catalog'
import { type MaterialId, itemMaterial, material } from './impact'
import { PartIcon, type Drawing } from './PartIcon'
import { Comparison, type PartStudy } from './Comparison'
import { CartonFiber } from './CartonFiber'
import { interpret } from './recognition'

export type Part = {
  label: string
  icon: Drawing
  material?: MaterialId
  hint?: string
  note?: string
  resin?: boolean
  study?: PartStudy
}
function part(
  label: string,
  icon: Drawing,
  material?: MaterialId,
  hint?: string,
  note?: string,
): Part {
  return { label, icon, material, hint, note }
}
const cap: Part = {
  label: 'Cap',
  icon: 'cap',
  resin: true,
  hint: 'Check its code',
}
const body: Part = {
  label: 'Bottle',
  icon: 'bottle',
  resin: true,
  hint: 'Check the base',
}
const sleeve = part(
  'Paper sleeve',
  'sleeve',
  'fiber',
  'Paper',
  'Take it off. A paper mill can recover the fiber separately.',
)
const film = part(
  'Plastic film',
  'liner',
  undefined,
  'Flexible',
  'Film needs its own buyer. Thin plastic can get tangled in paper sorting equipment.',
)
const metal = part(
  'Metal lid',
  'closure',
  undefined,
  'Check the metal',
  'A sorting plant has to separate the lid. A steel can’s recovery rate can’t tell you the fate of a lid.',
)
const liner = part(
  'Plastic',
  'laminate',
  undefined,
  'Water barrier',
  'The lining leaves the pulper with the rejects. It needs another buyer.',
)
const device = part('Electronics', 'electronics', 'devices', 'Circuits')
const cell = part('Battery', 'battery', 'cells', 'Separate collection')
const coffee = part(
  'Grounds',
  'grounds',
  'food',
  'Organic',
  'The food comparison covers mixed food waste.',
)
const foil = part(
  'Foil seal',
  'foil',
  'foil',
  'ALU 41',
  'The seal shown is aluminum. A silver plastic film is a different material.',
)
const tub = part(
  'PP tub',
  'tub',
  'pp',
  '05 on base',
  'Use this comparison for a tub marked 05 or PP.',
)
const dispenser = part('Pump', 'pump', 'mechanism', 'Mixed parts')
const fiber = part('Paper shell', 'sleeve', 'fiber', 'Paper')
const parts: Partial<Record<Id, Part[]>> = {
  yogurt: [tub, foil, sleeve],
  lid: [foil, tub, sleeve],
  pizza: [
    part(
      'Box',
      'pizza',
      'board',
      'Corrugated',
      'This compares making cardboard after collection.',
    ),
    part(
      'Food scraps',
      'slice',
      'food',
      'Remove first',
      'This comparison is for food waste only.',
    ),
    part(
      'Liner',
      'paper',
      undefined,
      'Remove first',
      'A loose liner can be coated or greasy. Leave it out of the cardboard pile.',
    ),
  ],
  carton: [
    part('Whole carton', 'carton', 'carton', 'Liquid pack'),
    {
      label: 'Paper fiber',
      icon: 'paper',
      hint: 'Pulp',
      study: { title: 'At the paper mill', contents: <CartonFiber /> },
    },
    liner,
    cap,
  ],
  cup: [
    part('Lined cup', 'cup', 'cup', 'Paper + barrier'),
    { ...cap, label: 'Lid' },
    sleeve,
    liner,
  ],
  bottle: [
    part('Bottle', 'bottle', 'pet', 'PET · 01'),
    cap,
    part(
      'Sleeve',
      'liner',
      undefined,
      'Film or paper',
      'A large sleeve can block the sorter. A plastic sleeve needs its own resin check.',
    ),
  ],
  jug: [part('Jug', 'bottle', 'hdpe', 'HDPE · 02'), cap],
  glass: [part('Bottle', 'glass', 'glass', 'Glass'), metal],
  jar: [part('Jar', 'jar', 'glass', 'Glass'), metal],
  box: [
    part('Box', 'board', 'board', 'Corrugated'),
    part(
      'Tape',
      'liner',
      undefined,
      'Adhesive',
      'Loose tape and plastic packing material can end up in the mill rejects.',
    ),
  ],
  cable: [
    part('Cable', 'cable', 'wire', 'Insulated wire'),
    part(
      'Plug',
      'plug',
      undefined,
      'Mixed metal',
      'Metal contacts are surrounded by molded plastic. Leave the plug on for an electronics recycler.',
    ),
    part(
      'Insulation',
      'rubber',
      undefined,
      'Mixed plastics',
      'Wire processors strip the jacket. The metal can sell even when the jacket has no buyer.',
    ),
  ],
  phone: [part('Phone', 'electronics', 'phone', 'Whole device'), cell],
  pump: [body, dispenser],
  spray: [body, { ...dispenser, label: 'Trigger', icon: 'spray' }],
  tube: [
    {
      label: 'Tube',
      icon: 'laminate',
      material: 'pack',
      hint: 'Check the tube',
      resin: true,
    },
    cap,
  ],
  brush: [
    part('Brush', 'hardware', 'mechanism', 'Mixed parts'),
    part(
      'Bristles',
      'layers',
      undefined,
      'Often nylon',
      'Small tufts of bristles do not travel like bottles. A specialist needs a use for the nylon.',
    ),
  ],
  razor: [
    part('Head', 'metal', 'mechanism', 'Steel + plastic'),
    part(
      'Handle',
      'hardware',
      undefined,
      'Plastic + grip',
      'Leave the blade attached. A take-back program may recover some of the plastic.',
    ),
  ],
  deodorant: [
    { label: 'Case', icon: 'tub', resin: true, hint: 'Check the base' },
    part('Dial', 'hardware', 'mechanism', 'Moving parts'),
    cap,
  ],
  pod: [
    part('Capsule', 'pod', 'capsules', 'Aluminum'),
    coffee,
    part(
      'Seal',
      'foil',
      undefined,
      'Check the layer',
      'The seal can be foil, plastic or a laminate. Send the entire capsule to a compatible program.',
    ),
  ],
  crisptube: [
    part('Tube', 'layers', 'pack', 'Lined paper'),
    part(
      'Base',
      'closure',
      undefined,
      'Steel or paper',
      'A paper base may pulp with the tube. A metal base needs separation.',
    ),
    { ...cap, label: 'Lid' },
  ],
  cereal: [
    part('Box', 'box', 'boxboard', 'Boxboard'),
    { ...film, label: 'Inner bag' },
  ],
  mailer: [
    part('Whole mailer', 'layers', 'pack', 'Fused padding'),
    fiber,
    { ...film, label: 'Bubbles' },
  ],
  envelope: [
    part('Envelope', 'paper', 'fiber', 'Paper'),
    part(
      'Window',
      'liner',
      undefined,
      'Film',
      'The pulper screens out a small plastic window. You can leave it on.',
    ),
  ],
  earbuds: [
    device,
    cell,
    part(
      'Case',
      'earbuds',
      undefined,
      'Charging case',
      'A charging case contains another cell. Return it intact with the earbuds.',
    ),
  ],
  shoe: [
    part('Whole shoe', 'layers', 'footwear', 'Mixed materials'),
    part(
      'Sole',
      'rubber',
      undefined,
      'Foam + rubber',
      'Taking the sole off is a specialist step. New rubber and ground-up rubber can do different jobs.',
    ),
  ],
  jeans: [
    part('Denim', 'textile', 'cotton', 'Check fiber tag'),
    part(
      'Hardware',
      'metal',
      undefined,
      'Zip + rivets',
      'Metal pieces can be removed before fiber recycling. A national yield for the rivets is unknown.',
    ),
  ],
  tea: [
    part('Tea leaves', 'food', 'food', 'Compost'),
    part(
      'Bag',
      'filter',
      undefined,
      'Paper or mesh',
      'Compost plain paper without staples. Some bags contain a plastic mesh or heat seal.',
    ),
  ],
  grounds: [
    coffee,
    part(
      'Filter',
      'filter',
      undefined,
      'Plain paper',
      'Plain paper filters can compost with the grounds. The food figures exclude the filter.',
    ),
  ],
}
const resins: Part[] = [
  part('No code', 'tray', 'tray', 'Unknown resin'),
  part('PET · 01', 'pet', 'pet', 'Polyester'),
  part('PP · 05', 'pp', 'pp', 'Polypropylene'),
]
const plasticOptions: Part[] = [
  { ...resins[0], material: 'rigid' },
  resins[1],
  part('HDPE · 02', 'hdpe', 'hdpe', 'Polyethylene'),
  part(
    'PVC · 03',
    'pvc',
    undefined,
    undefined,
    'PVC additives vary. No matched comparison for this part.',
  ),
  part(
    'LDPE · 04',
    'ldpe',
    undefined,
    undefined,
    'A cap is a different product from film. No matched input and output data.',
  ),
  resins[2],
  part(
    'PS · 06',
    'ps',
    undefined,
    undefined,
    'A PS mark alone doesn’t identify foam. Foam results would be a guess.',
  ),
  part(
    'Other · 07',
    'tray',
    undefined,
    undefined,
    'This code groups different plastics and blends.',
  ),
]
export function PartOptions({
  choices,
  index,
  choose,
  prompt,
}: {
  choices: Part[]
  index: number
  choose: (i: number) => void
  prompt: string
}) {
  return (
    <div className="part-choice">
      <h3>{prompt}</h3>
      <div
        role="group"
        aria-label={prompt}
        className={'part-buttons options-' + choices.length}
      >
        {choices.map(({ label, icon, hint }, i) => (
          <button
            type="button"
            className="part"
            key={label}
            aria-label={label}
            aria-pressed={i === index}
            onClick={() => choose(i)}
          >
            <PartIcon kind={icon} />
            <span>
              <b>{label}</b>
              {hint && <small>{hint}</small>}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
export function ItemComparison({
  id,
  fresh,
  notes,
  inferred,
}: {
  id: Id
  fresh: boolean
  notes?: string
  inferred?: string
}) {
  const tray = id === 'tray' || id === 'clamshell'
  const plasticPod = id === 'pod' && !!inferred && inferred !== 'alu'
  const standard = parts[id]
  const choices: Part[] | undefined =
    plasticPod && standard
      ? [part('Capsule', 'pod', 'capsules', 'Plastic'), ...standard.slice(1)]
      : id === 'carton' && !fresh && standard
        ? [
            ...standard.slice(0, 3),
            part(
              'Aluminum',
              'barrier',
              undefined,
              'Thin foil',
              'A paper mill screens out the foil with the plastic. Only a second processor can recover that mix.',
            ),
            cap,
          ]
        : tray
          ? id === 'tray'
            ? resins
            : [{ ...resins[0], material: 'rigid' }, ...resins.slice(1)]
          : parts[id]
  const [which, pick] = useState(() => {
    if (!tray) return 0
    if (inferred === 'pet') return 1
    if (inferred === 'pp') return 2
    if (!notes) return 0
    const codes = interpret(notes).materials.filter((t) => t.includes(' · 0'))
    return codes.length === 1
      ? Math.max(
          0,
          resins.findIndex((p) => codes[0] === p.label),
        )
      : 0
  })
  const [resin, setResin] = useState(0)
  const p = choices?.[which]
  const selected = p?.resin && resin > 0 ? plasticOptions[resin] : p
  const m = selected?.material || (p?.resin ? 'rigid' : itemMaterial[id])
  const formatRoute = material(m).reports.findIndex((r) => r.format === id)
  const instruction = inferred
    ? tray
      ? 'Tray material'
      : 'Parts'
    : tray
      ? 'What’s stamped underneath?'
      : 'Which part?'
  const options = choices ? (
    <PartOptions
      choices={choices}
      index={which}
      choose={(i) => {
        pick(i)
        setResin(0)
      }}
      prompt={instruction}
    />
  ) : null
  const selectResin = p?.resin ? (
    <div className="resin-code">
      <label>
        Mark on the {p.label.toLowerCase()}
        <select
          value={resin}
          onChange={(e) => setResin(Number(e.target.value))}
        >
          {plasticOptions.map((item, i) => (
            <option value={i} key={i}>
              {i ? item.label : 'Unmarked'}
            </option>
          ))}
        </select>
      </label>
    </div>
  ) : null
  return (
    <Comparison
      id={m}
      product={id}
      comparisonKey={id + ':' + m + ':' + which + ':' + fresh}
      link
      controls={
        <>
          {options}
          {selectResin}
        </>
      }
      context={
        id === 'tray' && which
          ? 'Resin production only. Dark pigment can still get the tray rejected.'
          : selected?.note
      }
      study={selected?.study}
      unavailable={
        !!selected &&
        !selected.study &&
        !selected.material &&
        (!p?.resin || resin > 0)
      }
      fixedRoute={
        formatRoute >= 0
          ? formatRoute
          : id === 'pod'
            ? Number(plasticPod)
            : fresh || id === 'pouch'
              ? 0
              : undefined
      }
    />
  )
}
export function PizzaSplit() {
  return (
    <section className="pizza-split">
      <h2>What goes with the cardboard?</h2>
      <div>
        <PartIcon kind="pizza" />
        <span>
          <b>Recycle</b>Box, grease spots and all.
        </span>
        <Check className="yes" />
      </div>
      <div>
        <PartIcon kind="slice" />
        <span>
          <b>Take out</b>Crusts, loose cheese, liner and plastic stand.
        </span>
        <X className="no" />
      </div>
    </section>
  )
}
