"""End-to-end check of the built Worker. Uses actual photos and mouse drags."""

import json
import os
import sys
from io import BytesIO
from pathlib import Path
from urllib.parse import urlsplit

from PIL import Image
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


def check_gemini():
    """Exercise the real upload and UI using a deterministic Worker reply, with no paid calls."""
    link("/?scan=1")
    click("Gemini")
    seen.clear()
    hits = []

    def answer(route):
        req = route.request
        assert req.method == "POST"
        assert req.headers["content-type"] == "image/jpeg"
        assert req.headers["x-byproduct-scan"] == "1"
        hits.append(req.url)
        route.fulfill(
            json={
                "model": "google/gemini-3.5-flash-lite",
                "reading": {
                    "item": "carton",
                    "form": "none",
                    "materials": [],
                    "name": "Organic almond drink 1L",
                    "label": "Plant-based\\nTetra Pak",
                    "cap": True,
                    "profile": "gable",
                },
            }
        )

    page.route("**/api/scan", answer)
    for width in [390, 1440]:
        page.set_viewport_size({"width": width, "height": 875})
        if width == 1440:
            click("Check a photo")
        shot("gemini-choose-" + str(width))
        page.locator("input[type=file]").first.set_input_files(
            str(root / "public/static/images/carton.webp")
        )
        expect(page.locator(".verdict h1")).to_have_text("Yes. Mostly the paper.")
        expect(page.locator("dialog")).to_have_count(0)
        expect(page.locator(".scan-product")).to_contain_text(
            "Organic almond drink 1 L"
        )
        expect(page.locator(".scan-product")).to_contain_text("plastic cap")
        expect(page.locator(".carton-key")).to_contain_text("Aluminum")
        expect(page.locator(".reality")).to_contain_text("aluminum")
        assert not any("/models/" in s or "/api/product" in s for _, s in seen)
        shot("gemini-verdict-" + str(width))
        click("Edit materials")
        page.locator(".choose-materials").get_by_role(
            "button", name="Aluminum", exact=True
        ).click()
        expect(page.locator(".carton-key")).not_to_contain_text("Aluminum")
        expect(page.locator(".scan-product")).not_to_contain_text("aluminum")
        expect(page.locator(".reality")).not_to_contain_text("aluminum")
        expect(page.locator(".compare")).not_to_contain_text("Roof board")
        click("Reset")
        expect(page.locator(".carton-key")).to_contain_text("Aluminum")
        click("Done")
        click("Correct scan")
        expect(page.locator(".review-grid select")).to_have_value("carton")
        page.locator("select").select_option("cereal")
        click("See verdict")
        expect(page.locator(".scan-product")).to_contain_text("Cereal box")
        click("Check another item")
    assert len(hits) == 2
    page.unroute("**/api/scan", answer)
    print(
        "Gemini scan, direct verdict, changes to layers and optional corrections passed.",
        flush=True,
    )


