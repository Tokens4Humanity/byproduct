import type { Id, Source } from './catalog'
import type { Place } from './rules'

type Picture =
  | 'tub'
  | 'lid'
  | 'jug'
  | 'carton'
  | 'bottle'
  | 'jar'
  | 'glass'
  | 'tray'
  | 'clamshell'
  | 'can'
  | 'tin'
  | 'cup'

export type Prep = {
  picture: Picture
  answer: string
  ready: string
  more: string
  rinse?: string
  sorting: string
  process: string
  refs: Source[]
}

const plastic =
  'Recyclers wash the shredded plastic. Screens catch chunks. Finer solids come out as sludge. Dissolved residue makes the water harder to reuse.'
const glass =
  'The plant crushes the glass. Heat and friction loosen stuck-on food.'
const loose =
  'A streak alone rarely ruins a load. Food left inside attracts pests.'
const tray: Prep = {
  picture: 'tray',
  answer: 'Scrape it empty.',
  ready: 'Scraped clean',
  more: 'Food left',
  rinse: 'Rinse off stubborn bits.',
  sorting:
    'If the sorter can’t read the plastic, even a spotless tray can get tossed.',
  process: plastic,
  refs: ['common', 'black', 'washWater'],
}

const prep: Partial<Record<Id, Prep>> = {
  yogurt: {
    picture: 'tub',
    answer: 'A spoon is enough.',
    ready: 'Thin smear',
    more: 'A spoonful',
    sorting:
      'A smear alone won’t doom the cup. At a German plant in 2023, 100 sorted PP cups held an average of 0.38% of the original filling.',
    process: plastic,
    refs: ['cupResidue', 'common', 'mrfLoad', 'washWater'],
  },
  lid: {
    picture: 'lid',
    answer: 'Scrape it. Skip the lick.',
    ready: 'Thin smear',
    more: 'A dollop',
    sorting:
      'A trace alone won’t ruin a load. Even spotless foil can slip through a sorting screen.',
    process:
      'On a rejected seal, the yogurt goes out with the trash. In a can furnace, even the foil can burn away.',
    refs: ['wipe', 'mrfLoad', 'flfoil', 'orFurnace'],
  },
  jug: {
    picture: 'jug',
    answer: 'A quick swish.',
    ready: 'Drained',
    more: 'Milk sloshing',
    sorting:
      'Forgot to rinse? A thin film alone doesn’t mean rejection. The US trade standard allows traces of liquid in a bale of uncolored HDPE bottles.',
    process: 'Milk can turn sour before sorting. ' + plastic,
    refs: ['baleWater', 'jugWash', 'common', 'mrfScraps', 'washWater'],
  },
  carton: {
    picture: 'carton',
    answer: 'Drain it. No scrub.',
    ready: 'Last drops',
    more: 'Liquid left',
    sorting:
      'Dutch sorters found that leftover liquid can make cartons too heavy for the sorting jet. The missed cartons went to an incinerator.',
    process:
      'Thick dairy leftovers attract pests and make the mill’s wash water harder to treat.',
    refs: ['heavyCarton', 'cleanCarton'],
  },
  bottle: {
    picture: 'bottle',
    answer: 'Drain it first.',
    ready: 'A few drops',
    more: 'Still sloshing',
    rinse: 'Rinse sticky drinks out.',
    sorting:
      'A UK sorter found that heavy bottles can stay on the belt when the air jet fires.',
    process: plastic,
    refs: ['common', 'jetWeight', 'washWater'],
  },
  tray,
  clamshell: {
    ...tray,
    picture: 'clamshell',
    ready: 'Empty box',
    more: 'Fruit left',
    answer: 'Shake out the fruit.',
    rinse: 'Rinse off sticky juice.',
    sorting:
      'Pull out the pad. Even clean berry boxes can get kicked out of a load of bottles.',
    refs: ['common', 'clamBales', 'washWater'],
  },
  glass: {
    picture: 'glass',
    answer: 'Empty it. Drain it.',
    ready: 'A few drops',
    more: 'Still sloshing',
    rinse: 'Give sticky bottles a quick rinse.',
    sorting:
      'A splash in the bottom can leak onto dry paper in mixed recycling.',
    process: glass,
    refs: ['faqUS', 'glassClean', 'mrfScraps'],
  },
  jar: {
    picture: 'jar',
    answer: 'Scrape out the sauce.',
    ready: 'A faint streak',
    more: 'Sauce left',
    rinse: 'Rinse the sticky bits.',
    sorting: loose,
    process: glass,
    refs: ['faqUS', 'mrfScraps', 'glassClean'],
  },
  can: {
    picture: 'can',
    answer: 'Empty the can.',
    ready: 'A few drops',
    more: 'Still sloshing',
    rinse: 'Rinse off sticky soda.',
    sorting:
      'One sorting line uses air to lift light cans away from heavier objects.',
    process:
      'Some aluminum plants heat the shredded cans before melting them. Heat breaks down organic material and coatings.',
    refs: ['faqUS', 'tinClean', 'canClean'],
  },
  steel: {
    picture: 'tin',
    answer: 'Get the food out.',
    ready: 'Empty tin',
    more: 'Food left',
    rinse: 'Scrape and rinse.',
    sorting:
      'A magnet grabs steel even when dinner’s still inside. The buyer wants the metal.',
    process:
      'Food can rot in storage. One UK processor opens the bales and picks out contaminants by hand before the steel goes to the mill.',
    refs: ['faqUS', 'mrfScraps', 'mrf', 'tinClean'],
  },
  foilpan: {
    picture: 'tray',
    answer: 'Get the grease off.',
    ready: 'Clean tray',
    more: 'Food stuck on',
    rinse: 'Rinse the tray.',
    sorting:
      'Scrape off baked-on food. A clean tray still needs a buyer who takes foil.',
    process:
      'Leftovers can spoil in storage. If the sorter rejects the tray, the food goes with it.',
    refs: ['common', 'mrfScraps', 'orFurnace', 'flfoil'],
  },
  cup: {
    picture: 'cup',
    answer: 'Dump the coffee.',
    ready: 'Empty cup',
    more: 'Coffee left',
    sorting:
      'Remove the lid and drain the cup. A rinse won’t separate the plastic lining.',
    process:
      'Coffee can soak other paper in the bin. Food and drink add contamination at the mill.',
    refs: ['cupFood', 'cupnew', 'faqUS'],
  },
}
export function hasPrep(id: Id) {
  return !!prep[id]
}

// The selected market controls advice. Examples from other countries
// always name where the test or specification came from.
export function skipRinse(id: Id, place: Place) {
  return (
    place.key === 'PL' ||
    (place.key === 'DE' &&
      ['yogurt', 'lid', 'jug', 'bottle', 'tray', 'clamshell'].includes(id))
  )
}

export function foodPrep(id: Id, place: Place): Prep | undefined {
  const item = prep[id]
  if (!item) return
  const jug = id === 'jug'
  if (skipRinse(id, place)) {
    return {
      ...item,
      answer: jug ? 'Just drain the jug.' : item.answer,
      rinse: undefined,
      sorting: jug
        ? 'No need to wash an empty milk jug. A thin film is fine. If you can still pour milk out, keep draining.'
        : item.sorting,
      refs: [place.key === 'PL' ? 'cleanPL' : 'cleanDE', ...item.refs],
    }
  }
  return item
}
