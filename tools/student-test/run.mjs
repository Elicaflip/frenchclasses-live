// Élève-testeur : ouvre le site comme un vrai élève, écran par écran, et note où il reste bloqué.
// Usage : node tools/student-test/run.mjs [--lang en,es] [--out rapport.json] [--shots dossier] [--size 390x844]
// Aucune donnée réelle n'est touchée : la base Supabase est remplacée par une fausse, en mémoire.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { checkContent, loadData } from "./content.mjs";
import { FAKE_SUPABASE } from "./fake-supabase.mjs";

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require("playwright")); }
catch { console.error("Playwright manque : npm i --prefix tools/student-test playwright && npx --prefix tools/student-test playwright install chromium"); process.exit(2); }

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; };
const LANGS = arg("lang", "en,es").split(",");
const [W, H] = arg("size", "390x844").split("x").map(Number); // tablette : --size 820x1180
const SHOTS = arg("shots", "");
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const data = loadData(ROOT);

// ---------- Petit détecteur de langue, entraîné sur les textes du site ----------
const grams = s => { s = " " + s.toLowerCase().replace(/[^\p{L}']+/gu, " ").trim() + " "; const g = []; for (const n of [2, 3, 4]) for (let i = 0; i + n <= s.length; i++) g.push(s.slice(i, i + n)); return g; };
const model = {}; const vocab = new Set();
for (const l of ["fr", "en", "es"]) { model[l] = { n: 0, c: new Map() }; for (const t of data.corpus[l]) for (const g of grams(t)) { model[l].n++; model[l].c.set(g, (model[l].c.get(g) || 0) + 1); vocab.add(g); } }
function guess(text) {
  const g = grams(text); if (text.replace(/[^\p{L}]/gu, "").length < 4) return { l: "?", m: 0 };
  const sc = Object.fromEntries(["fr", "en", "es"].map(l => [l, g.reduce((a, x) => a + Math.log(((model[l].c.get(x) || 0) + .5) / (model[l].n + .5 * vocab.size)), 0) / g.length]));
  const o = Object.entries(sc).sort((a, b) => b[1] - a[1]); return { l: o[0][0], m: o[0][1] - o[1][1] };
}

// ---------- Serveur local ----------
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0]).replace(/\/$/, "/index.html"));
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { "content-type": (TYPES[path.extname(f)] || "application/octet-stream") + "; charset=utf-8" }); fs.createReadStream(f).pipe(r); });
await new Promise(ok => srv.listen(0, "127.0.0.1", ok));
const BASE = `http://127.0.0.1:${srv.address().port}/`;

// Ce que l'élève voit : chaque bloc de texte, avec les textes voisins qui pourraient l'aider
const readScreen = () => {
  const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== "hidden"; };
  const own = e => [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join(" ").replace(/\s+/g, " ").trim();
  const out = [];
  for (const e of document.querySelectorAll("body *")) {
    if (["SCRIPT", "STYLE", "OPTION"].includes(e.tagName) || e.closest("svg,.logo") || !vis(e)) continue;
    const texts = [own(e), e.getAttribute("placeholder") || ""].filter(Boolean);
    if (!texts.length) continue;
    const near = []; let a = e;
    if (e.parentElement) near.push([...e.parentElement.children].filter(x => x !== e && vis(x)).map(own).filter(Boolean)); // juste à côté
    for (let i = 0; i < 4 && a && a !== document.body; i++, a = a.parentElement) { if (a.innerText.length > 700) break; near.push([...a.querySelectorAll("*")].concat(a).filter(x => x !== e && vis(x)).map(own).filter(Boolean)); }
    const noask = e.matches(".qt") && !e.closest(".qrow").parentElement.querySelector(".qask");
    for (const t of texts) out.push({ t, noask, near: [...new Set(near.flat())], test: !!e.closest(".opts,.qt,.fb p>b,.rv .c,.rv .y") || (e.closest(".rv") && e.tagName === "H4"), tag: e.tagName.toLowerCase() + (e.className && typeof e.className === "string" ? "." + e.className.split(" ")[0] : "") });
  }
  return { items: out, wide: document.documentElement.scrollWidth > innerWidth + 1 };
};

const sameWord = Object.fromEntries(["en", "es"].map((l, k) => [l, new Set(Object.values(data.i18n?.UI || {}).map(v => v[k]))]));
const LOC = { en: "en-US", es: "es-ES" };
const stuck = [], crashes = [], wide = [], visited = [];
let total = 0;
const browser = await chromium.launch(fs.existsSync("/opt/pw-browsers/chromium") && !process.env.PW_DEFAULT ? { executablePath: findChrome() } : {});
function findChrome() { const d = "/opt/pw-browsers"; for (const x of fs.readdirSync(d)) for (const p of ["chrome-linux/chrome", "chrome-linux64/chrome"]) if (/^chromium-/.test(x) && fs.existsSync(path.join(d, x, p))) return path.join(d, x, p); }

