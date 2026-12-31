"""Check stored scores and rebuild the evaluation without any network calls."""
import json,math
from pathlib import Path
rows=json.loads(Path("results.json").read_text())
assert len(rows)==10 and len({r['target'][:3] for r in rows})==8
methods={'Vectorize':'rank','BGE':'modelRank','Hybrid':'newRank'}
report=['# Clara AI · UK policy retrieval evaluation','Ten new questions against the [UK draft policies](../../policies/uk) at commit 7b51e4f. The six English and four Hindi questions each have one preselected target. Results measure retrieval only.','[Questions and targets](cases.tsv) · [All scores](results.json) · [Ranking logic](../../worker/retrieve.mjs)','## Results','| Method | English first | Hindi first | Top 1 | Top 3 | MRR@5 |\n|---|---|---|---|---|---|']
for row in rows:
 hits=row['hits']
 for h in hits:
  assert math.isclose(h['fusion'],1/(5+h['rank'])+1/(5+h['modelRank'])+.05*h['subjectMatch'])
 for method,field in methods.items():
  score={'rank':'score','modelRank':'relevance','newRank':'fusion'}[field]
  assert [x[field] for x in sorted(hits,key=lambda x:(-x[score],x['modelRank'] if field=='newRank' else x['rank']))]==list(range(1,6))
for name,k in methods.items():
 ranks=[next((h[k] for h in r['hits'] if h['id']==r['target']),math.inf) for r in rows]
 first=lambda lang:sum(n==1 and r['lang']==lang for r,n in zip(rows,ranks))
 report[-1]+=f"\n| {name} | {first('en')}/6 | {first('hi')}/4 | {ranks.count(1)}/10 | {sum(n<=3 for n in ranks)}/10 | {sum(1/n for n in ranks)/10:.3f} |"
print(report[-1])
report+=['MRR@5 averages the reciprocal rank of each target, scoring zero if absent. All methods saw the same five candidates per question. BGE demoted the shipping price rule on question 1. Vectorize favoured a dispatch cancellation clause on question 2. Hybrid recovered both. The title bonus is English-only.','## All ranks','Each column lists positions 1 to 5. Bold marks the expected section.']
for i,r in enumerate(rows,1):
 report.extend([f"### {i} · {r['q']}",f"Target **{r['target']}** · {r['lang']}","| Rank | Vectorize | BGE | Hybrid |\n|---|---|---|---|"])
 for n in range(1,6):
  ids=[next(h['id'] for h in r['hits'] if h[k]==n) for k in methods.values()]
  report[-1]+=f"\n| {n} | "+" | ".join('**'+v+'**' if v==r['target'] else v for v in ids)+" |"
report+=['## Reproduction','From this directory run `python report.py` to recompute the report. For a fresh live evaluation, use a separate checkout, rename results.json and run `python run.py` followed by `python report.py`. A fresh run uses ten lab searches and the currently deployed models.']
Path('README.md').write_text('\n\n'.join(report)+'\n')
