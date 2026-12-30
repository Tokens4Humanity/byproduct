import { additions } from './variations'
import type { Id, Source } from './catalog'
export type Story = {
  title: string
  move: string
  theory: string
  reality: string
  hint: string
  evidence: Source[]
  next: Id
  stamp?: 'cross' | 'tick' | 'split'
}

export const stories: Record<Id, Story> = {
  ...additions,
  yogurt: {
    title: 'Don’t lick the lid.',
    move: 'Peel the lid. Scrape the cup. A smear is fine.',
    theory: 'Plastic cup. Aluminum lid. Both recyclable.',
    reality:
      'In one Florida study, 63% of foil by weight went to rejects or residue. Licking won’t fix that.',
    hint: 'Peel the seal. Skip the tongue.',
    stamp: 'cross',
    next: 'can',
    evidence: ['flfoil', 'orFurnace', 'usres', 'common', 'wipe', 'separate'],
  },
  lid: {
    title: 'Same metal. Worse odds.',
    move: 'Peel it off. A smear is fine. ALU 41 means aluminum.',
    theory: 'It melts just like a can.',
    reality:
      'Oregon found very little foil came back as metal when sold with cans. A can furnace can burn it away.',
    hint: 'Small, shiny, easy to lose.',
    stamp: 'cross',
    next: 'foil',
    evidence: [
      'depotFoil',
      'orFurnace',
      'flfoil',
      'frSmall',
      'wipe',
      'separate',
    ],
  },
  pizza: {
    title: 'Recycle the box.',
    move: 'Grease stains are fine. Take out the food and liner.',
    theory: 'One oily spot ruins the box.',
    reality:
      'At typical mill volumes, a little pizza grease barely changed paper strength. The crust still isn’t cardboard.',
    hint: 'A grease stain is fine.',
    stamp: 'tick',
    next: 'box',
    evidence: ['common', 'pizzaStudy', 'pizzaBoxes', 'warm'],
  },
  carton: {
    title: 'Yes. Mostly the paper.',
    move: 'Drain the last drops. Leave the lining alone.',
    theory: 'Mostly paper. Easy, right?',
    reality:
      'A mill can free the fibers. Without a second buyer the liner can get burned or buried.',
    hint: 'The plastic is inside, too.',
    stamp: 'split',
    next: 'jug',
    evidence: [
      'drink',
      'cartonSpec',
      'cartonRate',
      'cartonFAQ',
      'heavyCarton',
      'cleanCarton',
    ],
  },
  pouch: {
    title: 'That shine is a decoy.',
    move: 'Keep it out of the foil pile.',
    theory: 'Shiny inside. Must be aluminum foil.',
    reality:
      'Usually plastic with a whisper of metal. Most multilayer bags face burial or burning.',
    hint: 'Usually trash in disguise.',
    stamp: 'cross',
    next: 'bag',
    evidence: ['multi', 'foil', 'usres'],
  },
  cup: {
    title: 'Paper with a plastic habit.',
    move: 'Take the lid off. The lining stays.',
    theory: 'Paper cup in. Paper out.',
    reality:
      'The waterproof barrier also fights the pulper. Extra refining freed more fiber in a lab test.',
    hint: 'The lining stays behind.',
    stamp: 'split',
    next: 'carton',
    evidence: ['laminate', 'cupnew'],
  },
  tray: {
    title: 'The scanner can miss it.',
    move: 'Remove the film and pad. Check the resin.',
    theory: 'A triangle tells the sorter what to do.',
    reality:
      'Sorters read reflected light. Carbon black swallows it. Some newer pigments pass.',
    hint: 'Black plastic can go unseen.',
    stamp: 'cross',
    next: 'bottle',
    evidence: ['black', 'apr'],
  },
  cable: {
    title: 'Copper inside. Tangle outside.',
    move: 'Take cords to an electronics recycler.',
    theory: 'Copper is money.',
    reality:
      'A specialist can strip the wire. On a regular belt it can jam the machinery.',
    hint: 'The wire has value. The jacket?',
    stamp: 'split',
    next: 'phone',
    evidence: ['elec', 'mrf', 'warm'],
  },
  bag: {
    title: 'A drop-off proves nothing.',
    move: 'Separate clean stretch film from crinkly wrappers.',
    theory: 'There’s a bin. There must be a buyer.',
    reality:
      'Film tangles in sorting gear. Clean polyethylene can sell. Ask who bought the load.',
    hint: 'Drop-off is a promise.',
    stamp: 'cross',
    next: 'pouch',
    evidence: ['common', 'usres', 'ldpe'],
  },
  bottle: {
    title: 'The triangle promises nothing.',
    move: 'Look for PET or 01. A sleeve can fool the sorter.',
    theory: '“100% recyclable” means another bottle.',
    reality:
      'Some PET becomes clothing. Even bottle-grade resin can cost more CO₂ to recycle than to make new.',
    hint: 'Which kind of recycling?',
    stamp: 'split',
    next: 'tray',
    evidence: ['petnew', 'poly', 'black'],
  },
  can: {
    title: 'This one earns its keep.',
    move: 'Empty it. Keep loose foil separate.',
    theory: 'Aluminum can keep coming back.',
    reality:
      'An intact can is easy to sort. EPA models 80% less production energy with scrap.',
    hint: 'Better odds than a foil lid.',
    stamp: 'tick',
    next: 'lid',
    evidence: ['warm', 'cannew', 'foil'],
  },
  glass: {
    title: 'Your bottle could pave a road.',
    move: 'Keep ceramics and ovenware out.',
    theory: 'Glass goes back into glass forever.',
    reality:
      'Clean, sorted glass can go to a furnace. Mixed shards can end up under asphalt.',
    hint: 'Some bottles become roadbed.',
    stamp: 'split',
    next: 'can',
    evidence: ['warm', 'mrf', 'common'],
  },
  box: {
    title: 'Cardboard has a buyer.',
    move: 'Pull out the foam and film. Flatten the box.',
    theory: 'A box becomes another box.',
    reality:
      'Mills recover most of the fiber. Different fuels can mean less energy and more CO₂.',
    hint: 'Less energy can mean more CO₂.',
    stamp: 'split',
    next: 'pizza',
    evidence: ['warm', 'papernew'],
  },
  shirt: {
    title: 'Your shirt may go abroad.',
    move: 'Keep wearable clothes in use.',
    theory: 'Old shirts become new shirts.',
    reality:
      'The tag says circular. The shipping record says export. Resale, rags or landfill can follow.',
    hint: 'Export can look like reuse.',
    stamp: 'split',
    next: 'bottle',
    evidence: ['textiles', 'ustex'],
  },
  peel: {
    title: 'It rots. That’s the problem.',
    move: 'Remove the sticker. Compost the peel.',
    theory: 'It’ll disappear anywhere.',
    reality:
      'Buried food makes methane. EPA blames wasted food for 58% of methane escaping US municipal landfills.',
    hint: 'Rotting trash makes methane.',
    stamp: 'cross',
    next: 'cup',
    evidence: ['bio', 'digestion', 'food'],
  },
  jug: {
    title: 'Skip the scrub.',
    move: 'Empty it. A quick rinse is enough.',
    theory: 'No rinse? Straight to the dump.',
    reality:
      'A US factory takes empty, unwashed jugs. It washes the shredded plastic and makes patio furniture.',
    hint: 'Do you need to wash it?',
    stamp: 'tick',
    next: 'carton',
    evidence: ['jugWash', 'baleWater', 'common'],
  },
  phone: {
    title: 'Keep the screen alive.',
    move: 'Repair or resell it. Keep batteries out of the bin.',
    theory: 'Recyclers recover everything.',
    reality:
      'Gold and copper sell. Glued layers and mixed plastics are a tougher job.',
    hint: 'Reuse saves a whole device.',
    stamp: 'split',
    next: 'cable',
    evidence: ['lithium', 'elec', 'phoneMetal'],
  },
  foam: {
    title: 'Nobody wants to ship air.',
    move: 'Keep food off it. Look for a foam processor.',
    theory: 'Code 6 means someone takes it.',
    reality:
      'Foam fills trucks before it pays for the trip. Specialists can compact clean pieces.',
    hint: 'Big truck. Very little resin.',
    stamp: 'cross',
    next: 'tray',
    evidence: ['common', 'warm'],
  },
  paper: {
    title: 'A sheet goes in. Less comes out.',
    move: 'Keep it dry. Watch for plastic coatings.',
    theory: 'Every sheet comes back.',
    reality:
      'Ink, fillers and short fibers drop out. EPA models just 59.7% coming back.',
    hint: 'Roughly 40% lost in one model.',
    stamp: 'split',
    next: 'box',
    evidence: ['warm'],
  },
  steel: {
    title: 'A magnet does the work.',
    move: 'Empty the food can.',
    theory: 'Steel is easy to sort.',
    reality:
      'The pitch holds up. Magnets pull cans from the mess. A furnace can use the scrap.',
    hint: 'An easy catch for magnets.',
    stamp: 'tick',
    next: 'can',
    evidence: ['warm', 'mrf'],
  },
}