def check_scan():
    link("/")
    seen.clear()
    click("Check a photo")
    click("On device")
    page.get_by_role("button", name="Try a real barcode photo").click()
    expect(page.locator(".verdict h1")).to_have_text(
        "Don’t lick the lid.", timeout=140000
    )
    expect(page.locator("dialog")).to_have_count(0)
    expect(page.locator(".scan-product")).to_contain_text("Exquisa")
    click("Correct scan")
    expect(page.locator("#code")).to_have_value("4019300170005")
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
    expect(page.locator(".scan-thumbnail img")).to_be_visible()
    click("Enlarge photo")
    expect(page.locator("dialog img")).to_be_visible()
    click("Close dialog")
    expect(page.locator(".photo-notes")).to_contain_text("100% recyclable")
    click("Check another item")
    expect(page.locator(".hero")).to_be_visible()
    file = page.locator("input[type=file]").first
    file.set_input_files(str(root / "public/static/images/bottle.webp"))
    expect(page.locator(".verdict")).to_be_visible(timeout=130000)
    click("Correct scan")
    expect(page.locator("select")).to_have_value("bottle")
    page.locator(".edit-print summary").click()
    page.locator("textarea").fill("02 HDPE")
    click("See verdict")
    expect(page.locator("h1")).to_contain_text("HDPE")
    expect(page.locator(".compare")).to_be_visible()
    expect(page.locator(".compared a")).to_have_attribute("href", "/materials/hdpe")
    click("Check another item")
    for item, headline in [
        ("foil", "Loose foil? Trash it."),
        ("cling", "Trash the used wrap."),
    ]:
        file.set_input_files(str(root / f"public/static/images/{item}.webp"))
        expect(page.locator(".verdict h1")).to_have_text(headline, timeout=130000)
        expect(page.locator("dialog")).to_have_count(0)
        expect(page.locator(".finding-label b")).to_have_text("Not recyclable")
        if item == "cling":
            click("Edit materials")
            click("More materials")
            page.locator(".choose-materials").get_by_role(
                "button", name="PVDC", exact=True
            ).click()
            expect(page.locator(".scan-product")).to_contain_text("PVDC")
            expect(page.locator(".scan-product")).not_to_contain_text("Plastic film")
            expect(page.locator(".finding-label b")).to_have_text("Not recyclable")
            click("Reset")
            expect(page.locator(".scan-product")).to_contain_text("Plastic film")
            click("Done")
        click("Check another item")
    assert not any("/api/scan" in u for _, u in seen)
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


def check_world():
    link("/landfills")
    canvas = page.locator(".planet canvas")
    expect(canvas).to_be_visible()
    count = page.locator(".waste-number b")
    expect(count).not_to_have_text("0")
    first = page.locator(".trash-stage canvas").evaluate("c=>c.toDataURL()")
    page.wait_for_timeout(475)
    assert page.locator(".trash-stage canvas").evaluate("c=>c.toDataURL()") != first
    click("Pause waste counter")
    paused = count.inner_text()
    page.wait_for_timeout(380)
    expect(count).to_have_text(paused)
    click("Resume waste counter")
    expect(count).not_to_have_text(paused)
    shot("landfill-estimates")

    def angles():
        return [
            float(canvas.get_attribute("data-" + k)) for k in ("azimuth", "elevation")
        ]

    box = canvas.bounding_box()
    x, y = box["x"] + box["width"] * 0.5, box["y"] + box["height"] * 0.5
    for dx, dy, key in [
        (59, 0, "Right"),
        (-59, 0, "Left"),
        (0, -54, "Up"),
        (0, 54, "Down"),
    ]:
        axis = 0 if dx else 1
        before = angles()
        page.mouse.move(x, y)
        page.mouse.down()
        page.mouse.move(x + dx, y + dy, steps=9)
        page.mouse.up()
        page.wait_for_timeout(120)
        after = angles()
        assert (after[axis] - before[axis]) * (dx + dy) > 0
        canvas.press("Arrow" + key)
        page.wait_for_timeout(120)
        assert (angles()[axis] - after[axis]) * (dx + dy) > 0
    page.mouse.move(20, 20)
    country = page.get_by_role("combobox", name="Waste by country or economy")
    country.select_option("USA")
    expect(page.locator(".country-stat b")).to_have_text("19,201 lb/sec")
    click("Per person")
    expect(page.locator(".country-stat b")).to_contain_text("lb/day")
    click("All 217")
    expect(page.locator(".waste-list button")).to_have_count(217)
    expect(page.locator(".waste-list button").first).to_contain_text(
        "British Virgin Islands"
    )
    page.get_by_role("searchbox").fill("Poland")
    page.locator(".waste-list button").click()
    expect(country).to_have_value("POL")
    expect(page.locator(".country-stat b")).to_have_text("2.14 lb/day")
    click("Total")
    market("Poland")
    expect(page.locator(".country-stat b")).to_have_text("427 kg/sec")
    expect(page.locator(".waste-flow")).to_contain_text("81,177 kg")
    market("United States")
    link("/landfills?site=stadium")
    expect(page.get_by_role("combobox", name="Watch site")).to_have_value("stadium")
    expect(page.locator("#satellites")).to_be_in_viewport()
    print(
        "Counter, pause, real drags in four directions, arrow keys, rankings and site links passed.",
        flush=True,
    )


