"""Draw the figure in GERMANY.md as a standalone SVG."""
from html import escape

INK, GRAY, RED, BAND = "#111111", "#595959", "#d0021b", "#e4e4e4"
SHADES = {"Germany": "#333333", "other EU": "#8a8a8a", "outside the EU": "#cfcfcf"}
W, H = 760, 800
LEFT, RIGHT, TOP, BASE = 56, 580, 104, 470


def draw(result):
    years = list(result["years"])
    x = lambda i: LEFT + i * (RIGHT - LEFT) / (len(years) - 1)
    y = lambda v: BASE - v * (BASE - TOP)
    out = []

    def text(px, py, s, size=15, color=INK, anchor="start", weight=400):
        out.append(f'<text x="{px:.1f}" y="{py:.1f}" font-size="{size}" fill="{color}" '
                   f'text-anchor="{anchor}" font-weight="{weight}">{escape(s)}</text>')

    def series(key):
        return [(x(i), y(result["years"][k][key])) for i, k in enumerate(years)]

    def path(points):
        return "M" + " L".join(f"{a:.1f},{b:.1f}" for a, b in points)

    text(24, 36, "Germany counts the cartons it hands over", 23, weight=700)
    text(24, 62, "Percent of liquid carton weight used, 2014–2023", 15, GRAY)
    for v in (0, 0.2, 0.4, 0.6, 0.8, 1):
        out.append(f'<path d="M{LEFT},{y(v):.1f} H{RIGHT}" stroke="#d9d9d9"/>')
        text(LEFT - 8, y(v) + 5, f"{v:.0%}", 13, GRAY, "end")
    band = series("high") + series("low")[::-1]
    out.append(f'<path d="{path(band)} Z" fill="{BAND}"/>')
    out.append(f'<path d="{path(series("central"))}" fill="none" stroke="{GRAY}" '
               'stroke-width="2" stroke-dasharray="2 5" stroke-linecap="round"/>')
    for key, color in (("reported", INK), ("no-loss ceiling", RED)):
        points = series(key)
        out.append(f'<path d="{path(points)}" fill="none" stroke="{color}" '
                   'stroke-width="2.5" stroke-linejoin="round"/>')
        out.append(f'<circle cx="{points[-1][0]:.1f}" cy="{points[-1][1]:.1f}" r="5" '
                   f'fill="{color}" stroke="#fff" stroke-width="2"/>')
    for i, k in enumerate(years):
        text(x(i), BASE + 22, k if i % 3 == 0 else "", 13, GRAY, "middle")
    last = result["years"][years[-1]]
    side = RIGHT + 14
    text(side, y(last["reported"]) - 9, f'{last["reported"]:.0%} handed over', 15, weight=700)
    text(side, y(last["no-loss ceiling"]) + 11, f'{last["no-loss ceiling"]:.0%} ceiling', 15)
    text(side, y(last["no-loss ceiling"]) + 28, "known plants, no loss", 13, GRAY)
    text(side, y(last["central"]) + 5, f'{last["central"]:.0%} central case', 15)
    text(side, y(last["low"]) - 16, f'{last["low"]:.0%} to {last["high"]:.0%}', 15)
    text(side, y(last["low"]) + 1, "range with losses", 13, GRAY)

    text(24, 540, "A mill closed. The cartons went abroad.", 23, weight=700)
    text(24, 566, "Beverage cartons sent for recycling by country, thousand tonnes", 15, GRAY)
    scale = (W - 100) / 115
    for row, year in enumerate(("2023", "2024")):
        top, px = 612 + row * 66, 70
        text(24, top + 25, year, 15, weight=700)
        for name, tonnes in result["destinations"][year].items():
            width = tonnes * scale
            out.append(f'<rect x="{px:.1f}" y="{top}" width="{max(width - 2, 1):.1f}" '
                       f'height="38" fill="{SHADES[name]}"/>')
            if width > 40:
                ink = "#ffffff" if name == "Germany" else INK
                text(px + 9, top + 25, f"{tonnes:.0f}", 15, ink, weight=700)
            else:
                text(px + width + 5, top + 25, f"{tonnes:.0f}", 15, weight=700)
            px += width
    px = 70
    for name, color in SHADES.items():
        out.append(f'<rect x="{px}" y="742" width="14" height="14" fill="{color}"/>')
        text(px + 21, 754, name, 14)
        px += 130
    text(24, 784, "Sources: UBA, Destatis. Own calculation.", 12, GRAY)
    body = "\n".join(out)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" '
            f'height="{H}" font-family="Inter, Arial, sans-serif" role="img">\n'
            "<title>Reported carton recycling against a mass balance, and where cartons went</title>\n"
            f'<rect width="{W}" height="{H}" fill="#fff"/>\n{body}\n</svg>\n')
