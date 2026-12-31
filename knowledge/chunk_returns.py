"""Run python knowledge/chunk_returns.py to rebuild the Returns walkthrough."""
from pathlib import Path
import json
import re

out = Path(__file__).resolve().parent
source = "policies/uk/02-returns.md"
path = out.parent / source
raw = path.read_text(encoding="utf-8")
lines = raw.splitlines()
title = lines[0].removeprefix("# ")
retailer, market, release, kind = lines[2].strip("*").split(" · ")
status, version = release.split()
starts = [i for i, line in enumerate(lines) if line.startswith("## ")]
known = re.findall(r"^## ([A-Z]{3}-\d{2}) · ", "\n".join(
    p.read_text(encoding="utf-8") for p in path.parent.glob("[0-9]*.md")), re.M)
chunks = []
rebuilt = [f"# {title}\n\n*{retailer} · {market} · {status} {version} · {kind}*"]
guide = ["# Returns policy · Chunk walkthrough",
    "[View the source](../"+source+") · [Inspect all JSON records](returns.json) · [See the splitter](chunk_returns.py)",
    "Each numbered heading starts a chunk. Its paragraphs stay together. The title and release information travel with every record. Word counts cover the body only. References are explicit mentions in the text."]
for pos, start in enumerate(starts, 1):
    stop = starts[pos] if pos < len(starts) else len(lines)
    section, heading = lines[start][3:].split(" · ", 1)
    body = "\n".join(lines[start+1:stop]).strip()
    refs = list(dict.fromkeys(re.findall(r"\b[A-Z]{3}-\d{2}\b", body)))
    assert body and known.count(section) == 1 and re.fullmatch(r"RET-\d{2}", section)
    assert all(known.count(ref) == 1 for ref in refs)
    end = start + 2 + len(body.splitlines())
    record = {
        "id": f"alder-row-uk-{section}-v{version}",
        "metadata": {
            "section_id": section, "section_title": heading, "position": pos,
            "document": title, "retailer": retailer, "market": market,
            "status": status, "version": version, "type": kind, "language": "en-GB",
            "source": source, "start_line": start+1, "end_line": end,
            "word_count": len(body.split()), "references": refs
        }
    }
    chunks.append({**record,"text":body})
    part = f"## {section} · {heading}\n\n{body}"
    assert part == "\n".join(lines[start:end])
    rebuilt.append(part)
    guide.extend([f"## {section} · {heading}",
        f"[Source lines {start+1}–{end}](../{source}#L{start+1}-L{end}) · {len(body.split())} words",
        "\n".join("> "+line for line in body.splitlines()),
        "~~~json\n"+json.dumps(record,indent=2,ensure_ascii=False)+"\n~~~"])
    print(section, len(body.split()), refs)
assert chunks and "\n\n".join(rebuilt)+"\n" == raw
(out/"returns.json").write_text(json.dumps(chunks,indent=2,ensure_ascii=False)+"\n", encoding="utf-8")
(out/"README.md").write_text("\n\n".join(guide)+"\n",encoding="utf-8")
