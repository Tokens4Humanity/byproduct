"""Print the link preview of the recycling symbol from the live page."""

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
header, .return, .symbol-market {display:none !important}
.symbol-page.sub {width:1200px;height:630px;padding:44px 48px 0;margin:0;overflow:hidden}
.symbol-page h1 {font-size:68px;margin:0 0 12px}
.symbol-page .pair {margin-top:20px}
.symbol-page .pair section {width:480px}
.symbol-page .pair section.practice {margin-left:36px}
"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(
        channel=os.getenv("BROWSER_CHANNEL") or None, headless=True
    )
    page = browser.new_page(viewport={"width": 1200, "height": 630})
    page.emulate_media(reduced_motion="reduce")
    page.goto(args.origin.rstrip("/") + "/materials/symbol", wait_until="networkidle")
    page.add_style_tag(content=PREVIEW)
    page.evaluate("document.fonts.ready")
    # The alternative text in scripts/render.tsx repeats these numbers.
    assert page.locator(".practice .steps b").all_inner_texts() == [
        "32 lb",
        "28 lb",
        "?",
    ]
    for part in page.locator(".steps li").all():
        box = part.bounding_box()
        assert box["y"] + box["height"] <= 630 and box["x"] + box["width"] <= 1200
    page.screenshot(path=args.out / "symbol-preview.png")
    browser.close()
