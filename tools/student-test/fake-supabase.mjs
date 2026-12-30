// Fausse base Supabase, en mémoire, pour tester le cours en direct sans toucher aux vrais élèves.
export const FAKE_SUPABASE = `(() => {
  const db = { students: [{ id: "s1", name: "Alex" }], sessions: [{ id: "x1", code: "TEST", active: true, current: null }], joins: [], answers: [] };
  let onSession = null;
  window.__db = db;
  window.__prof = cur => { db.sessions[0] = { ...db.sessions[0], current: cur }; onSession && onSession({ new: db.sessions[0] }); };
  window.__fin = () => { db.sessions[0] = { ...db.sessions[0], active: false }; onSession && onSession({ new: db.sessions[0] }); };
  const from = t => { let rows = db[t].slice(), one = false; const q = {
    select: () => q, order: () => q, limit: () => q, eq: (k, v) => { rows = rows.filter(r => r[k] === v); return q; },
    insert: v => { rows = [].concat(v).map(x => { const r = { id: t + (db[t].length + 1), ...x }; db[t].push(r); return r; }); return q; },
    single: () => { one = true; return q; }, maybeSingle: () => { one = true; return q; },
    then: (ok, ko) => Promise.resolve({ data: one ? rows[0] || null : rows, error: null }).then(ok, ko) }; return q; };
  const channel = () => { const c = { on: (type, f, cb) => { if (type === "postgres_changes" && f.table === "sessions") onSession = cb; return c; }, subscribe: () => c, send: () => {} }; return c; };
  window.supabase = { createClient: () => ({ from, channel, removeChannel: () => {}, auth: { getSession: async () => ({ data: { session: null } }) } }) };
})();`;
