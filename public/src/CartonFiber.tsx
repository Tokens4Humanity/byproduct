import { ChevronDown, Info } from 'lucide-react'
import evidence from '../data/carton-fiber.json'
import { AxisHeading, Finding } from './Comparison'
import { Receipts } from './common'
import { axes, type Axis } from './impact'
import { kgPerLb, mass, number, useUS } from './units'

const {
  repa2013: trial,
  dutchModel2021: model,
  dutchNonHousehold2018: prices,
} = evidence
const [first, second] = prices.euroPerKWhBySemester
const tariff = (first + second) / 2

// Allocate only pulper electricity to the modeled pulp output. No sorting,
// disposal, fuel substitution or avoided virgin-pulp credit belongs here.
export function pulperPower(us: boolean) {
  const kgPerUnit = us ? kgPerLb : 1
  const electricity = (100 * kgPerUnit * model.pulpingKWh) / model.pulpKg
  return {
    electricity,
    euros: electricity * tariff,
    emissions: (electricity * model.grid2018KgCO2ePerKWh) / kgPerUnit,
  }
}

export function CartonFiber() {
  const us = useUS()
  const unit = mass(us)
  const { electricity, euros, emissions } = pulperPower(us)
  const cards: Record<Axis, [string, string]> = {
    energy: [number(electricity, 1) + ' kWh', 'Pulper electricity'],
    cost: ['≈€' + euros.toFixed(2), 'Power only · 2018 prices'],
    chemicals: [
      trial.addedChemicals ? 'Added' : 'None added',
      'Water only · REPA trial',
    ],
    carbon: [number(emissions, 1) + ' ' + unit, 'Power only · 2018 grid'],
  }
  return (
    <>
      <Finding
        color="good"
        call={{
          label: 'Recycle',
          reason: (
            <>
              A German mill recovered{' '}
              <strong className="fiber-yield">
                {Math.min(...trial.fiberYieldPct)}–
                {Math.max(...trial.fiberYieldPct)}%
              </strong>{' '}
              of the paper fiber in five trials in 2013.
            </>
          ),
        }}
      />
      <div className="fiber-basis">
        <h3>Per 100 {unit} of recovered pulp</h3>
        <span>Dutch model · 2021</span>
      </div>
      <div className="axes">
        {axes.map((axis) => (
          <div className="axis" key={axis}>
            <AxisHeading axis={axis} />
            <b>{cards[axis][0]}</b>
            <small>{cards[axis][1]}</small>
          </div>
        ))}
      </div>
      <details>
        <summary>
          <Info size={16} /> Basis and sources <ChevronDown size={16} />
        </summary>
        <p>
          The 2013 REPA trials started with cartons already at the mill. The
          pulper used water and agitation. The tests tell us nothing about
          cartons that missed collection or sorting. The researchers flagged
          uncertainty in the water measurements.
        </p>
        <p>
          CE Delft modeled {model.pulpingKWh} kWh to separate{' '}
          {number(model.pulpKg / (us ? kgPerLb : 1), 1)} {unit} of pulp from a
          mix of chilled and shelf-stable cartons. Sorting used another{' '}
          {model.sortingKWh} kWh, excluded here.
        </p>
        <p>
          We used the model’s 2018 Dutch grid factor of{' '}
          {number(model.grid2018KgCO2ePerKWh / (us ? kgPerLb : 1), 3)} {unit}{' '}
          CO₂e/kWh and a sample electricity price of €{tariff.toFixed(4)}/kWh,
          the mean of Eurostat’s two 2018 Dutch business rates. Full production
          cost and savings against new pulp are unknown.
        </p>
        <Receipts
          ids={['cartonPilot', 'nlPilot', 'nlPulper', 'nlGrid', 'nlPowerPrice']}
        />
      </details>
    </>
  )
}
