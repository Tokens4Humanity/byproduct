"""End-to-end check of the built Worker. Uses actual photos and mouse drags."""

import json
import os
import sys
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

base = sys.argv[1].rstrip("/")
root = Path(__file__).resolve().parents[1]
screens = os.getenv("SCREENSHOTS")
problems = []
seen = []


def shot(name):
    if screens:
        page.screenshot(path=str(Path(screens) / f"{name}.png"), full_page=False)


def link(path):
    res = page.goto(base + path, wait_until="networkidle")
    assert res.status in (200, 304), (path, res.status)
    expect(page.locator("main h1")).to_have_count(1)
    page.evaluate("document.fonts.ready")
    assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth"), (
        path
    )
    assert page.evaluate(
        "Array.from(document.images).filter(im=>im.loading!=='lazy'&&im.getClientRects().length).every(im=>im.complete&&im.naturalWidth>0)"
    ), path


def click(name):
    page.get_by_role("button", name=name, exact=True).click()


def market(name):
    page.locator("header .location").click()
    page.locator(".regions").get_by_role("button", name=name, exact=True).click()
    expect(page.locator("header .location")).to_contain_text(name)


def check_scan():
    link("/")
    seen.clear()
    click("Check a photo")
    page.locator(".try-scan").click()
    expect(page.locator("#code")).to_have_value("4019300170005", timeout=140000)
    assert page.locator("select").input_value() == "yogurt"
    assert page.locator("dialog [role=alert]").count() == 0
    assert any("clip-" in u for _, u in seen)
    assert any("worker.min.js" in u for _, u in seen)
    assert all(
        method == "GET"
        and urlsplit(u).netloc == urlsplit(base).netloc
        and "/api/" not in u
        for method, u in seen
        if u.startswith("http")
    )
    shot("scan-example")
    for width, height in ((320, 725), (390, 844)):
        page.set_viewport_size({"width": width, "height": height})
        button = page.get_by_role("button", name="See verdict")
        expect(button).to_be_in_viewport(ratio=1)
        assert button.evaluate("""el => {
            const rect=el.getBoundingClientRect()
            const dialog=el.closest('dialog').getBoundingClientRect()
            return rect.bottom <= dialog.bottom - 8 && rect.right <= dialog.right
        }""")
        shot(f"scan-{width}")
    page.set_viewport_size({"width": 1440, "height": 1000})
    click("Food or grease")
    click("Sleeve or glue")
    page.locator("select").select_option("phone")
    expect(page.get_by_role("button", name="Food or grease")).to_have_count(0)
    page.locator("select").select_option("yogurt")
    page.locator(".edit-print summary").click()
    page.locator("textarea").fill("05 PP. 100% recyclable. Check locally. NET ZERO.")
    click("See verdict")
    expect(page.locator("h1")).to_have_text("Don’t lick the lid.")
    expect(page.locator(".warning")).to_contain_text("paper sleeve")
    expect(page.locator(".warning")).not_to_contain_text("box")
    expect(page.locator(".story-photo img")).to_have_attribute(
        "src", "/images/lid.webp"
    )
    expect(page.locator(".photo-notes img")).to_be_visible()
    expect(page.locator(".photo-notes")).to_contain_text("100% recyclable")
    click("Check another item")
    expect(page.locator(".hero")).to_be_visible()
    file = page.locator("input[type=file]").first
    file.set_input_files(str(root / "public/static/images/bottle.webp"))
    expect(page.locator("select")).to_have_value("bottle", timeout=130000)
    page.locator(".edit-print summary").click()
    page.locator("textarea").fill("02 HDPE")
    click("See verdict")
    expect(page.locator("h1")).to_have_text("Check the base.")
    expect(page.locator(".compare")).to_have_count(0)
    click("Body is PET")
    expect(page.locator(".compare")).to_be_visible()
    click("Check another item")
    file.set_input_files(
        {"name": "broken.jpg", "mimeType": "image/jpeg", "buffer": b"bad image"}
    )
    expect(page.get_by_role("alert")).to_be_visible()
    click("Close dialog")
    file.set_input_files(str(root / "public/static/images/yogurt.webp"))
    click("Cancel")
    expect(page.locator("dialog")).to_have_count(0)
    print(
        "Local vision, OCR, example barcode, privacy, correction, unreadable image and cancellation passed.",
        flush=True,
    )


