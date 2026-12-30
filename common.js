// Outils partagés entre la page élève et la page prof.
const sb = (window.supabase && SUPABASE_URL.startsWith("http"))
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
const $ = s => document.querySelector(s);
// Le test de niveau (niveau.js) n'est pas dans BANKS : le prof ne doit pas pouvoir envoyer ses questions en cours
const bankById = id => BANKS.find(b => b.id === id) || (id === "niveau" && typeof NIV_BANK !== "undefined" ? NIV_BANK : undefined);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const qOf = (bank, i) => { const b = bankById(bank); return b ? b.q[i] : null; };
const qid = (bank, i) => bank + ":" + i;

// Traduction : "off", "en" ou "es". La traduction de la question est sous la question (qAsk, i18n.js).
function xlOf(bank, i, lang) {
  const r = XL[bank] && XL[bank][i];
  if (!r || lang === "off") return null;
  return lang === "es" ? { q: r[3], o: r[4], e: r[5] } : { q: r[0], o: r[1], e: r[2] };
}
function trapOf(bank, optText) { return TRAPS.find(t => t[0] === bank && t[1] === optText) || null; }
// Réponse fausse mais dont le sens est correct (pas la bonne façon de le dire)
function isNear(bank, optText) { const t = trapOf(bank, optText); return !!(t && t[5]); }

// Exemples d'utilisation (expr.js), affichés une fois la correction visible
function exprCard(x,label,lang){const t=lang==='es'?['Español',x[7]]:lang==='en'?['English',x[6]]:null,xt=t?XT[EXPR.indexOf(x)]:null,k=lang==='es'?2:0;
  return `<details class="xp"><summary>${esc(label||x[1])}<span class="xreg">${L(XREG[x[3][0]])}${x[3][1]?' · '+L('très courant'):''}</span></summary><div class="xb">${label?`<p style="margin:0 0 6px;font-weight:700">${esc(x[1])}</p>`:''}<ul class="xl">${x[4].map((e,n)=>`<li><span>${esc(e)}${xt?`<small class="otr">${esc(xt[k][n])}</small>`:''}</span>${sayBtn(e)}</li>`).join('')}</ul><p class="xtip"><b>${L('Astuce :')}</b> ${esc(x[5])}${xt?`<span class="etr" style="display:block">${esc(xt[k+1])}</span>`:''}</p>${t?`<p class="xtr">${t[0]} : ${esc(t[1])}</p>`:''}</div></details>`;}
function exprBox(bank, i, lang) { const x = bank === "parle" && EXPR.find(x => x[0].includes(i)); return x ? exprCard(x, L("Voir 3 exemples d'utilisation"), lang) : ""; }

// Nom d'une série de questions dans la langue de l'élève
const bankName = b => !b ? "" : FT[b.id] && uiLang !== "fr" ? uiPick(FT[b.id].t) : L(b.t);

