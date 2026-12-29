import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Inbox, sign } from './workflow.ts';
const now=1000000, secret='synthetic-test-key';
const event=(id='a',fault?: string,source='issue') => JSON.stringify({id,source,title:'Fixture task',fault});
const send=(db: Inbox, body=event(), ts=now) => db.ingest(body,ts,sign(body,ts,secret),secret,now);
function fixture(fn:(db: Inbox,path: string)=>void) {
  const dir=mkdtempSync(join(tmpdir(),'workflow-')), path=join(dir,'test.sqlite');
  const db=new Inbox(path);
  try { fn(db,path); } finally { db.close(); rmSync(dir,{recursive:true,force:true}); }
}
test('valid signature, duplicate, conflicting body',()=>fixture(db=>{
  assert.equal(send(db),'pending'); assert.equal(send(db),'pending');
  assert.throws(()=>send(db,event('a','permanent')),/conflict/);
  assert.equal(db.snapshot().runs.length,1); assert.equal(db.snapshot().audit.length,1);
}));
test('tampered signature and expired timestamp rejected',()=>fixture(db=>{
  assert.throws(()=>db.ingest(event(),now,'0'.repeat(64),secret,now),/signature/);
  assert.throws(()=>send(db,event(),now-300001),/timestamp/);
  assert.equal(db.snapshot().runs.length,0);
}));
test('schema validation refuses unsupported or oversized fields',()=>fixture(db=>{
  assert.throws(()=>send(db,event('a',undefined,'other')),/invalid event/);
  assert.throws(()=>send(db,JSON.stringify({id:'a',source:'issue',title:'x'.repeat(201)})),/invalid event/);
}));
test('pending and rejected runs never create tickets',()=>fixture(db=>{
  send(db); assert.equal(db.tick(now),null); db.decide('a',false,now);
  assert.equal(db.tick(now),null); assert.throws(()=>db.decide('a',true,now),/not pending/);
  assert.equal(db.snapshot().tickets.length,0);
}));
test('rate limit persists across restart; retry cannot run early',()=>fixture((db,path)=>{
  send(db,event('a','rate-limit')); db.decide('a',true,now);
  assert.equal(db.tick(now)?.state,'retry');
  const restarted=new Inbox(path);
  try { assert.equal(restarted.tick(now+999),null); assert.equal(restarted.tick(now+1000)?.state,'completed');
    assert.equal(restarted.tick(now+1000),null); assert.equal(restarted.snapshot().tickets.length,1);
  } finally { restarted.close(); }
}));
test('failed commit rolls back ticket, attempt and trace together',()=>fixture((db,path)=>{
  send(db); db.decide('a',true,now);
  assert.throws(()=>db.tick(now,()=>{throw new Error('injected crash');}),/injected/);
  assert.equal(db.get('a')?.attempts,0); assert.equal(db.snapshot().tickets.length,0);
  const restarted=new Inbox(path);
  try { assert.equal(restarted.tick(now)?.state,'completed'); assert.equal(restarted.snapshot().tickets.length,1); }
  finally { restarted.close(); }
}));
test('permanent failure dead letters; other fixture source completes',()=>fixture(db=>{
  send(db,event('a','permanent')); send(db,event('b',undefined,'ticket'));
  db.decide('a',true,now); db.decide('b',true,now);
  assert.equal(db.tick(now)?.state,'dead'); assert.equal(db.tick(now)?.state,'completed');
  assert.equal(db.snapshot().tickets.length,1); assert.equal(db.snapshot().tickets[0].id,'b');
}));
test('approval replay and duplicate delivery after completion are harmless',()=>fixture(db=>{
  send(db); db.decide('a',true,now); db.tick(now);
  assert.throws(()=>db.decide('a',true,now),/not pending/); assert.equal(send(db),'completed');
  assert.equal(db.tick(now),null); assert.equal(db.snapshot().tickets.length,1);
}));
