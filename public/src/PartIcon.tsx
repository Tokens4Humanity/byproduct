import {
  BatteryMedium,
  Cable,
  CircuitBoard,
  Cone,
  CupSoda,
  Droplet,
  Flame,
  GlassWater,
  Handbag,
  Headphones,
  LampDesk,
  Layers,
  Leaf,
  Milk,
  Package,
  PlugZap,
  Plug,
  Scissors,
  Shirt,
  SprayCan,
  Star,
  Trash2,
  TriangleAlert,
  Trees,
  UtensilsCrossed,
  Watch,
  Wrench,
  Zap,
} from 'lucide-react'
const symbols = {
  battery: BatteryMedium,
  cable: Cable,
  electronics: CircuitBoard,
  cone: Cone,
  cup: CupSoda,
  drop: Droplet,
  flame: Flame,
  glass: GlassWater,
  bag: Handbag,
  earbuds: Headphones,
  light: LampDesk,
  layers: Layers,
  food: Leaf,
  bottle: Milk,
  box: Package,
  charger: PlugZap,
  plug: Plug,
  scissors: Scissors,
  textile: Shirt,
  spray: SprayCan,
  star: Star,
  trash: Trash2,
  danger: TriangleAlert,
  wood: Trees,
  tools: UtensilsCrossed,
  watch: Watch,
  hardware: Wrench,
  electric: Zap,
}
const dark = '#1a2b47',
  blue = '#3568f6',
  aqua = '#ddecff',
  pale = '#fff',
  grey = '#c0cfdf',
  sand = '#e9bb80',
  amber = '#ffb547',
  green = '#88ccb5',
  red = '#ff725b'
