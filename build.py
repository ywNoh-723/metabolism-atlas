"""Build the app from its sources.

  python build.py

Writes:
  index.html                 PWA entry (loads styles.css, data.js, app.js; registers sw.js)
  ../metabolism-atlas.html   single-file version for the claude.ai artifact (everything inlined, no service worker)
  icons/*.png                app icons (generated with Pillow)
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TITLE = "대사 경로 아틀라스"
FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com">\n'
         '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500'
         '&family=IBM+Plex+Sans+KR:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap">')


def read(name):
    return (ROOT / name).read_text(encoding="utf-8")


def build_pwa(body):
    html = f"""<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{TITLE}</title>
<meta name="description" content="생화학2 Ch.22–26 대사 경로를 효소·기질·산물·조절자 단위로 학습하는 앱">
<meta name="theme-color" content="#0c6a70">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="대사 아틀라스">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" sizes="192x192" href="icons/icon-192.png">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
{FONTS}
<link rel="stylesheet" href="styles.css">
<style>:root{{padding-top:env(safe-area-inset-top,0px)}}body{{margin:0}}[hidden]{{display:none!important}}</style>
</head>
<body>
{body}
<script src="data.js"></script>
<script src="app.js"></script>
<script src="overview.js"></script>
<script src="drugs.js"></script>
<script>
if ("serviceWorker" in navigator && location.protocol !== "file:") {{
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {{}}));
}}
</script>
</body>
</html>
"""
    (ROOT / "index.html").write_text(html, encoding="utf-8")


def build_artifact(body):
    page = (f"<!DOCTYPE html>\n<html lang=\"ko\">\n<head>\n<meta charset=\"utf-8\">\n"
            f"<meta name=\"viewport\" content=\"width=device-width,initial-scale=1,viewport-fit=cover\">\n"
            f"<title>{TITLE}</title>\n{FONTS}\n"
            f"<style>:root{{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}}body{{margin:0}}[hidden]{{display:none!important}}</style>\n"
            f"<style>\n{read('styles.css')}\n</style>\n</head>\n<body>\n{body}\n"
            f"<script>\n{read('data.js')}\n{read('app.js')}\n{read('overview.js')}\n{read('drugs.js')}\n</script>\n</body>\n</html>\n")
    (ROOT.parent / "metabolism-atlas.html").write_text(page, encoding="utf-8")


def build_icons():
    from PIL import Image, ImageDraw
    teal, paper, rose = (12, 106, 112), (251, 252, 252), (243, 217, 211)

    def draw(size, pad):
        s = 4  # supersample
        S = size * s
        im = Image.new("RGB", (S, S), teal)
        d = ImageDraw.Draw(im)
        inner = S - 2 * pad * s
        ox = pad * s
        cx = ox + inner * 0.42
        r = inner * 0.095
        ys = [ox + inner * f for f in (0.18, 0.50, 0.82)]
        lw = max(2, int(inner * 0.035))
        for a, b in zip(ys, ys[1:]):  # reaction arrows
            d.line([(cx, a + r), (cx, b - r * 1.6)], fill=paper, width=lw)
            ah = inner * 0.05
            d.polygon([(cx - ah, b - r * 1.6 - ah * 0.2), (cx + ah, b - r * 1.6 - ah * 0.2), (cx, b - r * 1.05)], fill=paper)
        for i, y in enumerate(ys):  # molecules
            d.ellipse([cx - r, y - r, cx + r, y + r], fill=paper if i != 1 else rose)
        for a, b in zip(ys, ys[1:]):  # enzyme pills
            m = (a + b) / 2
            w, hh = inner * 0.30, inner * 0.085
            x0 = cx + inner * 0.07
            d.rounded_rectangle([x0, m - hh / 2, x0 + w, m + hh / 2], radius=hh / 2, outline=paper, width=lw)
        return im.resize((size, size), Image.LANCZOS)

    out = ROOT / "icons"
    out.mkdir(exist_ok=True)
    draw(192, 14).save(out / "icon-192.png")
    draw(512, 38).save(out / "icon-512.png")
    draw(512, 92).save(out / "icon-maskable-512.png")  # content inside the 80% safe zone
    draw(180, 14).save(out / "apple-touch-icon.png")


if __name__ == "__main__":
    body = read("body.html")
    build_pwa(body)
    build_artifact(body)
    build_icons()
    print("built index.html, ../metabolism-atlas.html, icons/")
