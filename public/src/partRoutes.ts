import type { Source } from './catalog'
import type { Call } from './verdict'

// A sorting decision concerns a particular object in a particular stream.
// It is independent of the availability of a life-cycle comparison.
export type PartRoute = Call & { refs: Source[]; detail?: string }

function route(
  label: string,
  reason: string,
  refs: Source[],
  detail?: string,
): PartRoute {
  return { label, reason, refs, detail }
}

function rejected(
  scope: string,
  reason: string,
  refs: Source[],
  detail?: string,
): PartRoute {
  return { ...route('Not recyclable', reason, refs, detail), scope }
}

const paper = 'In paper mills'
const mixed = 'In mixed recycling'
const afterPulp =
  'A second plant can separate the plastic and aluminum. Palurec does this in Germany. The mill’s pulp yield covers paper alone.'
const plastic = (reason: string) =>
  route('Check format', reason, ['apr', 'faqUS'])

export const partRoutes = {
  cartonPlastic: rejected(
    paper,
    'The mill screens out the plastic lining and foil together.',
    ['cartonPL', 'polyAlPlant'],
    afterPulp,
  ),
  cartonFoil: rejected(
    paper,
    'The mill screens out the foil with the plastic.',
    ['cartonPL', 'polyAlPlant'],
    afterPulp,
  ),
  chilledPlastic: rejected(
    paper,
    'The paper mill screens the plastic out of the pulp.',
    ['drink', 'polyAlPlant'],
    'A chilled carton has a plastic lining. Recovering it takes a separate processor.',
  ),
  cupLining: rejected(
    paper,
    'The plastic lining leaves the mill with some paper still stuck to it.',
    ['cupLining', 'cupnew'],
    'A specialist cup mill can free more fiber. The lining needs a separate buyer.',
  ),
  cerealBag: rejected(
    mixed,
    'Pull out the bag. Loose film can jam sorting equipment.',
    ['cerealBox', 'filmCoalition'],
    'Some film collections take clean, dry polyethylene bags. Check that the bag qualifies.',
  ),
  padding: rejected(
    paper,
    'The mill can’t turn plastic bubbles into pulp.',
    ['padded', 'filmCoalition'],
    'If the padding peels off, the clean paper can go separately.',
  ),
  window: rejected(
    paper,
    'Leave the window on. The mill screens out the plastic.',
    ['envelopes'],
  ),
  tape: rejected(
    paper,
    'The mill screens out plastic tape. The box still makes pulp.',
    ['paperScreen'],
  ),
  pizzaLiner: rejected(
    'If waxed',
    'Pull out the waxed liner. Grease spots on the box are fine.',
    ['waxPaper', 'pizzaBoxes', 'pizzaLiner'],
    'This assumes a wax-coated sheet. A plain corrugated insert can go with the box.',
  ),
  sleeve: route(
    'Separate',
    'Peel off a full sleeve so the sorter can see the bottle.',
    ['apr'],
    'A paper sleeve and a plastic shrink sleeve need different processing.',
  ),
  metalLid: route(
    'Separate',
    'A glass plant sorts metal lids out of the glass.',
    ['jarLid'],
    'A lid can go to a metal buyer. A can’s recovery rate tells us little about a lid.',
  ),
  plug: route(
    'Take-back',
    'Leave the plug on. Give the cable to an electronics recycler.',
    ['electronicUS', 'eReturn', 'wireMetal'],
  ),
  jacket: route(
    'Specialist',
    'A wire processor strips the plastic to get at the metal.',
    ['wireMetal', 'copperRecovery'],
    'Selling the copper tells us nothing about the amount of insulation recovered.',
  ),
  bristles: rejected(
    mixed,
    'A bottle line can’t separate nylon bristles from the brush.',
    ['toothbrush', 'mrf'],
    'A dedicated toothbrush collector may accept the whole brush.',
  ),
  handle: rejected(
    mixed,
    'Keep the razor intact for blade take-back.',
    ['razorReturn', 'cosmetics'],
    'The grip and hard plastic need separate processing. The Gillette program accepts whole razors.',
  ),
  podSeal: rejected(
    mixed,
    'A loose seal can slip through the sorting screens.',
    ['mrf', 'podReturns', 'capsule'],
    'Foil, plastic and laminated seals behave differently. Some pod programs accept the intact capsule.',
  ),
  tubeBase: route(
    'Check base',
    'A paper base can pulp with the tube. A steel base needs separation.',
    ['chipTube', 'multi'],
  ),
  chargingCase: route(
    'Take-back',
    'The case has its own battery. Return it intact with the earbuds.',
    ['lithium', 'electronicUS', 'eReturn'],
  ),
  sole: route(
    'Specialist',
    'A shoe recycler has to split the glued layers first.',
    ['shoeLine', 'eeaTextile'],
    'Grinding foam or rubber for another use does not produce a new sole.',
  ),
  rivets: route(
    'Specialist',
    'A textile recycler may cut out the rivets and lose some denim too.',
    ['denimTrim', 'textiles'],
  ),
  teaBag: route(
    'Check bag',
    'Compost plain paper without staples. Keep plastic mesh out.',
    ['compostHome', 'teaTrial'],
    'Some paper bags contain plastic heat seals.',
  ),
  filter: route(
    'Compost',
    'A plain paper filter can go in the compost with the grounds.',
    ['compostHome'],
  ),
  pvc: plastic('PVC needs its own buyer. Additives vary by product.'),
  ldpe: plastic(
    'The 04 mark is used on both rigid parts and film. They go to different lines.',
  ),
  ps: plastic(
    'The 06 mark covers both foam and hard plastic. They need different processing.',
  ),
  other: plastic(
    'The 07 mark covers several plastics and blends. It can’t tell you the route.',
  ),
} satisfies Record<string, PartRoute>
