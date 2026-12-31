import type { Source } from './catalog'
import type { Estimate, Component } from './inference'
import { resinIds } from './inference'
import { interpret, specialHandling } from './recognition'
import type { MaterialId } from './impact'
import type { PartRoute } from './partRoutes'
import type { Drawing } from './PartIcon'

type Advice = {
  label: string
  scope?: string
  action: string
  reason: string
  references: Source[]
  separate?: boolean
}
const mixedReject = { scope: 'In mixed recycling' }
function useRoute(
  status: string | { scope: string },
  action: string,
  reason: string,
  references: Source[],
  separate = false,
): Advice {
  const outcome =
    typeof status === 'string'
      ? { label: status }
      : { label: 'Not recyclable', scope: status.scope }
  return { ...outcome, action, reason, references, separate }
}
export function advice(
  { form, pieces, alternatives, aerosolRisk, hazard }: Estimate,
  text: string,
  eu: boolean,
  apart = false,
): Advice {
  const ids = pieces.map((p) => p.id)
  const has = (...keys: Component[]) => keys.some((key) => ids.includes(key))
  const cautious = hazard ?? specialHandling(text) ?? form
  // Protective instructions come before any recommendation to sort by material.
  switch (cautious) {
    case 'sharps':
      return useRoute(
        'Special handling',
        'Use a sharps container.',
        'Loose needles can injure workers. Keep them out of household recycling.',
        ['sharps'],
      )
    case 'vape':
      return useRoute(
        'Special handling',
        eu
          ? 'Return the vape intact to an electronics collection point.'
          : 'Take the whole vape to household hazardous waste.',
        'Nicotine and a battery in one little fire risk. Keep it out of both bins.',
        eu ? ['eVapes', 'eReturn', 'lithium'] : ['vapes', 'lithium'],
      )
    case 'lighter':
    case 'paint':
    case 'chemicals':
      return useRoute(
        'Special handling',
        'Check the hazard label first.',
        'Keep leftovers in their original container. Use a household hazardous waste service.',
        ['hazWaste'],
      )
    case 'aerosol':
      return useRoute(
        'Special handling',
        'Don’t crush or puncture it.',
        'Contents left? Use a hazardous waste service. Metal recyclers need it empty.',
        ['aerosols', 'hazWaste'],
      )
    case 'lamp':
      return useRoute(
        'Take-back',
        'Use a lamp collection point.',
        'A bulb can contain mercury. Keep it intact and out of bottle glass.',
        ['bulbs', 'eReturn'],
      )
    case 'meds':
    case 'blister':
      return useRoute(
        'Take-back',
        'Return leftover medicine for take-back.',
        form === 'blister'
          ? 'Even empty, the foil and pockets need a specialist to split them.'
          : 'Check the empty container separately.',
        [eu ? 'eMedical' : 'drugs', 'blisters'],
      )
    case 'shards':
      return useRoute(
        'Special handling',
        'Keep shards out of mixed recycling.',
        'Broken glass can injure sorters and damage equipment.',
        ['common'],
      )
    case 'brick':
      return useRoute(
        'Specialist',
        'Try a building salvage or rubble yard.',
        'Construction waste needs its own crushing and sorting line.',
        ['construction'],
      )
  }
  if (has('battery') || form === 'pack')
    return useRoute(
      'Take-back',
      has('electronics')
        ? 'Use battery or device take-back. Leave built-in cells inside.'
        : 'Take it to a battery collection point.',
      'A crushed lithium cell can start a fire. Keep it out of trash and mixed recycling.',
      [
        'lithium',
        eu ? 'batteryEU' : 'batteries',
        eu ? 'eReturn' : 'electronicUS',
      ],
    )
  if (has('electronics'))
    return useRoute(
      'Take-back',
      eu
        ? 'Return it through electrical take-back.'
        : 'Use an electronics recycler.',
      'The metal is worth recovering. A packaging line won’t dismantle the device.',
      [eu ? 'eReturn' : 'electronicUS', 'lithium'],
    )
  switch (form) {
    case 'clock':
      return useRoute(
        'Check battery',
        'Check for a battery first.',
        'Return battery-powered items intact to an electronics collector. Mechanical parts can go to a repairer.',
        ['batteries', eu ? 'eReturn' : 'electronicUS'],
      )
    case 'tire':
      return useRoute(
        'Take-back',
        'Take it to a tire retailer.',
        'Tires need their own collection and processing.',
        ['common'],
      )
    case 'hose':
      return useRoute(
        mixedReject,
        'Keep hoses off the sorting belt.',
        'Long tubing wraps around rotating equipment and stops the line.',
        ['tangles'],
      )
    case 'mattress':
      return useRoute(
        'Take-back',
        'Look for mattress take-back.',
        'Fabric, foam and springs need to come apart before a buyer can use them.',
        ['faqUS'],
      )
    case 'sponge':
      return useRoute(
        mixedReject,
        'Keep used sponges out of mixed recycling.',
        'A dirty pad is a poor source of clean material.',
        ['faqUS'],
      )
  }
  if (aerosolRisk)
    return useRoute(
      'Special handling',
      'Check for a valve or nozzle.',
      'An aerosol can needs to be empty. Never puncture it. A sheet of foil needs its own buyer.',
      ['aerosols', 'foilTrays'],
    )
  if (
    !ids.length &&
    alternatives?.includes('glass') &&
    alternatives.includes('plastic')
  )
    return useRoute(
      'Check material',
      'Check the base for a resin code.',
      'Keep it out of bottle glass until you know. Clear plastic can look identical.',
      ['glassware', 'apr'],
    )
  if (!ids.length)
    return useRoute(
      'Check material',
      'Try a close-up of the base or label.',
      'You can also choose the materials below.',
      ['claims'],
    )
  const metal = has('metal', 'alu', 'steel')
  const plastic = has('plastic', 'film', ...resinIds)
  const paper = has('paper', 'board')
  const mark = interpret(text)
  if (
    mark.layers ||
    mark.coated ||
    form === 'foilpack' ||
    form === 'sachet' ||
    form === 'refill'
  )
    return useRoute(
      'Specialist',
      'Don’t count on ordinary recycling.',
      'A coating or fused layer can follow the valuable material all the way to the reject pile.',
      ['multi', 'apr', 'padded'],
    )
  if (form === 'plant' && has('food'))
    return useRoute(
      'Compost',
      'Use a yard waste or compost route.',
      'Keep the pot and plant tags out.',
      ['compostHome'],
    )
  if (has('ceramic'))
    return useRoute(
      { scope: 'In bottle glass' },
      'Keep ceramics out of bottle glass.',
      'Different melting behavior can spoil a batch. Reuse an intact piece.',
      ['ceramics', 'glassware'],
    )
  if (ids.length > 1) {
    if (metal && plastic) {
      const scissor = form === 'scissors'
      return useRoute(
        apart ? 'Separate' : 'Specialist',
        apart
          ? 'Sort the loose metal and plastic separately.'
          : scissor
            ? 'Keep the blades attached. Try a scrap-metal collector.'
            : 'Skip mixed recycling. Try a collector that accepts mixed hardware.',
        apart
          ? 'Ask a scrap buyer about the metal. Check the plastic for a resin mark.'
          : 'A sorter can pull out metal. It can’t unscrew the plastic for you.',
        ['toolMetal', 'cosmetics', 'trigger'],
        !scissor,
      )
    }
    if (paper && (plastic || metal)) {
      return useRoute(
        'Separate',
        apart
          ? 'Send the clean, dry paper with paper.'
          : 'Peel off what comes away by hand.',
        apart
          ? 'Keep the loose extra material out of the paper.'
          : 'A mill can recover the fiber. The rest can leave with the rejects.',
        ['padded', 'envelopes', 'eggPack'],
        true,
      )
    }
    if (has('textile', 'cotton', 'polyester'))
      return useRoute(
        'Reuse',
        'Reuse first. Try a textile collector next.',
        'Blends, coatings and fittings complicate fiber recovery.',
        ['eeaTextile', 'textiles'],
      )
    return useRoute(
      apart ? 'Separate' : 'Specialist',
      apart
        ? 'Check each loose piece separately.'
        : 'Keep the assembly out of mixed recycling.',
      apart
        ? 'Each part needs a buyer and its own process.'
        : 'Bonded parts can turn good material into a sorting reject.',
      ['apr', 'multi', 'faqUS'],
      true,
    )
  }
  if (metal)
    return useRoute(
      'Specialist',
      'Try a scrap-metal collector.',
      'Metal goods need a buyer. Counting this as a recycled soda can would be generous.',
      ['toolMetal', 'common'],
    )
  if (has('foil'))
    return useRoute(
      mixedReject,
      'Loose foil? Trash it.',
      'Even if it gets sorted, the furnace can burn it away.',
      ['orFurnace', 'depotFoil'],
    )
  if (has('glass'))
    return useRoute(
      'Check type',
      'Only use the bottle stream for bottles and jars.',
      'Drinking glasses and cookware can spoil a container glass melt.',
      ['glassware', 'ceramics'],
    )
  if (has('film'))
    return useRoute(
      mixedReject,
      'Keep loose film off the sorting belt.',
      'Only send clean, accepted films through a dedicated return route.',
      ['faqUS', 'apr'],
    )
  if (plastic)
    return useRoute(
      has('plastic') ? 'Check resin' : 'Check format',
      has('plastic')
        ? 'Look underneath for a resin mark.'
        : 'Check the shape as well as the resin.',
      'A plastic code identifies a material. The sorter still has to catch this particular shape.',
      ['apr', 'black', 'common'],
    )
  if (paper)
    return useRoute(
      'Recycle',
      'Recycle plain, clean paper or board.',
      'Keep loose food and plastic out. A waxy coating changes the call.',
      ['paperBags', 'common', 'eggPack'],
    )
  if (has('textile', 'cotton', 'polyester'))
    return useRoute(
      'Reuse',
      'Reuse first. Try a textile collector next.',
      'Fiber recovery depends on the blend and condition.',
      ['eeaTextile', 'textiles'],
    )
  if (has('food'))
    return useRoute(
      'Compost',
      'Send food scraps to compost or digestion.',
      'Packaging belongs outside the food stream.',
      ['compostHome', 'bio'],
    )
  return useRoute(
    'Specialist',
    'Try reuse or a specialist collector.',
    'A packaging line has no obvious route for this material.',
    ['faqUS'],
  )
}