def check_comparisons():
    link("/")
    page.locator(".all").click()
    expect(page.locator(".item-card")).to_have_count(46)
    click("Electronics")
    expect(page.locator(".item-card")).to_have_count(4)
    page.get_by_role("searchbox").fill("unlisted scissors")
    click("Scan this item")
    click("Close dialog")
    link("/check/pizza")
    expect(page.locator("h1")).to_have_text("Recycle the box.")
    expect(page.locator(".pizza-split")).to_contain_text("loose cheese")
    expect(page.locator(".stat-line")).to_contain_text("32%")
    expect(page.locator(".stat-context")).to_contain_text("Pizza boxes alone? Unknown.")
    click("Food scraps")
    expect(page.locator(".compared a")).to_have_attribute("href", "/materials/food")
    click("Liner")
    expect(page.locator(".axes-unknown > div")).to_have_count(4)
    click("Box")
    expect(page.locator(".loss-strip")).to_contain_text("6.5 lb")
    link("/check/tray")
    expect(page.locator(".part svg")).to_have_count(3)
    click("PET · 01")
    click("Enzymatic Bad trade")
    expect(page.locator(".finding")).to_contain_text("Bad trade")
    expect(page.locator(".axes")).to_contain_text("16% more")
    click("PP · 05")
    expect(page.locator(".finding strong")).to_have_text("Verdict")
    expect(page.locator(".finding b")).to_have_text("Mixed")
    expect(page.locator(".finding")).to_contain_text(
        "Less CO₂. Higher modeled toxicity."
    )
    expect(page.locator(".compared a")).to_have_attribute("href", "/materials/pp")
    expect(page.locator(".routes button").first).to_have_attribute(
        "aria-pressed", "true"
    )
    click("No code")
    expect(page.locator(".compare .axes-unknown")).to_be_visible()
    print(
        "All items, no search match, pizza, part switching and process reset passed.",
        flush=True,
    )


def check_unlisted():
    link("/?scan=1")
    seen.clear()
    click("On device")
    page.get_by_role("button", name="Try an unlisted item").click()
    expect(page.locator(".scan-product")).to_contain_text("Scissors", timeout=140000)
    expect(page.locator("dialog")).to_have_count(0)
    assert all(
        method == "GET"
        and urlsplit(u).netloc == urlsplit(base).netloc
        and "/api/" not in u
        for method, u in seen
        if u.startswith("http")
    )
    shot("unlisted-review")
    expect(page.locator("h1")).to_have_text("Likely metal + plastic")
    expect(page.locator(".action-line")).to_contain_text("blades attached")
    expect(page.locator(".part")).to_have_count(2)
    shot("unlisted-verdict")
    click("Edit materials")
    page.locator(".choose-materials").get_by_role("button", name="PP · 05").click()
    click("Done")
    click("PP · 05")
    expect(page.locator(".compared a")).to_have_attribute("href", "/materials/pp")
    click("Correct scan")
    expect(page.locator(".detected")).to_contain_text("PP · 05")
    click("See verdict")
    expect(page.locator("h1")).to_contain_text("PP · 05")
    click("Check another item")
    expect(page.locator(".hero")).to_be_visible()
    print(
        "Unlisted example, offline inference, material correction and navigation passed.",
        flush=True,
    )


