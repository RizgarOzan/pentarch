import { Inbox, sign } from './workflow.ts';
import { writeFileSync } from 'node:fs';
const db=new Inbox(':memory:'), key='local-demo-only', now=1_000_000;
for (const event of [
  {id:'issue-41',source:'issue',title:'Investigate timeout',fault:'rate-limit'},
  {id:'ticket-17',source:'ticket',title:'Review duplicate report'},
  {id:'ticket-18',source:'ticket',title:'Invalid adapter payload',fault:'permanent'},
  {id:'issue-42',source:'issue',title:'Unapproved request'}
]) { const body=JSON.stringify(event); db.ingest(body,now,sign(body,now,key),key,now); }
for (const id of ['issue-41','ticket-17','ticket-18']) db.decide(id,true,now);
while (db.tick(now)) {} while (db.tick(now+1000)) {}
const data=db.snapshot(); db.close();
writeFileSync('demo-result.json',JSON.stringify(data,null,2)+'\n');
const esc=(v:unknown)=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const rows=data.runs.map(r=>`<tr><td>${esc(r.id)}</td><td>${esc(r.title)}</td><td><span class="${esc(r.state)}">${esc(r.state)}</span></td><td>${esc(r.attempts)}</td></tr>`).join('');
const logs=data.audit.map(r=>`<li><code>+${Number(r.at)-now} ms</code> <b>${esc(r.id)}</b> ${esc(r.action)}</li>`).join('');
writeFileSync('demo.html',`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Durable workflow fixture</title><style>*{box-sizing:border-box}body{margin:0;background:#f0f3f7;color:#162333;font:16px system-ui}main{max-width:960px;margin:40px auto;padding:0 24px}h1{font-size:32px;margin:8px 0}p{color:#526174}section{background:white;border:1px solid #dbe2ea;border-radius:12px;padding:24px;margin:20px 0}table{width:100%;border-collapse:collapse;text-align:left}td,th{padding:10px 8px;border-bottom:1px solid #e4e9ef}span{font-weight:700}.completed{color:#146c4a}.dead{color:#a32e2e}.pending{color:#825e08}li{margin:8px 0;line-height:1.4}code{display:inline-block;min-width:100px;color:#526174}</style><main><p> PENTARCH / INTEGRATION LAB</p><h1>Durable workflow replay</h1><p>Generated from a real local SQLite run using synthetic fixtures. No external tickets or production traffic.</p><section><h2>${data.runs.length} runs · ${data.tickets.length} committed tickets</h2><table><thead><tr><th>Event</th><th>Request</th><th>State</th><th>Attempts</th></tr></thead><tbody>${rows}</tbody></table></section><section><h2>Audit timeline</h2><ol>${logs}</ol></section></main></html>`);
console.log(JSON.stringify(data,null,2));