function Resin({ code }: { code: string }) {
  const tint =
    code === '05' ? green : code === '02' ? amber : code === '06' ? red : aqua
  return (
    <>
      <path d="M5 22l13-10h42l10 10-7 22H13Z" fill={tint} />
      <path d="M5 22h65M15 26l3 13m41-13-3 13" />
      <path
        d="M35 6a4 4 0 0 1 7 0l19 34a4 4 0 0 1-3 6H19a4 4 0 0 1-3-6Z"
        fill={pale}
      />
      <text
        x="38.5"
        y="36"
        textAnchor="middle"
        fontSize="18"
        fontWeight="760"
        fill={dark}
        stroke="none"
      >
        {code}
      </text>
    </>
  )
}
const artwork = {
  metal: (
    <g transform="rotate(-27 38 27)">
      <path d="M27 21h35l6 6-6 6H27Z" fill={grey} />
      <path fill={aqua} d="M24 13H10L5 19v16l5 6h14l5-6V19Z" />
      <path
        d="M5 19h24M5 35h24M36 21l4 12m3-12 4 12m3-12 4 12m3-12 4 12"
        strokeWidth="2"
      />
      <path d="M9 24h15" stroke="#fff" strokeWidth="3.5" />
    </g>
  ),
  plastic: (
    <>
      <path fill={aqua} d="M9 19v21q26 16 53 0V19Z" />
      <path fill="#79a1fd" d="M5 15v7q29 17 61 0v-7Z" />
      <ellipse cx="35.5" cy="15.5" rx="30.5" ry="10" fill={blue} />
      <ellipse
        cx="35.5"
        cy="15.5"
        rx="22.5"
        ry="5.6"
        fill="none"
        stroke="#cfddff"
        strokeWidth="1.5"
      />
      <path d="M17 33q8 4 15 4" stroke="white" strokeWidth="4" />
    </>
  ),
  barrier: (
    <>
      <path d="M6 17 35 6l35 9-27 12Z" fill={aqua} />
      <path d="M6 17v22l37 9V27Zm37 10 27-12v21L43 48Z" fill={sand} />
      <path d="M6 26l37 10 27-12v7L43 43 6 33Z" fill="#8da6c2" />
      <path d="M16 32l10 2m25 2 10-4" stroke="white" />
    </>
  ),
  tray: (
    <>
      <path fill={grey} d="M4 23l10-12h43l9 12-6 18H10Z" />
      <path fill="#42516a" d="M4 23h62l-6 18H10Z" />
      <path d="M14 19h42M52 38l13 11" strokeWidth="5" />
      <circle cx="44" cy="27" r="15" fill={pale} />
      <path
        d="M40 23a4.5 4.5 0 1 1 7 4q-3 1-3 4m0 4h.1"
        stroke={blue}
        strokeWidth="3"
      />
    </>
  ),
  pet: <Resin code="01" />,
  pp: <Resin code="05" />,
  hdpe: <Resin code="02" />,
  ldpe: <Resin code="04" />,
  ps: <Resin code="06" />,
  pvc: <Resin code="03" />,
  tub: (
    <>
      <path d="M13 13h50l-5 30c-1 6-37 6-39 0Z" fill={aqua} />
      <path d="M16 20q21 6 45 0l-2 15q-20 6-40 0Z" fill={blue} />
      <ellipse cx="38" cy="13" rx="28" ry="7" fill="white" />
      <ellipse cx="38" cy="13" rx="22" ry="3" fill={grey} strokeWidth="1.25" />
      <path d="M25 29l13 2m4 0 8-1" stroke={pale} strokeWidth="3" />
    </>
  ),
  foil: (
    <g transform="rotate(-16 37 26)">
      <path
        fill={grey}
        d="M9 31C2 18 20 9 40 10l10-3q4 0 6 7c14 5 15 13 7 21C46 48 14 43 9 31Z"
      />
      <ellipse cx="37" cy="26" rx="24" ry="12" fill="#e1e9f4" />
      <path
        d="M21 27q1-6 10-5c6-7 20-6 17 2q9 7-5 8c-5 7-11-3-16 0q-8 0-6-5Z"
        fill={pale}
        stroke="#8596af"
        strokeWidth="1.3"
      />
      <path
        d="M12 19l7 3m-3 9-5 2m42-13 6-3m-4 17 5 3M41 14l-2-4"
        strokeWidth="1.15"
      />
    </g>
  ),
  sleeve: (
    <>
      <path d="M7 10q14 6 28 1t30-2v28q-8-4-26 1T7 38Z" fill={sand} />
      <path d="M7 12l4 4v25M34 12v26M44 9v28" strokeDasharray="2 3" />
      <path d="M14 23l13 1m-13 4 9 1M50 17h10m-9 5h5" />
      <path d="M65 10l6 7v24l-6-4Z" fill="#b88750" />
    </>
  ),
  board: (
    <g transform="rotate(-10 38 26)">
      <path fill={sand} d="M8 21l17-11h43L53 24H8Z" />
      <path fill="#f3ce9c" d="M8 24h45v13H8Z" />
      <path d="M8 32q3-11 7 0t7 0 7 0 7 0 7 0 7 0l3-4" strokeWidth="1.5" />
      <path fill="#ba824a" d="M53 24l15-14v14L53 37Z" />
    </g>
  ),
  paper: (
    <g transform="rotate(-13 38 26)">
      <path fill={grey} d="M20 6h37v41H20Z" />
      <path fill={pale} d="M15 4h29l8 9v30H15Z" />
      <path d="M44 4v10h8M23 20h20m-20 6h18m-18 6h10" />
    </g>
  ),
  carton: (
    <>
      <path d="M18 16l9-10h23l8 10v26l-15 6-25-3Z" fill={pale} />
      <path fill={aqua} d="M18 16h26l6-10H27Z" />
      <path d="M44 16h14M44 16v32" />
      <path d="M18 25q8-5 14 0t12 0v15H18Z" fill={blue} />
      <ellipse cx="34" cy="9" rx="6" ry="3" fill={pale} />
    </>
  ),
  liner: (
    <>
      <path d="M15 7l19 5 24-7 4 32-19 9-27-5Z" fill={aqua} fillOpacity=".75" />
      <path
        d="M15 7l4 11 8 24M34 12l-4 12 7 19M58 6l-7 17 4 8M18 37l9-7 10 5 10-6"
        fill="none"
        stroke="#718ab8"
        strokeWidth="1.5"
      />
    </>
  ),
  laminate: (
    <>
      <path d="M6 34L34 23l35 8-27 14Z" fill={grey} />
      <path d="M6 25L34 14l35 8-27 14Z" fill={sand} />
      <path d="M6 16L34 5l35 8-27 14Z" fill={aqua} />
    </>
  ),
  cap: (
    <>
      <path d="M12 19v15c0 12 51 12 51 0V19Z" fill={blue} />
      <ellipse cx="37.5" cy="19" rx="25.5" ry="8" fill={aqua} />
      <path
        d="M18 27v8m5-6v8m5-6v7m6-7v7m7-7v7m6-7v7m6-9v8m5-11v8"
        stroke={pale}
        strokeWidth="1.25"
      />
    </>
  ),
  closure: (
    <>
      <path d="M11 22v8c0 12 53 12 53 0v-8Z" fill="#c94c3e" />
      <ellipse cx="37.5" cy="22" rx="26.5" ry="10" fill={red} />
      <ellipse cx="37.5" cy="22" rx="19" ry="6" fill="none" stroke="#ffe0db" />
    </>
  ),
  jar: (
    <>
      <path d="M21 10h34v6l4 5v20c0 8-42 8-42 0V21l4-5Z" fill="#d7efe5" />
      <ellipse cx="38" cy="10" rx="18" ry="5" fill="#f0fffa" />
      <path d="M20 15q18 5 36 0M19 21q19 5 38 0" />
      <path d="M25 26v14" stroke={pale} strokeWidth="5" />
    </>
  ),
  pump: (
    <>
      <path d="M36 21V10L13 14l-2-4 25-6h15v6H41v11Z" fill={aqua} />
      <rect x="22" y="19" width="32" height="10" rx="2" fill={blue} />
      <path d="M41 29l-7 21" strokeWidth="4" />
      <path d="M33 31l11 3-13 2 11 3-12 2" stroke="#7d94b0" strokeWidth="2.6" />
    </>
  ),
  film: (
    <>
      <path
        d="M14 8l6 3 6-3 7 3 6-3 6 3 7-3 6 2 3 34-7-2-6 2-7-2-6 2-6-2-7 2-6-2Z"
        fill={amber}
      />
      <path d="M16 15h43M18 38h41" />
      <path
        d="M18 19l10 16M54 19l-4 9M24 24l27 4"
        stroke={pale}
        strokeWidth="3"
      />
    </>
  ),
  pod: (
    <>
      <path d="M15 16l9 26q14 9 28 0l10-26Z" fill={red} />
      <ellipse cx="38.5" cy="15" rx="25" ry="8" fill={grey} />
      <path d="M23 13h12m4 3h7m-17 1h3m12-5h7" strokeWidth="1.3" />
    </>
  ),
  grounds: (
    <>
      <path
        d="M7 36q1-6 12-7 3-9 10-8 6-15 17-3 7-1 9 10 12 1 13 9c-10 6-50 7-61-1Z"
        fill="#a66b42"
      />
      {Array.from({ length: 10 }, (_, i) => (
        <circle
          cx={22 + i * 3.6}
          cy={i % 2 === 0 ? 32 : 25}
          r="1.8"
          fill={dark}
          stroke="none"
          key={i}
        />
      ))}
    </>
  ),
  filter: (
    <>
      <path d="M10 15l14 28q14 6 28 0l14-28Z" fill={sand} />
      <ellipse cx="38" cy="15" rx="28" ry="8" fill="#fff1df" />
      <path d="M18 21l11 21M30 24l4 19M44 24l-2 18m13-21-7 21" />
    </>
  ),
  rubber: (
    <>
      <ellipse cx="38" cy="26" rx="22" ry="21" fill={grey} />
      <ellipse cx="38" cy="26" rx="11" ry="10" fill={pale} />
      <path d="M18 19l6 2m-5 12 6-2m24-16 4-5m0 20 7 3m-20 7v5" />
    </>
  ),
  pottery: (
    <>
      <path fill={sand} d="M15 18l7 25q16 5 32 0l7-25Z" />
      <path fill={red} d="M12 11h52v10H12Z" />
      <ellipse cx="38" cy="11" rx="26" ry="5" fill="#ffb88d" />
    </>
  ),
  pizza: (
    <>
      <path d="M9 23L24 7h44L53 23v17H9Z" fill={sand} />
      <path d="M9 23h44l15-16v19L53 40" fill="#d39959" />
      <path d="M22 30h18M29 10l-6 9h20l6-9Z" fill="#f8d9ad" />
      <path d="M30 14h10" stroke="#bd7733" strokeWidth="4" />
    </>
  ),
  slice: (
    <g transform="rotate(13 37 26)">
      <path d="M11 16Q37 1 65 14L37 46Z" fill={amber} />
      <path d="M10 16Q33 1 65 14" stroke="#b65d36" strokeWidth="7" />
      <circle cx="30" cy="20" r="4" fill={red} />
      <circle cx="46" cy="22" r="4" fill={red} />
      <path d="M61 18l-3 24m7-24 2 18" stroke="#8794b1" />
    </g>
  ),
}
export type Drawing = keyof typeof artwork | keyof typeof symbols
export function PartIcon({ kind }: { kind: Drawing }) {
  if (Object.hasOwn(artwork, kind))
    return (
      <svg
        aria-hidden="true"
        className="part-drawing"
        viewBox="0 0 76 54"
        fill="none"
        stroke={dark}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {artwork[kind as keyof typeof artwork]}
      </svg>
    )
  const Icon = symbols[kind as keyof typeof symbols]
  return <Icon className="part-symbol" aria-hidden="true" strokeWidth={1.6} />
}
