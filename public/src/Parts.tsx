import { Select } from './Select'
import { useState } from 'react'
import { Check, X } from 'lucide-react'
import { type Id } from './catalog'
import { type MaterialId, itemMaterial, material } from './impact'
import { PartIcon, type Drawing } from './PartIcon'
import { Comparison, type PartStudy } from './Comparison'
import { CartonFiber } from './CartonFiber'
import { partRoutes as routes, type PartRoute } from './partRoutes'
import { verdict } from './verdict'
import { interpret } from './recognition'

export type Part = {
  label: string
  icon: Drawing
  material?: MaterialId
  route?: PartRoute
  hint?: string
  note?: string
  resin?: boolean
  study?: PartStudy
}
function part(
  label: string,
  icon: Drawing,
  result: MaterialId | PartRoute,
  hint?: string,
  note?: string,
): Part {
  return {
    label,
    icon,
    hint,
    note,
    ...(typeof result === 'string' ? { material: result } : { route: result }),
  }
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
const metal = part('Metal lid', 'closure', routes.metalLid, 'Check the metal')
const liner = part('Plastic', 'laminate', routes.cartonPlastic, 'Water barrier')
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
    part('Liner', 'waxSheet', routes.pizzaLiner, 'Waxed sheet'),
  ],
  carton: [
    part('Whole carton', 'carton', 'carton', 'Liquid pack'),
    {
      label: 'Paper fiber',
      icon: 'paper',
      hint: 'Pulp',
      study: { title: 'At the paper mill', contents: <CartonFiber /> },
    },
    { ...liner, route: routes.chilledPlastic },
    cap,
  ],
  cup: [
    part('Lined cup', 'cup', 'cup', 'Paper + barrier'),
    { ...cap, label: 'Lid' },
    sleeve,
    { ...liner, route: routes.cupLining },
  ],
  bottle: [
    part('Bottle', 'bottle', 'pet', 'PET · 01'),
    cap,
    part('Sleeve', 'liner', routes.sleeve, 'Film or paper'),
  ],
  jug: [part('Jug', 'bottle', 'hdpe', 'HDPE · 02'), cap],
  glass: [part('Bottle', 'glass', 'glass', 'Glass'), metal],
  jar: [part('Jar', 'jar', 'glass', 'Glass'), metal],
  box: [
    part('Box', 'board', 'board', 'Corrugated'),
    part('Tape', 'tape', routes.tape, 'Adhesive'),
  ],
  cable: [
    part('Cable', 'cable', 'wire', 'Insulated wire'),
    part('Plug', 'plug', routes.plug, 'Mixed metal'),
    part('Insulation', 'wireJacket', routes.jacket, 'Mixed plastics'),
  ],
  phone: [part('Phone', 'handset', 'phone', 'Whole device'), cell],
  pump: [body, dispenser],
  spray: [body, { ...dispenser, label: 'Trigger', icon: 'spray' }],
  tube: [
    {
      label: 'Tube',
      icon: 'squeezeTube',
      material: 'pack',
      hint: 'Check the tube',
      resin: true,
    },
    cap,
  ],
  brush: [
    part('Brush', 'brush', 'mechanism', 'Mixed parts'),
    part('Bristles', 'bristles', routes.bristles, 'Often nylon'),
  ],
  razor: [
    part('Head', 'razorHead', 'mechanism', 'Steel + plastic'),
    part('Handle', 'razorGrip', routes.handle, 'Plastic + grip'),
  ],
  deodorant: [
    { label: 'Case', icon: 'tub', resin: true, hint: 'Check the base' },
    part('Dial', 'dial', 'mechanism', 'Moving parts'),
    cap,
  ],
  pod: [
    part('Capsule', 'pod', 'capsules', 'Aluminum'),
    coffee,
    part('Seal', 'podSeal', routes.podSeal, 'Check the layer'),
  ],
  crisptube: [
    part('Tube', 'layers', 'pack', 'Lined paper'),
    part('Base', 'closure', routes.tubeBase, 'Steel or paper'),
    { ...cap, label: 'Lid' },
  ],
  cereal: [
    part('Box', 'box', 'boxboard', 'Boxboard'),
    part('Inner bag', 'liner', routes.cerealBag, 'Flexible'),
  ],
  mailer: [
    part('Whole mailer', 'mailer', 'pack', 'Fused padding'),
    fiber,
    part('Bubbles', 'bubbles', routes.padding, 'Flexible'),
  ],
  envelope: [
    part('Envelope', 'envelope', 'fiber', 'Paper'),
    part('Window', 'window', routes.window, 'Film'),
  ],
  earbuds: [
    device,
    cell,
    part('Case', 'chargingCase', routes.chargingCase, 'Charging case'),
  ],
  shoe: [
    part('Whole shoe', 'shoe', 'footwear', 'Mixed materials'),
    part('Sole', 'sole', routes.sole, 'Foam + rubber'),
  ],
  jeans: [
    part('Denim', 'jeans', 'cotton', 'Check fiber tag'),
    part('Hardware', 'zipper', routes.rivets, 'Zip + rivets'),
  ],
  tea: [
    part('Tea leaves', 'food', 'food', 'Compost'),
    part('Bag', 'teaBag', routes.teaBag, 'Paper or mesh'),
  ],
  grounds: [coffee, part('Filter', 'filter', routes.filter, 'Plain paper')],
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
  part('PVC · 03', 'pvc', routes.pvc),
  part('LDPE · 04', 'ldpe', routes.ldpe),
  resins[2],
  part('PS · 06', 'ps', routes.ps),
  part('Other · 07', 'tray', routes.other),
]
export function PartOptions({
  choices,
  index,
  choose,
  prompt,
  product,
}: {
  choices: Part[]
  index: number
  choose: (i: number) => void
  prompt: string
  product?: Id
}) {
  return (
    <div className="part-choice">
      <h3>{prompt}</h3>
      <div
        role="group"
        aria-label={prompt}
        className={
          'part-buttons' + (product ? ' options-' + choices.length : '')
        }
      >
        {choices.map(({ label, icon, hint, route, material: m }, i) => {
          const call =
            route ?? (m && verdict(m, material(m).reports[0], product))
          const reject = call?.label === 'Not recyclable'
          return (
            <button
              type="button"
              className="part"
              key={label}
              aria-label={label}
              aria-description={
                reject ? [call.label, call.scope].join(' ') : hint
              }
              aria-pressed={i === index}
              onClick={() => choose(i)}
            >
              <PartIcon kind={icon} />
              <span>
                <b>{label}</b>
                {reject ? (
                  <small className="part-reject">
                    <span>{call.label}</span>
                    {call.scope === 'In ordinary mixed recycling'
                      ? 'In mixed recycling'
                      : call.scope}
                  </small>
                ) : (
                  hint && <small>{hint}</small>
                )}
              </span>
            </button>
          )
        })}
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
            ...standard.slice(0, 2),
            liner,
            part('Aluminum', 'barrier', routes.cartonFoil, 'Thin foil'),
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
      product={id}
    />
  ) : null
  const selectResin = p?.resin ? (
    <div className="resin-code">
      <span>Mark on the {p.label.toLowerCase()}</span>
      <Select
        label={'Mark on the ' + p.label.toLowerCase()}
        value={String(resin)}
        onChange={(v) => setResin(Number(v))}
        options={plasticOptions.map((item, i) => ({
          id: String(i),
          label: i ? item.label : 'Unmarked',
          keywords: item.hint,
        }))}
      />
    </div>
  ) : null
  return (
    <Comparison
      id={m}
      product={id}
      comparisonKey={[id, m, which, fresh, resin].join(':')}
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
      route={selected?.route}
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
