"""From this folder run python run.py. Reuses successful results."""
from pathlib import Path
import subprocess,json,time
cases=[line.split('\t') for line in Path('cases.tsv').read_text().splitlines()]
db={r['id']:r for r in json.loads(Path('../../knowledge/uk.json').read_text())}
file=Path('results.json')
rows=json.loads(file.read_text()) if file.exists() else []
assert [(x['target'],x['lang'],x['q']) for x in rows]==list(map(tuple,cases[:len(rows)]))
for target,lang,q in cases[len(rows):]:
 for attempt in range(2):
  raw=subprocess.check_output(['curl','-sS','--max-time','30','-H','Origin: https://saurabhbhandari0811.github.io','-H','Content-Type: application/json','-d',json.dumps({'q':q},ensure_ascii=False),Path('../../worker-url.txt').read_text().strip()+'/retrieve'])
  res=json.loads(raw)
  if 'minute' in res.get('error','') and not attempt:
   print("Waiting for next minute")
   time.sleep(62-time.time()%60)
   continue
  break
 assert res.get('reranker'),str(res)[:100]
 hits=res['hits']
 assert len(set(h['id'] for h in hits))==5
 for k in ['rank','modelRank','newRank']:assert sorted(h[k] for h in hits)==[1,2,3,4,5]
 for h in hits:
  assert h.pop('text')==db[h['id']]['text']
 rows.append(dict(target=target,lang=lang,q=q,**res))
 file.write_text(json.dumps(rows,indent=2,ensure_ascii=False)+'\n')
 print(target,[(h['id'],h['rank'],h['modelRank'],h['newRank']) for h in hits])
