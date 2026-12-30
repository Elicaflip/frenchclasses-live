// Lit les leçons (app.html, data.js, expr.js, i18n.js) et vérifie que tout ce qu'un élève doit comprendre a son anglais et son espagnol.
import fs from "node:fs";
import path from "node:path";

export function loadData(root) {
  const read = f => fs.existsSync(path.join(root, f)) ? fs.readFileSync(path.join(root, f), "utf8") : "";
  const html = read("app.html"), cut = (a, b) => html.slice(html.indexOf(a), html.indexOf(b));
  const live = new Function(read("data.js") + "\n" + read("expr.js") + "\n;return {BANKS,XL,TRAPS,EXPR}")();
  const niv = new Function(read("data.js") + "\n" + read("i18n.js") + "\n" + read("niveau.js") + "\n;return {q:NIV_BANK.q,xl:XL.niveau,ui:UI}")();
  const i18n = read("i18n.js") ? new Function(read("i18n.js") + "\n;return {UI,QT,QH,FT,XT,PT,qAsk,setLang:l=>{uiLang=l}}")() : null;
  const script = html.slice(html.indexOf("const T=["), html.indexOf("const $=s=>"));
  const app = new Function("lang", "document", "st", "esc", "sayBtn", script + "\n;return {T,LV,PARLE,ARGOT,M,PG,TRAPS,EXPR,XL,XCAT}")("en", { addEventListener() {} }, {}, String, () => "");
  const fr = [], en = [], es = [];
  for (const b of live.BANKS) b.q.forEach((q, i) => { const x = live.XL[b.id]?.[i]; fr.push(q[0], q[3], ...q[1]); if (x) { if (x[0] && x[0] !== q[0]) { en.push(x[0]); es.push(x[3]); } en.push(x[2], ...(x[1] || [])); es.push(x[5], ...(x[4] || [])); } });
  for (const t of app.T) { for (const p of t.ph) { fr.push(p[0]); en.push(p[1]); es.push(p[2]); } fr.push(...t.pi, ...t.ro, t.d, t.t); }
  for (const c of app.M) { fr.push(c[0], c[1]); for (const w of c[2]) { fr.push(w[0]); en.push(w[1]); es.push(w[2]); } }
  for (const e of app.EXPR) { fr.push(...e[4], e[5], e[1]); en.push(e[6]); es.push(e[7]); }
  if (i18n) for (const v of [...i18n.PT.flat(), ...i18n.XT.flatMap(x => [...x[0].map((e, n) => [e, x[2][n]]), [x[1], x[3]]])]) { en.push(v[0]); es.push(v[1]); }
  if (i18n) for (const [k, v] of Object.entries(i18n.UI)) { fr.push(k); en.push(v[0]); es.push(v[1]); }
  // Les mots français cités « … » dans une explication anglaise ne doivent pas tromper le détecteur
  const clean = a => a.filter(Boolean).map(s => s.replace(/«[^»]*»/g, " "));
  const ui = new Set([...app.M.flatMap(c => [c[0], c[1]]), ...app.PG.map(c => c[0]), ...Object.values(app.XCAT), ...app.LV.flatMap(l => [l.t, l.d]), app.PARLE.t, app.ARGOT.t].filter(Boolean));
  for (const src of [html, read("index.html"), read("common.js")]) for (const m of src.matchAll(/\bL\((?:"([^"]+)"|'([^']+)')\)/g)) ui.add(m[1] || m[2]);
  for (const src of [read("niveau.html"), read("niveau.js")]) for (const m of src.matchAll(/\bL\("([^"]+)"\)/g)) if (!niv.ui[m[1]]) niv.missing = [...(niv.missing || []), m[1]];
  return { ...live, app, i18n, niv, ui, situations: app.T.map(t => t.id), corpus: { fr: fr.filter(Boolean), en: clean(en), es: clean(es) } };
}

export function checkContent(d) {
  const out = [], bad = (w, m) => out.push(w + " : " + m), has = a => Array.isArray(a) && a.length >= 2 && a[0] && a[1];
  const appBank = id => d.app.T.find(t => t.id === id) || d.app.LV.find(l => l.id === id) || (id === "parle" ? d.app.PARLE : id === "argot" ? d.app.ARGOT : null);
  for (const b of d.BANKS) {
    const seen = new Set(), a = appBank(b.id);
    if (!a || a.q.length !== b.q.length) bad(b.id, `app.html et data.js n'ont pas le même nombre de questions (${a?.q.length} / ${b.q.length})`);
    b.q.forEach((q, i) => {
      const w = `${b.id}:${i} ${q[0]}`, x = d.XL[b.id]?.[i];
      if (a?.q[i]?.[0] !== q[0]) bad(w, "question différente entre app.html et data.js");
      const xa = d.app.XL[b.id]?.[i]; if (xa && x && JSON.stringify([xa[1], xa[2], xa[4], xa[5]]) !== JSON.stringify([x[1], x[2], x[4], x[5]])) bad(w, "traduction différente entre app.html et data.js");
      if (seen.has(q[0])) bad(w, "question en double"); seen.add(q[0]);
      if (q[1].length !== 4 || new Set(q[1]).size !== 4) bad(w, "il faut 4 réponses différentes");
      if (!(q[2] >= 0 && q[2] < 4)) bad(w, "bonne réponse mal indiquée");
      if (!x || !x[2] || !x[5]) bad(w, "explication pas traduite");
      for (const o of [x?.[1], x?.[4]]) if (o && (o.length !== 4 || new Set(o).size !== 4)) bad(w, "traductions des réponses incomplètes ou en double");
      const qt = d.i18n?.QT[b.id]?.[i], own = x && x[0] && x[0] !== q[0] && x[3] && x[3] !== q[0];
      if (!own && !has(qt)) bad(w, "le sens de la question n'est traduit nulle part");
      // Avant la réponse : la question est traduite, mais elle ne doit pas contenir la bonne réponse
      for (const [l, o, own1] of [["en", x?.[1], x?.[0]], ["es", x?.[4], x?.[3]]]) { if (!d.i18n?.qAsk) break; d.i18n.setLang(l); const s = d.i18n.qAsk(b.id, i, own1), n = t => " " + t.toLowerCase().replace(/«[^»]*»/g, " ").replace(/[^\p{L}\d]+/gu, " ").trim() + " ";
        if (!s || s === q[0]) bad(w, `question pas traduite avant la réponse (${l})`); else if (o && n(o[q[2]]).trim() && n(s).includes(n(o[q[2]]))) bad(w, `la traduction donne la réponse (${l}) : ${s}`); }
    });
  }
  // Test de niveau : 4 niveaux × 6 compétences × 3, tout traduit, et la question traduite ne donne pas la réponse
  if (d.niv.q.length !== 72) bad("Test de niveau", "il faut 72 questions, il y en a " + d.niv.q.length);
  for (const t of d.niv.missing || []) bad("Test de niveau", `« ${t} » pas traduit`);
  d.niv.q.forEach((q, i) => { const w = `niveau:${i} ${q[0]}`, x = d.niv.xl[i], n = t => " " + t.toLowerCase().replace(/[^\p{L}\d]+/gu, " ").trim() + " ";
    if (new Set(q[1]).size !== 4 || q[2] !== 0) bad(w, "il faut 4 réponses différentes, la bonne en premier");
    if (x.length !== 6 || !x[0] || !x[2] || !x[3] || !x[5] || !has(q[4].pt) || !q[4].pt[2]) bad(w, "traduction incomplète");
    if ((q[4].sk === "oral") !== !!q[4].audio) bad(w, "phrase à écouter manquante ou en trop");
    for (const [k, l] of [[0, "en"], [3, "es"]]) { const o = x[k + 1]; if (o && new Set(o).size !== 4) bad(w, `réponses mal traduites (${l})`); if (n(x[k]).includes(n(o ? o[0] : q[1][0])) && !n(q[0]).includes(n(q[1][0]))) bad(w, `la question traduite donne la réponse (${l})`); } });
  d.EXPR.forEach((e, i) => { const t = d.i18n?.XT[i];
    if (JSON.stringify(e) !== JSON.stringify(d.app.EXPR[i])) bad("Exemple " + e[1], "différent entre app.html et expr.js");
    if (!t || t[0]?.length !== e[4].length || t[2]?.length !== e[4].length || [...(t[0] || []), ...(t[2] || []), t[1], t[3]].some(s => !s)) bad("Exemple " + e[1], "phrases ou astuce pas traduites"); });
  for (const t of d.app.T) { const f = d.i18n?.FT[t.id]; if (!f || !has(f.t) || !has(f.d) || f.pi?.length !== t.pi.length || !f.pi.every(has) || f.ro?.length !== t.ro.length || !f.ro.every(has)) bad("Fiche " + t.id, "titre, pièges ou jeu de rôle pas traduits"); }
  d.app.PG.forEach((c, i) => c[2].forEach((x, j) => { if (!has(d.i18n?.PT[i]?.[j])) bad(`Piège classique « ${x[0]} »`, "explication pas traduite"); }));
  for (const t of d.ui) if (!has(d.i18n?.UI[t])) bad("Interface", `« ${t} » pas traduit`);
  for (const t of d.TRAPS) { const b = d.BANKS.find(b => b.id === t[0]); if (!b || !b.q.some(q => q[1].includes(t[1]))) bad(`Piège ${t[0]} « ${t[1]} »`, "ne correspond plus à aucune réponse"); if (!t[3] || !t[4]) bad(`Piège ${t[0]} « ${t[1]} »`, "pas traduit"); }
  return out;
}
