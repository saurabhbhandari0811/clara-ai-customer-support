"""Generate one record per numbered UK policy section."""
import json, re
from pathlib import Path

root = Path(__file__).resolve().parent.parent
rows = []
for path in sorted((root/"policies/uk").glob("[0-9]*.md")):
    header, *sections = path.read_text().strip().split("\n## ")
    document = header.splitlines()[0][2:]
    assert "Draft 1.0" in header
    for section in sections:
        title, body = section.split("\n",1)
        code, topic = title.split(" · ",1)
        assert re.fullmatch(r"[A-Z]{3}-\d{2}",code)
        rows.append(dict(id=code,document=document,topic=topic,text=body.strip(),
                         source=path.relative_to(root).as_posix(),market="UK",version="1.0",status="draft"))
assert len(set(r["id"] for r in rows))==len(rows)==39
assert all(len(json.dumps(r).encode())<8192 for r in rows)
(root/"knowledge/uk.json").write_text(json.dumps(rows,ensure_ascii=False,indent=2)+"\n")