def check_unknown_barcode():
    link("/")
    # Blank input still supports reviewed print and correction. Build the fixture in
    # the browser so that the test does not send an image to a server.
    empty = page.evaluate("""async()=>{
      const c=document.createElement('canvas')
      c.width=128
      c.height=80
      const blob=await new Promise(r=>c.toBlob(r))
      return Array.from(new Uint8Array(await blob.arrayBuffer()))
    }""")
    seen.clear()
    page.locator("input[type=file]").first.set_input_files(
        {"name": "blank.png", "mimeType": "image/png", "buffer": bytes(empty)}
    )
    expect(page.locator(".verdict h1")).to_have_text("Material unclear")
    click("Correct scan")
    expect(page.locator("dialog select")).to_have_value("")
    expect(page.locator(".inferred")).to_have_count(0)
    page.locator("#code").fill("96385074")
    assert not any("/api/product" in path for _, path in seen)
    # A missing entry should keep the editable material path, including real marks.
    path = "**/api/product/96385074"
    page.route(
        path,
        lambda route: route.fulfill(
            status=200, json={"name": "Test entry", "parts": [], "description": ""}
        ),
    )
    click("Look up")
    expect(page.locator(".review-grid .hint")).to_contain_text("Material unknown")
    expect(page.locator("dialog select")).to_have_value("")
    assert [urlsplit(url).path for _, url in seen if "/api/" in url] == [
        "/api/product/96385074"
    ]
    page.unroute(path)
    page.locator(".edit-print summary").click()
    label = page.get_by_role("textbox", name="Label text")
    label.fill("Polypropylene shell. Steel spring. 100% recyclable.")
    click("See verdict")
    expect(page.locator(".photo-notes")).to_contain_text("100% recyclable")
    expect(page.locator("h1")).to_contain_text("PP · 05")
    expect(page.locator(".part")).to_have_count(2)
    click("Already apart")
    expect(page.locator(".action-line")).to_contain_text("separately")
    click("Correct scan")
    page.locator(".edit-print summary").click()
    label.fill("ALU 41. Pressurized aerosol. Flammable.")
    expect(page.locator("dialog select")).to_be_disabled()
    click("See verdict")
    expect(page.locator(".action-line")).to_contain_text("puncture")
    expect(page.locator(".attachment")).to_have_count(0)
    click("Check another item")
    print(
        "Blank image, optional barcode, incomplete record, editable mix and protective advice passed.",
        flush=True,
    )


def check_watch():
    link("/landfills")
    observations = json.loads((root / "public/data/observations.json").read_text())
    layers = page.locator(".layers button")
    expect(layers.first).to_have_text("Exposed ground")
    expect(layers.first).to_have_attribute("aria-pressed", "true")
    expect(layers.nth(1)).to_have_text("Joint change")
    click("Joint change")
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


def check_food():
    link("/")
    click("Find an item")
    page.get_by_role("searchbox").fill("Do I need to wash a yogurt cup?")
    page.locator(".optionList a").click()
    answer = page.locator(".wash-answer")
    expect(answer).to_contain_text("0.38%")
    expect(answer).to_contain_text("sludge")
    expect(answer.locator("figure")).to_have_count(2)
    shot("wash-yogurt")
    answer.locator("summary").click()
    expect(answer).to_contain_text("11.7 lb per 100 lb")
    expect(answer).not_to_contain_text("kg")
    page.keyboard.press("Escape")
    assert "wash=" not in page.url
    click("Do I need to wash it?")
    assert "wash=1" in page.url
    click("Close dialog")
    market("Germany")
    click("Do I need to wash it?")
    answer.locator("summary").click()
    expect(answer).to_contain_text("11.7 kg per 100 kg")
    expect(answer).to_contain_text("Germany · Dual systems")
    click("Close dialog")

    link("/items")
    page.get_by_role("searchbox").fill("wash a plastic milk bottle")
    page.locator(".cards .item-card").click()
    expect(page.locator("dialog h2")).to_have_text("Just drain the jug.")
    click("Close dialog")
    market("United States")
    expect(page.locator(".action-line")).to_contain_text("quick rinse")
    page.set_viewport_size({"width": 320, "height": 725})
    click("Do I need to wash it?")
    shot("wash-jug-320")
    answer.locator("summary").click()
    expect(answer).to_contain_text("2% of the weight of an entire bale")
    answer.locator(".receipts a").last.scroll_into_view_if_needed()
    expect(page.get_by_role("button", name="Close dialog")).to_be_in_viewport(ratio=1)
    assert page.locator("dialog").evaluate("el => el.scrollWidth <= el.clientWidth")
    click("Close dialog")
    link("/check/carton?wash=1&place=PL")
    expect(answer).to_contain_text("incinerator")
    answer.locator("summary").click()
    expect(answer).to_contain_text("Poland")
    click("Close dialog")
    assert "place=PL" in page.url and "wash=" not in page.url
    page.set_viewport_size({"width": 1440, "height": 1000})
    market("United States")
    link("/check/spray?wash=1")
    expect(page.locator(".wash-question, dialog")).to_have_count(0)
    print(
        "Food residue pictures, units, search, market guidance and share links passed.",
        flush=True,
    )


