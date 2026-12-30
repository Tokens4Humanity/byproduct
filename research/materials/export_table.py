"""Print the live table and its link preview using exactly the page's data."""

import argparse
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument(
    "origin", help="Origin of a built local Worker, e.g. http://localhost:8787"
)
parser.add_argument("out", type=Path)
args = parser.parse_args()
args.out.mkdir(parents=True, exist_ok=True)

PREVIEW = """
.periodic-poster {width:1200px;height:630px;aspect-ratio:auto;padding:43px;display:grid;grid-template-rows:1fr;font-size:20.8px}
.periodic-grid {grid-template-columns:555px 1fr 1fr;grid-template-rows:1fr 1fr;gap:14px}
.periodic-grid .element:not([data-id=pet],[data-id=hdpe]){display:none}
.periodic-caption {grid-area:1/1;align-items:flex-start;text-align:left;justify-content:flex-end}
.periodic-caption h1{font-size:60px;}
.periodic-caption p{font-size:24px;line-height:1.26;max-width:470px;margin-top:27px;}
.periodic-key {grid-area:2/1;align-items:flex-start;text-align:left;justify-content:flex-start;padding-top:36px}
.key-colors{font-size:19px;gap:14px 31px}
.key-notes,.periodic-terms {display:none}
.periodic-base {position:absolute;left:43px;bottom:64px;}
.periodic-base a{display:flex}
.periodic-poster {position:relative}
"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(
        channel=os.getenv("BROWSER_CHANNEL") or None, headless=True
    )
    page = browser.new_page(
        viewport={"width": 1280, "height": 1600}, device_scale_factor=2
    )
    page.on("pageerror", lambda e: print(e))
    page.emulate_media(media="print", reduced_motion="reduce")
    page.goto(args.origin.rstrip("/") + "/materials/periodic", wait_until="networkidle")
    page.evaluate("document.fonts.ready")
    page.evaluate("Promise.all(Array.from(document.images, i=>i.decode()))")
    chart = page.locator(".periodic-poster")
    cells = chart.locator(".element")
    assert cells.count() == 36
    assert chart.bounding_box()["height"] == 1600
    assert cells.evaluate_all("""all=>all.every(t=>
       t.scrollWidth<=t.clientWidth+1 && t.scrollHeight<=t.clientHeight+1 &&
       t.querySelector('img').getBoundingClientRect().left>=t.querySelector('b').getBoundingClientRect().right
    )""")
    # Keep links in a PDF produced from localhost usable after publication.
    chart.locator("a").evaluate_all(
        """all=>all.forEach(a=>a.href=new URL(a.getAttribute('href'),'https://byproduct.io/').href)"""
    )
    chart.screenshot(path=args.out / "periodic-table.png", animations="disabled")
    page.pdf(
        path=args.out / "periodic-table.pdf",
        width="1280px",
        height="1600px",
        print_background=True,
        tagged=True,
    )
    page.add_style_tag(content=PREVIEW)
    page.locator(".periodic-caption p").evaluate(
        """n=>n.textContent='Modeled changes for equal weights of recycled and virgin resin.'"""
    )
    assert chart.locator(".element:visible").count() == 4
    chart.screenshot(
        path=args.out / "periodic-preview.png", scale="css", animations="disabled"
    )
    browser.close()
