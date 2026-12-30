import type { Item, Source } from './catalog'
import type { Story } from './stories'

export const extraIds = [
  'pump',
  'spray',
  'tube',
  'brush',
  'razor',
  'deodorant',
  'jar',
  'clamshell',
  'pod',
  'crisptube',
  'foil',
  'cling',
  'foilpan',
  'cereal',
  'mailer',
  'envelope',
  'eggs',
  'receipt',
  'paperbag',
  'news',
  'earbuds',
  'battery',
  'shoe',
  'jeans',
  'tea',
  'grounds',
] as const
export type ExtraId = (typeof extraIds)[number]
type Entry = Item & Story
// A package and its components can have very different fates. Keep the
// consumer decision, follow-up, and evidence in the same data record.
function entry(
  data: Omit<Entry, 'evidence' | 'hint'> & {
    evidence?: Source[]
    hint?: string
  },
): Entry {
  return {
    ...data,
    evidence: data.evidence ?? data.refs,
    hint: data.hint ?? data.move,
  }
}
export const additions: Record<ExtraId, Entry> = {
  pump: entry({
    hint: 'A spring in a plastic bottle?',
    name: 'Soap pump bottle',
    category: 'Plastic',
    material: 'Rigid bottle + dispenser',
    keywords: 'lotion shampoo liquid hand soap face wash gel pump dispenser',
    title: 'Save the pump.',
    move: 'Refill the bottle. When it’s empty, unscrew the pump.',
    theory: 'One plastic bottle.',
    reality:
      'A pump can hide a spring and a glass ball. The recycler buying the bottle may have no use for either.',
    endpoint:
      'A sorted bottle can become plastic pellets. The pump may leave with the rejects.',
    trap: 'An all-plastic pump is possible. Check the dispenser separately.',
    practice:
      'A French packaging review found metal springs can disrupt sorting and damage plastic shredders. Designs without metal exist.',
    refs: ['cosmetics', 'trigger', 'apr'],
    eu: 'W150102',
    next: 'spray',
  }),
  spray: entry({
    name: 'Trigger spray bottle',
    category: 'Plastic',
    material: 'Bottle + trigger + tube',
    keywords:
      'sprayer spray cleaner detergent bathroom cleaning bottle plastic nozzle windex',
    title: 'The trigger is the catch.',
    move: 'Empty bottle? Unscrew the trigger. Cleaner left? Keep the label and cap on.',
    theory: 'That 02 on the bottom covers the lot.',
    reality:
      'It identifies the body. The valve, trigger and spring can be different materials.',
    practice:
      'Plastic recyclers test metal-bearing dispensers separately. Leftover hazardous cleaners need a household hazardous waste service.',
    endpoint:
      'A recovered bottle can become resin. A discarded trigger may go to disposal with mixed scraps.',
    trap: 'Never mix leftover cleaners or pour them down a drain to empty the bottle.',
    refs: ['trigger', 'cosmetics', 'hazWaste'],
    eu: 'W150102',
    next: 'pump',
  }),
  tube: entry({
    name: 'Toothpaste tube',
    category: 'Composites',
    material: 'Squeeze tube + flip cap',
    keywords:
      'cream ointment squeeze dental paste laminated plastic tube aluminum Colgate toothpaste',
    title: 'Check the crimp.',
    move: 'Squeeze it empty. Look for HDPE or 02 on the tube.',
    theory: 'All tubes are the same.',
    reality:
      'Some pass a bottle-recycling test. Others sandwich foil between plastics. The cap’s code settles nothing.',
    practice:
      'RecyClass tested a particular laminated polyethylene tube in the rigid HDPE stream. That test applies to the tested construction.',
    endpoint:
      'Compatible tubes can join rigid plastic. A bonded foil layer may leave the whole tube without a buyer.',
    trap: 'A shiny inner layer alone cannot identify aluminum. Check the printed material description.',
    refs: ['tubeTest', 'cosmetics', 'multi'],
    eu: 'W150102',
    next: 'brush',
  }),
  brush: entry({
    name: 'Toothbrush',
    category: 'Plastic',
    material: 'Handle + grip + bristles',
    keywords: 'manual toothbrush oral care nylon plastic toothbrushes bamboo',
    title: 'It’s a lousy bottle.',
    move: 'Use a toothbrush take-back if you have one. Otherwise, ordinary trash.',
    theory: 'Plastic handle. Plastic bin.',
    reality:
      'Nylon tufts, a rubbery grip and a rigid handle can all be different. A bottle line won’t unpick them.',
    endpoint:
      'Without a dedicated outlet the brush can go to landfill or an incinerator.',
    practice:
      'Manual brush designs use different handle and bristle materials. A handle resin code does not describe the head.',
    trap: 'Electric brush? Treat the handle as a device with a battery.',
    refs: ['toothbrush', 'mrf', 'lithium'],
    stamp: 'cross',
    next: 'tube',
  }),
  razor: entry({
    name: 'Disposable razor',
    category: 'Composites',
    material: 'Steel blades + plastic handle',
    keywords: 'shaving blade cartridge safety razor shaver disposable Gillette',
    title: 'Keep the blades in.',
    move: 'Use a razor return program. Don’t pry out the steel.',
    theory: 'A tiny pile of valuable metal.',
    reality:
      'The steel is fixed inside a plastic head. A specialist can split it. A can sorter has another job.',
    endpoint:
      'A dedicated program separates the materials. Its collection bin tells us little about the national recovery rate.',
    practice:
      'TerraCycle’s US Gillette program accepts multiple brands. Follow the program’s handling instructions for used blades.',
    trap: 'Loose blades can injure workers. Keep sharp edges covered.',
    refs: ['razorReturn', 'sharps'],
    next: 'brush',
  }),
  deodorant: entry({
    name: 'Deodorant stick',
    category: 'Plastic',
    material: 'Case + screw + dial',
    keywords: 'solid antiperspirant twist up deodorant stick roll-on cosmetics',
    title: 'Twist it. Count the parts.',
    move: 'Use it up. Check the case and cap separately.',
    theory: 'One plastic shell.',
    reality:
      'A dial, screw and elevator hide inside. A single resin code can miss the moving parts.',
    endpoint:
      'A single-material design stands a better chance. Mixed internals can come out as rejects.',
    practice:
      'The French cosmetics design guide lists different resins for lift mechanisms, seals and caps. The exact combination depends on the design.',
    trap: 'This is a twist stick. A pressurized spray can needs a different check.',
    refs: ['cosmetics', 'deodorantStick'],
    eu: 'W150102',
    next: 'pump',
  }),
  jar: entry({
    name: 'Glass food jar',
    category: 'Glass',
    material: 'Container glass + metal lid',
    keywords:
      'jam pickle preserves sauce pasta jar mason salsa honey glass food screw steel lid',
    title: 'Empty the jar.',
    move: 'Scrape it out. A quick rinse loosens sticky spots.',
    theory: 'The whole jar goes into a glass furnace.',
    reality:
      'A glass plant wants crushed glass. Metal has to come out first. Capturing the lid is a separate job.',
    endpoint:
      'Clean cullet can become new jars. A recovered steel lid goes to a metal recycler.',
    practice:
      'Container glass can go back into the furnace. Heat-resistant cookware and ceramics can spoil the batch.',
    trap: 'Check the lid before using the steel comparison. Aluminum and plastic closures are different.',
    refs: ['jarLid', 'common', 'mrf', 'warm'],
    eu: 'W150107',
    stamp: 'tick',
    next: 'glass',
  }),
  clamshell: entry({
    name: 'Clear berry box',
    category: 'Plastic',
    material: 'Hinged plastic clamshell',
    keywords:
      'clear produce berry strawberry blueberry takeaway fruit deli clamshell PET thermoform',
    title: 'Same code. Different shape.',
    move: 'Empty it. Check the base for PET or 01.',
    theory: '01 means it gets the bottle treatment.',
    reality:
      'Molded packs turned up in all 12 US PET bales one study opened. The next plant can still sort them back out.',
    practice:
      'The Recycling Partnership sampled 12 PET bales from five sorting plants in four states. Its study measured what reached the bale, before reprocessing.',
    endpoint:
      'Some PET reclaimers process these packs with bottles. Others separate them. A berry-box yield is unknown.',
    trap: 'Full sleeves and stubborn labels can follow the plastic into a wash line.',
    refs: ['clamBales', 'apr', 'polyData'],
    eu: 'W150102',
    next: 'tray',
  }),
  pod: entry({
    hint: 'Too small for the sorter?',
    name: 'Coffee capsule',
    category: 'Composites',
    material: 'Capsule + seal + grounds',
    keywords:
      'coffee pod espresso nespresso aluminum aluminium plastic K-cup kcup keurig',
    title: 'Landfill.',
    move: 'Unless a program takes this pod, count it as trash.',
    theory: 'A tiny aluminum can.',
    reality:
      'A regular sorter can miss the whole pod. A dedicated line splits the shell from the wet grounds.',
    practice:
      'At Ag Choice in New Jersey, a machine opens returned aluminum capsules. A US survey found that only 4 of 17 facilities would take plastic K-Cups even after cleaning and separation. Neither gives a national recycling rate.',
    endpoint:
      'Trash goes to landfill or an incinerator. A pod return program can recover the aluminum and compost the grounds.',
    trap: 'A foil lid can hide a plastic shell. The return program has to take that design.',
    refs: [
      'capsule',
      'podReturns',
      'podStudy',
      'capsuleYield',
      'mrf',
      'compostHome',
    ],
    next: 'grounds',
  }),
  crisptube: entry({
    name: 'Stacked chip tube',
    category: 'Composites',
    material: 'Paper wall + lining + base',
    keywords:
      'Pringles crisps chips tube round canister cylinder potato snack nuts cardboard can',
    title: 'Flip the tube.',
    move: 'Check the bottom. Pop off the lid.',
    theory: 'It’s round cardboard.',
    reality:
      'A steel bottom and a shiny lining complicate pulping. Newer paper-bottom tubes are a different design.',
    practice:
      'Tube maker Sonoco describes a paper-bottom redesign in Ireland. A brand name alone cannot identify which version you bought.',
    endpoint:
      'A compatible paper mill can take the fiber. The lining, base and seal need separate buyers or become residue.',
    trap: 'A paper base does not turn the plastic lid into paper.',
    refs: ['chipTube', 'eggPack', 'multi'],
    next: 'pouch',
  }),
  foil: entry({
    name: 'Aluminum foil',
    category: 'Metal',
    material: 'Thin aluminum sheet',
    keywords:
      'aluminium kitchen household roll tin foil tinfoil sheets crumpled ball reynolds wrap silver cooking baking alufolie folia aluminiowa',
    hint: 'Does the furnace eat the foil?',
    title: 'Loose foil? Trash it.',
    move: 'Even if it gets sorted, the furnace can burn it away.',
    stamp: 'cross',
    theory: 'Same metal. Same second life.',
    reality:
      'A sorter can sell the foil with the cans. The buyer can melt the cans and lose most of the foil.',
    practice:
      'Oregon found that furnaces set up for cans recover little of the thin foil sold with them. A separate foil collection can send clean sheets to a different furnace.',
    endpoint:
      'Sorting rejects can be buried or burned. Only the metal recovered and remelted counts.',
    trap: 'Thin foil can turn to oxide before the metal reaches the melt. Scrubbing can’t make it thicker.',
    refs: ['orFurnace', 'depotFoil', 'flfoil', 'ashMetal', 'ashMix'],
    eu: 'W15010401',
    next: 'cling',
  }),
  cling: entry({
    name: 'Plastic cling wrap',
    category: 'Plastic',
    material: 'Thin plastic food film',
    keywords:
      'clingfilm kitchen roll plastic wrap plastic foil food wrap saran clear stretch cling film sandwich wrap glad polyethylene LDPE PVC PVDC frischhaltefolie folia spożywcza spozywcza',
    hint: 'Do bag drop-offs want cling film?',
    title: 'Trash the used wrap.',
    move: 'Keep food wrap out of mixed recycling.',
    stamp: 'cross',
    theory: 'It’s plastic. Toss it in with the bags.',
    reality:
      'Loose film winds around sorting gear. Even some bag drop-offs turn cling wrap away.',
    practice:
      'US Saran Cling Plus uses LDPE. Japan’s Saran Wrap uses PVDC. Some dedicated drop-offs accept clean cling wrap. Food residue can rule it out.',
    endpoint:
      'Food-stained film goes with the trash. It can be burned or buried. Washing it won’t give a sorting plant a buyer.',
    trap: 'Clean pallet wrap has a market. The film you peeled off leftovers has to meet a buyer’s rules for food wrap.',
    refs: [
      'usres',
      'usresMethod',
      'filmCoalition',
      'wrapSorter',
      'wrapRetail',
      'filmMarket',
      'foodWrap',
      'wrapJapan',
    ],
    eu: 'W150102',
    next: 'foil',
  }),
  foilpan: entry({
    name: 'Aluminum food tray',
    category: 'Metal',
    material: 'Formed aluminum foil',
    keywords:
      'foil pan pie dish disposable roasting tin takeout aluminium grill tray lasagna',
    title: 'Lose the food first.',
    move: 'Scrape it empty. Check that the tray is real foil.',
    theory: 'Aluminum is aluminum.',
    reality:
      'A foil pan has more shape than a yogurt seal. It can still lose metal in a furnace set up for cans.',
    endpoint:
      'Clean aluminum can go to a suitable smelter. Food and coatings can burn off along with some metal.',
    practice:
      'Oregon studied foil products separately from beverage cans. It did not measure a national pan recovery rate.',
    trap: 'A foil-lined paper tray has layers. A solid aluminum tray holds a crease.',
    refs: ['foilTrays', 'orFurnace', 'depotFoil'],
    eu: 'W15010401',
    next: 'lid',
  }),
  cereal: entry({
    name: 'Cereal box',
    category: 'Paper & cardboard',
    material: 'Printed boxboard + inner bag',
    keywords:
      'breakfast cereal corn flakes cardboard paperboard pasta cracker dry carton liner box',
    title: 'Pull the bag out.',
    move: 'Recycle the empty box. Keep the loose liner out of the paper.',
    theory: 'The package is cardboard.',
    reality:
      'The mill wants the box. A loose plastic bag is one more thing it has to fish out.',
    practice:
      'AF&PA distinguishes dry cereal boxboard from corrugated shipping board. Fiber yield varies with the coating and filler.',
    endpoint:
      'Boxboard can become new paper products. A clean liner needs its own film buyer.',
    trap: 'Waxed, foil-lined or laminated bags need different processing.',
    refs: ['cerealBox', 'fiberLab', 'multi'],
    eu: 'W150101',
    stamp: 'split',
    next: 'carton',
  }),
  mailer: entry({
    hint: 'Pop it or peel it?',
    name: 'Padded mailer',
    category: 'Composites',
    material: 'Paper + plastic bubbles',
    keywords:
      'shipping envelope bubble wrap Amazon mail sachet padded parcel kraft yellow',
    title: 'Can you pop it?',
    move: 'Split the bubbles from the paper. If they’re fused, keep it out of paper recycling.',
    theory: 'Brown on the outside. Paper all the way.',
    reality:
      'Plastic padding has to come out. The newer all-paper padding breaks apart in a pulper.',
    practice:
      'The American Forest & Paper Association separates paper cushioning from a plastic bubble lining in its mill guidance.',
    endpoint:
      'A peeled paper shell can return as fiber. A bonded mailer risks rejection as a whole.',
    trap: 'An all-plastic shipping bag needs a film route. A paper window envelope is a different case.',
    refs: ['padded', 'multi'],
    next: 'envelope',
  }),
  envelope: entry({
    name: 'Window envelope',
    category: 'Paper & cardboard',
    material: 'Paper + thin window',
    keywords: 'mail letter stamps window envelope bill address cellophane',
    title: 'Leave the window.',
    move: 'Recycle the empty paper envelope. Leave the stamp, too.',
    theory: 'You have to tear out the plastic.',
    reality:
      'The mill screens out a small window. Save your surgery for the padded mailer.',
    practice:
      'US paper mills report that small windows, stamps and labels are filtered out during repulping.',
    endpoint:
      'Recovered paper becomes pulp. The window goes into the mill rejects.',
    trap: 'A full bubble lining is a much bigger problem than a window.',
    refs: ['envelopes', 'padded'],
    stamp: 'tick',
    next: 'mailer',
  }),
  eggs: entry({
    name: 'Egg carton',
    category: 'Paper & cardboard',
    material: 'Molded paper pulp',
    keywords:
      'eggs egg box dozen gray fibre fiber paperboard carton recycled pulp',
    title: 'Feel the carton.',
    move: 'Dry, fuzzy paper? Recycle it. Keep foam and clear plastic out of the paper.',
    theory: 'Egg cartons all go together.',
    reality:
      'The shape tells you nothing. A pulper can recover fiber. A foam twin gives it zero.',
    practice:
      'AF&PA lists molded fiber egg cartons as a separate packaging grade. Barrier coatings and wet-strength resins make pulping harder.',
    endpoint:
      'Clean molded fiber can go into paper products. Coated or food-soaked sections risk rejection.',
    trap: 'If an egg leaked, tear out the wet section. Keep the dry part.',
    refs: ['eggPack', 'paperBags'],
    eu: 'W150101',
    next: 'foam',
  }),
  receipt: entry({
    name: 'Thermal receipt',
    category: 'Paper & cardboard',
    material: 'Heat-sensitive coated paper',
    keywords: 'receipt slip till cash register shopping ticket thermal BPA BPS',
    title: 'Skip the paper bin.',
    move: 'Put thermal slips in ordinary trash. Pick a digital receipt next time.',
    theory: 'A tiny strip of paper.',
    reality:
      'Heat-sensitive coatings can carry color developers into recycled paper. “BPA-free” names just one chemical.',
    practice:
      'Germany’s Environment Agency recommends keeping thermal paper out of the fiber stream because color developers can circulate with recovered pulp.',
    endpoint:
      'Ordinary trash may be burned or buried. An uncoated, ink-printed receipt is a different paper grade.',
    trap: 'This verdict is for thermal stock. The word “receipt” alone does not identify a coating.',
    refs: ['receiptDE', 'thermalUS'],
    stamp: 'cross',
    next: 'paper',
  }),
  paperbag: entry({
    name: 'Brown paper bag',
    category: 'Paper & cardboard',
    material: 'Plain paper sack',
    keywords: 'lunch grocery bag kraft shopping sack flour sugar handle brown',
    title: 'Dry bag? Recycle it.',
    move: 'Empty it. Pull off any rope or plastic handles.',
    theory: 'Anything brown is paper.',
    reality:
      'Plain paper works. A foil skin, glitter or laminated lining makes the same-looking bag much harder to pulp.',
    practice:
      'US mill guidance lists plain grocery bags and paper-handled bags. A bag with non-paper decoration can cause problems.',
    endpoint:
      'Clean paper can become usable pulp. Rope and plastic can come out as mill rejects.',
    trap: 'Check the inside of a freezer or pet-food bag for a moisture barrier.',
    refs: ['paperBags', 'packsUS'],
    eu: 'W150101',
    stamp: 'tick',
    next: 'bag',
  }),
  news: entry({
    name: 'Newspaper',
    category: 'Paper & cardboard',
    material: 'Printed newsprint',
    keywords:
      'newspapers news print daily sunday paper journal print inserts flyer',
    title: 'Keep the ink.',
    move: 'Pull off the plastic sleeve. Recycle the dry paper.',
    theory: 'All that ink must ruin the batch.',
    reality:
      'A mill can remove ink. In the EPA model, making newsprint from scrap uses 45% less energy.',
    practice:
      'The WARM newsprint model compares 21.98 with 39.92 million BTU per short ton. Sorting losses and de-inking vary by mill.',
    endpoint:
      'Recovered pulp can go into paper products. Ink, fillers and short fibers can leave as sludge.',
    trap: 'Take out foil promotions and any plastic delivery wrap.',
    refs: ['warm', 'fiberLab', 'usPapers'],
    stamp: 'tick',
    next: 'paper',
  }),
  earbuds: entry({
    hint: 'A battery in each one.',
    name: 'Wireless earbuds',
    category: 'Electronics',
    material: 'Electronics + hidden cells',
    keywords:
      'earphone wireless earbud bluetooth AirPods headphones charging case lithium',
    title: 'Tiny batteries. Real fire.',
    move: 'Return the buds and case intact to an electronics recycler.',
    theory: 'Just a plastic case.',
    reality:
      'A compactor can crush a lithium cell and start a fire. Both buds and the case can contain one.',
    practice:
      'The EPA directs devices with embedded lithium batteries to qualified electronics or battery handlers. Keep them out of household trash and mixed recycling.',
    endpoint:
      'A specialist can recover some metals. A collection weight cannot tell us how much of a tiny earbud comes back.',
    trap: 'Do not prise the batteries out. Ask the recycler for special handling if a cell is damaged.',
    refs: ['lithium', 'elec', 'eReturn'],
    stamp: 'cross',
    next: 'battery',
  }),
  battery: entry({
    name: 'Household batteries',
    category: 'Electronics',
    material: 'Loose cells · chemistry varies',
    keywords:
      'alkaline battery rechargeable lithium AA AAA button cell coin NiMH batteries power',
    title: 'Read the chemistry.',
    move: 'Keep loose cells out of mixed recycling. Use a battery collection point.',
    theory: 'Same shape. Same bin.',
    reality:
      'Lithium and alkaline cells can both say AA. Crush a lithium cell and the sorting line can catch fire.',
    practice:
      'For intact lithium cells, the EPA recommends covering the terminals with nonconductive tape or bagging each separately. Ask the handler about damaged cells.',
    endpoint:
      'Battery processors separate materials by chemistry. The steel casing is only part of the weight.',
    trap: 'Never put a lithium cell in household trash. Keep button cells away from children.',
    refs: ['batteries', 'lithium', 'batteryEU', 'takeDE'],
    stamp: 'cross',
    next: 'earbuds',
  }),
  shoe: entry({
    name: 'Running shoe',
    category: 'Textiles',
    material: 'Fabric + foam + rubber',
    keywords:
      'trainer sneaker shoe shoes sports footwear Nike running outsole rubber laces',
    title: 'Still a pair? Pass it on.',
    move: 'Reuse wearable shoes. Worn out? Look for a footwear return.',
    theory: 'A recycled upper makes a recyclable shoe.',
    reality:
      'Fabric, foam and rubber have to come apart. A shredded sole is a long way from a new sneaker.',
    practice:
      'One Nike design combines a polyester upper, a foam midsole and a rubber outsole. Refashion documents specialist systems to separate shoes.',
    endpoint:
      'A wearable pair can be used again. Shredded material may go into other products. Shoe-to-shoe recovery is unknown.',
    trap: 'Recycled content is a claim about what went in.',
    refs: ['shoeMake', 'shoeLine', 'eeaTextile', 'ustex'],
    next: 'jeans',
  }),
  jeans: entry({
    name: 'Stretch jeans',
    category: 'Textiles',
    material: 'Denim + stretch fiber + hardware',
    keywords:
      'jeans trousers pants denim cotton elastane spandex rivets zipper clothing textile',
    title: 'Check the stretch.',
    move: 'Repair or pass them on first. Read the sewn-in fiber tag.',
    theory: 'Denim is cotton.',
    reality:
      'A little elastane makes a blend. A recycler can remove a button more easily than a thread in every inch.',
    practice:
      'Mechanical shredding shortens fibers. A cotton-only comparison stops at the fiber and does not include restoring color, stretch or hardware.',
    endpoint:
      'Wearable jeans can be resold. Short fibers can become stuffing or wiping cloths instead of new denim.',
    trap: 'Use the cotton comparison only for separated cotton fiber.',
    refs: ['textiles', 'cottonLC', 'eeaTextile', 'ustex'],
    next: 'shirt',
  }),
  tea: entry({
    name: 'Tea bag',
    category: 'Organics',
    material: 'Tea leaves + filter + tag',
    keywords:
      'tea bags teabag sachet string pyramid compostable PLA mesh tea leaves',
    title: 'Compost the tea.',
    move: 'Unsure about the bag? Tear it open and take the leaves.',
    theory: 'A plant-based bag will disappear.',
    reality:
      'After seven months buried in soil, one all-PLA tea bag showed no mass loss. The leaves were never the problem.',
    practice:
      'A field trial compared three bag fabrics in soil. Cellulose accounted for most loss in the blends. Industrial composting uses different conditions.',
    endpoint:
      'Leaves and plain paper can become compost. Plastic mesh can remain. Remove staples first.',
    trap: 'Plant-based plastic can still need industrial composting.',
    refs: ['teaTrial', 'compostHome'],
    next: 'grounds',
  }),
  grounds: entry({
    name: 'Coffee grounds',
    category: 'Organics',
    material: 'Grounds + paper filter',
    keywords: 'coffee grounds beans filter compost espresso puck spent brew',
    title: 'Keep the filter.',
    move: 'Compost the grounds and plain paper filter together.',
    theory: 'It all rots the same way.',
    reality:
      'Bury food without oxygen and it can produce methane. An aerated compost pile works differently.',
    practice:
      'The EPA lists grounds and paper filters as home-compost inputs. Food-waste impact estimates cover a mix of discarded foods.',
    endpoint:
      'Compost can go back into soil. Plastic pods and metal mesh do not belong in that pile.',
    trap: 'A reusable mesh filter is a tool. Keep using it.',
    refs: ['compostHome', 'foodReview', 'digestion'],
    stamp: 'tick',
    next: 'pod',
  }),
}
