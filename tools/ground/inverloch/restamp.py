"""After a change to town.json that leaves its streets, houses and buildings alone (its trees, or standFix), say so: the kerbs' plan is still for this file, and
app.html asks for both by their new versions. It stops if they have changed (run tools/inverloch/kerbs.py then).

  python3 tools/ground/inverloch/restamp.py <git ref town.json was last planned at>
"""
import hashlib, json, re, subprocess, sys
from pathlib import Path
R = Path(__file__).resolve().parents[3]; sha = lambda b: hashlib.sha256(b).hexdigest()[:8]
T, P, A = R / 'town3d/town.json', R / 'town3d/inverloch-kerbs-plan.json', R / 'app.html'; was = subprocess.check_output(['git', 'show', f'{sys.argv[1]}:town3d/town.json'], cwd=R)
new, old = json.loads(T.read_bytes()), json.loads(was); assert all(new[k] == old[k] for k in ('roads', 'names', 'houses', 'buildings', 'meta')), 'the streets, houses or buildings have changed: run tools/inverloch/kerbs.py'
plan = P.read_text(); assert f'"town":"{sha(was)}"' in plan, 'the plan was not made for that town.json'
a = A.read_text(encoding='utf8'); v0 = sha(plan.encode()); plan = plan.replace(f'"town":"{sha(was)}"', f'"town":"{sha(T.read_bytes())}"', 1); P.write_text(plan)
for x, y in ((f'town.json?v={sha(was)}', f'town.json?v={sha(T.read_bytes())}'), (f'inverloch-kerbs-plan.json?v={v0}', f'inverloch-kerbs-plan.json?v={sha(plan.encode())}')): assert a.count(x) == 1, x; a = a.replace(x, y)
A.write_text(a, encoding='utf8'); print('town.json', sha(T.read_bytes()), 'plan', sha(plan.encode()))