def check_watch():
    link("/landfills")
    observations = json.loads((root / "public/data/observations.json").read_text())
    for site in observations:
        key = site["id"]
        page.get_by_role("combobox", name="Watch site").select_option(key)
        for image in page.locator(".viewer img").all():
            expect(image).to_have_js_property("complete", True)
            assert image.evaluate("el=>el.naturalWidth") > 0
        if not site["surface"]:
            expect(page.locator(".layers")).to_have_count(0)
            expect(page.locator("aside .status")).to_have_text("No clear view")
            continue
        slider = page.locator(".viewer input")
        slider.scroll_into_view_if_needed()
        box = slider.bounding_box()

        def move(x, box=box):
            page.mouse.move(
                box["x"] + box["width"] * x, box["y"] + box["height"] * 0.5, steps=9
            )

        move(0.48)
        page.mouse.down()
        totals = []
        for x in [0.01, 0.75, 0.99, 0.35]:
            move(x)
            totals.append(page.locator(".map-options output").inner_text())
        page.mouse.up()
        if site["stats"]["cells"]:
            assert len(set(totals)) >= 2, (key, totals)
        before = site["surface"]["before"]
        after = site["surface"]["after"]
        if after > before:
            assert page.locator(".delta").inner_text().startswith("+")
        if after < before:
            assert page.locator(".delta").inner_text().startswith("-")
        click("Before")
        expect(slider).to_have_value("100")
        expect(page.locator(".map-options output")).to_contain_text("0 ")
        click("After")
        expect(slider).to_have_value("0")
        click("Compare")
        expect(slider).to_have_value("50")
        click("Exposed ground")
        expect(page.locator('img[src$="-surface.png"]')).to_have_count(2)
        click("After")
        later = page.locator(".map-options output").inner_text()
        click("Before")
        earlier = page.locator(".map-options output").inner_text()
        assert "exposed in view" in later and "exposed in view" in earlier
        if before != after:
            assert earlier != later
        click("Compare")
        click("Radar")
        expect(page.locator('img[src$="-radar.png"]')).to_have_count(2)
        click("Optical")
        click("Joint change")
        if key in ["fairless", "stadium", "chisholm"]:
            shot("watch-" + key)
    print("Checked satellite controls at", len(observations), "sites.", flush=True)


def check_flow():
    link("/")
    click("Find an item")
    assert page.locator(".optionList a").count() >= 20
    page.locator(".searchbox input").fill("tetra pak")
    page.locator(".optionList a").click()
    expect(page.locator(".carton-key")).to_contain_text("Aluminum")
    click("Roof board vs. trash · Oregon Bad trade")
    expect(page.locator(".finding")).to_contain_text("Bad trade")
    expect(page.locator(".axes")).to_contain_text("Higher")
    click("Chilled")
    expect(page.locator(".carton-key")).not_to_contain_text("Aluminum")
    expect(page.locator(".compare")).not_to_contain_text("Roof board")
    expect(page.locator(".loss-strip")).to_contain_text("43.8 lb")
    expect(page.locator(".story-photo img")).to_have_attribute(
        "src", "/images/chilled.webp"
    )
    click("Shelf-stable")
    click("Tissue vs. trash · Oregon")
    expect(page.locator(".finding")).to_contain_text("Lower burden")
    market("Poland")
    expect(page.locator(".stat-context")).to_contain_text("Cartons alone? Unknown.")
    link("/check/phone")
    expect(page.locator(".stat-line")).to_contain_text("107.5%")
    expect(page.locator(".waffle")).to_have_count(0)
    link("/materials/paper")
    expect(page.locator(".loss-strip")).to_contain_text("40.3 kg")
    market("United States")
    expect(page.locator(".loss-strip")).to_contain_text("40.3 lb")
    link("/materials")
    click("Plastic")
    page.get_by_role("searchbox").fill("PET")
    page.locator('a[href="/materials/pet?route=enzymatic"]').last.click()
    expect(page.locator(".finding")).to_contain_text("Bad trade")
    expect(page.locator(".axes")).to_contain_text("16% more")
    click("Mechanical")
    expect(page.locator(".finding")).to_contain_text("Lower burden")
    link("/check/pouch")
    expect(page.locator(".compare")).not_to_contain_text("STRAP")
    expect(page.locator(".axes-unknown")).to_be_visible()
    link("/check/yogurt")
    expect(page.locator(".action-line")).to_contain_text("A smear is fine")
    click("Foil seal")
    expect(page.locator(".compared a")).to_contain_text("Aluminum foil")
    page.locator(".proof-details > summary").click()
    for name in ["Front", "Foil seal", "Tub base", "Sleeve"]:
        page.locator(".gallery").get_by_role("button", name=name, exact=True).click()
        image = page.locator(".photo-proof img")
        expect(image).to_have_js_property("complete", True)
        assert image.evaluate("el=>el.naturalWidth") > 0
    print(
        "Picker, carton layers, market, units, material processes and foil gallery passed.",
        flush=True,
    )


with sync_playwright() as pw:
    engine = os.getenv("BROWSER_ENGINE", "chromium")
    browser = getattr(pw, engine).launch(
        channel=os.getenv("BROWSER_CHANNEL") or None, headless=True
    )
    page = browser.new_page(viewport={"width": 1440, "height": 1000})
    page.set_default_timeout(12000)
    page.on("pageerror", lambda e: problems.append(str(e)))
    page.on("request", lambda r: seen.append((r.method, r.url)))
    page.on(
        "response",
        lambda r: problems.append((r.url, r.status)) if r.status >= 400 else None,
    )
    if screens:
        Path(screens).mkdir(parents=True, exist_ok=True)
    check_flow()
    check_watch()
    check_scan()
    for w, h in [(1440, 1000), (390, 844), (320, 725), (768, 975)]:
        page.set_viewport_size({"width": w, "height": h})
        for path in [
            "/",
            "/check/yogurt",
            "/materials",
            "/materials/paper",
            "/landfills",
            "/check/carton",
        ]:
            link(path)
            shot(str(w) + "-" + (path[1:].replace("/", "-") or "home"))
        print("Width passed", w, flush=True)
    assert not problems, problems
    browser.close()
