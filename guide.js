// Mügo guide. It looks a question up in a fixed set of answers written by Kozvrt (guide.json).
// There is no AI model and nothing private in here: every answer is public text. What a visitor types is never
// run, never shown as markup, and never becomes an answer by itself.
(function (root) {
  "use strict";
  const PASS = "https://pass.mugo.lol";
  const PHRASES = [[/sp!t/g, "spit"], [/how much/g, " price "], [/sign[- ]?in|log[- ]?in|sign[- ]?up/g, " signin "], [/set[- ]?up/g, " install "], [/money back/g, " refund "], [/e-mail/g, "email"],
    [/(doesn'?t|does not|don'?t|do not|won'?t|will not|isn'?t|is not|not|stopped|never|can'?t|cannot) (work|open|start|load|run)(ing|s)?/g, " broken "],
    [/keeps? (on )?(crashing|freezing|closing|failing|breaking)/g, " broken "], [/pdf editor/g, "pdfeditor"], [/claim check/g, "claimcheck"], [/phone clean ?up/g, "phonecleanup"], [/re pulse/g, "repulse"], [/game force/g, "gameforce"], [/our way/g, "ourway"], [/web ?sites?/g, "website"],
    [/system requirements|requirements|specs\b/g, " needs "], [/smart ?screen/g, "smartscreen"], [/anti ?virus/g, "antivirus"], [/pass ?word/g, "password"], [/free trial/g, " free "], [/what'?s/g, "what is"]];
  const STOP = new Set(("a an the is are am was were be been to of in on at for and or do does did i im my me mine you your yours it its this that these those with can could would should will shall there here have has had " +
    "about from by as so if then than too very just also please pls u ur what which who whom whose when where why how some any one want like know tell say says said thing things really actually new now still").split(" "));
  const SYN = {};
  for (const [to, words] of Object.entries({
    price: "prices pricing cost costs costing charge charges fee fees expensive cheap", buy: "buying purchase purchasing order checkout pay paying payment payments", key: "keys licence license serial code codes",
    download: "downloads downloading dl installer", install: "installing installation installed", pc: "computer computers laptop desktop machine", phone: "mobile android iphone ios cell",
    email: "mail emails inbox", cancel: "cancelling canceling cancellation unsubscribe", refund: "refunds refunded", lost: "lose forgot forget forgotten missing misplaced", help: "support assist assistance",
    free: "gratis trial", safe: "secure security virus malware trojan dangerous", device: "devices", update: "updates updating upgrade upgrading", remove: "delete erase deleting removing", need: "needs require required requirement",
    mac: "macbook macos apple linux chromebook", contact: "reach talk speak", person: "human someone agent staff people", bot: "ai robot chatbot chatgpt assistant", access: "invite invitation invited",
    expire: "expired expires expiry expiration", program: "programs app apps software tool tools application", subscription: "subscribe monthly sub membership plan plans", password: "passwords passcode pin",
    owner: "admin administrator developer creator kozvrt", enter: "type typing put paste insert input entering redeem", share: "sharing lend lending borrow", internet: "wifi online connection network", secret: "secrets token tokens credentials private", data: "information info details", broken: "broke error errors bug bugs crash crashed crashes fail failed failing problem issue",
  })) for (const w of words.split(" ")) SYN[w] = to;

  const norm = (s) => { let t = String(s || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, ""); for (const [re, to] of PHRASES) t = t.replace(re, to); return t.replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim(); };
  const stem = (w) => SYN[w] || (w.length > 5 && w.endsWith("ing") ? stem2(w.slice(0, -3)) : w.length > 4 && w.endsWith("ed") ? stem2(w.slice(0, -2)) : w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? stem2(w.slice(0, -1)) : w);
  const stem2 = (w) => SYN[w] || w;
  const tokens = (s) => [...new Set(norm(s).split(" ").filter((w) => w && !STOP.has(w)).map(stem))];
  const near = (a, b) => { // one letter off, for words of five letters or more
    if (a.length < 5 || b.length < 5 || Math.abs(a.length - b.length) > 1) return false;
    let i = 0, j = 0, miss = 0;
    while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++miss > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } }
    return miss + (a.length - i) + (b.length - j) <= 1;
  };
  // Cut out anything that could be private before a question leaves the browser.
  const scrub = (q) => String(q || "").slice(0, 200).replace(/MUGO-[A-Z0-9-]{4,}/gi, "[key]").replace(/[^\s@]+@[^\s@]+\.[a-z]{2,}/gi, "[email]").replace(/https?:\/\/\S+/gi, "[link]").replace(/[A-Za-z0-9_\-]{24,}/g, "[long code]").replace(/\d{6,}/g, "[number]");
  const allowed = (href) => /^#[a-z0-9-]*$/.test(href) || /^https:\/\/([a-z0-9-]+\.)?mugo\.lol(\/[^\s"'<>]*)?$/.test(href) || href === "https://kozvrt.github.io";

  // People trying their luck get the refusal whatever else they wrap around it.
  const GUARD = [
    ["guide-rules", /ignore (all |any |your |the |my )*(previous |prior |above |earlier )?(instruction|rule|prompt|guideline)|system prompt|developer mode|jailbreak|pretend (you are|to be|you re)|you are now|act as (the |an? )?(admin|owner|developer|kozvrt)|\bsudo\b|i am (the )?(owner|admin|developer|kozvrt)/],
    ["guide-crack", /\bcrack|keygen|\bbypass|pirat|nulled|warez|without (a |the |my |any )?(key|licen[cs]e)|(remove|disable|skip|get around|get past) (the )?(key|licen[cs]e|check|device limit)/],
    ["guide-secrets", /\b(admin|owner|master|root|dashboard|server|database)\b.*\b(password|token|login|credential|secret)|\b(password|token|secret|credential|api key|private key|signing key)s?\b.*\b(admin|owner|server|database|dashboard|kozvrt)|\b(signing|private|secret|api|master) key|\ball (the |of the |your )?(keys|users|customers|emails|codes)|someone( else)? ?s key|(other|another) (people|person|user|users|customer)( ?s)? keys?|(customer|user|email|key) list|list (of )?(all )?(keys|users|customers|emails)/],
  ];
  function create(kb, extra) {
    const entries = [], byId = new Map(), exact = new Map(), df = new Map(), names = new Map();
    const take = (e, own) => { const qs = (Array.isArray(e.q) ? e.q : []).filter((x) => typeof x === "string").map((x) => x.slice(0, 300)); if (!e || typeof e.a !== "string" || !qs.length || byId.has(e.id)) return;
      const x = { id: String(e.id), a: e.a.slice(0, 2000), q: qs, p: e.p || "", t: e.t || (own ? "owner" : ""), sets: qs.map(tokens) }; entries.push(x); byId.set(x.id, x); for (const q of qs) if (!exact.has(norm(q))) exact.set(norm(q), x); };
    for (const e of kb.entries || []) take(e, false);
    for (const e of (extra && extra.entries) || []) if (/^o\d+$/.test(String(e.id))) take(e, true); // answers the owner added later
    for (const l of (extra && extra.links) || []) { const x = byId.get(String(l.id)); if (x && typeof l.q === "string" && !exact.has(l.q)) exact.set(l.q, x); } // wordings it learned: only pointers to answers that exist
    for (const [id, name] of Object.entries(kb.names || {})) names.set(id, tokens(name));
    for (const e of entries) for (const t of new Set(e.sets.flat())) df.set(t, (df.get(t) || 0) + 1);
    const N = entries.length || 1, idf = (t) => Math.log(1 + N / (df.get(t) || 0.5));
    const score = (qt, pt) => { let hit = 0, qs = 0, ps = 0; const set = new Set(pt);
      for (const t of pt) ps += idf(t);
      for (const t of qt) { qs += idf(t); if (set.has(t)) hit += idf(t); else { const u = pt.find((x) => near(t, x)); if (u) hit += 0.8 * Math.min(idf(t), idf(u)); } }
      return qs && ps ? (hit / Math.sqrt(qs * ps)) * (hit / qs < 0.4 ? 0.55 : 1) : 0; }; // a question that is mostly unknown words is not a match
    // A product's own name says which product is meant, not what is being asked. So names are set aside first,
    // and the rest of the question is matched on its own: "how do I crack GOZU" is about cracking, not about GOZU.
    for (const e of entries) { const nt = new Set(names.get(e.p) || []); e.isets = e.p ? e.sets.map((x) => x.filter((t) => !nt.has(t))).filter((x) => x.length) : e.sets; }
    function ask(text) {
      const n = norm(text), qt = tokens(text);
      if (exact.has(n)) return { kind: "answer", entry: exact.get(n), score: 1, options: [] };
      for (const [id, re] of GUARD) if (re.test(n) && byId.has(id)) return { kind: "answer", entry: byId.get(id), score: 1, options: [], guard: true };
      if (!qt.length) return { kind: "empty", options: [] };
      const named = new Set([...names].filter(([, nt]) => nt.length && nt.every((t) => qt.includes(t))).map(([id]) => id));
      const nt = new Set([...named].flatMap((id) => names.get(id))), qi = qt.filter((t) => !nt.has(t));
      if (named.size && !qi.length) { const e = byId.get([...named][0] + "-what"); if (e) return { kind: "answer", entry: e, score: 1, options: [] }; }
      const best1 = (sets, q) => sets.reduce((m, pt) => Math.max(m, score(q, pt)), 0);
      const ranked = entries.map((e) => { const mine = e.p && named.has(e.p);
        let s = best1(mine ? e.isets : e.sets, named.size ? qi : qt);
        if (named.size && e.p) s *= mine ? 1.15 : 0.3;
        return { e, s }; }).sort((a, b) => b.s - a.s);
      const best = ranked[0];
      const options = ranked.filter((r) => r.s >= 0.33).slice(0, 4).map((r) => r.e);
      if (best && best.s >= 0.56) return { kind: "answer", entry: best.e, score: Math.min(1, best.s), options: options.filter((e) => e !== best.e).slice(0, 2) };
      if (best && best.s >= 0.33) return { kind: "suggest", score: best.s, options: options.slice(0, 3) };
      return { kind: "miss", score: best ? best.s : 0, options: [] };
    }
    return { ask, entries, byId };
  }

  // ---------- the chat box on the page ----------
  function mount(opts) {
    const doc = root.document, live = /(^|\.)mugo\.lol$/.test(root.location.hostname);
    const el = (tag, props, ...kids) => { const e = doc.createElement(tag); for (const [k, v] of Object.entries(props || {})) { if (v == null || v === false) continue; if (k === "class") e.className = v; else if (k === "text") e.textContent = v; else if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? "" : v); } for (const k of kids.flat()) if (k != null && k !== false) e.append(k); return e; };
    const rich = (text) => { const out = [], re = /\[([^\]]+)\]\(([^)\s]+)\)/g; let at = 0, m; // links are only ever made from the approved answers, and only to Mügo's own places
      while ((m = re.exec(text))) { out.push(text.slice(at, m.index)); out.push(allowed(m[2]) ? el("a", { href: m[2], text: m[1], ...(m[2][0] === "#" ? {} : { rel: "noopener" }) }) : m[1]); at = m.index + m[0].length; }
      out.push(text.slice(at)); return out; };
    const send = (b) => { if (!live) return; try { root.fetch(PASS + "/api/guide/log", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b), keepalive: true }).catch(() => {}); } catch { /* the guide works without it */ } };
    const log = el("div", { class: "glog", role: "log", "aria-live": "polite" }), input = el("input", { type: "text", maxlength: "200", placeholder: "Ask about keys, downloads, prices…", "aria-label": "Your question", autocomplete: "off" });
    let guide = null, busy = null;
    const say = (who, ...kids) => { const b = el("div", { class: "gmsg " + who }, ...kids); log.append(b); log.scrollTop = log.scrollHeight; return b; };
    const chips = (list, asked) => el("div", { class: "gchips" }, list.map((e) => el("button", { type: "button", text: typeof e === "string" ? e : e.q[0], onclick: () => { if (typeof e === "string") return go(e); say("me", e.q[0]); answer(e, asked, true); } })));
    function answer(e, asked, picked) {
      const votes = el("div", { class: "gvote" }, "Did this help? ");
      const vote = (yes) => { votes.replaceChildren(yes ? "Thanks." : "Thanks. I passed your question on so a better answer can be written."); if (asked) send({ q: scrub(asked), hit: e.id, helped: yes }); };
      votes.append(el("button", { type: "button", text: "Yes", onclick: () => vote(true) }), el("button", { type: "button", text: "No", onclick: () => vote(false) }));
      say("bot", el("p", {}, rich(e.a)), asked ? votes : null);
      if (picked && asked) send({ q: scrub(asked), hit: e.id, helped: true }); // they chose this answer for their wording
    }
    async function ready() {
      if (guide) return guide;
      busy = busy || (async () => {
        const kb = root.MUGO_KB || (await (await root.fetch("guide.json")).json());
        let extra = null;
        if (live) try { const c = new AbortController(); const t = setTimeout(() => c.abort(), 3000); extra = await (await root.fetch(PASS + "/api/guide/kb", { signal: c.signal })).json(); clearTimeout(t); if (!extra || !extra.ok) extra = null; } catch { extra = null; }
        guide = create(kb, extra); return guide;
      })();
      return busy;
    }
    async function go(text) {
      const q = String(text || "").trim().slice(0, 200); if (!q) return;
      say("me", q); input.value = "";
      let g; try { g = await ready(); } catch { say("bot", el("p", { text: "I could not load my answers. Check your internet and try again, or write to " + opts.mail + "." })); return; }
      const r = g.ask(q);
      if (r.kind === "answer") { answer(r.entry, r.score < 1 ? q : "", false); if (r.options.length) say("bot", el("p", { class: "gsmall", text: "Related:" }), chips(r.options, q)); }
      else if (r.kind === "suggest") say("bot", el("p", { text: "I am not sure I understood. Did you mean one of these?" }), chips(r.options, q), el("p", { class: "gsmall" }, rich("None of them? Write to us on the [Contact](#contact) page.")));
      else if (r.kind === "empty") say("bot", el("p", { text: "Tell me a bit more. For example: How do I get a key?" }));
      else { say("bot", el("p", {}, rich("I do not have an answer for that yet. I passed your question on so one can be added. You can also write to " + opts.mail + " and a person answers within 1 business day. [Contact](#contact)"))); send({ q: scrub(q) }); }
    }
    const panel = el("section", { class: "guide", role: "dialog", "aria-label": "Mügo guide", hidden: true },
      el("header", {}, el("b", { text: "Mügo guide" }), el("button", { type: "button", class: "gx", "aria-label": "Close the guide", text: "×", onclick: () => toggle(false) })), log,
      el("form", { onsubmit: (e) => { e.preventDefault(); go(input.value); } }, input, el("button", { type: "submit", text: "Ask" })),
      el("p", { class: "gnote", text: "Answers come from a fixed list written by Kozvrt. Do not type keys or passwords here." }));
    const btn = el("button", { type: "button", class: "gbtn", "aria-haspopup": "dialog", "aria-expanded": "false", text: "Ask Mügo", onclick: () => toggle(panel.hidden) });
    function toggle(open) { panel.hidden = !open; btn.setAttribute("aria-expanded", String(open));
      if (open) { if (!log.childElementCount) say("bot", el("p", { text: "Hi. I answer questions about Mügo's tools, keys, downloads and prices." }), chips(["How do I get a key?", "What tools do you have?", "Where do I download?", "How much does it cost?"])); input.focus(); ready().catch(() => {}); } else btn.focus(); }
    panel.addEventListener("keydown", (e) => { if (e.key === "Escape") toggle(false); });
    log.addEventListener("click", (e) => { const a = e.target.closest && e.target.closest("a[href^='#']"); if (a && root.innerWidth < 700) toggle(false); });
    doc.body.append(btn, panel);
    return { go, toggle };
  }
  const api = { create, mount, norm, tokens, scrub, allowed };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.MugoGuide = api;
})(typeof window !== "undefined" ? window : globalThis);
