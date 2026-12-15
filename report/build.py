"""活動報告書をビルドする。

使い方:
    python3 report/build.py report/issues/2026-autumn            # HTML と PDF
    python3 report/build.py report/issues/2026-autumn --preview  # さらにページ画像も

号フォルダには issue.json と photos/ を置く。写真のパスは号フォルダからの相対パス。
出力: <号フォルダ>/out/report.html, report.pdf（, preview-N.png）
"""
import json
import subprocess
import sys
from pathlib import Path

from jinja2 import Environment, FileSystemLoader, StrictUndefined

HERE = Path(__file__).resolve().parent

PDF_JS = r"""
const { chromium } = require('playwright');
(async () => {
  const [html, pdf] = process.argv.slice(1);
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('file://' + html, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.pdf({ path: pdf, format: 'A4', printBackground: true, preferCSSPageSize: true });
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
"""


def build(issue_dir: Path, preview: bool) -> Path:
    data = json.loads((issue_dir / "issue.json").read_text(encoding="utf-8"))
    out = issue_dir / "out"
    out.mkdir(exist_ok=True)

    # 写真パスを out/ から見た相対パスに直し、無いファイルは「写真待ち」にする
    def fix(node):
        if isinstance(node, dict):
            for k, v in node.items():
                if isinstance(v, str) and (k in ("photo", "photo2", "hero", "src", "img")):
                    f = issue_dir / v
                    node[k] = "../" + v if v and f.is_file() else ""
                else:
                    fix(v)
        elif isinstance(node, list):
            for v in node:
                fix(v)
    fix(data)

    # イラスト: {"枠名": "k01" または ["k01", "h03"]} → illust/<名前>.png（無いものは除外）
    def ill(v):
        names = v if isinstance(v, list) else [v]
        return ["../illust/%s.png" % n for n in names if (issue_dir / "illust" / ("%s.png" % n)).is_file()]
    data["illust"] = {k: ill(v) for k, v in data.get("illust", {}).items()}
    for a in data.get("teams", []):
        if a.get("illust"):
            a["illust"] = ill(a["illust"])

    env = Environment(loader=FileSystemLoader(HERE), autoescape=True, undefined=StrictUndefined)
    html = env.get_template("template.html.j2").render(**{"album": None, "memorial": None, **data})
    html_path = out / "report.html"
    html_path.write_text(html, encoding="utf-8")

    pdf_path = out / "report.pdf"
    subprocess.run(["node", "-e", PDF_JS, str(html_path), str(pdf_path)], check=True)
    if preview:
        subprocess.run(["pdftoppm", "-png", "-r", "60", str(pdf_path), str(out / "preview")], check=True)
    return pdf_path


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    print(build(Path(sys.argv[1]).resolve(), "--preview" in sys.argv))
