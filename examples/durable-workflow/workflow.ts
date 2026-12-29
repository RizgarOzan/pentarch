import { createHmac, createHash, timingSafeEqual } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

// Local, synthetic adapters only. No real external write is performed.
type Event = { id: string; source: 'issue' | 'ticket'; title: string; fault?: 'rate-limit' | 'permanent' };
type Run = { id: string; digest: string; source: string; title: string; fault: string | null; state: string; attempts: number; next_at: number };
export function sign(body: string, timestamp: number, secret: string) {
  return createHmac('sha256', secret).update(`${timestamp}.${body}`).digest('hex');
}
function parse(body: string): Event {
  const e = JSON.parse(body) as Event;
  if (!e || typeof e !== 'object' || Array.isArray(e) ||
      typeof e.id !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(e.id) ||
      !['issue', 'ticket'].includes(e.source) || typeof e.title !== 'string' ||
      !e.title.trim() || e.title.length > 200 ||
      (e.fault !== undefined && !['rate-limit', 'permanent'].includes(e.fault)) ||
      Object.keys(e).some(k => !['id', 'source', 'title', 'fault'].includes(k))) {
    throw new Error('invalid event');
  }
  return e;
}
export class Inbox {
  db: DatabaseSync;
  constructor(path: string) {
    this.db = new DatabaseSync(path);
    this.db.exec(`PRAGMA busy_timeout=5000; PRAGMA foreign_keys=ON;
      CREATE TABLE IF NOT EXISTS runs(id TEXT PRIMARY KEY, digest TEXT NOT NULL,
        source TEXT NOT NULL, title TEXT NOT NULL, fault TEXT, state TEXT NOT NULL,
        attempts INTEGER NOT NULL DEFAULT 0, next_at INTEGER NOT NULL DEFAULT 0);
      CREATE TABLE IF NOT EXISTS tickets(id TEXT PRIMARY KEY REFERENCES runs(id), title TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS audit(seq INTEGER PRIMARY KEY, id TEXT NOT NULL REFERENCES runs(id),
        action TEXT NOT NULL, at INTEGER NOT NULL);`);
  }
  close() { this.db.close(); }
  tx<T>(fn: () => T): T {
    this.db.exec('BEGIN IMMEDIATE');
    try { const result = fn(); this.db.exec('COMMIT'); return result; }
    catch (e) { this.db.exec('ROLLBACK'); throw e; }
  }
  log(id: string, action: string, now: number) {
    this.db.prepare('INSERT INTO audit(id,action,at) VALUES (?,?,?)').run(id, action, now);
  }
  get(id: string) { return this.db.prepare('SELECT * FROM runs WHERE id=?').get(id) as Run | undefined; }
  ingest(body: string, timestamp: number, signature: string, secret: string, now: number) {
    if (!secret || Buffer.byteLength(body) > 4096 || !Number.isSafeInteger(timestamp) ||
        !Number.isSafeInteger(now) || Math.abs(now - timestamp) > 300_000 ||
        !/^[a-f0-9]{64}$/.test(signature) ||
        !timingSafeEqual(Buffer.from(signature, 'hex'), Buffer.from(sign(body, timestamp, secret), 'hex'))) {
      throw new Error('invalid signature, size or timestamp');
    }
    const e = parse(body), digest = createHash('sha256').update(body).digest('hex');
    return this.tx(() => {
      const old = this.get(e.id);
      if (old) {
        if (old.digest !== digest) throw new Error('event id conflict');
        return old.state;
      }
      this.db.prepare('INSERT INTO runs(id,digest,source,title,fault,state) VALUES (?,?,?,?,?,?)')
        .run(e.id,digest,e.source,e.title,e.fault ?? null,'pending');
      this.log(e.id,'received',now);
      return 'pending';
    });
  }
  // Only a trusted local reviewer may call this method; it is not an auth system.
  decide(id: string, approve: boolean, now: number) {
    return this.tx(() => {
      const run = this.get(id);
      if (!run || run.state !== 'pending') throw new Error('not pending');
      const state = approve ? 'queued' : 'rejected';
      this.db.prepare('UPDATE runs SET state=?,next_at=? WHERE id=?').run(state, now, id);
      this.log(id, approve ? 'approved' : 'rejected', now);
      return state;
    });
  }
  tick(now: number, beforeCommit?: () => void) {
    return this.tx(() => {
      const run = this.db.prepare("SELECT * FROM runs WHERE state IN ('queued','retry') AND next_at<=? ORDER BY next_at,id LIMIT 1").get(now) as Run | undefined;
      if (!run) return null;
      const attempts = run.attempts + 1;
      let state: string, next = now, action: string;
      if (run.fault === 'permanent') { state='dead'; action='dead: invalid fixture'; }
      else if (run.fault === 'rate-limit' && attempts === 1) { state='retry'; next=now+1000; action='retry: 429'; }
      else {
        // Fixture ticket write and state update are atomic in one database.
        // A real external API would require an idempotency key/outbox contract.
        this.db.prepare('INSERT INTO tickets(id,title) VALUES (?,?)').run(run.id,run.title);
        state='completed'; action='ticket created';
      }
      this.db.prepare('UPDATE runs SET state=?,attempts=?,next_at=? WHERE id=?').run(state,attempts,next,run.id);
      this.log(run.id,action,now);
      beforeCommit?.();
      return { id: run.id, state, attempts };
    });
  }
  snapshot() {
    return { runs: this.db.prepare('SELECT id,source,title,state,attempts,next_at FROM runs ORDER BY id').all(),
      tickets: this.db.prepare('SELECT * FROM tickets ORDER BY id').all(),
      audit: this.db.prepare('SELECT * FROM audit ORDER BY seq').all() };
  }
}
