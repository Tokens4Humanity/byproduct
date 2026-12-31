import type { MaterialId, Report } from './impact'
import type { Id } from './catalog'

// A route comparison can lack matched data even for a material that is
// regularly recovered. Assign household outcomes only to reviewed formats.
// Never turn a planning assumption into a quantity, an impact or a rate.
export type Call = { label: string; reason: string; scope?: string }
const landfill = (reason: string, scope?: string): Call => ({
  label: 'Landfill',
  reason,
  scope,
})
export const isReject = (call: Pick<Call, 'label'>) =>
  call.label === 'Landfill' || call.label === 'Not recyclable'
const reject = (reason: string): Call => ({
  label: 'Not recyclable',
  scope: 'In ordinary mixed recycling',
  reason,
})
const fallback: Partial<Record<MaterialId, Call>> = {
  food: {
    label: 'Compost',
    reason: 'Carbon stored in soil adds a climate credit in this model.',
  },
  capsules: landfill(
    'Too complex to recycle, no available recycling data',
    'Mixed bin · national rate for all pods',
  ),
  film: landfill('A sorter can’t peel the metal coating off the plastic.'),
  mechanism: landfill(
    'Ordinary sorting leaves the metal and plastic stuck together.',
  ),
  thermal: landfill(
    'The heat-sensitive coating can contaminate recycled paper.',
  ),
  pack: landfill(
    'Glued layers need a plant that can split them.',
    'Bonded layers left together',
  ),
  footwear: landfill(
    'Glued soles need a specialist. Pass on a wearable pair.',
    'Worn out, with no take-back',
  ),
  foil: reject('Thin foil can turn to oxide in a furnace built for cans.'),
  cup: {
    label: 'Specialist',
    reason: 'A mill set up for lined cups can free the paper.',
  },
  tray: {
    label: 'At risk',
    reason: 'Carbon black can make a tray invisible to optical sorters.',
  },
  rigid: {
    label: 'Check resin',
    reason: 'The body and cap can be different plastics.',
  },
  boxboard: {
    label: 'Recycle',
    reason: 'A paper mill can recover the fiber. Pull out the bag.',
  },
  fiber: {
    label: 'Recycle',
    reason: 'Dry, uncoated paper can go back into pulp.',
  },
  cotton: {
    label: 'Reuse',
    reason: 'Blends are hard to separate. Keep wearable clothes in use.',
  },
  devices: {
    label: 'Take-back',
    reason: 'Return the whole device to an electronics recycler.',
  },
  cells: {
    label: 'Take-back',
    reason: 'Use battery collection. Keep cells out of household recycling.',
  },
  phone: {
    label: 'Take-back',
    reason: 'Repair first. A specialist can recover metals from the board.',
  },
  ps: {
    label: 'Specialist',
    reason: 'Clean foam can save emissions at a dedicated plant.',
  },
}
const specific: Partial<Record<Id, Partial<Record<MaterialId, Call>>>> = {
  cling: {
    ldpe: reject(
      'Used food wrap can jam the sorter before it reaches a plastic recycler.',
    ),
  },
  foilpan: {
    foil: {
      label: 'Separate',
      reason: 'Clean trays need a buyer equipped to melt foil products.',
    },
  },
  lid: {
    foil: reject(
      'Loose seals can slip through sorting screens or burn away during melting.',
    ),
  },
  yogurt: {
    foil: reject(
      'A thin seal can slip through the sorter. A smear of yogurt changes little.',
    ),
  },
  brush: {
    mechanism: landfill(
      'A bottle line can’t separate nylon bristles from the handle.',
    ),
  },
  razor: {
    mechanism: landfill(
      'The blades are fixed into plastic. Keep the head intact for take-back.',
    ),
  },
  pump: {
    mechanism: landfill(
      'A spring and a valve can spoil the plastic. Keep the bottle separate.',
    ),
  },
  spray: {
    mechanism: landfill(
      'A trigger mixes plastic and metal. This applies only to empty packaging.',
    ),
  },
  deodorant: {
    mechanism: landfill('A sorting line won’t dismantle the screw and dial.'),
  },
  tube: {
    pack: landfill(
      'A laminated foil tube needs a specialist. Check for an all-HDPE tube first.',
    ),
  },
  mailer: {
    pack: landfill(
      'If the bubbles peel off, recycle the paper separately.',
      'Paper and plastic fused together',
    ),
  },
  crisptube: {
    pack: landfill(
      'The metal base and bonded lining get in the way. All-paper tubes differ.',
    ),
  },
}

export function verdict(id: MaterialId, r: Report, product?: Id): Call {
  if (r.ruling === 'Unknown') {
    const call =
      (product && specific[product]?.[id]) ||
      (r.format && specific[r.format]?.[id]) ||
      fallback[id]
    if (call) return call
  }
  return { label: r.ruling, reason: r.reason }
}

export const landfillBasis =
  'Landfill is our default for ordinary sorting without a verified route for this format. Some rejects are burned. We count neither as a measured rate.'