await Promise.all(LANGS.map(async lang => {
  const ctx = await browser.newContext({ locale: LOC[lang], viewport: { width: W, height: H } });
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.request().url().includes("supabase-js") ? r.fulfill({ contentType: "text/javascript", body: FAKE_SUPABASE }) : r.abort());
  const page = await ctx.newPage();
  let where = "";
  page.on("pageerror", e => crashes.push({ lang, screen: where, error: e.message }));
  page.on("console", m => { if (m.type() === "error" && !/ERR_FAILED|Failed to load/.test(m.text())) crashes.push({ lang, screen: where, error: m.text() }); });
  const look = async name => {
    where = name; await page.waitForTimeout(40);
    const s = await page.evaluate(readScreen); visited.push(lang + " · " + name);
    if (s.wide) wide.push({ lang, screen: name });
    for (const x of s.items) {
      total++;
      if (x.noask) { stuck.push({ lang, screen: name, text: "Question sans traduction : " + x.t.slice(0, 140), el: x.tag }); continue; }
      const g = guess(x.t); if (g.l !== "fr" || g.m < .12) continue;
      if (sameWord[lang].has(x.t)) continue;       // s'écrit pareil dans les deux langues (« Quiz 1 · 5 questions »)
      if (x.test) continue;                       // question ou réponse d'un quiz : la question est vérifiée par noask, la traduction d'une réponse est sur la case
      if (x.near.some(n => { const h = guess(n.replace(/«[^»]*»/g, " ")); return h.l === lang && h.m > .05; })) continue; // une traduction est juste à côté
      stuck.push({ lang, screen: name, text: x.t.slice(0, 160), el: x.tag });
    }
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${lang}-${name.replace(/[^\w]+/g, "_")}.png`), fullPage: false });
  };
  const tap = async sel => { const l = page.locator(sel).first(); await l.waitFor({ state: "visible", timeout: 4000 }); await l.click(); };
  const step = async (name, fn) => { where = name; try { await fn(); } catch (e) { crashes.push({ lang, screen: name, error: "Impossible de continuer : " + e.message.split("\n")[0] }); } };

  // --- L'élève révise seul (app.html) ---
  await step("app", async () => { await page.goto(BASE + "app.html"); if (await page.locator(`.lang [data-lang="${lang}"]`).getAttribute("aria-pressed") !== "true") { stuck.push({ lang, screen: "Accueil", text: "La page ne s'ouvre pas dans la langue de l'élève", el: "langue" }); await tap(`[data-lang="${lang}"]`); } });
  await step("Accueil", async () => look("Accueil"));
  await step("Mots essentiels", async () => { await tap("[data-mots]"); await look("Mots essentiels"); await page.fill("#mq", "zzzz"); await look("Mots, recherche vide"); await tap("#v-mots [data-go=home]"); });
  await step("Pièges", async () => { await tap("[data-pieges]"); await look("Pièges"); await tap("#v-pieges [data-go=home]"); });
  await step("Exemples", async () => { await tap("[data-exemples]"); await page.evaluate(() => document.querySelectorAll("#xlist details").forEach(d => d.open = true)); await look("Exemples d'utilisation"); await tap("#v-exemples [data-go=home]"); });
  for (const id of data.situations) await step("Fiche " + id, async () => { await tap(`[data-fiche="${id}"]`); await page.evaluate(() => document.querySelectorAll("#fiche details").forEach(d => d.open = true)); await look("Fiche " + id); await tap("#v-fiche [data-go=home]"); });
  // Un débutant se trompe : il répond toujours la 1re case, et lit chaque correction
  const quiz = async (name, open) => step(name, async () => { await open(); for (let k = 0; k < 40; k++) { await look(name + ", question"); await tap("#v-quiz .opt"); await page.evaluate(() => document.querySelectorAll(".fb details").forEach(d => d.open = true)); await look(name + ", correction"); await tap("#next"); if (await page.locator("#v-res").isVisible()) break; } await look(name + ", résultat"); await tap("#v-res [data-go=home]"); });
  for (const l of ["A1", "A2", "B1", "B2"]) await quiz("Quiz " + l, () => tap(`[data-level="${l}"]`));
  await quiz("Quiz français parlé", () => tap("[data-parle]"));
  await quiz("Quiz argot", () => tap("[data-argot]"));
  await quiz("Quiz mélangé", () => tap("#mix-btn"));
  await step("Mes erreurs", async () => { const b = page.locator("#err-btn"); if (await b.isDisabled()) throw new Error("bouton Revoir mes erreurs inactif après des erreurs"); });

  // --- L'élève passe le test de niveau (niveau.html), en se trompant puis en répondant juste ---
  for (const [who, lv, good] of [["débutant", "A1", false], ["avancé", "B1", true]]) await step("Niveau, " + who, async () => {
    await page.evaluate(() => sessionStorage.clear()); await page.goto(BASE + "app.html"); await tap("#lvl-test"); await page.locator("#v-intro").waitFor({ state: "visible", timeout: 4000 });
    await look("Niveau, accueil"); await page.fill("#name", "Robot testeur"); await tap(`[data-start="${lv}"]`);
    for (let k = 0; k < 60 && await page.locator("#v-test").isVisible(); k++) { await look("Niveau, " + who + ", question"); if (good) await tap('#v-test [data-opt="0"]'); else if (k % 3) await tap("#idk"); else await tap('#v-test [data-opt="1"]'); }
    await page.locator("#v-res .sent").first().waitFor({ state: "visible", timeout: 4000 }); await page.evaluate(() => document.querySelectorAll("#v-res details").forEach(d => d.open = true)); await look("Niveau, " + who + ", résultat");
    const got = await page.evaluate(() => ({ lv: document.querySelector(".lv").textContent, n: window.__db.answers.length })), want = good ? /^B2/ : /A1/;
    if (!want.test(got.lv) || !got.n) throw new Error("résultat inattendu " + JSON.stringify(got)); });

  // --- L'élève suit un cours en direct (index.html) ---
  await step("Direct, sans code", async () => { await page.goto(BASE + "index.html"); if (await page.locator(`.lang [data-lang="${lang}"]`).getAttribute("aria-pressed") !== "true") { stuck.push({ lang, screen: "Direct, sans code", text: "La page ne s'ouvre pas dans la langue de l'élève", el: "langue" }); await tap(`[data-lang="${lang}"]`); } await look("Direct, sans code"); await page.fill("#code-in", "ZZZZ"); await tap("#code-form button"); await page.waitForTimeout(80); await look("Direct, mauvais code"); });
  await step("Direct, prénom", async () => { await page.goto(BASE + "index.html?s=TEST"); await page.locator("#v-who").waitFor({ state: "visible", timeout: 4000 }); await look("Direct, prénom"); await page.fill("#new-in", "Robot testeur"); await tap("#new-form button"); await page.locator("#v-live").waitFor({ state: "visible", timeout: 4000 }); await look("Direct, attente"); });
  const push = cur => page.evaluate(c => window.__prof(c), cur);
  for (const bank of ["A1", "parle", "argot", "cafe"]) await step("Direct, question " + bank, async () => { const c = { mode: "push", bank, i: 1, perm: [1, 0, 2, 3], reveal: false, n: 1 + bank.length, at: new Date().toISOString() }; await push(c); await look("Direct, question " + bank); await tap("#stage .opt"); await look("Direct, réponse envoyée " + bank); await push({ ...c, reveal: true }); await page.evaluate(() => document.querySelectorAll("#stage details").forEach(d => d.open = true)); await look("Direct, correction " + bank); });
  await step("Direct, quiz", async () => { await push({ mode: "quiz", id: "q1", title: "Quiz", items: [{ b: "A2", i: 0, p: [0, 1, 2, 3] }, { b: "parle", i: 3, p: [1, 0, 2, 3] }] }); for (let k = 0; k < 2; k++) { await look("Direct, quiz question"); await tap("#stage .opt"); await look("Direct, quiz correction"); await tap("#qnext"); } await look("Direct, quiz résultat"); });
  await step("Direct, chat", async () => { await tap("[data-chat-t]"); await look("Direct, chat"); await page.fill(".chat-f input", "hello"); await tap(".chat-f button"); await look("Direct, chat envoyé"); });
  await step("Direct, fin", async () => { await page.evaluate(() => window.__fin()); await look("Direct, fin"); });
  await ctx.close();
}));
await browser.close(); srv.close();

const content = checkContent(data);
const uniq = new Map(); for (const s of stuck) { const k = s.lang + "|" + s.text; if (!uniq.has(k)) uniq.set(k, { ...s, n: 0 }); uniq.get(k).n++; }
const report = { langs: LANGS, screens: visited.length, texts: total, stuck: [...uniq.values()], crashes, wide: [...new Map(wide.map(w => [w.lang + w.screen, w])).values()], content };
if (arg("out", "")) fs.writeFileSync(arg("out"), JSON.stringify(report, null, 1));
console.log(`Écrans visités : ${report.screens} · textes lus : ${total}`);
console.log(`Bloqué (français sans aide) : ${report.stuck.length} · erreurs : ${crashes.length} · débordements mobile : ${report.wide.length} · contenu : ${content.length}`);
const by = {}; for (const s of report.stuck) (by[s.lang + " · " + s.screen] ||= []).push(s.text);
for (const [k, v] of Object.entries(by)) { console.log("\n" + k + " (" + v.length + ")"); v.slice(0, +arg("max", 6)).forEach(t => console.log("  - " + t)); }
for (const c of crashes) console.log("ERREUR", c.lang, c.screen, c.error);
for (const w of report.wide) console.log("DÉBORDE", w.lang, w.screen);
for (const c of content) console.log("CONTENU", c);
process.exit(report.stuck.length || crashes.length || report.wide.length || content.length ? 1 : 0);
