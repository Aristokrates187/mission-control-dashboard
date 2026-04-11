#!/usr/bin/env python3
from pathlib import Path
from datetime import datetime
import re

ROOT = Path('/home/aristokrates/workspace')
LOGS = ROOT / 'logs'
OUT = ROOT / 'dashboard' / 'index.html'

text = (LOGS / 'task-log.md').read_text() if (LOGS / 'task-log.md').exists() else ''
lines = [l.strip() for l in text.splitlines() if l.strip()]

# robust keyword counting (works even if logformat is mixed)
count_done = sum(1 for l in lines if re.search(r'\bdone\b', l, re.I))
count_failed = sum(1 for l in lines if re.search(r'\bfailed\b', l, re.I))
count_in_progress = sum(1 for l in lines if re.search(r'in_progress|i gang', l, re.I))
count_review = sum(1 for l in lines if re.search(r'\breview\b', l, re.I))

# practical project-progress proxy
completed = max(count_done, 0)
blocked = max(count_failed, 0)
active = max(count_in_progress + count_review, 0)
progress_pct = min(100, 20 if completed == 0 else min(85, 20 + completed * 5))

goal_paid = 20
current_paid = 0

def bar(p):
    p = max(0, min(100, p))
    return f"<div class='bar'><span style='width:{p}%'></span></div>"

html = f"""<!doctype html>
<html lang='da'>
<head>
<meta charset='utf-8'/>
<meta name='viewport' content='width=device-width,initial-scale=1'/>
<title>Mission Control</title>
<style>
:root {{ --bg:#0b1220; --card:#111827; --line:#1f2937; --text:#e5e7eb; --muted:#94a3b8; --ok:#22c55e; --warn:#f59e0b; --bad:#ef4444; --blue:#3b82f6; }}
* {{ box-sizing:border-box }}
body {{ margin:0; background:var(--bg); color:var(--text); font-family:Inter,system-ui,Arial,sans-serif; padding:14px; }}
.wrap {{ max-width:860px; margin:0 auto; }}
h1 {{ margin:0 0 4px; font-size:28px; }}
.small {{ color:var(--muted); font-size:13px; }}
.grid {{ display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; margin-top:12px; }}
@media (max-width:640px) {{ .grid {{ grid-template-columns:1fr; }} }}
.card {{ background:var(--card); border:1px solid var(--line); border-radius:14px; padding:12px; }}
.kpi {{ font-size:28px; font-weight:800; line-height:1; margin-top:4px; }}
.label {{ color:var(--muted); font-size:13px; }}
.ok {{ color:var(--ok); }} .warn{{color:var(--warn)}} .bad{{color:var(--bad)}}
.bar {{ height:10px; background:#0f172a; border:1px solid var(--line); border-radius:999px; overflow:hidden; margin-top:8px; }}
.bar span {{ display:block; height:100%; background:linear-gradient(90deg,var(--blue),#60a5fa); }}
ul {{ margin:8px 0 0 18px; padding:0; }}
li {{ margin:6px 0; }}
.tag {{ display:inline-block; padding:3px 8px; border-radius:999px; border:1px solid var(--line); color:var(--muted); font-size:12px; margin-right:6px; }}
hr {{ border:none; border-top:1px solid var(--line); margin:10px 0; }}
</style>
</head>
<body>
<div class='wrap'>
  <h1>Mission Control</h1>
  <div class='small'>Opdateret: {datetime.now().strftime('%Y-%m-%d %H:%M')}</div>

  <div class='card' style='margin-top:12px;'>
    <div class='label'>Overordnet fremdrift på opgaven</div>
    <div class='kpi'>{progress_pct}%</div>
    {bar(progress_pct)}
    <div class='small' style='margin-top:8px;'>Vi er i eksekveringsfasen: leads + outreach + mødebooking.</div>
  </div>

  <div class='grid'>
    <div class='card'><div class='label'>Done</div><div class='kpi ok'>{completed}</div></div>
    <div class='card'><div class='label'>Aktive nu</div><div class='kpi warn'>{active}</div></div>
    <div class='card'><div class='label'>Fejlede</div><div class='kpi bad'>{blocked}</div></div>
    <div class='card'><div class='label'>Betalende skoler</div><div class='kpi'>{current_paid}/{goal_paid}</div></div>
  </div>

  <div class='card' style='margin-top:10px;'>
    <div class='label'>Næste 3 konkrete handlinger</div>
    <ul>
      <li>Send første batch outreach til top-20 gymnasier.</li>
      <li>Book minimum 3 møder i kalenderen.</li>
      <li>Kør opfølgning efter 4-5 dage på alle uden svar.</li>
    </ul>
  </div>

  <div class='card' style='margin-top:10px;'>
    <div class='label'>Status nu</div>
    <div style='margin-top:8px;'>
      <span class='tag'>Mål: 20 skoler i 2026</span>
      <span class='tag'>Fokus: Salg/outreach</span>
      <span class='tag'>Kanal: #general</span>
    </div>
    <hr/>
    <div class='small'>Hvis noget går galt, får du kun fejl/blokeringer. Ingen støj.</div>
  </div>
</div>
</body>
</html>
"""

OUT.write_text(html)
print(OUT)
