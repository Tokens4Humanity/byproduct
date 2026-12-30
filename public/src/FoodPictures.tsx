import type { Prep } from './food'
import { Check, X } from 'lucide-react'

const ink = '#1c304b'
const blue = '#2c64f5'
const silver = '#becddd'
const pale = '#d7e8ff'
const shadow = '#90b2e2'
const white = '#fff'
const tomato = '#f1734d'

function Drawing({ shape, full }: { shape: Prep['picture']; full: boolean }) {
  // For a cup or seal, show the surface from above. The other cutaways
  // show the difference between drops and liquid that can still pour out.
  if (shape === 'tub' || shape === 'lid') {
    const lid = shape === 'lid'
    return (
      <g transform={lid ? 'translate(-8 -1) scale(1.09)' : 'translate(0 1)'}>
        {lid ? (
          <path d="M92 29Q111 10 119 22Q128 31 102 45" fill={silver} />
        ) : (
          <>
            <path d="M23 33L30 79Q64 103 98 79L105 33" fill={pale} />
            <path d="M26 51Q64 79 102 51L99 70Q64 95 29 70Z" fill={blue} />
            <path d="M36 64l12 5" stroke={white} strokeWidth="4" />
          </>
        )}
        <ellipse
          cx="64"
          cy={lid ? 48 : 34}
          rx="44"
          ry={lid ? 33 : 25}
          fill={lid ? silver : white}
        />
        <ellipse
          cx="64"
          cy={lid ? 48 : 34}
          rx="37.5"
          ry={lid ? 27 : 19.5}
          fill={lid ? '#dce4ee' : shadow}
          strokeWidth="2"
        />
        <g transform={lid ? 'translate(0 11) scale(1 1.1)' : undefined}>
          {full ? (
            <path
              d="M35 41Q29 33 42 29Q53 27 60 20Q61 25 78 27Q94 29 96 37Q92 50 65 50Q47 51 35 41Z"
              fill={white}
              stroke="#5d79a2"
              strokeWidth="2"
            />
          ) : (
            <path
              d="M37 33C40 45 68 45 81 41Q61 52 43 43Q36 39 37 33Z"
              stroke="none"
              fill={white}
            />
          )}
          {full ? (
            <path
              d="M54 31q9 8 24 6M62 43q12 2 22-4"
              stroke={pale}
              fill="none"
              strokeWidth="3.7"
            />
          ) : (
            <path d="M86 34h1M45 32h1" stroke={white} strokeWidth="4" />
          )}
        </g>
      </g>
    )
  }
  if (shape === 'tray' || shape === 'clamshell')
    return (
      <>
        {shape === 'clamshell' && (
          <g transform="translate(-1 0)">
            <path d="m32 27 -9-20 80 7 15 21Z" fill={pale} />
            <path d="m41 24-4-10 56 5 7 11Z" stroke={shadow} strokeWidth="2" />
          </g>
        )}
        <path d="M10 55 18 79 93 86 119 60V41Z" fill={silver} />
        <path d="M9 55 31 26 119 35 119 42 94 69 9 62Z" fill={white} />
        <path d="M9 55 93 63 119 35M94 69 92 85" />
        <path d="M22 51 36 32 106 39 89 56Z" fill="#98b9e8" />
        {full && (
          <g fill={shape === 'clamshell' ? '#77459d' : tomato} strokeWidth="2">
            <path d="M31 49q6-19 22-11q5-7 12 4q16-10 26 4l-6 7Z" />
            <circle cx="49" cy="39" r="7" fill="#ffbc5f" />
            <circle cx="73" cy="37" r="9" />
          </g>
        )}
        <path d="m27 66 2 9m9-7 1 8m10-7 1 8" stroke={white} />
      </>
    )

  const jug = shape === 'jug'
  const carton = shape === 'carton'
  const jar = shape === 'jar'
  const steel = shape === 'tin'
  const can = shape === 'can'
  const cup = shape === 'cup'
  const glass = shape === 'glass'
  const soup = jar || steel
  const base = jug ? (
    <>
      <path
        d="M44 11H63V21L87 29Q96 33 96 45V82Q96 93 86 93H42Q32 93 32 82V46Q32 39 37 35L44 25Z"
        fill={pale}
      />
      <path d="M74 34Q88 37 88 47V57Q75 57 74 34Z" fill="white" />
      <path d="M40 43l9-10" stroke={white} strokeWidth="5" />
      <rect x="41" y="7" width="25" height="9" rx="3" fill={blue} />
    </>
  ) : carton ? (
    <>
      <path d="M36 29L48 13H85L96 29V87L78 94H36Z" fill={pale} />
      <path d="M36 29H78L85 13M78 29L96 29M78 29V93" fill="none" />
      <path d="M48 13V6H85V13ZM36 29 48 13H85L78 29Z" fill={blue} />
      <path d="M42 43h19" stroke={white} strokeWidth="5" />
    </>
  ) : cup ? (
    <>
      <path d="M29 22L39 91H89L99 22Z" fill={pale} />
      <path d="M34 47H94L93 55H35Z" fill={blue} />
      <rect x="26" y="15" rx="5" width="76" height="10" fill={white} />
    </>
  ) : can || steel || jar ? (
    <>
      <path
        d="M39 22L34 31V79L40 89H88L94 79V31L89 22Z"
        fill={jar ? pale : silver}
      />
      <rect x="36" y="14" width="56" height="10" rx="4" fill="white" />
      <path d="M41 36v14" stroke={white} strokeWidth="6" />
      {steel && <path d="M50 38h35m-35 9h35" strokeWidth="2" />}
      {can && <path d="M57 30h32v24H57Z" fill={blue} />}
    </>
  ) : (
    <>
      <path
        d="M53 15H75V28Q75 34 85 40Q91 44 91 51V84Q91 93 84 93H44Q37 93 37 84V51Q37 44 43 40Q53 34 53 28Z"
        fill={glass ? '#a6d9cd' : pale}
      />
      <rect
        x="50"
        y="8"
        width="28"
        height="10"
        rx="3"
        fill={glass ? '#539f8c' : blue}
      />
      <path d="M46 54q-1-8 9-11" stroke={white} strokeWidth="5" fill="none" />
    </>
  )

  const fill = soup
    ? tomato
    : cup
      ? '#a96b40'
      : jug || carton
        ? white
        : '#fdb64a'
  const lines = soup || cup ? '#9a3925' : jug || carton ? '#7299d1' : '#c17422'
  const path = jug
    ? 'M36 60C55 48 69 74 92 63V83Q92 89 85 89H43Q36 89 36 83Z'
    : carton
      ? 'M40 57C61 47 67 72 92 62V84L76 90H40Z'
      : cup
        ? 'M39 62C58 52 74 76 89 61L86 87H42Z'
        : soup || can
          ? 'M38 61C53 48 64 66 89 59V78L85 85H43L38 78Z'
          : 'M41 58C54 50 74 73 87 61V83Q87 89 80 89H48Q41 89 41 83Z'
  return (
    <>
      {base}
      {full ? (
        <g stroke={lines} strokeWidth="1.75">
          <path d={path} fill={fill} />
          <path
            d="M48 71v7"
            stroke={soup ? '#ffbf6d' : jug || carton ? pale : '#ffde9e'}
            strokeWidth="5"
          />
          {soup && <path d="M51 58q5-19 13 0q8-11 13 2" fill="#ffb356" />}
        </g>
      ) : steel || cup ? null : jar ? (
        <path d="M50 71q4 13 24 6" stroke={tomato} strokeWidth="3" />
      ) : (
        <g stroke={lines} strokeWidth="1.35" fill={fill}>
          <path d="M47 75q-2-4 3-9q6 6 3 10q-4 3-6-1Z" />
          <circle cx="63" cy="81" r="2.4" />
          <circle cx="78" cy="72" r="2" />
        </g>
      )}
    </>
  )
}

export function FoodPictures({ item }: { item: Prep }) {
  return (
    <div className="food-pictures">
      {[false, true].map((full) => (
        <figure key={full ? 'more' : 'ready'}>
          <svg
            aria-hidden="true"
            viewBox="0 0 128 102"
            fill="none"
            stroke={ink}
            strokeWidth="2.9"
            strokeLinejoin="round"
            strokeLinecap="round"
          >
            <Drawing shape={item.picture} full={full} />
          </svg>
          <figcaption>
            {full ? (
              <X size={21} strokeWidth={3.8} />
            ) : (
              <Check size={21} strokeWidth={3.8} />
            )}
            <span className="food-hidden">
              {full ? 'Remove more. ' : 'Ready. '}
            </span>
            {full ? item.more : item.ready}
          </figcaption>
        </figure>
      ))}
    </div>
  )
}
