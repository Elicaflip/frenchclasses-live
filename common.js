// Outils partagés entre la page élève et la page prof.
const sb = (window.supabase && SUPABASE_URL.startsWith("http"))
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
const $ = s => document.querySelector(s);
const bankById = id => BANKS.find(b => b.id === id);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const qOf = (bank, i) => { const b = bankById(bank); return b ? b.q[i] : null; };
const qid = (bank, i) => bank + ":" + i;

// Traduction : "off", "en" ou "es". Seules les réponses et l'explication sont traduites, jamais la question.
function xlOf(bank, i, lang) {
  const r = XL[bank] && XL[bank][i];
  if (!r || lang === "off") return null;
  return lang === "es" ? { o: r[4], e: r[5] } : { o: r[1], e: r[2] };
}
function trapOf(bank, optText) { return TRAPS.find(t => t[0] === bank && t[1] === optText) || null; }
// Réponse fausse mais dont le sens est correct (pas la bonne façon de le dire)
function isNear(bank, optText) { const t = trapOf(bank, optText); return !!(t && t[5]); }

// Rendu d'une question. state = { choice (index d'origine ou null), reveal (bool), lang }
function questionHtml(bank, i, perm, state) {
  const q = qOf(bank, i); if (!q) return "<p>Question introuvable.</p>";
  const tx = xlOf(bank, i, state.lang);
  const p = perm && perm.length === 4 ? perm : [0, 1, 2, 3];
  const answered = state.choice != null;
  const opts = p.map((k, d) => {
    let c = "";
    if (state.reveal) { if (k === q[2]) c = "right"; else if (k === state.choice) c = "wrong"; }
    else if (k === state.choice) c = "picked";
    const t = tx && tx.o ? `<small class="otr">${esc(tx.o[k])}</small>` : "";
    return `<button class="opt ${c}" data-opt="${k}" ${answered ? "disabled" : ""}><span class="k">${"ABCD"[d]}</span><span>${esc(q[1][k])}${t}</span></button>`;
  }).join("");
  let fb = "";
  if (state.reveal && answered) {
    const ok = state.choice === q[2];
    const trap = !ok ? trapOf(bank, q[1][state.choice]) : null;
    const near = !!(trap && trap[5]);
    fb = `<div class="fb ${ok ? "good" : "bad"}"><div class="v">${ok ? "Bonne réponse !" : near ? "Presque !" : "Pas tout à fait."}</div>
      <p>${ok ? "" : "Réponse : <b>" + esc(q[1][q[2]]) + "</b>. "}${esc(q[3])}</p>${tx ? `<p class="etr">${esc(tx.e)}</p>` : ""}
      ${trap ? `<p class="${near ? "sens" : "trap"}"><b>${near ? "Le sens est correct, ce n'est juste pas la bonne façon de le dire." : "Piège :"}</b> ${esc(trap[2])}${state.lang !== "off" ? `<span class="etr"> ${esc(state.lang === "es" ? trap[4] : trap[3])}</span>` : ""}</p>` : ""}</div>`;
  } else if (state.reveal && !answered) {
    fb = `<div class="fb"><p>Réponse : <b>${esc(q[1][q[2]])}</b>. ${esc(q[3])}</p></div>`;
  } else if (answered) {
    fb = `<p class="sent">Réponse envoyée ✓</p>`;
  }
  return `<p class="qt">${esc(q[0])}</p><div class="opts">${opts}</div>${fb}`;
}

