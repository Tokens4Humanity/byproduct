import { useUS, plantMass } from './units'
import { Receipts, TextLink } from './common'
import { REPO } from './routes'
import { TableLink } from './PeriodicTable'
export function Methods() {
  const us = useUS()
  return (
    <main className="wrap sub methods">
      <div className="guide-call">
        <div>
          <h1>Show me the receipts.</h1>
          <p className="lead">
            What we count, what gets lost and who paid for the study.
          </p>
        </div>
        <TableLink />
      </div>
      <div className="evidence-list">
        <details>
          <summary>What counts as recycled?</summary>
          <p>
            The Recycling Partnership’s 2024 US household study counts material
            sold to buyers and eligible deposit returns. It models loss in homes
            and sorting plants, then stops. The actual output can be smaller. We
            label this stage recovered.
          </p>
          <p>
            A sale alone earns no recycling verdict. A can furnace can lose thin
            foil to oxidation. When trash burns, we count only metal recovered
            and made into usable material. The heat, ash and unrecovered metal
            get no recycling credit.
          </p>
          <p>
            EPA’s US disposal estimates cover a different population and year.
            We show them separately. A blank rate stays unknown.
          </p>
          <Receipts
            ids={['usres', 'usresMethod', 'epa', 'orFurnace', 'ashMetal']}
          />
        </details>
        <details>
          <summary>Why a national rate can mislead</summary>
          <p>
            Eurostat’s 2024 packaging rates use the 2025 target definition. Each
            groups many formats. An aluminum recovery rate includes a lot more
            than yogurt lids. Exports can count toward a country’s total.
          </p>
          <p>
            Each verdict labels the geography and measurement. A sorting study
            illustrates how material gets lost. It can’t represent a whole
            country.
          </p>
          <Receipts
            ids={['euroRate', 'euroMass', 'euroMSW', 'euroEE', 'flfoil']}
          />
        </details>
        <details>
          <summary>Who loses when the numbers don’t add up?</summary>
          <p>
            Brooklyn’s Sunset Park sorting plant logged {plantMass(272237, us)}{' '}
            received in 2025. Four material subtotals plus residue add to{' '}
            {plantMass(310757, us)}. The metal subtotal also leaves out{' '}
            {plantMass(2777, us)} on a separate line.
          </p>
          <p>
            We show no recovery rate from that filing. The 2022 report names
            five destinations for rejects.{' '}
            <a href="/landfills">See the sites</a>
          </p>
          <Receipts ids={['nyMRF', 'nyResidue']} />
        </details>
        <details>
          <summary>How we flag a bad trade</summary>
          <p>
            We flag a bad trade when a process emits more CO₂e and also uses
            more energy or costs more than its named alternative. Mixed means
            the measures pull in different directions or the verdict depends on
            where the rejects go. Savings apply to the measured stages.
          </p>
          <p>
            Plastic comparisons use Uekert et al., Table S27. Minimum selling
            price is a modeled break-even price. The chemical measure estimates
            potential human toxicity, with large uncertainty. The inventories
            also list chemical inputs. Neither tells you what a consumer
            touches.
          </p>
          <p>
            EPA WARM compares energy and associated emissions in manufacturing.
            Fuel mix can make a lower-energy route emit more. The paper
            comparison excludes forest carbon. Sorting revenue and production
            costs are different measures. Oregon’s depot costs cover one step.
            Higher or lower without a percentage means the report gives a chart
            without exact totals.
          </p>
          <Receipts
            ids={[
              'poly',
              'polyData',
              'warm',
              'enzymatic',
              'mrfMoney',
              'depotModel',
              'paperDE',
              'oregonCarton',
              'compModel',
            ]}
          />
        </details>
        <details>
          <summary>Who is behind the packaging claims?</summary>
          <p>
            Package claims in the checker are examples. We identify industry
            sources, including Citeo, the Carton Council and WestRock. Eunomia’s
            older carton analysis was commissioned by Zero Waste Europe. Their
            boundaries and incentives differ.
          </p>
          <Receipts
            ids={[
              'claims',
              'pizzaStudy',
              'cartonRate',
              'cartonSpec',
              'frSmall',
              'foil',
              'apr',
              'black',
            ]}
          />
        </details>
        <details>
          <summary>Where the trash counter comes from</summary>
          <p>
            We spread the World Bank’s estimate of 2022 municipal waste evenly
            across the year. The pile includes waste later recycled, burned or
            buried.
          </p>
          <p>
            The globe ranks 217 economies by weight or by weight per resident.
            Its tiles show national estimates. The Bank adjusts the global total
            separately for missing flows.
          </p>
          <Receipts
            ids={['worldWaste', 'wasteData', 'wasteAdjust', 'geography']}
          />
          <TextLink to={REPO + '/tree/main/research/waste'}>
            Data and calculations
          </TextLink>
        </details>
        <details>
          <summary>How the satellite test works</summary>
          <p>
            We align optical and radar scenes to {us ? '33 ft' : '10 m'} cells.
            The study outlines are visual search areas. We mask snow, cloud and
            shadow and withhold estimates below 80% common coverage.
          </p>
          <p>
            Yellow needs a radar shift above 3 dB plus a visible-band change
            above 0.07 or a vegetation index shift above 0.20. Each patch needs
            nine connected cells. Blue marks non-water ground below a vegetation
            index of 0.25. We also test 0.20 and 0.30.
          </p>
          <p>
            A change is unverified until a human checks independent records for
            the exact dates. Try the quarry, stadium, snow and cloud examples.
          </p>
          <Receipts
            ids={['optical', 'radar', 'veg', 'lmop', 'pa', 'sloan', 'stadium']}
          />
        </details>
        <details>
          <summary>Does my photo leave this device?</summary>
          <p>
            Gemini sends a resized copy through our Worker and OpenRouter to
            Google. The browser strips camera metadata first. We don’t save the
            photo or label. Choose On device to keep both in your browser. That
            mode uses CLIP and Tesseract.
          </p>
          <p>
            Both modes read barcodes locally. Look up sends just the digits to
            Open Food Facts, except for the built-in skyr example. Your country
            and scan mode stay in this browser. You can edit the materials after
            the verdict.
          </p>
          <p>
            Studio images illustrate the examples. The package photos and
            satellite scenes come from the credited sources.
          </p>
          <TextLink to={REPO + '/blob/main/NOTICE'}>
            Credits and licenses
          </TextLink>
        </details>
      </div>
      <div className="research-links">
        <TextLink to={REPO + '/tree/main/research'}>Research files</TextLink>
        <TextLink to={REPO + '/blob/main/public/data/sources.json'}>
          Source register
        </TextLink>
        <TextLink to={REPO + '/blob/main/CONTRIBUTING.md'}>
          Submit a correction
        </TextLink>
      </div>
    </main>
  )
}
