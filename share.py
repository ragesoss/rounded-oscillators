"""Refresh the live notes or bundle the essay for offline reading. Requires Pandoc and all three tracks."""

import base64
import mimetypes
from pathlib import Path
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parent


def data(name):
    mime = {"perplexity-waltz.mscz": "application/octet-stream",
            "LICENSE": "text/plain", "check.py": "text/plain"}.get(name)
    mime = mime or mimetypes.guess_type(name)[0] or "application/octet-stream"
    payload = base64.b64encode((ROOT / name).read_bytes()).decode("ascii")
    return f"data:{mime};base64,{payload}"


def page():
    doc = (ROOT / "index.html").read_text()
    notes = subprocess.check_output(
        ["pandoc", "-f", "markdown+tex_math_dollars", "-t", "html5",
         "--math-method=mathml", "--syntax-highlighting=none", "NOTES.md"],
        cwd=ROOT, text=True,
    ).replace("README.md#what-comes-after-four-pluses", "#play")
    start, end = "<!-- NOTES -->", "<!-- END NOTES -->"
    before, middle = doc.split(start)
    _, after = middle.split(end)
    return before + start + "\n" + notes.rstrip() + "\n" + end + after


def bundle():
    doc = page()
    css = (ROOT / "web/style.css").read_text()
    doc = doc.replace('<link rel="stylesheet" href="web/style.css">', f"<style>{css}</style>")
    for source in re.findall(r'<script src="(web/[^"]+)"></script>', doc):
        code = (ROOT / source).read_text()
        doc = doc.replace(f'<script src="{source}"></script>', f"<script>{code}</script>")
    doc = re.sub(r'src="(web/[^"]+|waltz.svg)"',
                 lambda m: f'src="{data(m[1])}"', doc)
    return re.sub(r'href="(check.py|LICENSE|perplexity-waltz\.(?:pdf|mscz))"(?: download)?',
                  lambda m: f'download="{m[1]}" href="{data(m[1])}"', doc)


if __name__ == "__main__":
    if sys.argv[1:] == ["--refresh-notes"]:
        (ROOT / "index.html").write_text(page(), encoding="utf-8")
        raise SystemExit(0)
    if len(sys.argv) != 2 or Path(sys.argv[1]).suffix.lower() != ".html":
        raise SystemExit("Usage: python3 share.py --refresh-notes | ../rounded-oscillators.html")
    target = Path(sys.argv[1])
    if target.resolve() == ROOT / "index.html":
        raise SystemExit("Choose an output other than the source page.")
    target.write_text(bundle(), encoding="utf-8")
    print(f"{target} ({target.stat().st_size:,} bytes, includes all three tracks)")
