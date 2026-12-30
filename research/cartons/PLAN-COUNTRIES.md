# Plan for the country ledger, written before any country result

Written 30 December 2026. The German study in this folder came first. Its inputs and results were known. So were four figures already on the site: the US household estimate of 8%, the Dutch 31%, and Eunomia's 2020 estimates for Spain and Sweden. No other country figure had been opened.

## Question

Take 100 g of used, empty, dry liquid carton. How many grams of fiber, plastic and aluminum come back as usable material? Where does each of the other grams go? How sure are we?

## Two objects

Chilled cartons have board and plastic. Long-life cartons also have aluminum. Each gets its own published range. A country that reports only a mix gets a mix.

## The chain

| Step | Symbol | Meaning |
| --- | --- | --- |
| Placed on market | `U` | Clean carton weight sold |
| Delivered | `D` | Gross weight sent to a recycler |
| Not carton | `c` | Moisture, food and other matter in that weight |
| Fiber yield | `y` | Fiber that leaves the mill as pulp |
| Residue treated | `w` | Share of plastic and aluminum from the mill that enters a recycling plant |
| Residue yield | `p` | Share of that input that leaves as a product |

Grams that arrive are `D(1 − c) / U`. When a country already publishes a net rate, `c` is not applied again. Every layer splits into five places: back as material, lost in the mill, burned or buried after the mill, never arrived, and unknown. They sum to 100 in every draw.

Burning and cement kilns never count as material. Collection access and plant nameplates never count as a rate. A nameplate can only cap a rate.

## Uncertainty

Each input gets low, middle and high, with a source, or is marked as borrowed from another country or unknown. We draw 20,000 triangular samples. An unknown `w` is drawn evenly from 0 to 1, or to the plant cap. The page shows the 5th to 95th percentile. It is a range of our ignorance, not a survey error.

"Unknown" on the chart is the part of a layer that lies between the 5th and the 95th percentile of its recovery. The solid part is the 5th percentile.

## Which countries

Try Germany, the Netherlands, Belgium, Spain, Italy, France, the UK, the US, Canada, Brazil and Japan. A country enters if we can open a document with both a sold weight and a delivered weight, or a rate with a stated definition. Otherwise it is listed as "no usable figure" with what we tried.

## Which unknown matters most

For each country, hold one input at its middle and see how much narrower the range becomes. The largest cut is the number worth asking for.

## What raises the answer most

From the middle case, move one lever at a time to the best value documented anywhere in the set: delivery, fiber yield, residue treatment. Report grams gained. One table.

## Held out

These are not opened until the model and its predictions are committed.

1. The [Berlin case study](https://zenodo.org/records/17962647) of December 2025. Only its abstract was read for the German study. We predict the share of carton weight that returns as material in Berlin or Germany, or the nearest quantity it reports.
2. One bale analysis or mill balance from outside the Netherlands and Germany, chosen by its title. We predict carton share in a bale, or fiber yield.

A hit means the published value lies inside our 5–95% range **and** within 10 points of our middle. Inside the range but further away is a weak hit. Anything else is a miss. We print it either way.

## What would change our mind

If reported rates and our middle case agree within 5 points in most countries, then the premise is wrong and reported rates are a fair guide to material that returns.

## Tone

Most registers say openly what they count. A gap between two definitions is not a false claim by anyone.
