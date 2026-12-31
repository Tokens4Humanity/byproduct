import { useState } from 'react'
import { ChevronDown, Pencil, RotateCcw } from 'lucide-react'
import { type Here, LocationButton, Receipts } from './common'
import { LabelCheck, type Review } from './Check'
import { estimate, materialName, type Piece, type Component } from './inference'
import { advice, details, scanPart } from './advice'
import { ScannedItem, summary, SampleCredit } from './Composition'
import { Stats } from './Stats'
import { Comparison } from './Comparison'
import { PartOptions } from './Parts'

export function MaterialVerdict({
  review,
  edit,
  reset,
  update,
  fromCatalog,
  place,
  changePlace,
}: Here & {
  review: Review
  edit: () => void
  reset: () => void
  update: (pieces?: Piece[]) => void
  fromCatalog?: boolean
}) {
  const guess = estimate(
    { ...review.scan, code: review.code },
    review.notes,
    review.lookup,
  )
  const pieces = review.pieces ?? guess.pieces
  const matches =
    !review.pieces ||
    guess.pieces.every((m) => pieces.some((p) => m.id === p.id))
  const safeForm = matches ? guess.form : undefined
  const [apart, split] = useState(false)
  const [which, pick] = useState<Component | undefined>()
  const eu = place.region === 'EU'
  const call = advice(
    {
      ...guess,
      form: safeForm,
      pieces,
      aerosolRisk: !review.pieces && guess.aerosolRisk,
    },
    review.notes,
    eu,
    apart,
  )
  const choices = pieces.map((p) => ({
    ...scanPart(p.id, call, eu, apart, safeForm),
    label: materialName(p.id),
    hint:
      p.source === 'Shape'
        ? 'By shape'
        : p.source === 'You'
          ? 'Your pick'
          : p.source,
    icon: details[p.id].icon,
  }))
  const index = Math.max(
    0,
    pieces.findIndex((t) => t.id === which),
  )
  const part = pieces[index]?.id
  const info = part ? details[part] : undefined
  const { report, route } = choices[index] ?? {}
  const group =
    eu && safeForm === 'pack'
      ? 'battery'
      : safeForm === 'fruit'
        ? 'peel'
        : safeForm === 'cloth'
          ? 'shirt'
          : safeForm === 'sachet' ||
              safeForm === 'refill' ||
              safeForm === 'foilpack'
            ? 'pouch'
            : undefined
  const guessTitle =
    pieces.length === 0
      ? (guess.name ??
        (guess.alternatives?.length === 2
          ? materialName(guess.alternatives[0]) +
            ' or ' +
            materialName(guess.alternatives[1]).toLowerCase() +
            '?'
          : 'Material unclear'))
      : summary(pieces)
  const revise = (pieces?: Piece[]) => {
    pick(undefined)
    split(false)
    update(pieces)
  }
  return (
    <main className="wrap sub verdict custom-verdict">
      <div className="split crumbs">
        <button className="return" onClick={edit}>
          <Pencil size={15} />
          Correct scan
        </button>
        <button onClick={reset}>
          <RotateCcw size={15} />
          Check another item
        </button>
      </div>
      <div className="story-grid">
        <ScannedItem
          image={review.scan.preview}
          name={review.lookup?.name || guess.name || 'Your photo'}
          pieces={pieces}
          change={revise}
          reset={() => revise()}
          open={fromCatalog && !!review.pieces}
          alternatives={guess.alternatives}
        />
        <div className="story-copy">
          <h1
            aria-live="polite"
            className={
              pieces.length > 2 || guessTitle.length > 29 ? 'long' : ''
            }
          >
            {pieces.length && !review.pieces && !review.scan.reading
              ? 'Likely ' +
                guessTitle.replace(/\b[A-Z][a-z]+/g, (word) =>
                  word.toLowerCase(),
                )
              : guessTitle}
          </h1>
          <p className="action-line">
            {!pieces.length &&
            !guess.hazard &&
            !guess.form &&
            !review.pieces &&
            !review.notes
              ? 'Try a closer photo with the item in the center.'
              : call.action}
          </p>
          {review.scan.failures.map((t) => (
            <p className="warning" key={t} role="status">
              {t}
            </p>
          ))}
          <dl className="reality">
            {pieces.length > 0 && !review.scan.reading && (
              <div>
                <dt>{review.pieces ? 'Parts' : 'Photo'}</dt>
                <dd>
                  {!review.pieces && guess.name ? (
                    <>
                      <b>{guess.name}.</b>{' '}
                      {guess.why ?? 'Check the parts below.'}
                    </>
                  ) : review.pieces ? (
                    'Based on your edits.'
                  ) : pieces.some(
                      (p) => p.source === 'Barcode' || p.source === 'Label',
                    ) ? (
                    'From the marks and packaging details.'
                  ) : (
                    'Based on the photo. Check the parts below.'
                  )}
                </dd>
              </div>
            )}
            <div>
              <dt>Practice</dt>
              <dd aria-live="polite">{call.reason}</dd>
            </div>
          </dl>
          {call.separate && (
            <div
              className="chips attachment"
              role="group"
              aria-label="Are the parts attached?"
            >
              <button aria-pressed={!apart} onClick={() => split(false)}>
                Stuck together
              </button>
              <button aria-pressed={apart} onClick={() => split(true)}>
                Already apart
              </button>
            </div>
          )}
          {guess.warning && !review.pieces && (
            <p className="warning">{guess.warning}</p>
          )}
        </div>
      </div>
      <div className="inferred-rate">
        <LocationButton place={place} changePlace={changePlace} />
        {!group && (
          <span>
            Recovery of this item <b>Unknown</b>
          </span>
        )}
      </div>
      {group && (
        <div className="scan-stat">
          <Stats id={group} place={place} />
        </div>
      )}
      <details className="receipts-fold">
        <summary>
          See the evidence <ChevronDown size={16} />
        </summary>
        <Receipts ids={call.references} />
        <SampleCredit example={review.scan.example} />
      </details>
      {(review.notes || review.lookup) && <LabelCheck review={review} />}
      {part && info && (
        <Comparison
          id={report ?? 'rigid'}
          link
          comparisonKey={['custom', part, apart, call.label].join(':')}
          route={route}
          context={
            safeForm === 'plant'
              ? 'Garden waste needs its own comparison.'
              : info.note
          }
          controls={
            <PartOptions
              prompt={pieces.length === 1 ? 'Material' : 'Which part?'}
              choices={choices}
              index={index}
              choose={(i) => pick(pieces[i].id)}
            />
          }
        />
      )}
    </main>
  )
}