def check_periodic():
    # Physical destination, sorting yield and the production comparison are independent.
    link("/check/pod")
    expect(page.locator(".finding-label b")).to_have_text("Landfill")
    expect(page.locator(".finding")).to_contain_text(
        "Too complex to recycle, no available recycling data"
    )
    click("Grounds")
    expect(page.locator(".finding-label b")).to_have_text("Mixed")
    click("Capsule")
    expect(page.locator(".finding-label b")).to_have_text("Landfill")
    link("/materials")
    page.get_by_role("link", name="Periodic table").click()
    expect(page.locator(".element")).to_have_count(36)
    expect(page.locator(".element[data-id=hdpe]").first).to_contain_text("−78%")
    expect(page.locator(".element[data-id=hdpe]").last).to_contain_text("+89%")
    for role, ext in [("Data CSV", ".csv"), ("Save PNG", ".png")]:
        with page.expect_download() as downloaded:
            page.get_by_role("link", name=role, exact=True).click()
        payload = downloaded.value.path().read_bytes()
        assert downloaded.value.suggested_filename.endswith(ext)
        if ext == ".png":
            assert (
                payload
                == (root / "public/static/images/periodic-table.png").read_bytes()
            )
        else:
            assert b"impact_verdict" in payload and b"Dissolution" in payload
    page.locator(".element[data-id=hdpe]").last.click()
    expect(page.locator(".routes button[aria-pressed=true]")).to_contain_text(
        "Dissolution"
    )
    expect(page.locator(".finding-label b")).to_have_text("Bad trade")
    page.get_by_role("link", name="Periodic table").click()
    page.locator(".element[data-id=foil]").click()
    expect(page.locator(".finding-label b")).to_have_text("Not recyclable")
    expect(page.locator(".ash-test .meter b")).to_have_text(["80%", "51%", "27%"])
    expect(page.locator("main")).to_contain_text("Loose foil? Trash it.")
    expect(page.locator("main")).to_contain_text(
        "Even if it gets sorted, the furnace can burn it away."
    )
    page.locator(".ash-test summary").click()
    expect(page.locator(".ash-test details")).to_contain_text("oxidized")
    link("/check/foilpan")
    expect(page.locator(".finding-label b")).to_have_text("Separate")
    link("/check/cling")
    expect(page.locator(".finding-label b")).to_have_text("Not recyclable")
    expect(page.locator(".stat-line")).to_contain_text("1,000 lb")
    page.locator(".compared a").click()
    expect(page.locator(".routes button[aria-pressed=true]")).to_contain_text(
        "Used cling wrap"
    )
    expect(page.locator(".finding-label b")).to_have_text("Not recyclable")
    link("/materials")
    search = page.get_by_role("searchbox")
    search.fill("foil")
    expect(page.locator(".material-table tbody tr")).to_have_count(2)
    expect(page.locator(".material-table tbody")).not_to_contain_text("LDPE")
    for query, label in [
        ("cling", "Used cling wrap"),
        ("plastic foil", "Used cling wrap"),
        ("foil tray", "Formed trays"),
        ("tin foil", "Loose sheets and seals"),
    ]:
        search.fill(query)
        expect(page.locator(".material-table tbody tr")).to_have_count(1)
        expect(page.locator(".material-table tbody")).to_contain_text(label)
    page.locator(".material-table tbody a").click()
    expect(page.locator(".finding-label b")).to_have_text("Not recyclable")
    print(
        "Periodic table, pod and foil verdicts, paired routes and downloads passed.",
        flush=True,
    )


