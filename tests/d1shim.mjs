// A stand-in for a Cloudflare D1 binding that runs real SQLite (node:sqlite), so the SQL in the worker is genuinely executed.
import { DatabaseSync } from 'node:sqlite';
export function mkD1() {
  const raw = new DatabaseSync(':memory:'); let fail = false, writes = 0;
  const prepare = sql => { let a = []; const st = {
    bind(...x) { a = x; return st; },
    async run() { if (fail) throw new Error('D1 down'); const r = raw.prepare(sql).run(...a); if (r.changes && !/^CREATE/.test(sql)) writes += r.changes; return { meta: { changes: r.changes } }; },
    async all() { if (fail) throw new Error('D1 down'); return { results: raw.prepare(sql).all(...a).map(o => ({ ...o })) }; } }; return st; };
  return { prepare, async batch(sts) { if (fail) throw new Error('D1 down'); const o = []; for (const s of sts) o.push(await s.run()); return o; },
    raw, q: (sql, ...a) => raw.prepare(sql).all(...a).map(o => ({ ...o })), setFail(v) { fail = v; }, get writes() { return writes; } };
}