const CSS = `
:root{color-scheme:light dark;--bg:light-dark(#f4f2ec,#0c1f1a);--surf:light-dark(#fff,#132a24);--surf2:light-dark(#ebe8df,#18332c);
--ink:light-dark(#10231e,#eef2ee);--muted:light-dark(#566660,#9db3ab);--line:light-dark(#d9d5c9,#25453c);--slate:#123f34;--chalk:#f3f1ea;
--tom:light-dark(#d9462e,#ff7a5f);--tomsoft:light-dark(#fbe4de,#3a1d17);--ok:light-dark(#1d7a46,#5fd193);--oksoft:light-dark(#e1f2e7,#123222);
--bad:light-dark(#b4302a,#ff8a7d);--badsoft:light-dark(#fbe6e3,#3b1715);--sel:light-dark(#1f5fa8,#7cb4f2);--selsoft:light-dark(#e5eefa,#14294a)}
*{box-sizing:border-box;min-width:0}[hidden]{display:none!important}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 "Instrument Sans",system-ui,sans-serif}
h1,h2,h3{font-family:Archivo,"Arial Narrow",sans-serif;font-stretch:112%;font-weight:800;line-height:1.1;margin:0}
button{font:inherit;color:inherit;cursor:pointer}button:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid var(--sel);outline-offset:2px}
input,select{font:inherit;font-size:16px;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--surf);color:var(--ink);min-height:44px}
.wrap{max-width:980px;margin:0 auto;padding:18px max(4vw,14px) 56px}
.logo{font-family:Archivo,sans-serif;font-stretch:112%;font-weight:800;font-size:23px}.logo i{font-style:normal;color:var(--tom)}
.btn{border:0;border-radius:10px;padding:11px 16px;min-height:44px;font-weight:700;display:inline-flex;align-items:center;justify-content:center;gap:8px}
.btn-t{background:var(--tom);color:#fff}.btn-g{background:transparent;border:1.5px solid var(--line)}.btn-s{background:var(--slate);color:var(--chalk)}
.btn:disabled{opacity:.45;cursor:not-allowed}
.box{background:var(--surf);border:1px solid var(--line);border-radius:14px;padding:16px;margin-bottom:12px}
.muted{color:var(--muted)}.row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.qt{font-size:20px;font-weight:600;line-height:1.38;margin:0 0 14px}
.opts{display:grid;gap:10px}
.opt{display:grid;grid-template-columns:40px 1fr;align-items:center;gap:12px;text-align:left;background:var(--surf2);border:2px solid var(--line);border-radius:12px;padding:10px 14px;min-height:56px}
.opt .k{width:40px;height:40px;border-radius:9px;display:grid;place-items:center;font-family:Archivo,sans-serif;font-weight:800;font-size:20px;background:var(--surf);border:1.5px solid var(--line)}
.opt:hover:not(:disabled){border-color:var(--sel)}.opt:disabled{cursor:default}
.opt.picked{border-color:var(--sel);background:var(--selsoft)}
.opt.right{border-color:var(--ok);background:var(--oksoft)}.opt.right .k{background:var(--ok);color:#fff;border-color:var(--ok)}
.opt.wrong{border-color:var(--bad);background:var(--badsoft)}.opt.wrong .k{background:var(--bad);color:#fff;border-color:var(--bad)}
.otr{display:block;color:var(--muted);font-size:14px}.etr{color:var(--muted);font-size:14.5px}
.fb{margin-top:14px;border-radius:12px;padding:14px 16px;background:var(--surf2);border:1px solid var(--line)}
.fb .v{font-family:Archivo,sans-serif;font-weight:800;font-size:21px}.fb.good .v{color:var(--ok)}.fb.bad .v{color:var(--bad)}.fb p{margin:4px 0 0}
.trap{margin-top:10px;padding:10px 12px;border-radius:10px;background:var(--tomsoft);border-left:4px solid var(--tom)}.trap b{color:var(--tom)}.sens{margin-top:10px;padding:10px 12px;border-radius:10px;background:var(--oksoft);border-left:4px solid var(--ok)}.sens b{color:var(--ok)}
.sent{margin-top:14px;color:var(--ok);font-weight:700}
.err{color:var(--bad);font-weight:600}
@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
`;
document.head.insertAdjacentHTML("beforeend", `<style>${CSS}</style>`);