type Detail = { icon: Drawing; note: string; report?: MaterialId }
export const details: Record<Component, Detail> = {
  metal: {
    icon: 'metal',
    note: 'Which metal? Look for ALU or steel. A can’s figures don’t cover mixed hardware.',
  },
  steel: {
    icon: 'metal',
    note: 'Steel goods and steel cans use different feedstock. No matched result for this part.',
  },
  alu: {
    icon: 'closure',
    note: 'A can, casting and sheet of foil have very different melting losses.',
  },
  foil: {
    icon: 'foil',
    note: 'The thickness and coating determine the remelt loss. Check for ALU 41.',
  },
  plastic: {
    icon: 'plastic',
    note: 'A photo can’t settle the resin. Choose a code from the part to get a closer comparison.',
    report: 'rigid',
  },
  pet: {
    icon: 'pet',
    note: 'PET resin after separation. A different part may carry the mark.',
    report: 'pet',
  },
  pp: {
    icon: 'pp',
    note: 'PP resin after separation. A different part may carry the mark.',
    report: 'pp',
  },
  hdpe: {
    icon: 'hdpe',
    note: 'HDPE resin after separation. A different part may carry the mark.',
    report: 'hdpe',
  },
  pvdc: {
    icon: 'liner',
    note: 'PVDC is a barrier plastic. Clean polyethylene recycling figures do not cover it.',
  },
  pvc: {
    icon: 'pvc',
    note: 'PVC additives vary. No matched comparison for this formulation.',
  },
  ps: {
    icon: 'ps',
    note: 'A PS mark alone doesn’t identify foam. Foam results would be a guess.',
  },
  ldpe: {
    icon: 'ldpe',
    note: 'LDPE alone cannot tell us whether this part qualifies for a clean film process.',
  },
  film: {
    icon: 'liner',
    note: 'A thin sheet could be one polymer or several. Check the seams and label.',
  },
  paper: {
    icon: 'paper',
    report: 'fiber',
    note: 'The grade and any coating determine the usable fiber yield.',
  },
  board: {
    icon: 'board',
    note: 'Check for a wavy layer. Corrugated cardboard and solid boxboard have different yields.',
  },
  textile: { icon: 'textile', note: 'Check the sewn-in tag for the blend.' },
  cotton: {
    icon: 'textile',
    report: 'cotton',
    note: 'Applies to cotton fiber. Blends can change the yield.',
  },
  polyester: {
    icon: 'textile',
    note: 'Spun fiber cannot borrow a bottle’s comparison.',
  },
  electronics: {
    icon: 'electronics',
    report: 'devices',
    note: 'Collection and recovery of working components are separate steps.',
  },
  battery: {
    icon: 'battery',
    report: 'cells',
    note: 'Portable cell comparison. Check the chemistry.',
  },
  ceramic: {
    icon: 'pottery',
    note: 'Container glass results don’t describe fired clay.',
  },
  rubber: {
    icon: 'rubber',
    note: 'Grinding and remolding rubber produce different outputs.',
  },
  wood: {
    icon: 'wood',
    note: 'Treated, painted and bare wood need different processing.',
  },
  glass: {
    icon: 'glass',
    note: 'The melt depends on the glass formulation. Container studies cover bottles and jars.',
  },
  food: {
    icon: 'food',
    report: 'food',
    note: 'Applies only to food waste separated from the packaging.',
  },
}

// Keep the actual object's advice for an assembly. Once the user separates
// the pieces, each loose piece has its own route. Safety always comes first.
export function scanPart(
  id: Component,
  call: Advice,
  eu: boolean,
  apart: boolean,
  form?: Estimate['form'],
) {
  const individual =
    apart && call.separate
      ? advice({ pieces: [{ id, source: 'You' }] }, '', eu)
      : call
  const report = details[id].report
  const protectedItem = [
    'Special handling',
    'Take-back',
    'Check battery',
  ].includes(individual.label)
  const useItem =
    protectedItem ||
    individual.label === 'Not recyclable' ||
    form === 'plant' ||
    (report === 'rigid' && individual.label !== 'Check resin') ||
    (report === 'fiber' && individual.label !== 'Recycle')
  if (report && !useItem) return { report }
  const route: PartRoute = {
    label: individual.label,
    reason: individual.action,
    scope: individual.scope,
    detail: individual.reason,
    refs: individual.references,
  }
  return { route }
}
