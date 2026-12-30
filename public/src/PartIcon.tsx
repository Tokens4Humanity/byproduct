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
  waxSheet: (
    <g transform="rotate(-10 38 27)">
      <path
        d="M10 10Q18 7 28 11T50 11L66 13 61 43Q51 46 39 42T13 43Z"
        fill="#fff3dc"
      />
      <path d="M12 30L23 43 13 43ZM50 11L59 19 66 13" fill={sand} />
      <path
        d="M23 18q-6 7 3 8t7-7q-2-6-10-1Zm23 8q-8 3-4 9t10 0q6-10-6-9Z"
        fill="#f3cf92"
        stroke="none"
      />
      <path d="M37 13L35 40M19 30L32 32" stroke="#d7a965" strokeWidth="1.5" />
    </g>
  ),
  tape: (
    <>
      <path d="M25 29H66L70 43H25Z" fill="#ffda9a" />
      <path d="M51 30L54 43M63 37L66 37" strokeWidth="1.5" />
      <path d="M24 7H37A18 18 0 0 1 37 43H24Z" fill="#d89e59" />
      <circle cx="24" cy="25" r="18" fill={amber} />
      <circle cx="24" cy="25" r="10.5" fill="#fff4e2" />
      <path d="M30 16Q17 25 30 34" fill={sand} />
      <path d="M13 18Q16 13 21 12" stroke={pale} strokeWidth="3" />
    </>
  ),
  mailer: (
    <g transform="rotate(-9 38 26)">
      <rect x="11" y="12" width="54" height="34" rx="4" fill={sand} />
      <path d="M11 16V10Q11 6 16 6H60Q65 6 65 10V16Z" fill="#ffdfab" />
      <path
        d="M12 17H64M16 20V42M60 20V42"
        strokeWidth="1.4"
        strokeDasharray="3 3"
      />
      <rect x="22" y="22" width="24" height="15" rx="2" fill={pale} />
      <path d="M27 27H40M27 31H35" strokeWidth="1.5" />
    </g>
  ),
  bubbles: (
    <g transform="rotate(-9 38 26)">
      <rect x="11" y="8" width="54" height="38" rx="4" fill={aqua} />
      {[15, 27, 39].map((y) =>
        [19, 32, 45, 58].map((x) => (
          <g key={x + '-' + y}>
            <circle
              cx={x}
              cy={y}
              r="5"
              fill="#b3d2ff"
              stroke="#476491"
              strokeWidth="1.4"
            />
            <path d={`M${x - 2} ${y}q0-2 2-2`} stroke={pale} strokeWidth="2" />
          </g>
        )),
      )}
    </g>
  ),
  envelope: (
    <g transform="rotate(-8 38 26)">
      <rect x="7" y="9" width="62" height="36" rx="3" fill={pale} />
      <path d="M8 11L35 29Q38 31 41 29L68 11" fill={aqua} />
      <path d="M10 43L28 25M66 43L48 25" />
    </g>
  ),
  window: (
    <g transform="rotate(-8 38 26)">
      <rect x="7" y="9" width="62" height="36" rx="3" fill={pale} />
      <path d="M51 15H63V22H51Z" fill={sand} />
      <rect
        x="14"
        y="23"
        width="32"
        height="15"
        rx="3"
        fill="#b9ddff"
        stroke={blue}
      />
      <path d="M22 35L30 26M30 35L38 26" stroke={pale} strokeWidth="3.5" />
    </g>
  ),
  wireJacket: (
    <g transform="rotate(-22 38 27)">
      <path d="M8 18H42V36H8C2 36 2 18 8 18Z" fill={blue} />
      <path d="M10 23H32" stroke={aqua} strokeWidth="3" />
      <ellipse cx="42" cy="27" rx="6" ry="9" fill={aqua} />
      <path d="M41 24H57V30H41Q38 27 41 24Z" fill={pale} />
      <path
        d="M57 25L71 22M57 27H71M57 29L71 32"
        stroke="#b86022"
        strokeWidth="2.8"
      />
    </g>
  ),
  brush: (
    <g transform="rotate(-25 38 27)">
      <path d="M7 16h19v12H7Z" fill={aqua} />
      <path d="M12 17v9m5-9v9m5-9v9" stroke={blue} strokeWidth="2" />
      <path
        d="M6 26h23q7 0 11-2 7-3 24-1c9 1 9 10 0 11H43l-12-3H9q-5 0-3-5Z"
        fill={blue}
      />
      <path d="M46 27h17" stroke={pale} strokeWidth="3" />
    </g>
  ),
  bristles: (
    <g transform="rotate(-8 38 26)">
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} transform={`translate(${i * 10} ${(i % 2) * 4})`}>
          <path d="M12 9L14 33H21L22 9Z" fill={i % 2 ? aqua : green} />
          <path d="M17 10V25" strokeWidth="1.35" />
        </g>
      ))}
      <rect x="9" y="32" width="57" height="11" rx="5.5" fill={blue} />
      <path d="M17 36H42" stroke={pale} />
    </g>
  ),
  razorHead: (
    <g transform="rotate(-13 38 26)">
      <path d="M29 36H48L43 45H34Z" fill={grey} />
      <rect x="10" y="10" width="56" height="27" rx="5" fill={blue} />
      <rect x="15" y="14" width="46" height="19" rx="2" fill={aqua} />
      <path d="M16 20H60M16 25H60M16 30H60" />
      <path d="M19 17H57" stroke={green} strokeWidth="3" />
    </g>
  ),
  razorGrip: (
    <g transform="rotate(-32 38 27)">
      <path d="M7 18H15L21 23V31L15 36H7V30H13V24H7Z" fill={grey} />
      <path
        d="M18 20Q35 24 42 21C60 14 71 20 70 28Q69 37 52 35L31 31 18 34Z"
        fill={blue}
      />
      <path d="M39 26Q57 20 66 25L63 30 39 28Z" fill={aqua} strokeWidth="1.6" />
      <circle cx="24" cy="27" r="3" fill={amber} />
    </g>
  ),
  podSeal: (
    <g transform="rotate(-15 38 27)">
      <ellipse cx="38" cy="27" rx="29" ry="17" fill={grey} />
      <ellipse
        cx="38"
        cy="27"
        rx="24"
        ry="13"
        fill="#e1e9f4"
        strokeWidth="1.5"
      />
      <path
        d="M20 24L32 18M26 30L44 20M38 33L53 25"
        stroke={pale}
        strokeWidth="3"
      />
      <path d="M26 23l3 2-4 2ZM44 21l4 4-5 1ZM38 30l4 4-6-1Z" fill={dark} />
    </g>
  ),
  chargingCase: (
    <>
      <rect x="14" y="5" width="48" height="28" rx="13" fill={aqua} />
      <rect
        x="20"
        y="10"
        width="36"
        height="13"
        rx="6"
        fill={grey}
        strokeWidth="1.4"
      />
      <path
        d="M26 32V26A6 6 0 1 1 33 21V32ZM50 32V26A6 6 0 1 0 43 21V32Z"
        fill={pale}
      />
      <path d="M13 28H63V34Q63 48 50 48H26Q13 48 13 34Z" fill={pale} />
      <path d="M19 34Q19 43 28 43H48" stroke={aqua} strokeWidth="4" />
      <circle cx="38" cy="35" r="2" fill={green} strokeWidth="1" />
    </>
  ),
  zipper: (
    <>
      <g transform="rotate(18 24 27)">
        <rect x="13" y="7" width="22" height="40" rx="2" fill={blue} />
        <path d="M24 8V46" stroke={aqua} strokeWidth="8" />
        <path d="M24 8V46" strokeDasharray="2 4" strokeWidth="6" />
        <rect x="18" y="10" width="12" height="18" rx="4" fill={grey} />
        <path d="M24 17v5" strokeWidth="3" />
      </g>
      <circle cx="53" cy="27" r="12" fill={sand} />
      <circle cx="53" cy="27" r="6" fill={amber} />
      <path d="M50 25L53 23" stroke={pale} />
    </>
  ),
  teaBag: (
    <g transform="rotate(-9 38 27)">
      <path d="M12 45V18L20 9H35L43 18V45Z" fill="#fff5df" />
      <path d="M16 40V31L25 28 33 32 39 28V40Z" fill="#99835e" stroke="none" />
      <path d="M24 15H32M28 14C28 -2 58 3 58 26" />
      <path d="M51 27L58 23 65 27V41H51Z" fill={green} />
    </g>
  ),
  jeans: (
    <g transform="rotate(7 38 26)">
      <path d="M22 5H54L60 48H43L38 23 33 48H16Z" fill={blue} />
      <path d="M21 12H55M29 12Q29 19 21 21M47 12Q47 19 55 21M39 12V19" />
      <path d="M19 43H33M43 43H57" stroke={aqua} />
      <circle cx="38" cy="8.5" r="1.5" fill={amber} stroke="none" />
    </g>
  ),
  shoe: (
    <g transform="rotate(-8 38 26)">
      <path
        d="M7 39V19Q7 13 14 17 26 26 32 11Q34 7 39 13L50 25Q68 29 69 36V40Z"
        fill={aqua}
      />
      <path d="M7 39H69V43Q57 47 35 44H7Z" fill={pale} />
      <path d="M8 28Q18 23 23 39H7Z" fill={blue} />
      <path d="M38 15L33 20M43 20L38 25M48 25L43 30" strokeWidth="3" />
    </g>
  ),
  sole: (
    <g transform="rotate(-18 38 27)">
      <path
        d="M9 35Q3 23 11 18C17 13 22 21 37 15 53 9 70 15 70 26 70 40 56 41 41 37 23 32 14 43 9 35Z"
        fill={grey}
      />
      <path
        d="M17 21V33M23 22V31M37 21L44 26 37 31M47 19L55 26 47 33M58 19L65 26 58 33"
        strokeWidth="3.3"
      />
    </g>
  ),
  dial: (
    <g transform="rotate(-16 38 26)">
      <path d="M34 33V6H42V33Z" fill={aqua} />
      <path d="M34 11L42 9M34 17L42 15M34 23L42 21" strokeWidth="1.7" />
      <rect x="14" y="30" width="48" height="13" rx="5" fill={blue} />
      <path
        d="M21 34V39M28 34V39M35 34V39M42 34V39M49 34V39M56 34V39"
        stroke={pale}
        strokeWidth="1.6"
      />
    </g>
  ),
  handset: (
    <g transform="rotate(-13 38 26)">
      <rect x="24" y="4" width="28" height="46" rx="5" fill={grey} />
      <rect
        x="27"
        y="10"
        width="22"
        height="32"
        fill={aqua}
        strokeWidth="1.5"
      />
      <path
        d="M35 7h6M36 46h4M30 24L41 13M34 30L45 19"
        stroke={pale}
        strokeWidth="3"
      />
    </g>
  ),
  squeezeTube: (
    <g transform="rotate(30 38 27)">
      <path d="M20 6H56L50 37 44 43H32L26 37Z" fill={aqua} />
      <path d="M22 14H54L52 22H24Z" fill={green} />
      <path d="M20 7H56M29 31H45M30 35H41" strokeWidth="1.7" />
      <rect x="31" y="43" width="14" height="7" rx="1" fill={blue} />
    </g>
  ),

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