// Rendu d'une question. state = { choice (index d'origine ou null), reveal (bool), lang }
function questionHtml(bank, i, perm, state) {
  const q = qOf(bank, i); if (!q) return `<p>${L("Question introuvable.")}</p>`;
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
  const ask = tx ? qAsk(bank, i, tx.q) : "", sense = tx ? qSense(bank, i, tx.q) : "", senseP = QH[bank] && QH[bank][i] && sense ? `<p class="etr qsense"><b>${L("Sens de la question :")}</b> ${esc(sense)}</p>` : "";
  if (state.reveal && answered) {
    const ok = state.choice === q[2];
    const trap = !ok ? trapOf(bank, q[1][state.choice]) : null;
    const near = !!(trap && trap[5]);
    fb = `<div class="fb ${ok ? "good" : "bad"}"><div class="v">${L(ok ? "Bonne réponse !" : near ? "Presque !" : "Pas tout à fait.")}</div>${senseP}
      <p>${ok ? "" : L("Réponse :") + " <b>" + esc(q[1][q[2]]) + "</b>. "}${esc(q[3])}</p>${tx ? `<p class="etr">${esc(tx.e)}</p>` : ""}
      ${trap ? `<p class="${near ? "sens" : "trap"}"><b>${L(near ? "Le sens est correct, ce n'est juste pas la bonne façon de le dire." : "Piège :")}</b> ${esc(trap[2])}${state.lang !== "off" ? `<span class="etr"> ${esc(state.lang === "es" ? trap[4] : trap[3])}</span>` : ""}</p>` : ""}${exprBox(bank, i, state.lang)}</div>`;
  } else if (state.reveal && !answered) {
    fb = `<div class="fb">${senseP}<p>${L("Réponse :")} <b>${esc(q[1][q[2]])}</b>. ${esc(q[3])}</p>${tx ? `<p class="etr">${esc(tx.e)}</p>` : ""}${exprBox(bank, i, state.lang)}</div>`;
  } else if (answered) {
    fb = `<p class="sent">${L("Réponse envoyée ✓")}</p>`;
  }
  return `<div class="qrow"><p class="qt">${esc(q[0])}</p>${sayBtn((q[4] && q[4].audio) || q[0])}</div>${ask ? `<p class="qask">${esc(ask)}</p>` : ""}<div class="opts">${opts}</div>${fb}`;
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
.xp{background:var(--surf);border:1px solid var(--line);border-radius:12px;margin-bottom:8px}
.xp>summary{list-style:none;cursor:pointer;padding:12px 16px;min-height:48px;display:flex;gap:4px 10px;align-items:center;flex-wrap:wrap;font-weight:700;font-size:17px}
.xp>summary::-webkit-details-marker{display:none}.xp>summary::after{content:"+";margin-left:auto;color:var(--tom);font-size:22px;line-height:1}.xp[open]>summary::after{content:"–"}
.xb{padding:0 16px 14px}.xreg{font-size:13px;font-weight:600;color:var(--muted)}
.xl{list-style:none;margin:0;padding:0}.xl li{display:grid;grid-template-columns:1fr auto;gap:10px;align-items:center;padding:8px 0;border-top:1px solid var(--line)}.xl .say{grid-row:auto}
.xtip{margin:10px 0 0;padding:10px 12px;border-radius:10px;background:var(--oksoft)}.xtr{margin:8px 0 0;color:var(--muted);font-size:14.5px}
.fb .xp,.rv .xp{margin:12px 0 0}.fb .xp>summary,.rv .xp>summary{font-size:15.5px}
.qask{color:var(--muted);font-size:16px;line-height:1.4;margin:-6px 0 14px}
.fb .qsense{margin:0 0 6px;padding-bottom:6px;border-bottom:1px solid var(--line)}
.sent{margin-top:14px;color:var(--ok);font-weight:700}
.err{color:var(--bad);font-weight:600}
.qrow{display:flex;gap:10px;align-items:flex-start}.qrow .qt{flex:1}
.say{flex:none;width:44px;height:44px;border-radius:50%;border:1.5px solid var(--line);background:var(--surf);display:grid;place-items:center}
.say:hover{border-color:var(--sel)}.say svg{width:20px;height:20px}.say.on{background:var(--selsoft);border-color:var(--sel)}
.chat{position:fixed;right:16px;bottom:16px;z-index:50;width:min(360px,calc(100vw - 32px))}
.chat-t{float:right;border:0;border-radius:24px;padding:12px 18px;font-weight:700;background:var(--slate);color:var(--chalk);box-shadow:0 4px 18px #0004;position:relative}
.chat-t .nb{position:absolute;top:-6px;right:-6px;min-width:22px;height:22px;border-radius:11px;background:var(--tom);color:#fff;font-size:12px;display:grid;place-items:center;padding:0 6px}
.chat-p{clear:both;background:var(--surf);border:1px solid var(--line);border-radius:14px;box-shadow:0 8px 30px #0005;margin-bottom:8px;display:flex;flex-direction:column;max-height:min(460px,70vh)}
.chat-h{display:flex;justify-content:space-between;align-items:center;padding:10px 14px;border-bottom:1px solid var(--line);font-weight:700}
.chat-h button{border:0;background:none;font-size:22px;line-height:1;color:var(--muted)}
.chat-m{flex:1;overflow-y:auto;padding:10px 12px;display:flex;flex-direction:column;gap:6px;min-height:160px}
.msg{max-width:85%;padding:7px 11px;border-radius:12px;background:var(--surf2);font-size:15px;line-height:1.4;overflow-wrap:anywhere}
.msg.me{align-self:flex-end;background:var(--selsoft)}.msg small{display:block;color:var(--muted);font-size:12px;font-weight:600}
.chat-f{display:flex;gap:6px;padding:10px;border-top:1px solid var(--line)}.chat-f input{flex:1;min-width:0}
.ovl{position:fixed;inset:0;background:#0008;z-index:60;display:grid;place-items:center;padding:16px}
.ovl .box{width:min(680px,100%);max-height:90vh;overflow-y:auto;margin:0}
.nvs{display:grid;gap:8px}.nvr{border:1px solid var(--line);border-left:5px solid var(--line);border-radius:10px;padding:10px 12px}
.nvr.weak{border-left-color:var(--bad)}.nvr.mid{border-left-color:light-dark(#c98a00,#f2c14e)}.nvr.good{border-left-color:var(--ok)}
.nvt{font-size:14px;font-weight:700;color:var(--muted)}.weak .nvt{color:var(--bad)}.mid .nvt{color:light-dark(#8a5f00,#f2c14e)}.good .nvt{color:var(--ok)}
.nvl{margin:6px 0 0;padding-left:20px;font-size:15px}
@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
`;
document.head.insertAdjacentHTML("beforeend", `<style>${CSS}</style>`);


// ---------- Écoute (voix française du navigateur) ----------
const SAY_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
function sayBtn(text){ return `<button type="button" class="say" data-say="${esc(text)}" aria-label="${L("Écouter")}" title="${L("Écouter")}">${SAY_ICON}</button>`; }
function frVoice(){ const v = (window.speechSynthesis && speechSynthesis.getVoices()) || [];
  return v.find(x => /^fr[-_]FR/i.test(x.lang) && /google|amélie|thomas|audrey|marie|natural|premium|enhanced/i.test(x.name)) || v.find(x => /^fr[-_]FR/i.test(x.lang)) || v.find(x => /^fr/i.test(x.lang)) || null; }
function speak(text, btn){
  if (!window.speechSynthesis) return;
  speechSynthesis.cancel();
  const clean = String(text).replace(/_{2,}/g, "…").replace(/[«»]/g, "").replace(/\s+/g, " ").trim();
  const u = new SpeechSynthesisUtterance(clean); u.lang = "fr-FR"; u.rate = 0.92;
  const v = frVoice(); if (v) u.voice = v;
  if (btn) { btn.classList.add("on"); u.onend = u.onerror = () => btn.classList.remove("on"); }
  speechSynthesis.speak(u);
}
if (window.speechSynthesis) speechSynthesis.getVoices();
document.addEventListener("click", e => { const b = e.target.closest("[data-say]"); if (!b) return; e.stopPropagation(); speak(b.dataset.say, b); }, true);

// ---------- Fenêtre « question » (prof : clic sur une réponse d'élève) ----------
function openOverlay(html){
  const o = document.createElement("div"); o.className = "ovl";
  o.innerHTML = `<div class="box" role="dialog" aria-modal="true"><div class="row" style="justify-content:flex-end"><button class="btn btn-g" data-close style="min-height:36px;padding:6px 12px">Fermer</button></div>${html}</div>`;
  o.addEventListener("click", e => { if (e.target === o || e.target.closest("[data-close]")) o.remove(); });
  document.addEventListener("keydown", function k(e){ if (e.key === "Escape") { o.remove(); document.removeEventListener("keydown", k); } });
  document.body.appendChild(o); return o;
}
// Reconstruit la question vue par l'élève à partir d'une réponse enregistrée
function answerHtml(a, who){
  const [bank, iStr] = String(a.qid || "").split(":"); const i = +iStr; const q = qOf(bank, i);
  const head = `<p class="muted" style="margin:0 0 8px">${esc(who || "")}${who ? " · " : ""}${esc(bankById(bank)?.t || bank)} · ${new Date(a.created_at).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })}</p>`;
  if (!q || q[0] !== a.question) {
    return head + `<p class="qt">${esc(a.question)}</p><p>Réponse de l'élève : <b class="${a.correct ? "ok" : "ko"}">${esc(a.choice)}</b></p><p class="muted">Cette question a été modifiée depuis : la version actuelle n'est plus la même.</p>`;
  }
  const choice = q[1].indexOf(a.choice);
  return head + questionHtml(bank, i, null, { choice: choice < 0 ? null : choice, reveal: true, lang: "off" });
}

// ---------- Chat du cours (temps réel, sans compte) ----------
// opts = { sessionId, me: {id, name}, role: "prof"|"eleve", mount: Element }
function makeChat(opts){
  const key = "fc-chat-" + opts.sessionId;
  let msgs = []; try { msgs = JSON.parse(localStorage.getItem(key) || "[]"); } catch (e) {}
  let open = false, unread = 0;
  const el = document.createElement("div"); el.className = "chat";
  el.innerHTML = `<div class="chat-p" hidden><div class="chat-h"><span>Chat du cours</span><button type="button" aria-label="Réduire" data-chat-x>×</button></div>
    <div class="chat-m" aria-live="polite"></div><form class="chat-f"><input maxlength="500" placeholder="Écris un message…" aria-label="Message"><button class="btn btn-t" style="min-height:40px;padding:8px 14px">Envoyer</button></form></div>
    <button type="button" class="chat-t" data-chat-t>Chat</button>`;
  (opts.mount || document.body).appendChild(el); i18nScan(el);
  const P = el.querySelector(".chat-p"), M = el.querySelector(".chat-m"), T = el.querySelector("[data-chat-t]"), F = el.querySelector("form"), I = F.querySelector("input");
  const save = () => { try { localStorage.setItem(key, JSON.stringify(msgs.slice(-200))); } catch (e) {} };
  const draw = () => {
    M.innerHTML = msgs.length ? msgs.map(m => `<div class="msg ${m.from === opts.me.id ? "me" : ""}"><small>${esc(m.from === opts.me.id ? L("Moi") : m.name)} · ${new Date(m.at).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</small>${esc(m.text)}</div>`).join("") : '<p class="muted" style="margin:auto;text-align:center;font-size:14px">' + L("Aucun message pour l'instant.") + "</p>";
    M.scrollTop = M.scrollHeight;
    T.innerHTML = "Chat" + (unread ? `<span class="nb">${unread}</span>` : "");
  };
  const ch = sb.channel("room-" + opts.sessionId, { config: { broadcast: { self: false } } });
  ch.on("broadcast", { event: "chat" }, ({ payload }) => {
    if (!payload || msgs.some(m => m.id === payload.id)) return;
    msgs.push(payload); save(); if (!open) unread++; draw();
  });
  const handlers = {};
  ch.on("broadcast", { event: "progress" }, ({ payload }) => handlers.progress && handlers.progress(payload));
  ch.subscribe();
  T.addEventListener("click", () => { open = !open; P.hidden = !open; if (open) { unread = 0; draw(); I.focus(); } else draw(); });
  el.querySelector("[data-chat-x]").addEventListener("click", () => { open = false; P.hidden = true; draw(); });
  F.addEventListener("submit", e => { e.preventDefault(); const text = I.value.trim(); if (!text) return;
    const m = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), from: opts.me.id, name: opts.me.name, role: opts.role, text, at: new Date().toISOString() };
    msgs.push(m); save(); draw(); I.value = "";
    ch.send({ type: "broadcast", event: "chat", payload: m });
  });
  draw();
  return {
    sendProgress: p => ch.send({ type: "broadcast", event: "progress", payload: p }),
    onProgress: fn => { handlers.progress = fn; },
    redraw: draw,
    destroy: () => { sb.removeChannel(ch); el.remove(); }
  };
}
