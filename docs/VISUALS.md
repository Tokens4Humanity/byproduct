# Visual assets

[Homepage](https://byproduct.io/) · [Desktop screenshot](byproduct.png) · [Mobile screenshot](mobile.png) · [Yogurt detail](yogurt.png) · [Food residue](residue.png) · [Components](comparison.png) · [Landfill watch](landfills.png)

The [component drawings](../public/src/PartIcon.tsx) and [food residue examples](../public/src/FoodPictures.tsx) are original SVG illustrations. They show physical differences a person can check by eye. The amount drawn in a container is illustrative. The [globe](../public/src/globe.ts) uses country estimates and sampled geographic shapes. The pile is an illustration of global generation. Only the satellite viewer uses Earth observation imagery.

The three-arrow [logo](../public/static/logo.svg) and [paint marks](../public/src/Marks.tsx) are original SVG work. The product mockups are illustrations generated with OpenAI ImageGen and encoded as WebP. The [homepage print](../research/design/) uses separate vector lettering and an illustrated pasture projected around a tapered surface. Its nutrition numbers are illustrative. The detached foil photograph on the detail page stays separate from the cover.

The package evidence comes from Open Food Facts. The unlisted item is an unchanged [photograph of scissors](https://commons.wikimedia.org/wiki/File:Plastic_handle_Scissors.jpg) by Srini297 ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)). The watch uses Copernicus data. See [NOTICE](../NOTICE) and [source records](SOURCES.md) for attribution. No synthetic image is used to establish a material or a satellite change.

The [periodic table](https://byproduct.io/materials/periodic) is rendered directly from the material reports and the same illustrations as the item checker. [Export the PNG, social preview and linked PDF](../research/materials/README.md#the-periodic-table-of-recycling). Read comparison sources in the linked reports.

The [recycling symbol](https://byproduct.io/materials/symbol) reuses the arrow of the logo. [Arrows.tsx](../public/src/Arrows.tsx) runs a blue line down the middle of each arrow, and its width is the share that got through. A line too thin to see is widened and the page says by how much. An empty arrow has no weight in the sources used.

## Generation record

The destination names below are in [public/static/images](../public/static/images/) unless a path is given. The contact sheets are divided into individual tiles. The original prompts follow.

### Kitchen foil and cling wrap

The two catalog illustrations use the built-in OpenAI image generator. Each square image was encoded as an 864 × 864 WebP.

`foil.webp`

```text
Use case: product-mockup. Square editorial catalog photo for a consumer app about everyday waste. One household roll of shiny silver aluminum kitchen foil sitting diagonally, its axis running from lower left to upper right, with a large, very thin creased sheet unrolled toward the bottom right and its free jagged edge a little crumpled. The near end of the roll shows the circular brown kraft cardboard core. Highly legible small silhouette, bright specular folds and rich graphite reflections, photoreal. Show the complete object including the sheet, centered with generous white margins, about 78 percent of the square frame, on a perfectly seamless pure white #ffffff backdrop with a tiny soft contact shadow only. Slightly overhead 3/4 view, bright natural softbox. No dispenser, no box, no text, no logo, no hands, no decoration, no food, no other objects.
```

`cling.webp`

```text
Use case: product-mockup. Square editorial catalog photo for a consumer app about everyday waste. A single household roll of TRANSPARENT plastic kitchen cling wrap, the super-thin slightly wrinkled clear film is unrolled in front and bunched up a bit at the torn edge. Pale icy turquoise tint on the thick part of the roll from many layers, nearly invisible clear draping sheet catches crisp colorful blue-gray glossy highlights. Narrow cardboard tube core visible inside the circular end. The roll goes diagonally from upper left to lower right, large enough to see, one continuous thin flexible transparent sheet extends toward lower left. Clear legible silhouette, high contrast, no powder, foil or metal. Slightly overhead 3/4 view. Show the complete object including the sheet, centered with generous white margins, about 80 percent of the square frame, on a perfectly seamless pure white #ffffff backdrop with a tiny soft contact shadow only. Bright natural softbox. Photorealistic. No dispenser, no box, no text, no logo, no hands, no decoration, no food, no other objects.
```

### Plastic bottle

bottle.

```text
Use case: photorealistic-natural. A premium studio photograph for an investigative environmental design website, horizontal 4:3 white background, high-resolution. One empty discarded small clear PET mineral water bottle with an intense ultramarine bright blue ribbed screw cap still attached and blue tamper ring, NO label. Bold diagonal composition with the dented five-lobed base at lower LEFT and blue cap pointing to the upper RIGHT, bottle angled about 35 degrees from horizontal. Whole object in frame with 8% margin. The incredibly thin very slightly icy bluish transparent plastic is quite dramatically squeezed and crumpled in the middle and on its side by hand, like twisted sculptural folds, irregularly faceted and bent, still identifiable as a plastic drinks bottle with horizontal ridges, neck and base intact. Refined high contrast light gray and black edges, crisp bright refracted highlights, extremely detailed, elegant realistic caustics. Flying in midair in a high-key studio, pure clean #ffffff seamless white background, no cast shadow, no floor, no horizon, pin sharp from cap to base, long lens. No condensation, no water inside bottle, no hands, NO text, NO symbols, NO graphics, NO decoration. Beautiful practical real object like a still life by a Swiss editorial photographer.
```

### First set of everyday items

can, glass, box, shirt, cable, peel, pouch, cup and tray.

```text
Use case: product-mockup. Make ONE SQUARE 3 x 3 contact sheet of nine different cutout studio product photographs of everyday discarded objects on a solid pure #ffffff seamless white background, to be divided into nine square tiles. Exact 3-column 3-row grid with evenly spaced equal square cells, NO grid lines, no borders, no text, logos, packaging words or marks anywhere. The centers of the objects are at 1/6, 3/6 and 5/6 in each dimension. Each complete object or bundle is isolated with clear white padding on all four sides, fills about 72 percent of its cell and does not touch any other cell. NO shadows except a very subtle soft contact shadow. Convincing photoreal editorial product photography from slightly above with soft even bright daylight, beautifully detailed real materials, a few scratches and small signs of being used. Upper row from left to right: 1. a dented bright red aluminum soda can with shiny silver open pull tab tilted at an angle, 2. a small transparent green glass bottle without cap tilted at an angle 3. a small brown kraft corrugated cardboard shipping box with the flaps open. Middle row left to right: 4. a blue cotton t-shirt neatly folded 5. a coiled white USB charging cable with clear connectors 6. a yellow banana peel with some ripe brown marks, lying on the side. Bottom row left to right: 7. a crinkled open bright orange metallic snack bag, silver inside 8. a plain cream white disposable takeaway paper coffee cup with black plastic lid tilted at a slight angle 9. an empty black rectangular plastic takeout food tray no lid, tilted 3/4 view. Natural, imperfect, tactile, high detail. No letters, no watermark, no further items.
```

### Yogurt card

yogurt.

```text
Use case: product-mockup. Studio product photograph in square format for a waste sorting guide. A single fully visible empty squat tapered white plastic yogurt cup (150 gram size) with a slightly crumpled shiny silver thin foil lid peeled back, pointing up at an angle to the upper left and still attached along one edge. The cup has a printed medium cobalt blue bottom half with flowing white color edge like a swirl of milk. No label, no text, no marks, no branding. A tiny smear of yogurt left on the wrinkled underside of the open lid. Photographed slightly from above, showing the rim and inside of the used white plastic pot. The whole pot and metallic lid fill roughly 83% of the square picture with clear margins on all sides. Isolated against a solid clean pure white seamless #ffffff backdrop with the faintest contact shadow. Bright editorial product photography, daylight studio, highly detailed, realistic material textures, soft reflections, pin sharp. Nothing else in the frame.
```

### Detached yogurt lid

lid.

```text
Use case: editorial product photography. Square white studio still-life of a single discarded peel-off foil yogurt cup lid, seen from above on its underside. It is an imperfectly round sheet of very thin, intensely reflective wrinkled silver aluminum foil with a distinct small rounded pull tab sticking out at about two o'clock. The lid is fully separated from its cup, curled JUST at a couple edges so the recognizable round shape and wide crimped ring around its perimeter are retained, a realistic peeled-off shape. A little rich creamy WHITE yogurt still clinging to the underside in irregular fresh smears around its edge and noticeably streaked across the center, half bare shining foil catching the light. Visually striking crinkled foil textures with a few bright specular highlights and high-contrast dark silver folds, a few very subtle cool reflections. Free-floating weightlessly in a pure white #ffffff seamless studio void. Looks like a real lid after breakfast, not a cooking tray, not a bowl. Object takes up 88% of frame with margin on every side. Only this lid. No hands, no cup or other objects, no cutlery, no face, no backdrop texture, no copy, no text, no marks or lettering, no cast shadow, no graphics. The photograph is for a very bold minimalist investigative consumer website.
```

### Second set of everyday items

pizza, chilled, bag, jug, phone, foam, paper and steel. The ninth trial tile was unused.

```text
Use case: editorial product photography. A high resolution SQUARE 3 x 3 contact sheet of nine different cutout studio product photographs of everyday discarded objects on a solid pure #ffffff seamless white background, to be divided into nine square tiles. Exact 3-column 3-row grid with evenly spaced equal square cells, NO grid lines, no borders, no text, logos, packaging words or marks anywhere. The centers of the objects are at 1/6, 3/6 and 5/6 in each dimension. Each complete object is isolated with clear white padding on all four sides, fills about 79 percent of its cell and does not touch any other cell. NO shadows except a very subtle soft contact shadow. Convincing photoreal editorial product photography from slightly above with soft even bright daylight, beautifully detailed real materials, a few scratches and small signs of being used. Top row from left to right: 1. a used flat brown square cardboard pizza delivery box, lid partly open, empty except for a few red sauce spots and a round grease stain on its inside bottom, some red checkerboard squares on its edge, photographed in three quarters view so grease ring is visible. No pizza. 2. A tall used gable top blue and white paperboard milk carton slightly dented, blue plastic screw cap in sloped top, tilted artistically to one side in midair, no lettering. 3. a crumpled translucent pale yellow plastic supermarket shopping bag with handles. Middle row left to right: 4. a translucent white plastic gallon milk jug with a bright red screw cap and handle 5. a scuffed up black smartphone with shattered screen, at an angle 6. a white styrofoam hinged food container, open and empty with visible molded ridges. Bottom row left to right: 7. a messy stack of slightly crumpled off-white loose newspaper sheets with a few small text columns (blurry), 8. a shiny open silver steel soup can with ribbed sides, round lid lifted out at one side, no label 9. a separate slightly used bright green single serve coffee pod, small tapered green with a pierced silver foil top, tilted. Product still life, natural, imperfect, tactile, high detail. No letters, no watermark, no further items.
```

### Shelf-stable carton

carton.

```text
Use case: editorial product photography for an investigative consumer website. A clean SQUARE studio cutout of one slightly dented, empty blue and white one liter aseptic milk carton, in the classic Tetra Brik long-life UHT liquid carton design. It is a TALL rectangular paperboard brick with straight corners and folded-over seam flaps, the top is FLAT and rectangular. A round cobalt blue plastic ribbed screw cap on a white spout protrudes from the FLAT top near one of its short edges. There is NO gable or pitched roof whatsoever. Credibly used but unflattened, minor crease dents in the paperboard along its front face with tiny scuffs. The lower two fifths are printed a brilliant cobalt blue with a curved wavy top edge, the rest is white. Tilt the entire carton a little clockwise, leaning to the right as if suspended in midair. Shot from slightly above at a three-quarter view so the folded flat top, blue screw cap, and two sides are clearly visible. Very bright, clean, minimal, hyperreal commercial studio photograph. Soft box lighting with nice sharp, nuanced textures of the paper folds, bright natural colors. The whole carton occupies about 84% of the image height and is centered on a pure white #ffffff seamless void with white space all around. NO text, brand, logo, label, lettering, illustrations, graphics, droplets or other objects. No cast shadows, no hands, no spilled milk.
```

### Cup composition reference

Initial reference for the unprinted cup. The reference itself is not served.

```text
Use case: a striking, hyperreal lead photograph for a minimalist investigative consumer website. SQUARE canvas. Photograph one real-looking single-serve opened and almost empty white plastic yogurt cup, with its one round silver foil peel-off lid still attached on the right, peeled back toward the RIGHT so its wrinkled underside is clearly seen facing camera. It is the moment after breakfast. The unmistakable thin round foil seal with a small pull-tab projects to the RIGHT and slightly up above the cup, curving gently like an open book. A SMALL creamy white smear of real, thick white yogurt clings to the UNDERSIDE of that silver lid on the right. Just one modest dab and a streak, about ten percent of the foil area. The remaining metal is shiny, creased, textured, silver foil with beautiful highlights. Cup has a clean cobalt blue and white wrap with the single word “YOGURT” in BIG bold neat geometric white uppercase type on a wide brilliant cobalt blue horizontal band. The only text is exactly YOGURT, fully visible front and center, no logos or other branding. It's an everyday slightly tapered round rim white dairy pot with a couple streaks of yogurt on the inside. Shoot from 30 degrees above looking into the cup at a dynamic slight angle, straight-on to its printed label. Cup on lower left, lifted lid on upper right, face of silver foil with visible white yogurt facing the viewer on right. Subject centered as a single composition, full product fills 88 percent of frame, surrounded by pure white #ffffff seamless studio void. Natural tactile product photography, bright daylight, crisp microtexture, nearly shadowless except subtle soft contact shadow, vivid clean color, 75mm lens. No hand, no spoon, no other food, no loose second lid, no splashes, no spilled yogurt, no other props, no arrows, no extra lettering, no icons, no watermark, no frame.
```

### Unprinted product mockup

breakfast. Edited from the preceding cup reference.

```text
We are preparing the blank base photograph for an original 3D label mockup, so the label will be a separate piece of artwork. Retain the single round tapered plastic cup with a partially peeled right-side foil and the tiny dab of yogurt on the foil. Remove ALL print, lettering, illustrations, color, blue and black from the container completely so that the surface is now UNPRINTED white satin plastic, pristine and smooth. It must have a very regular geometry: a short upright slightly tapered circular cone with parallel, concentric, evenly spaced elliptical circular top and bottom in perspective, about 90 mm top diameter and 71 mm base diameter, and 68 mm tall. Symmetrical and straight, not leaning, correctly round and rigid like a real supermarket single-serve container. A tiny raised white lip around the bottom edge. Keep its nice natural lighting, white rim edges, reflections, silver round flexible foil with its creases and the pull tab, a little white yogurt clinging to the inside of the cup. The cup is almost empty. The thin textured silver foil, pull tab at two o'clock and smudge of white yogurt are still all clearly visible, foil peeled open towards upper right as in the original. Photograph from slightly LOWER, at 20 degrees above horizontal with a telephoto lens to remove any wide-angle distortion. The top and base must be realistic elliptical circles with a natural curvature matching the same viewing angle. No part of the cup or lid is cut off, framing just a touch wider, the entire subject occupies about 88% of the square frame, with a white margin all around. Seamless pure white #ffffff backdrop with a subtle soft contact shadow and clear light gray shading under the rim, smooth blank unprinted white plastic sides. No text, graphics, logos, decorations or extra objects at all.
```

### Printed pasture artwork

research/design/pasture.webp, projected on the cover as sleeve.webp.

```text
Asset for the lower band of a classic US supermarket dairy label. Only the flat landscape artwork, edge to edge, NO letters or words or product. Aspect 3:2 wide. A beautiful classic hand-painted illustration of a single anatomically accurate black-and-white Holstein dairy cow grazing, facing right, viewed from the side in a bright, lush, rolling, grassy pasture. The whole cow from tail to nose occupies about 38 percent of the total image width and about 42 percent of the total image height, centered at horizontal 50% and vertical 62%. It has four clearly defined legs standing on the grass and its head is lowered. Rich bright greens on foreground grassy hillside. Behind it are gentle grass hills with a few clusters of deciduous trees along the edge of a field and a distant small red wooden barn to the left on the horizon. Horizon about 52 percent up from the base. Smooth brilliant cobalt royal blue sky above, just two small puffy white clouds low on the horizon behind the cow, upper third of sky completely clean pure royal blue. Midcentury pastoral dairy packaging illustration with confident realistic rendering and gentle gouache brushwork, vivid natural color with bright morning light. Clean, charming, authentic supermarket dairy illustration designed to be small on a curved label. Very clear simple silhouettes. No writing or typography of any kind, no borders, no packaging, no container, no yogurt, no logos, no icons, no frame.
```

## More everyday items and the waste globe

The illustrations below were generated with the built-in ImageGen tool. Each six-item sheet was divided on a 3 × 2 grid and exported as WebP files in [public/static/images](../public/static/images/). The individual part diagrams in [PartIcon.tsx](../public/src/PartIcon.tsx) are SVGs. They explain the parts and marks. Material claims come from the cited research.

The [globe](../public/src/globe.ts) projects real geography onto a rotating sphere. Claude Opus 5.6 via OpenRouter contributed to the color, lighting and raised tile rendering. The generation rates come from [World Bank data](../research/waste/). The illustrated pile and moving pieces are separate from satellite observations.

### Bathroom products

`pump.webp`, `spray.webp`, `tube.webp`, `brush.webp`, `razor.webp`, `deodorant.webp`.

```text
Use case: product-mockup. Make one landscape 3:2 contact sheet made from SIX separate high fidelity editorial studio photographs of common used household objects, arranged exactly three columns and two rows on a pure clean solid #ffffff white seamless studio background. Six equal square cells, no gutters, no panel lines or shadows crossing into other cells. Only the described item in each cell. Items are precisely centered at x 1/6, 1/2, 5/6 of canvas and y 1/4 or 3/4 of canvas. Every object is completely visible, seen from slightly above in three-quarter view and individually scaled to fill roughly 75 percent of its square cell with plenty of white padding on all sides. Sharp tactile focus, real believable materials with subtle wrinkles or wear, light soft contact shadows and bright diffuse natural daylight, clean unbranded still life for a consumer investigation website. Photographic, not a vector illustration. No words, no lettering or digits, logos, decorations or captions. No hands, no people. Top row, left to right: (1) a transparent aqua liquid hand soap dispenser with white pump, pump spout pointing left and interior pickup straw clearly visible through the mostly empty bottle, (2) white sculpted household cleaning spray bottle with a blue trigger sprayer, (3) used and squeezed white toothpaste tube with a single horizontal teal stripe and a white flip-top cap, diagonal. Bottom row, left to right: (4) a single manual toothbrush with green and white handle and blue bristles lying diagonally, (5) a single orange plastic disposable shaving razor with visible silver blades, diagonal, (6) a short rounded royal blue twist-up stick deodorant, blue cap removed resting directly beside it, a little white deodorant showing.
```

### Kitchen packaging

`jar.webp`, `clamshell.webp`, `pod.webp`, `crisptube.webp`, `foilpan.webp`, `cereal.webp`.

```text
Use case: product-mockup. Make one landscape 3:2 contact sheet made from SIX separate high fidelity editorial studio photographs of common used household objects, arranged exactly three columns and two rows on a pure clean solid #ffffff white seamless studio background. Six equal square cells, no gutters, no panel lines or shadows crossing into other cells. Only the described item in each cell. Items are precisely centered at x 1/6, 1/2, 5/6 of canvas and y 1/4 or 3/4 of canvas. Every object is completely visible, seen from slightly above in three-quarter view and individually scaled to fill roughly 75 percent of its square cell with plenty of white padding on all sides. Sharp tactile focus, real believable materials with subtle wrinkles or wear, light soft contact shadows and bright diffuse natural daylight, clean unbranded still life for a consumer investigation website. Photographic, not a vector illustration. No words, no lettering or digits, logos, decorations or captions. No hands, no people. Top row, left to right: (1) an empty clear glass jam jar with its red metal twist lid leaning against it, (2) a clear transparent hinged vented plastic strawberry clamshell box slightly ajar, (3) one used small dark burgundy aluminum espresso capsule, lying on its side with punctured silver foil facing the camera. Bottom row, left to right: (4) a tall red cylindrical cardboard potato chip tube with its plastic lid off, shiny silver lining visible and exposed shiny metal bottom rim, (5) an empty wrinkled disposable aluminum foil roasting pan, (6) a rectangular yellow cereal box with open tucked flaps and a translucent wrinkled inner bag sticking out of the top, no labeling.
```

### Paper and mail

`mailer.webp`, `envelope.webp`, `eggs.webp`, `receipt.webp`, `paperbag.webp`, `news.webp`.

```text
Use case: product-mockup. Make one landscape 3:2 contact sheet made from SIX separate high fidelity editorial studio photographs of common used household objects, arranged exactly three columns and two rows on a pure clean solid #ffffff white seamless studio background. Six equal square cells, no gutters, no panel lines or shadows crossing into other cells. Only the described item in each cell. Items are precisely centered at x 1/6, 1/2, 5/6 of canvas and y 1/4 or 3/4 of canvas. Every object is completely visible, seen from slightly above in three-quarter view and individually scaled to fill roughly 75 percent of its square cell with plenty of white padding on all sides. Sharp tactile focus, real believable materials with subtle wrinkles or wear, light soft contact shadows and bright diffuse natural daylight, clean unbranded still life for a consumer investigation website. Photographic, not a vector illustration. No words, no lettering or digits, logos, decorations or captions. No hands, no people. Top row, left to right: (1) a kraft yellow bubble mailer with torn open end and translucent plastic bubble padding sticking out, (2) an off-white business envelope with a rectangular translucent gray plastic address window laid at an angle, (3) an empty gray-brown molded pulp egg carton open at a right angle, six empty egg wells. Bottom row, left to right: (4) one long, small, curled white thermal till receipt with indistinct gray lines of print and barcode on the end, (5) a crumpled brown paper grocery bag, standing and open at the top, (6) a small stack of casually folded newspapers with narrow gray columns of tiny illegible print and a small photographic detail.
```

### Other household items

`earbuds.webp`, `battery.webp`, `shoe.webp`, `jeans.webp`, `tea.webp`, `grounds.webp`.

```text
Use case: product-mockup. Make one landscape 3:2 contact sheet made from SIX separate high fidelity editorial studio photographs of common used household objects, arranged exactly three columns and two rows on a pure clean solid #ffffff white seamless studio background. Six equal square cells, no gutters, no panel lines or shadows crossing into other cells. Only the described item in each cell. Items are precisely centered at x 1/6, 1/2, 5/6 of canvas and y 1/4 or 3/4 of canvas. Every object is completely visible, seen from slightly above in three-quarter view and individually scaled to fill roughly 75 percent of its square cell with plenty of white padding on all sides. Sharp tactile focus, real believable materials with subtle wrinkles or wear, light soft contact shadows and bright diffuse natural daylight, clean unbranded still life for a consumer investigation website. Photographic, not a vector illustration. No words, no lettering or digits, logos, decorations or captions. No hands, no people. Top row, left to right: (1) two small unbranded white wireless earbuds sitting inside an open white charging case, (2) two ordinary AA household alkaline batteries with a black wrapper and copper top lying on their sides at a slight angle, (3) a single worn white and navy running shoe with mesh uppers, gray laces and a thick rubber sole, in side view. Bottom row, left to right: (4) a worn folded pair of blue denim jeans, seams and back pocket and rivets visible, (5) a single damp brown steeped paper tea bag with a thin cotton string and small green square tag, (6) used moist dark brown ground coffee in a tan pleated paper drip coffee filter.
```

### Office paper

The current `paper.webp` replaces the earlier newspaper-like image. The separate `news.webp` shows actual newsprint as an illustration.

```text
Use case: editorial product photography. A crisp photographic still life for a recycling app. One small untidy pile of about 14 loose sheets of used bright white letter-size office printer paper, top sheet is a single printed office report with a blue bar chart, a few short lines of faint dark illegible type and a simple pie chart. Several misaligned sheets are poking out with some creased corners. One more discarded partially crumpled ball of the same copy paper touching the front corner of the pile. No binder or folder, no cardboard, no newsprint, no magazines, absolutely no other objects. High angle three-quarter view. Isolated centered square composition on pure clean solid #ffffff white seamless studio background with generous white margins all the way around. The pile is entirely visible, fills 80 percent of the square, casts delicate subtle shadows. Genuine photographic textures under soft daylight, light blue shadows, no hands or labels, no large type or readable words or logos.
```

### Waste pile

[public/static/watch/heap.webp](../public/static/watch/heap.webp) with transparency.

```text
Use case: editorial product photography. Create a genuine cut-out photograph of a complete sprawling chaotic HEAP OF MIXED URBAN GARBAGE to illustrate a data investigation. Landscape aspect 3:2, TRANSPARENT background. Wide low asymmetrical irregular silhouette. At ground level, eye-height camera, a slight view down into the heap. This is like a miniature landfill on a clean white seamless studio sweep, isolated, background fully removed. Horribly realistic, overwhelming messy tangle of trash. A very wide mound of household waste with a raised peak near the middle, flanked by low tails of scattered cups and paper extending left and right on the ground, some isolated litter at front. Full outline fully in frame. The mound is roughly 2.8 times as wide as it is high. Dense, mostly made of hundreds of small multicolored crushed clear PET bottles with blue and yellow caps, white plastic tubs, shattered dirty wrinkled wrappers, tatty plastic bags trailing in the air, bent blue, yellow and red cans, soggy torn brown corrugated cardboard boxes, flapping newspapers hanging off it, and some big loosely tied full shiny BLACK rubbish bags cinched at the top. One red crate. A few orange peels. The trash is distinctly identifiable, highly tactile, very detailed, and dirty. Scruffy and disordered like an illegal dump, yet beautifully photographed. Moody depth in the pile itself, crisp white studio daylight, shadows only directly under the base. Great contrast of black garbage bags with vibrant cobalt blue, lemon, fire red packages mixed in. Keep clear transparent space around all sides. Zero people, text, brands, landscapes, trucks, graphics or labels. No container, ground, horizon or walls.
```

### Falling waste

[public/static/watch/debris.webp](../public/static/watch/debris.webp), a transparent sheet with six sprites.

```text
Use case: editorial product photography. Create a 3:2 landscape realistic photographic sprite sheet on a TRANSPARENT background. Exactly six separate, sharply defined small clumps of household GARBAGE. 3 columns by 2 rows, aligned to SIX equal square cells in a regular grid, no lines, no borders. One small cluster of rubbish centered per square, entirely WITHIN its own cell, generous transparent gap on all sides. Each is a small self-contained mess, realistic debris with irregular shapes to drop on a trash heap. Same size and light in every cell. Upper left one shiny tied full wrinkled BLACK garbage bag tipped on its side with tatty plastic sticking out. Upper middle a crushed cardboard parcel filled with red cans and crushed clear bottles protruding from inside. Upper right a cluster of crushed plastic household bottles, one blue detergent jug, 3 crushed transparent PET soda bottles, and a squashed white milk jug, in a loose crumpled clear bag. Bottom left a torn dirty white stuffed trash sack spilling plastic wrappers and papers. Bottom middle a crumpled yellow chips bag with a blue soda can and red disposable coffee cup sticking out. Bottom right a battered open red plastic crate full of crumpled newspaper and leaking garbage scraps. Eye level looking slightly down on each object. High contrast studio lighting from upper left, very photoreal. Seamless cutouts, no background, no cast shadows. No text logos or words. Isolated objects, NO common mound.
```