def drawn_share():
    """Blue part of the second Practice arrow, read from pixels across its shaft."""
    box = page.locator(".practice .arrows").bounding_box()
    unit = box["width"] / 64
    column = {
        "x": box["x"] + 45 * unit,
        "y": box["y"] + 44 * unit,
        "width": 1,
        "height": 16 * unit,
    }
    pixels = Image.open(BytesIO(page.screenshot(clip=column))).convert("RGB")
    blue = red = 0
    for r, g, b in pixels.get_flattened_data():
        # Edges are blends, so count how much of each pixel is not white.
        if b > r:
            blue += (255 - r) / 231
        elif r > b:
            red += (255 - b) / 212
    return blue / (blue + red)


def settle():
    """Wait for every running animation. The site's policy forbids polling a string."""
    page.evaluate(
        "Promise.allSettled(document.getAnimations().map(a=>a.finished)).then(()=>{})"
    )


def check_symbol():
    steps = page.locator(".practice .steps li")
    link("/materials")
    page.get_by_role("link", name="Symbol, to scale").click()
    expect(page.locator("h1")).to_have_text("The recycling symbol, to scale.")
    expect(page.locator(".subject")).to_contain_text("Modeled estimates")
    # The report's own words for the first loss are "lost to trash in homes".
    expect(steps.nth(0)).to_contain_text("68 lb in the trash")
    expect(steps.nth(1)).to_contain_text("72 lb never sold")

    # A number only appears once its arrow has drained to it. The clock of every
    # animation is moved by hand, so a slow machine sees the same frames.
    settle()
    replay = page.get_by_role("button", name="Replay from theory to practice")
    replay.press("Enter")
    expect(replay).to_be_focused()
    page.mouse.move(0, 0)
    frames = []
    for moment in range(0, 4000, 100):
        page.evaluate(
            "t=>document.getAnimations().forEach(a=>{a.pause();a.currentTime=t})",
            moment,
        )
        frames.append(
            page.evaluate("""()=>[...document.querySelectorAll('.practice li')].map((li,i)=>{
              const arrow=document.querySelectorAll('.practice .arrows > g')[i]
              const style=q=>getComputedStyle(q?arrow.querySelector(q):li)
              return {number:+style().opacity, line:parseFloat(style('.line').strokeWidth),
                kept:+style('.kept').opacity}
            })""")
        )
    assert all(step["number"] == 0 and step["line"] > 9.4 for step in frames[0])
    for i, share in enumerate([1076215 / 3412310, 971215 / 3412310]):
        for frame in frames:
            if frame[i]["number"] > 0.5:
                assert abs(frame[i]["line"] / 9.41 - share) < 0.03, (i, frame)
        assert frames[-1][i]["number"] == 1
    # The third arrow empties without ever passing through a thin blue line.
    assert all(f[2]["line"] > 9.4 or f[2]["kept"] < 0.01 for f in frames), frames
    page.evaluate("document.getAnimations().forEach(a=>a.finish())")
    assert abs(drawn_share() - 971215 / 3412310) < 0.02, drawn_share()

    # Pointer and keyboard drive the same choice and leave an address to share.
    page.locator(".tile", has_text="Bags and wrappers").click()
    # The widened line and the words that admit it must show together.
    assert (
        page.evaluate(
            "getComputedStyle(document.querySelector('.stage .widened')).opacity"
        )
        == "1"
    )
    expect(page.locator(".subject")).to_contain_text("100 lb of bags and wrappers")
    expect(steps.nth(1)).to_contain_text("99.9 lb never sold")
    note = page.locator(".stage .widened")
    expect(note).to_contain_text("too thick")
    settle()
    assert 0.01 < drawn_share() < 0.08, drawn_share()
    assert page.url.endswith("/materials/symbol?material=film")
    page.locator(".homes input:checked").focus()
    page.keyboard.press("ArrowLeft")
    expect(page.locator(".subject")).to_contain_text("buckets and baskets")
    page.locator(".tile", has_text="Glass bottles").click()
    expect(note).to_be_empty()
    page.get_by_role("link", name="Check a glass bottle").click()
    page.get_by_role("link", name="See all three arrows").click()
    expect(page.locator(".subject")).to_contain_text("glass bottles and jars")
    page.locator("summary", has_text="Show the math").click()
    expect(page.locator(".symbol-math").first).to_contain_text("31.3%")
    page.locator("summary", has_text="All the numbers").click()
    expect(page.locator(".symbol-math tbody tr")).to_have_count(14)
    page.get_by_role("button", name="EU packaging").click()
    expect(page.locator("header .location")).to_contain_text("European Union")
    expect(page.locator(".subject")).to_contain_text("100 kg of glass packaging")
    expect(steps.nth(0)).to_contain_text("Not counted")

    # A blank and an impossible total both refuse to look like a result.
    page.locator(".nations .tile", has_text="Romania").click()
    expect(steps.nth(1)).to_contain_text("No 2024 figure")
    expect(page.locator(".practice .unknown")).to_have_count(3)
    # Croatia's 4.8% is thinner than its tile can show. The larger EU tile could show it.
    link("/materials/symbol?place=HR&material=steel")
    expect(page.locator(".nations .widened")).to_contain_text("under 10%")
    link("/materials/symbol?place=CY&material=steel")
    expect(steps.nth(1)).to_contain_text("230 kg")
    expect(steps.nth(1)).to_contain_text("More than was thrown out")
    expect(page.locator(".practice .over")).to_have_count(1)
    market("United States")

    # Less motion means the finished picture at once.
    page.emulate_media(reduced_motion="reduce")
    link("/materials/symbol?material=can")
    assert page.evaluate("document.getAnimations().length") == 0
    expect(steps.nth(1)).to_contain_text("70 lb never sold")
    expect(page.locator(".replay")).to_be_hidden()
    page.emulate_media(reduced_motion="no-preference")

    # A tap at the end of the list brings the symbol it changed back into view.
    page.set_viewport_size({"width": 390, "height": 844})
    link("/materials/symbol")
    page.locator(".tile", has_text="Bags and wrappers").click()
    expect(page.locator(".practice .arrows")).to_be_in_viewport(ratio=1)
    page.set_viewport_size({"width": 1440, "height": 1000})
    print(
        "Symbol to scale, drain order, missing steps and both markets passed.",
        flush=True,
    )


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
    # After the comparison changes height, a WebKit auto-scroll can send
    # a synthetic NaN click. Aim a real pointer at the visible switch.
    chilled = page.get_by_role("button", name="Chilled", exact=True)
    chilled.scroll_into_view_if_needed()
    box = chilled.bounding_box()
    assert box and box["width"] > 0 and box["height"] > 0
    x, y = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2
    assert chilled.evaluate(
        "(node,pt)=>node.contains(document.elementFromPoint(...pt))", [x, y]
    )
    page.mouse.click(x, y)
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

    def script_error(error):
        message = f"{page.url} {error} {error.stack}"
        print("Script error", message, flush=True)
        problems.append(message)

    page.on("pageerror", script_error)
    page.on("request", lambda r: seen.append((r.method, r.url)))
    page.on(
        "response",
        lambda r: problems.append((r.url, r.status)) if r.status >= 400 else None,
    )
    if screens:
        Path(screens).mkdir(parents=True, exist_ok=True)
    check_flow()
    check_food()
    check_comparisons()
    check_periodic()
    check_symbol()
    check_world()
    check_watch()
    check_gemini()
    check_scan()
    check_unlisted()
    check_unknown_barcode()
    for w, h in [(1440, 1000), (390, 844), (320, 725), (768, 975)]:
        page.set_viewport_size({"width": w, "height": h})
        for path in [
            "/",
            "/items",
            "/check/yogurt",
            "/check/foil",
            "/check/cling",
            "/check/pizza",
            "/check/tray",
            "/materials",
            "/materials/paper",
            "/materials/periodic",
            "/materials/symbol",
            "/landfills",
            "/check/carton",
        ]:
            link(path)
            shot(str(w) + "-" + (path[1:].replace("/", "-") or "home"))
        print("Width passed", w, flush=True)
    assert not problems, problems
    browser.close()
