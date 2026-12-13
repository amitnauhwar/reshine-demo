/* Reshine store — shared script for every page.
   You should not need to edit this file: prices, products, deals and reviews
   live in store-config.js. */
{
const S = window.STORE, ALL = window.PRODUCTS, R = window.REVIEWS || [];
const isAcc = p => p && p.type === "accessory";
const P = ALL.filter(p => !isAcc(p)), A = ALL.filter(isAcc);   // P = iPhones, A = accessories
const $ = (q, r = document) => r.querySelector(q);
const $$ = (q, r = document) => [...r.querySelectorAll(q)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const hk = n => "HK$" + Number(n).toLocaleString("en-HK");
const wa = text => "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent(text);
const page = document.body.dataset.page;
const byId = id => ALL.find(p => p.id === id);

/* ---------- small storage helper (never breaks the page if storage is blocked) ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};

/* ---------- pictures ---------- */
const light = hex => { const n = parseInt(hex.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) > 170; };
/* Drawn product illustrations (used whenever a photo is missing). Generic phone, no logo. */
let gid = 0;
const shade = (hex, amt) => { const n = parseInt(hex.slice(1), 16), f = c => Math.max(0, Math.min(255, Math.round(c + amt * 2.55))); return "#" + [f(n >> 16), f(n >> 8 & 255), f(n & 255)].map(x => x.toString(16).padStart(2, "0")).join(""); };
const box = (cls, w, inner) => `<svg class="${cls}" width="${w}" height="${Math.round(w * 2.05)}" viewBox="0 0 100 205" aria-hidden="true">${inner}</svg>`;
function lenses(n, ring, id) {
  const pos = n === 3 ? [[19, 19], [19, 37], [35, 28]] : [[19, 19], [19, 37]];
  const flash = n === 3 ? [36, 13] : [35, 19];
  return pos.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7.6" fill="#16191d" stroke="${ring}" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="4.3" fill="url(#l${id})"/><circle cx="${x - 1.5}" cy="${y - 1.6}" r="1.1" fill="#fff" opacity=".55"/>`).join("")
    + `<circle cx="${flash[0]}" cy="${flash[1]}" r="2.6" fill="#F4ECD3" stroke="${ring}" stroke-width=".6"/>`;
}
function phoneSvg(hex, w, n = 2) {
  const id = ++gid, lt = light(hex), side = shade(hex, -25);
  return box("phone", w, `<defs><linearGradient id="b${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shade(hex, 14)}"/><stop offset=".55" stop-color="${hex}"/><stop offset="1" stop-color="${shade(hex, -12)}"/></linearGradient><radialGradient id="l${id}" cx=".38" cy=".35" r=".7"><stop offset="0" stop-color="#4d6278"/><stop offset=".55" stop-color="#141a22"/><stop offset="1" stop-color="#05070a"/></radialGradient><clipPath id="c${id}"><rect x="2.2" y="2.2" width="95.6" height="200.6" rx="14.6"/></clipPath></defs>
    <rect x="98.6" y="52" width="1.4" height="24" rx=".7" fill="${side}"/><rect x="0" y="44" width="1.4" height="12" rx=".7" fill="${side}"/><rect x="0" y="62" width="1.4" height="18" rx=".7" fill="${side}"/>
    <rect x=".8" y=".8" width="98.4" height="203.4" rx="16" fill="${shade(hex, lt ? -22 : 22)}"/>
    <rect x="2.2" y="2.2" width="95.6" height="200.6" rx="14.6" fill="url(#b${id})"/>
    <g clip-path="url(#c${id})"><path d="M0 70 L70 0 L92 0 L0 92Z" fill="#fff" opacity=".09"/><path d="M0 110 L100 10 L100 24 L0 124Z" fill="#fff" opacity=".05"/></g>
    <rect x="7.5" y="7.5" width="41" height="41" rx="11.5" fill="${shade(hex, lt ? -7 : 9)}" stroke="${shade(hex, lt ? -16 : 20)}" stroke-width=".8"/>
    ${lenses(n, shade(hex, lt ? -28 : 18), id)}`);
}
const phone = (hex, w, p) => phoneSvg(hex, w, p && /pro/i.test(p.name) ? 3 : 2);
function accArt(p, hex, w) {
  const id = ++gid;
  if (p.kind === "glass") {
    const dark = !light(hex);
    return box("acc", w, `<defs><linearGradient id="g${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${dark ? "#56606a" : "#ffffff"}"/><stop offset=".45" stop-color="${dark ? "#2b3238" : "#dbe8f1"}"/><stop offset=".52" stop-color="${dark ? "#4a545e" : "#ffffff"}"/><stop offset="1" stop-color="${dark ? "#22282d" : "#cfdee9"}"/></linearGradient></defs>
      <rect x="1" y="1" width="98" height="203" rx="16" fill="url(#g${id})" stroke="#9fb3c2" stroke-width="1"/>
      <rect x="4.5" y="4.5" width="91" height="196" rx="13" fill="none" stroke="${dark ? "#000" : "#7f93a3"}" stroke-opacity=".25" stroke-width="1"/>
      <circle cx="50" cy="11" r="2.8" fill="#1b1f23" opacity=".55"/>
      <path d="M8 120 L92 36 L92 46 L8 130Z" fill="#fff" opacity="${dark ? ".08" : ".55"}"/>`);
  }
  const clear = /clear/i.test(p.colours[0][0]) && p.colours.length === 1, lt = light(hex);
  const body = clear ? "#dfe9f0" : hex, edge = clear ? "#a9bdcb" : shade(hex, lt ? -14 : 12);
  return box("acc", w, `<defs><clipPath id="c${id}"><rect x="3" y="3" width="94" height="199" rx="15"/></clipPath></defs>
    <rect x="1" y="1" width="98" height="203" rx="17" fill="${edge}"/>
    <rect x="3" y="3" width="94" height="199" rx="15" fill="${body}"${clear ? ' fill-opacity=".7"' : ""}/>
    <g clip-path="url(#c${id})"><path d="M0 70 L70 0 L92 0 L0 92Z" fill="#fff" opacity="${clear ? ".6" : ".04"}"/></g>
    <rect x="5.5" y="5.5" width="45" height="45" rx="13" fill="#F4F6F5" stroke="${edge}" stroke-width="1.6"/>
    <circle cx="19" cy="19" r="6.5" fill="#c9d0d6"/><circle cx="19" cy="37" r="6.5" fill="#c9d0d6"/><circle cx="36" cy="28" r="6.5" fill="#c9d0d6"/>
    ${/magnetic/i.test(p.name) ? '<circle cx="50" cy="118" r="25" fill="none" stroke="#6e8798" stroke-opacity=".55" stroke-width="3"/><rect x="47.5" y="146" width="5" height="10" rx="2" fill="#6e8798" opacity=".45"/>' : ""}`);
}
const art = (p, hex, w) => isAcc(p) ? accArt(p, hex, w) : phone(hex, w, p);
const media = (src, alt, hex, w) => `<img src="${esc(src)}" alt="${esc(alt)}" data-fb="${hex}" data-w="${w}" data-id="${esc(String(src).split("/").pop().replace(/\.\w+$/, ""))}">`;
function fixImages(root = document) {
  $$("img[data-fb]", root).forEach(img => {
    const swap = () => { if (img.isConnected) img.outerHTML = art(byId(img.dataset.id), img.dataset.fb, +img.dataset.w); };
    if (img.complete && img.naturalWidth === 0) swap(); else img.addEventListener("error", swap, { once: true });
  });
}

/* ---------- prices, deals, reviews ---------- */
const priceOf = window.priceOf, regular = window.regularPrice, dealFor = window.dealFor;
function compareOf(p, v) {               // the "was" price and saving, if there is a genuine one
  const now = priceOf(p, v);
  const was = v.newPriceHKD || (dealFor(p, v) ? regular(v) : null);
  return was && was > now ? { was, pct: Math.round((was - now) / was * 100) } : null;
}
const cheapest = (p, list = p.variants) => list.reduce((a, v) => priceOf(p, v) < priceOf(p, a) ? v : a, list[0]);
const hasDeal = p => p.variants.some(v => dealFor(p, v));
function rating(id) {
  const rs = R.filter(r => r.product === id);
  return rs.length ? { n: rs.length, avg: rs.reduce((a, r) => a + r.rating, 0) / rs.length } : null;
}
const starTxt = avg => "★★★★★".slice(0, Math.round(avg)) + "☆☆☆☆☆".slice(0, 5 - Math.round(avg));
const starsHtml = r => r ? `<span class="stars"><b aria-hidden="true">${starTxt(r.avg)}</b><span>${r.avg.toFixed(1)} (${r.n})</span><span class="sr">Rated ${r.avg.toFixed(1)} out of 5 from ${r.n} reviews</span></span>` : "";

/* ---------- product card ---------- */
function card(p, storage) {
  const v = storage ? p.variants.find(x => x.storage === storage) : cheapest(p);
  const c = compareOf(p, v), deal = dealFor(p, v), r = rating(p.id);
  const acc = isAcc(p), same = p.variants.every(x => priceOf(p, x) === priceOf(p, p.variants[0]));
  const label = storage ? (acc ? `${p.name} for ${storage}` : `${p.name} ${storage}`) : p.name;
  const sizes = p.variants.map(x => x.storage);
  const sub = acc ? (storage ? "Accessory" : `Fits ${sizes.length} iPhone models`) : storage ? "Unlocked" : (sizes.length > 1 ? sizes[0] + " – " + sizes[sizes.length - 1] : sizes[0]) + " · Unlocked";
  return `<a class="card" href="product.html#${p.id}" data-storage="${esc(storage || "")}">
    <div class="card-media fit">${deal ? '<span class="badge sale">Deal of the week</span>' : `<span class="badge">${esc(p.badge)}</span>`}${media(p.image, p.name, p.colours[0][1], 92)}</div>
    <div><h3>${esc(label)}</h3><div class="muted" style="font-size:14px">${esc(sub)}</div></div>
    ${acc && p.colours.length < 2 ? "" : `<div class="swatches" aria-label="${p.colours.length} colours">${p.colours.map(x => `<i style="background:${x[1]}" title="${esc(x[0])}"></i>`).join("")}</div>`}
    ${starsHtml(r)}
    <div class="price-row"><span class="price${c ? " sale" : ""}">${storage || same ? "" : "From "}${hk(priceOf(p, v))}</span>${c ? `<span class="was">${hk(c.was)}</span><span class="save">Save ${c.pct}%</span>` : ""}</div>
  </a>`;
}
const rail = (id, html) => `<div class="rail" id="${id}" tabindex="0">${html}</div>`;
function wireRails(root = document) {
  $$("[data-rail]", root).forEach(b => b.addEventListener("click", () => {
    const r = document.getElementById(b.dataset.rail); if (r) r.scrollBy({ left: (b.dataset.dir === "next" ? 1 : -1) * r.clientWidth * 0.8, behavior: "smooth" });
  }));
}
const railNav = id => `<div class="rail-nav"><button type="button" data-rail="${id}" data-dir="prev" aria-label="Scroll back">${ic.left}</button><button type="button" data-rail="${id}" data-dir="next" aria-label="Scroll forward">${ic.right}</button></div>`;

/* ---------- icons ---------- */
const svg = (d, s = 22, w = 2) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ic = {
  search: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  bag: svg('<path d="M6 7h12l1 14H5z"/><path d="M9 7a3 3 0 0 1 6 0"/>'),
  menu: svg('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  close: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
  down: svg('<path d="m6 9 6 6 6-6"/>', 16),
  left: svg('<path d="m15 6-6 6 6 6"/>', 18), right: svg('<path d="m9 6 6 6-6 6"/>', 18),
  wa: svg('<path d="M3 21l1.7-5A8.5 8.5 0 1 1 8 19.3z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-2-2l.8-1-1-2z"/>', 20),
  shield: svg('<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/>', 26),
  back: svg('<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>', 26),
  tag: svg('<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="7.5" r="1.5"/>', 26),
  check: svg('<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>', 26),
  spark: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M12 2c.7 5.2 2.6 7.6 9 10-6.4 2.4-8.3 4.8-9 10-.7-5.2-2.6-7.6-9-10 6.4-2.4 8.3-4.8 9-10z"/><circle cx="19" cy="5" r="1.6" fill="#fff"/></svg>'
};

/* ---------- fill <span data-s="key"> placeholders from the settings ---------- */
$$("[data-s]").forEach(el => { el.textContent = S[el.dataset.s]; });

/* =====================================================================
   HEADER, MENUS, SEARCH, CART, FOOTER (every page)
   ===================================================================== */
const series = [...new Set(P.map(p => p.series))];
const deal = S.dealOfWeek && byId(S.dealOfWeek.id) ? S.dealOfWeek : null;
const navTop = [
  ["accessories.html", "Accessories", "acc"],
  ...S.comingSoon.map(c => [`coming-soon.html#${c.id}`, c.name.replace(" & audio", ""), "soon-" + c.id]),
  ["shop.html#deals", "Deals", "deals"], ["sell.html", "Sell", "sell"], ["about.html", "About", "about"]
];
const hdr = $("#site-header");
if (hdr) {
  hdr.outerHTML = `
<a class="skip" href="#main">Skip to content</a>
${S.demoMode ? `<div class="demo-bar" role="note"><b>Demo website for review.</b> Not a live shop yet: no payments are taken, and prices, stock and offers are for preview only.</div>` : ""}
<div class="announce">${deal ? `<b>Deal of the week:</b> ${esc(byId(deal.id).name)} ${esc(deal.storage)} — HK$${deal.discountHKD} off · ` : ""}${esc(S.deliveryNote)} · ${S.warrantyMonths}-month warranty · ${S.returnDays}-day returns</div>
<header class="site-header">
  <div class="wrap hdr">
    <button class="icon-btn burger" type="button" id="open-menu" aria-label="Open menu">${ic.menu}</button>
    <a class="logo" href="index.html"><span class="logo-mark">${ic.spark}</span>${esc(S.brand)}</a>
    <nav aria-label="Main" style="flex:1;display:flex">
      <ul class="menu">
        <li><button type="button" id="mega-btn" aria-expanded="false" aria-controls="mega-iphone">iPhone ${ic.down}</button></li>
        ${navTop.map(([h, t, k]) => `<li><a href="${h}"${k === "deals" ? ' class="deal-link"' : ""}${location.pathname.endsWith(h.split("#")[0]) && h.split("#")[0] !== "shop.html" && !h.includes("#") ? ' aria-current="page"' : ""}>${esc(t)}</a></li>`).join("")}
      </ul>
    </nav>
    <div class="icons">
      <button class="icon-btn" type="button" id="open-search" aria-label="Search">${ic.search}</button>
      <button class="icon-btn" type="button" id="open-cart" aria-label="Cart">${ic.bag}<span class="count" id="cart-count" data-n="0">0</span></button>
    </div>
  </div>
  <div class="mega" id="mega-iphone">
    <div class="wrap">
      ${series.map(s => `<div><h4>${esc(s)} series</h4>${P.filter(p => p.series === s).map(p => `<a href="product.html#${p.id}">${esc(p.name)}</a>`).join("")}<a href="shop.html#${s.toLowerCase().replace(/\s+/g, "-")}" style="color:var(--brand-dark)">Shop all ${esc(s)}</a></div>`).join("")}
      <div class="promo"><span class="pill">Certified Pre-Owned</span><b>Every iPhone, factory-refurbished</b><span class="muted" style="font-size:14px">${S.warrantyMonths}-month warranty and ${S.returnDays}-day returns on all models.</span><a class="btn btn-dark" href="shop.html" style="margin-top:6px">Shop all iPhone</a></div>
    </div>
  </div>
</header>
<div class="scrim" id="scrim"></div>
<aside class="panel left" id="menu-panel" aria-label="Menu" hidden>
  <div class="panel-head"><a class="logo" href="index.html"><span class="logo-mark">${ic.spark}</span>${esc(S.brand)}</a><button class="icon-btn" type="button" data-close aria-label="Close menu">${ic.close}</button></div>
  <div class="panel-body mnav">
    <details open><summary>iPhone ${ic.down}</summary>${series.map(s => `<a href="shop.html#${s.toLowerCase().replace(/\s+/g, "-")}">${esc(s)} series</a>`).join("")}<a href="shop.html">All iPhone</a></details>
    <a href="accessories.html">Cases &amp; screen protectors</a>
    ${S.comingSoon.map(c => `<a href="coming-soon.html#${c.id}">${esc(c.name)} <span class="soon">Coming soon</span></a>`).join("")}
    <a href="shop.html#deals" style="color:var(--sale)">Deals</a>
    <a href="sell.html">Sell your phone</a>
    <a href="about.html">About ${esc(S.brand)}</a>
    <a href="policies.html">Warranty &amp; policies</a>
  </div>
</aside>
<div class="search-panel" id="search-panel" role="dialog" aria-modal="true" aria-label="Search" hidden>
  <div class="wrap">
    <form class="search-row" id="search-form" role="search">
      <label class="sr" for="q">Search iPhone models</label>
      <input id="q" type="search" placeholder="Search iPhone 15 Pro, 256GB, Max…" autocomplete="off">
      <button class="icon-btn" type="button" data-close aria-label="Close search">${ic.close}</button>
    </form>
    <div id="search-out" style="margin-top:18px"></div>
  </div>
</div>
<aside class="panel right" id="cart-panel" aria-label="Your cart" hidden>
  <div class="panel-head"><h2>Your cart</h2><button class="icon-btn" type="button" data-close aria-label="Close cart">${ic.close}</button></div>
  <div class="panel-body" id="cart-body"></div>
  <div class="panel-foot" id="cart-foot"></div>
</aside>
<div class="toast" id="toast" role="status" aria-live="polite"></div>`;
}

/* panels open/close */
const scrim = $("#scrim");
let openPanel = null;
function open(el) {
  close(); if (!el) return;
  el.hidden = false; requestAnimationFrame(() => el.classList.add("open"));
  scrim.classList.add("on"); document.body.classList.add("lock"); openPanel = el;
  const f = el.querySelector("input, button, a"); if (f) setTimeout(() => f.focus(), 60);
}
function close() {
  if (!openPanel) return;
  const el = openPanel; el.classList.remove("open"); scrim.classList.remove("on"); document.body.classList.remove("lock");
  setTimeout(() => { if (!el.classList.contains("open")) el.hidden = true; }, 260); openPanel = null;
}
if (scrim) {
  scrim.addEventListener("click", close);
  $$("[data-close]").forEach(b => b.addEventListener("click", close));
  document.addEventListener("keydown", e => { if (e.key === "Escape") { close(); megaToggle(false); } });
  $("#open-menu").addEventListener("click", () => open($("#menu-panel")));
  $("#open-search").addEventListener("click", () => { open($("#search-panel")); drawSearch(""); });
  $("#open-cart").addEventListener("click", () => { drawCart(); open($("#cart-panel")); });
}

/* iPhone mega menu */
const megaBtn = $("#mega-btn"), mega = $("#mega-iphone");
function megaToggle(on) { if (!megaBtn) return; megaBtn.setAttribute("aria-expanded", on); mega.classList.toggle("open", on); }
if (megaBtn) {
  megaBtn.addEventListener("click", () => megaToggle(megaBtn.getAttribute("aria-expanded") !== "true"));
  document.addEventListener("click", e => { if (!e.target.closest("#mega-iphone, #mega-btn")) megaToggle(false); });
}

/* search */
const recent = () => store.get("reshine-recent", []).map(byId).filter(Boolean);
const MODEL_WORD = /^(iphone|\d{1,2}|pro|max|plus|mini)$/;
const toks = str => str.toLowerCase().split(/[\s,()\/-]+/).filter(Boolean);
const wordHit = (w, list) => list.some(t => /^\d+$/.test(w) ? t === w || (w.length >= 3 && /(gb|tb)$/.test(t) && t.startsWith(w)) : t.startsWith(w));
function matches(q) {
  const words = toks(q.replace(/pro ?max|\bpm\b/gi, "pro max"));
  const hasModel = words.some(w => MODEL_WORD.test(w) && w !== "iphone");
  const out = [];
  ALL.forEach(p => p.variants.forEach(v => {
    let ok;
    if (isAcc(p)) {   // model words must match the iPhone it fits; other words the accessory itself
      const model = toks(v.storage), rest = toks(`${p.name} ${p.colours.map(c => c[0]).join(" ")} accessory accessories ${p.kind === "case" ? "case cases cover covers" : "screen guard guards glass protector protectors"}`);
      ok = words.every(w => MODEL_WORD.test(w) ? model.includes(w) : wordHit(w, rest));
    } else ok = words.every(w => wordHit(w, toks(`${p.name} ${v.storage} ${p.series} ${p.colours.map(c => c[0]).join(" ")}`)));
    if (ok) out.push([p, v]);
  }));
  const one = list => list.filter((x, i) => list.findIndex(y => y[0] === x[0]) === i);
  const phones = out.filter(x => !isAcc(x[0])).sort((a, b) => a[0].name.length - b[0].name.length);
  const acc = one(out.filter(x => isAcc(x[0])).sort((a, b) => a[1].storage.length - b[1].storage.length)).map(([p, v]) => [p, hasModel ? v : null]);
  return [...(/\d{3,}|gb|tb/i.test(q) ? phones : one(phones)), ...acc];
}
const resultRow = (p, v) => `<a class="result" href="product.html#${p.id}" data-storage="${esc(v ? v.storage : "")}"><span class="thumb fit">${media(p.image, "", p.colours[0][1], 22)}</span><span style="flex:1"><b>${esc(p.name)}${v && isAcc(p) && /\d/.test($("#q").value) ? " for " + esc(v.storage) : v && /\d+(gb|tb)/i.test($("#q").value) ? " " + esc(v.storage) : ""}</b><br><span class="muted" style="font-size:14px">${isAcc(p) ? "Accessory" : esc(p.series) + " · Certified Pre-Owned"}</span></span><b>${v ? hk(priceOf(p, v)) : "From " + hk(priceOf(p, cheapest(p)))}</b></a>`;
function drawSearch(q) {
  const out = $("#search-out");
  if (!q.trim()) {
    const tr = S.trending.map(byId).filter(Boolean), rc = recent();
    out.innerHTML = `<h3 style="margin-bottom:10px">Trending now</h3><div class="chips">${tr.map(p => `<a class="chip" href="product.html#${p.id}">${esc(p.name)}</a>`).join("")}</div>
      ${rc.length ? `<h3 style="margin:22px 0 6px">Recently viewed</h3><div class="results">${rc.map(p => resultRow(p)).join("")}</div>` : ""}
      <h3 style="margin:22px 0 10px">Shop by series</h3><div class="chips">${series.map(s => `<a class="chip" href="shop.html#${s.toLowerCase().replace(/\s+/g, "-")}">${esc(s)}</a>`).join("")}<a class="chip" href="accessories.html">Cases &amp; screen protectors</a><a class="chip" href="shop.html#deals">Deals</a></div>`;
  } else {
    const m = matches(q);
    out.innerHTML = m.length ? `<p class="muted" style="font-size:14px">${m.length} result${m.length > 1 ? "s" : ""}</p><div class="results">${m.slice(0, 12).map(([p, v]) => resultRow(p, v)).join("")}</div>`
      : `<div class="empty">No iPhones match “${esc(q)}”. Try a model like “14 Pro” or a size like “256GB”, or <a href="${wa("Hi " + S.brand + ", do you have " + q + "?")}" target="_blank" rel="noopener">ask us on WhatsApp</a>.</div>`;
  }
  fixImages(out);
}
if ($("#q")) {
  $("#q").addEventListener("input", e => drawSearch(e.target.value));
  $("#search-form").addEventListener("submit", e => e.preventDefault());
}
/* clicking a search result or card for a specific size opens that size */
document.addEventListener("click", e => {
  const a = e.target.closest("a[data-storage]");
  if (a && a.dataset.storage) store.set("reshine-pick", { id: a.getAttribute("href").split("#")[1], storage: a.dataset.storage });
  if (a && openPanel) close();
});

/* ---------- cart ---------- */
let cart = store.get("reshine-cart", []).filter(l => { const f = window.findItem(l.id, l.storage); return f && f.p.colours.some(c => c[0] === l.colour); });
const saveCart = () => { store.set("reshine-cart", cart); const n = cart.reduce((a, l) => a + l.qty, 0), c = $("#cart-count"); if (c) { c.textContent = n; c.dataset.n = n; } };
const lineInfo = l => { const { p, v } = window.findItem(l.id, l.storage); return { p, v, unit: priceOf(p, v), colourHex: p.colours.find(c => c[0] === l.colour)[1] }; };
const lineName = (p, l) => isAcc(p) ? `${p.name} for ${l.storage}${p.colours.length > 1 ? ", " + l.colour : ""}` : `${p.name} ${l.storage}, ${l.colour}`;
const subtotal = () => cart.reduce((a, l) => a + lineInfo(l).unit * l.qty, 0);
function addToCart(id, storage, colour) {
  const l = cart.find(x => x.id === id && x.storage === storage && x.colour === colour);
  if (l) l.qty = Math.min(S.maxQtyPerItem, l.qty + 1); else cart.push({ id, storage, colour, qty: 1 });
  saveCart(); drawCart(); if (openPanel !== $("#cart-panel")) open($("#cart-panel"));
}
function orderText() {
  return `Hi ${S.brand}, I'd like to order:\n` + cart.map(l => { const i = lineInfo(l); return `• ${l.qty} × ${lineName(i.p, l)} — ${hk(i.unit * l.qty)}`; }).join("\n") + `\nTotal: ${hk(subtotal())}`;
}
/* accessory rows with an Add button, used on phone pages and in the cart */
const accRow = (a, fit) => `<div class="acc-row"><span class="thumb fit">${media(a.image, "", a.colours[0][1], 26)}</span><span style="flex:1"><b>${esc(a.name)}</b><br><span class="note">For ${esc(fit)}</span></span><b>${hk(priceOf(a, a.variants.find(v => v.storage === fit)))}</b><button class="btn btn-ghost" type="button" style="min-height:44px;padding:0 16px" data-add-acc="${a.id}" data-fit="${esc(fit)}" aria-label="Add ${esc(a.name)} for ${esc(fit)}">Add</button></div>`;
const fitsFor = model => A.filter(a => a.variants.some(v => v.storage === model));
function suggestions() {
  const ph = cart.map(l => byId(l.id)).find(p => !isAcc(p)); if (!ph) return "";
  const have = new Set(cart.filter(l => isAcc(byId(l.id)) && l.storage === ph.name).map(l => byId(l.id).kind));
  const picks = ["case", "glass"].filter(k => !have.has(k)).map(k => fitsFor(ph.name).find(a => a.kind === k)).filter(Boolean);
  return picks.length ? `<div class="box" style="margin-top:16px;padding:14px"><b>Protect your new ${esc(ph.name)}</b>${picks.map(a => accRow(a, ph.name)).join("")}</div>` : "";
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-add-acc]"); if (!b) return;
  const a = byId(b.dataset.addAcc); addToCart(a.id, b.dataset.fit, a.colours[0][0]); toast(`Added ${a.name} for ${b.dataset.fit}`);
});
function drawCart(msg) {
  const body = $("#cart-body"), foot = $("#cart-foot"); if (!body) return;
  if (!cart.length) {
    body.innerHTML = `<div style="text-align:center;padding:40px 10px;display:flex;flex-direction:column;gap:14px;align-items:center"><p style="font-weight:600;font-size:18px">Your cart is empty</p><p class="muted">Factory-refurbished iPhone from ${hk(Math.min(...P.map(p => priceOf(p, cheapest(p)))))}, plus cases and screen protectors.</p><a class="btn btn-primary" href="shop.html">Shop iPhone</a></div>`;
    foot.innerHTML = ""; foot.hidden = true; return;
  }
  foot.hidden = false;
  body.innerHTML = cart.map((l, i) => {
    const x = lineInfo(l), d = dealFor(x.p, x.v);
    return `<div class="cart-line"><a class="thumb fit" href="product.html#${x.p.id}" data-storage="${esc(l.storage)}">${media(x.p.image, x.p.name, x.colourHex, 30)}</a>
      <div style="flex:1;display:flex;flex-direction:column;gap:4px"><b>${esc(x.p.name)}</b><span class="muted" style="font-size:14px">${isAcc(x.p) ? "For " + esc(l.storage) + (x.p.colours.length > 1 ? " · " + esc(l.colour) : "") : esc(l.storage) + " · " + esc(l.colour) + " · Unlocked"}</span>
      ${d ? `<span class="save" style="align-self:flex-start">Deal: HK$${d.discountHKD} off</span>` : ""}
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:4px">
        <span class="qty"><button type="button" data-dec="${i}" aria-label="One fewer">−</button><span aria-live="polite">${l.qty}</span><button type="button" data-inc="${i}" aria-label="One more"${l.qty >= S.maxQtyPerItem ? " disabled" : ""}>+</button></span>
        <b>${hk(x.unit * l.qty)}</b></div>
      <button class="link-btn" type="button" data-rm="${i}" style="align-self:flex-start">Remove</button></div></div>`;
  }).join("") + suggestions() + (cart.some(l => !isAcc(byId(l.id))) ? `<p class="note" style="margin-top:14px">Phone colour is a preference: we confirm it on WhatsApp before dispatch, and refund in full if it's unavailable.</p>` : "");
  foot.innerHTML = `${msg || ""}<div class="totals"><span>Subtotal</span><span>${hk(subtotal())}</span></div>
    <span class="note">${esc(S.deliveryNote)}. Prices include everything; nothing added at checkout.</span>
    <button class="btn btn-primary btn-block" type="button" id="checkout">Checkout securely</button>
    <a class="btn btn-ghost btn-block" href="${esc(wa(orderText()))}" target="_blank" rel="noopener">${ic.wa}Order on WhatsApp instead</a>
    <span class="note" style="text-align:center">${esc(S.paymentMethods)} · FPS via WhatsApp</span>`;
  fixImages(body);
  $("#checkout").addEventListener("click", checkout);
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-inc],[data-dec],[data-rm]"); if (!b) return;
  if (b.dataset.inc) cart[+b.dataset.inc].qty = Math.min(S.maxQtyPerItem, cart[+b.dataset.inc].qty + 1);
  if (b.dataset.dec) { const l = cart[+b.dataset.dec]; l.qty--; if (!l.qty) cart.splice(+b.dataset.dec, 1); }
  if (b.dataset.rm) cart.splice(+b.dataset.rm, 1);
  saveCart(); drawCart();
});
async function checkout() {
  if (S.demoMode) { drawCart(`<div class="form-msg warn">This is a demo website, so online payment is switched off. In the live shop this button opens secure card checkout.</div>`); return; }
  const btn = $("#checkout"); btn.disabled = true; btn.textContent = "Opening secure checkout…";
  try {
    const res = await fetch("/.netlify/functions/create-checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items: cart }) });
    const data = await res.json();
    if (res.ok && data.url) { location.href = data.url; return; }
    throw new Error(data.error || "unavailable");
  } catch (err) {
    drawCart(`<div class="form-msg warn">Online card payment isn't available right now. Please send your order on WhatsApp below and we'll confirm it and send an FPS or card payment link.</div>`);
  }
}
saveCart();
if (page === "thanks") { cart = []; saveCart(); }

/* toast */
let toastT;
function toast(t) { const el = $("#toast"); if (!el) return; el.textContent = t; el.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("on"), 3200); }

/* ---------- footer ---------- */
const ftr = $("#site-footer");
if (ftr) ftr.outerHTML = `
<footer class="site-footer">
  <div class="wrap">
    <div style="flex:1 1 260px;display:flex;flex-direction:column;gap:8px">
      <a class="logo" href="index.html" style="color:#fff"><span class="logo-mark">${ic.spark}</span>${esc(S.brand)}</a>
      <div>${esc(S.tagline)}</div><div>${esc(S.company)} · ${esc(S.brn)}</div><div>${esc(S.address)}</div>
      ${S.social.instagram || S.social.facebook ? `<div style="display:flex;gap:16px">${S.social.instagram ? `<a href="${esc(S.social.instagram)}" target="_blank" rel="noopener">Instagram</a>` : ""}${S.social.facebook ? `<a href="${esc(S.social.facebook)}" target="_blank" rel="noopener">Facebook</a>` : ""}</div>` : ""}
    </div>
    <div><h4>Shop</h4>${series.map(s => `<a href="shop.html#${s.toLowerCase().replace(/\s+/g, "-")}">${esc(s)}</a>`).join("")}<a href="accessories.html">Accessories</a><a href="shop.html#deals">Deals</a>${S.comingSoon.map(c => `<a href="coming-soon.html#${c.id}">${esc(c.name)} (soon)</a>`).join("")}</div>
    <div><h4>Help</h4><a href="policies.html#warranty">Warranty</a><a href="policies.html#returns">Returns</a><a href="policies.html#delivery">Delivery</a><a href="policies.html#privacy">Privacy</a><a href="policies.html#terms">Terms of sale</a></div>
    <div><h4>Company</h4><a href="about.html">About us</a><a href="about.html#cpo">What is CPO?</a><a href="sell.html">Sell your phone</a><a href="about.html#business">For business</a></div>
    <div><h4>Contact</h4><a href="${wa("Hi " + S.brand)}" target="_blank" rel="noopener">WhatsApp +${esc(S.whatsapp)}</a><a href="mailto:${esc(S.email)}">${esc(S.email)}</a></div>
  </div>
  <div class="legal"><div class="wrap">© ${new Date().getFullYear()} ${esc(S.company)}. iPhone, iPad, MacBook, Apple Watch and AirPods are trademarks of Apple Inc., registered in the U.S. and other countries. ${esc(S.brand)} is an independent seller and is not affiliated with or endorsed by Apple Inc.</div></div>
</footer>
<a class="wa-float" href="${wa("Hi " + S.brand + ", I have a question.")}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21l1.7-5A8.5 8.5 0 1 1 8 19.3z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-2-2l.8-1-1-2z"/></svg></a>`;

/* =====================================================================
   FORMS — sent to Netlify Forms; if that isn't available, offer WhatsApp
   ===================================================================== */
$$("form[data-netlify]").forEach(f => f.addEventListener("submit", async e => {
  e.preventDefault();
  const msg = f.querySelector("[data-msg]"), btn = f.querySelector("button[type=submit]");
  const fd = new FormData(f);
  if (btn) btn.disabled = true;
  try {
    const res = await fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(fd).toString() });
    if (!res.ok) throw new Error(res.status);
    msg.className = "form-msg full"; msg.textContent = f.dataset.thanks || "Thank you, we've received your message.";
    f.reset();
  } catch (err) {
    const lines = [...fd.entries()].filter(([k]) => !["form-name", "bot-field"].includes(k)).map(([k, v]) => `${k}: ${v}`).join("\n");
    msg.className = "form-msg warn full";
    msg.innerHTML = `We couldn't send this from the website just now. <a href="${esc(wa((f.dataset.title || "Message") + "\n" + lines))}" target="_blank" rel="noopener">Send it on WhatsApp instead</a> or email ${esc(S.email)}.`;
  }
  msg.hidden = false; if (btn) btn.disabled = false;
}));

/* =====================================================================
   HOME PAGE
   ===================================================================== */
const trustItems = () => [
  [ic.shield, S.warrantyMonths + "-month warranty", "Repair or replace if anything fails"],
  [ic.back, S.returnDays + "-day returns", "Change your mind, get a refund"],
  [ic.tag, "Factory-refurbished", "Not grey-market, not street-market"],
  [ic.check, (S.inspectionPoints ? S.inspectionPoints + "-point" : "Full") + " inspection", "Battery " + S.batteryMin + "%+ on every phone"]
];
if ($("#trust")) $("#trust").innerHTML = trustItems().map(([i, b, s]) => `<div><span style="color:var(--brand)">${i}</span><p><b>${esc(b)}</b><span>${esc(s)}</span></p></div>`).join("");

if (page === "home") {
  const art = $("#hero-art");
  art.innerHTML = [P[0], P[1], P[3]].map((p, i) => media(p.image, p.name, p.colours[0][1], [118, 140, 108][i])).join("");
  fixImages(art);

  $("#new-rail").innerHTML = P.filter(p => p.isNew).map(p => card(p)).join("");

  $("#tiles").innerHTML = series.map(s => { const ps = P.filter(p => p.series === s), p = ps[0];
    return `<a class="tile" href="shop.html#${s.toLowerCase().replace(/\s+/g, "-")}"><span class="art">${media(p.image, "", p.colours[0][1], 54)}</span>${esc(s)}<small>From ${hk(Math.min(...ps.map(x => priceOf(x, cheapest(x)))))}</small></a>`; }).join("")
    + S.comingSoon.map(c => `<a class="tile" href="coming-soon.html#${c.id}"><span class="art" style="color:var(--muted)">${svg(c.id === "ipad" ? '<rect x="5" y="2.5" width="14" height="19" rx="2"/><path d="M11 18.5h2"/>' : c.id === "macbook" ? '<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19h20"/>' : c.id === "watch" ? '<rect x="6" y="6" width="12" height="12" rx="3"/><path d="M9 6V3h6v3M9 18v3h6v-3"/>' : '<path d="M5 14a7 7 0 0 1 14 0"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>', 64, 1.4)}</span>${esc(c.name)}<small>Coming soon</small></a>`).join("");

  const dsec = $("#deal-sec");
  if (deal) {
    const p = byId(deal.id), v = p.variants.find(x => x.storage === deal.storage);
    dsec.innerHTML = `<div class="deal"><div class="copy"><span class="tag">Deal of the week · ends ${esc(deal.ends)}</span><h2>${esc(p.name)} ${esc(v.storage)}</h2>
      <p>HK$${deal.discountHKD} off our usual price, applied automatically at checkout. No code needed.</p>
      <div class="price-row"><span class="big">${hk(priceOf(p, v))}</span><span class="was">${hk(regular(v))}</span></div>
      <div class="actions"><a class="btn btn-primary" href="product.html#${p.id}" data-storage="${esc(v.storage)}">Shop the deal</a></div></div>
      <div class="art">${media(p.image, p.name, (p.colours.find(x => light(x[1])) || p.colours[0])[1], 120)}</div></div>`;
    fixImages(dsec);
  } else dsec.hidden = true;

  const under = []; P.forEach(p => p.variants.forEach(v => { if (priceOf(p, v) < S.dealsUnderHKD) under.push([p, v]); }));
  under.sort((a, b) => priceOf(...a) - priceOf(...b));
  $("#under-title").textContent = "iPhone under " + hk(S.dealsUnderHKD);
  $("#under-grid").innerHTML = under.slice(0, 4).map(([p, v]) => card(p, v.storage)).join("") || '<div class="empty">Nothing under this price right now.</div>';

  const tabs = $("#pick-tabs"); let cur = series[0];
  const drawPicks = () => {
    tabs.innerHTML = series.map(s => `<button class="chip" type="button" aria-pressed="${s === cur}" data-tab="${esc(s)}">${esc(s)}</button>`).join("");
    $("#pick-rail").innerHTML = P.filter(p => p.series === cur).flatMap(p => p.variants.map(v => card(p, v.storage))).join("");
    fixImages($("#pick-rail")); $("#pick-rail").scrollLeft = 0;
  };
  tabs.addEventListener("click", e => { const b = e.target.closest("button"); if (b) { cur = b.dataset.tab; drawPicks(); } });
  drawPicks();

  const ar = $("#acc-rail"); if (ar) ar.innerHTML = A.map(a => card(a)).join("");
  const rsec = $("#reviews-sec");
  if (R.length) {
    const avg = R.reduce((a, r) => a + r.rating, 0) / R.length;
    rsec.innerHTML = `<div class="wrap"><div class="sec-head"><div><h2>Trusted by our customers</h2><p class="lede">${starsHtml({ avg, n: R.length })}</p></div></div>
      <div class="grid">${R.slice(-6).reverse().map(r => `<div class="box"><span class="stars"><b>${starTxt(r.rating)}</b></span><p style="margin:8px 0">${esc(r.text)}</p><span class="note">${esc(r.name)} · ${esc((byId(r.product) || {}).name || "")}</span></div>`).join("")}</div></div>`;
  } else rsec.hidden = true;

  const faqs = [
    ["What does Certified Pre-Owned (CPO) mean?", "CPO is the industry term for a used phone restored to a defined standard by an authorised refurbisher, then inspected and sold with a warranty. It is not a phone that has simply been wiped and resold."],
    ["Who refurbishes the phones?", "Our phones come from iFengPai's factory refurbishment programme. [CONFIRM WORDING AGAINST DISTRIBUTOR AGREEMENT]"],
    ["What does the warranty cover?", `Any functional fault for ${S.warrantyMonths} months from delivery. We repair or replace the phone. Accidental damage, liquid damage and unauthorised repairs are not covered.`],
    ["Can I choose the colour?", "Pick your preferred colour when you order. Stock moves quickly, so we confirm the colour with you on WhatsApp before dispatch, and you can cancel for a full refund if it isn't available."],
    ["Will it work on my network?", "Yes. Every phone is unlocked and works with all Hong Kong networks."],
    ["How do I pay?", `Secure checkout by Stripe (${S.paymentMethods}). You can also order on WhatsApp and pay by FPS.`],
    ["Can I sell or trade in my old phone?", "Yes. Tell us the model and condition on our Sell page and we'll send you a quote."]
  ];
  $("#faq-list").innerHTML = faqs.map(([q, a], i) => `<details class="qa"${i ? "" : " open"}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("");
  fixImages(); wireRails();
}

/* =====================================================================
   SHOP PAGE  (shop.html, shop.html#iphone-15, shop.html#deals, shop.html#search)
   ===================================================================== */
if (page === "shop") {
  const sizes = [...new Set(P.flatMap(p => p.variants.map(v => v.storage)))].sort((a, b) => (parseInt(a) * (a.includes("TB") ? 1024 : 1)) - (parseInt(b) * (b.includes("TB") ? 1024 : 1)));
  const bands = [["any", "Any price", 0, 1e9], ["u5", "Under HK$5,000", 0, 5000], ["5to7", "HK$5,000 – 7,000", 5000, 7000], ["7to9", "HK$7,000 – 9,000", 7000, 9000], ["o9", "Over HK$9,000", 9000, 1e9]];
  const f = { series: new Set(), sizes: new Set(), band: "any", deals: false, q: "", sort: "featured" };
  $("#f-series").innerHTML = '<legend>Series</legend>' + series.map(s => `<label><input type="checkbox" value="${esc(s)}" name="series">${esc(s)}</label>`).join("");
  $("#f-size").innerHTML = '<legend>Storage</legend>' + sizes.map(s => `<label><input type="checkbox" value="${esc(s)}" name="size">${esc(s)}</label>`).join("");
  $("#f-price").innerHTML = '<legend>Price</legend>' + bands.map(b => `<label><input type="radio" name="band" value="${b[0]}"${b[0] === "any" ? " checked" : ""}>${b[1]}</label>`).join("");
  function fromHash() {
    const h = location.hash.slice(1);
    f.series.clear(); f.deals = false; f.q = "";
    const s = series.find(x => x.toLowerCase().replace(/\s+/g, "-") === h);
    if (s) f.series.add(s);
    if (h === "deals") f.deals = true;
    if (h === "search") f.q = store.get("reshine-q", "");
    $$("#f-series input").forEach(i => { i.checked = f.series.has(i.value); });
    $("#f-deals").checked = f.deals;
    draw();
  }
  function draw() {
    const [, , lo, hi] = bands.find(b => b[0] === f.band);
    let list = P.map(p => {
      let vs = p.variants.filter(v => (!f.sizes.size || f.sizes.has(v.storage)) && priceOf(p, v) >= lo && priceOf(p, v) < hi);
      if (f.deals) vs = vs.filter(v => compareOf(p, v) || priceOf(p, v) < S.dealsUnderHKD);
      if (f.q) vs = vs.filter(v => matches(f.q).some(([mp, mv]) => mp === p && (mv === v || !/\d+(gb|tb)/i.test(f.q))));
      return vs.length && (!f.series.size || f.series.has(p.series)) ? [p, vs] : null;
    }).filter(Boolean);
    const from = ([p, vs]) => priceOf(p, cheapest(p, vs));
    if (f.sort === "low") list.sort((a, b) => from(a) - from(b));
    if (f.sort === "high") list.sort((a, b) => from(b) - from(a));
    if (f.sort === "newest") list.sort((a, b) => b[0].series.localeCompare(a[0].series));
    const title = f.q ? `Results for “${f.q}”` : f.deals ? "Deals" : f.series.size === 1 ? [...f.series][0] + " series" : "All iPhone";
    $("#shop-title").textContent = title; document.title = `${title} | ${S.brand}`;
    $("#shop-count").textContent = `${list.length} model${list.length === 1 ? "" : "s"}`;
    $("#shop-grid").innerHTML = list.length ? list.map(([p, vs]) => vs.length === 1 && (f.sizes.size || f.q) ? card(p, vs[0].storage) : card(p)).join("")
      : `<div class="empty" style="grid-column:1/-1">No iPhones match these filters. <button class="link-btn" type="button" id="clear2">Clear filters</button></div>`;
    fixImages($("#shop-grid"));
    const c2 = $("#clear2"); if (c2) c2.addEventListener("click", clear);
  }
  function clear() { f.series.clear(); f.sizes.clear(); f.band = "any"; f.deals = false; f.q = ""; $$("#filters input").forEach(i => { i.checked = i.value === "any"; }); history.replaceState(null, "", "shop.html"); draw(); }
  $("#filters").addEventListener("change", e => {
    const i = e.target;
    if (i.name === "series") i.checked ? f.series.add(i.value) : f.series.delete(i.value);
    if (i.name === "size") i.checked ? f.sizes.add(i.value) : f.sizes.delete(i.value);
    if (i.name === "band") f.band = i.value;
    if (i.id === "f-deals") f.deals = i.checked;
    draw();
  });
  $("#sort").addEventListener("change", e => { f.sort = e.target.value; draw(); });
  $("#clear").addEventListener("click", clear);
  addEventListener("hashchange", fromHash);
  fromHash();
}
/* search "Enter" with no single match goes to the shop page */
if ($("#search-form")) $("#search-form").addEventListener("submit", () => {
  const q = $("#q").value.trim(); if (!q) return;
  const res = $$("#search-out .result");
  if (res.length === 1) { res[0].click(); location.href = res[0].href; return; }
  store.set("reshine-q", q);
  if (page === "shop" && location.hash === "#search") { close(); dispatchEvent(new HashChangeEvent("hashchange")); }
  else location.href = "shop.html#search";
});

/* =====================================================================
   PRODUCT PAGE  (product.html#iphone-15-pro)
   ===================================================================== */
if (page === "product") {
  const root = $("#pdp");
  let st = {};
  const render = () => {
    const rf = $("#review-form"); if (rf && root.contains(rf)) document.body.appendChild(rf);
    const p = byId(location.hash.slice(1)) || P[0], acc = isAcc(p);
    if (st.id !== p.id) {
      const pick = store.get("reshine-pick", null), mine = store.get("reshine-myphone", "");
      let si = pick && pick.id === p.id ? p.variants.findIndex(v => v.storage === pick.storage) : -1;
      if (si < 0 && acc) si = p.variants.findIndex(v => v.storage === mine);
      if (!acc) store.set("reshine-myphone", p.name);
      st = { id: p.id, colour: 0, storage: si >= 0 ? si : 0, img: 0 };
      store.set("reshine-recent", [p.id, ...store.get("reshine-recent", []).filter(x => x !== p.id)].slice(0, 4));
    }
    const v = p.variants[st.storage], col = p.colours[st.colour], pr = priceOf(p, v), c = compareOf(p, v), d = dealFor(p, v), r = rating(p.id);
    const imgs = p.images || [p.image];
    const rv = R.filter(x => x.product === p.id);
    document.title = `${p.name} — Certified Pre-Owned | ${S.brand}`;
    root.innerHTML = `
    <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a> / ${acc ? '<a href="accessories.html">Accessories</a>' : `<a href="shop.html#${p.series.toLowerCase().replace(/\s+/g, "-")}">${esc(p.series)}</a>`} / ${esc(p.name)}</nav>
    <div class="pdp">
      <div class="gallery">
        <div class="gallery-main">${media(imgs[st.img], p.name + " in " + col[0], col[1], 170)}</div>
        ${imgs.length > 1 ? `<div class="chips">${imgs.map((s, i) => `<button class="chip" type="button" data-img="${i}" aria-pressed="${i === st.img}">Photo ${i + 1}</button>`).join("")}</div>` : ""}
        <p class="note" style="text-align:center">${acc ? "Illustration. Made to fit the " + esc(v.storage) + "." : "Photo shows the model. Every phone is inspected; minor signs of previous use are possible."}</p>
      </div>
      <div class="buybox">
        <div><span class="pill">${d ? "Deal of the week" : esc(p.badge)}</span>
          <h1 style="margin-top:14px">${esc(p.name)}</h1>
          <p class="muted" style="margin-top:8px">${acc ? esc(p.blurb) : "Certified Pre-Owned · Factory refurbished · Unlocked"}</p>
          ${r ? `<a href="#reviews" style="text-decoration:none;display:inline-block;margin-top:8px">${starsHtml(r)}</a>` : ""}</div>
        <div><div class="opt-label">${acc ? "Choose your iPhone" : "Storage"}${acc ? `<span>${esc(v.storage)}</span>` : ""}</div>
          <div class="opts">${p.variants.map((x, i) => `<button class="opt" type="button" data-st="${i}" aria-pressed="${i === st.storage}">${esc(acc ? x.storage.replace("iPhone ", "") : x.storage)}${acc ? "" : `<small>${hk(priceOf(p, x))}</small>`}</button>`).join("")}</div>
          ${acc ? '<p class="note" style="margin-top:8px">Not sure which model you have? Settings › General › About › Model Name.</p>' : ""}</div>
        ${acc && p.colours.length < 2 ? "" : `<div><div class="opt-label">${acc ? "Colour" : "Colour preference"} <span>${esc(col[0])}</span></div>
          <div class="opts">${p.colours.map((x, i) => `<button class="opt color-opt" type="button" data-col="${i}" aria-pressed="${i === st.colour}" aria-label="${esc(x[0])}" title="${esc(x[0])}" style="background:${x[1]}"></button>`).join("")}</div>
          ${acc ? "" : '<p class="note" style="margin-top:8px">We confirm colour availability on WhatsApp before dispatch.</p>'}</div>`}
        <div style="display:flex;flex-direction:column;gap:12px">
          <div class="price-row"><span class="big-price"${c ? ' style="color:var(--sale)"' : ""}>${hk(pr)}</span>${c ? `<span class="was" style="font-size:18px">${hk(c.was)}</span><span class="save">Save ${c.pct}%${v.newPriceHKD ? " vs new" : ""}</span>` : ""}</div>
          ${d ? `<p class="note"><b style="color:var(--sale)">Deal of the week:</b> HK$${d.discountHKD} off, ends ${esc(d.ends)}. Applied automatically.</p>` : ""}
          <div class="actions">
            <button class="btn btn-primary" style="flex:1 1 200px" type="button" id="add">Add to cart</button>
            <button class="btn btn-dark" style="flex:1 1 160px" type="button" id="buy">Buy now</button>
          </div>
          <a class="btn btn-ghost" href="${esc(wa(`Hi ${S.brand}, a question about the ${p.name} ${v.storage}:`))}" target="_blank" rel="noopener">${ic.wa}Ask a question on WhatsApp</a>
        </div>
        ${acc ? `<ul class="ticks">
          <li>Made for the ${esc(v.storage)}: cut-outs for buttons, ports and camera</li>
          <li>${S.returnDays}-day returns if unused and in its packaging</li>
          <li>${esc(S.deliveryNote)}, dispatched in ${esc(S.dispatchDays)}</li>
        </ul>` : `<ul class="ticks">
          <li>${S.warrantyMonths}-month ${esc(S.brand)} warranty</li>
          <li>Battery health ${S.batteryMin}% or higher</li>
          <li>${S.returnDays}-day returns, full refund</li>
          <li>${esc(S.deliveryNote)}, dispatched in ${esc(S.dispatchDays)}</li>
          <li>In the box: ${esc(S.inTheBox)}</li>
        </ul>`}
        ${acc ? "" : `<div class="box"><b>Protect it from day one</b>${fitsFor(p.name).map(a => accRow(a, p.name)).join("")}</div>`}
        ${acc ? `<div class="faq" style="margin:0">
          <details class="qa"><summary>Will it fit my iPhone?</summary><p>Choose your exact model above. Each size is cut for that model only; a Pro case won't fit a Pro Max.</p></details>
          <details class="qa"><summary>Can I return it?</summary><p>Yes, within ${S.returnDays} days if it's unused and in its packaging. See <a href="policies.html#returns">returns</a>.</p></details>
        </div>` : `<div class="faq" style="margin:0">
          <details class="qa"><summary>What does Certified Pre-Owned mean?</summary><p>A used iPhone restored at a factory refurbishment line, fully tested, data-wiped, inspected and sealed with our ${S.warrantyMonths}-month warranty.</p></details>
          <details class="qa"><summary>Is it locked to a network?</summary><p>No. It's unlocked and works on every Hong Kong network.</p></details>
          <details class="qa"><summary>What if something goes wrong?</summary><p>Message us on WhatsApp. We repair or replace any functional fault within ${S.warrantyMonths} months. See <a href="policies.html#warranty">warranty</a>.</p></details>
        </div>`}
      </div>
    </div>
    <section id="reviews" style="padding-bottom:56px">
      <div class="sec-head"><h2>Customer reviews</h2>${r ? starsHtml(r) : ""}</div>
      ${rv.length ? rv.slice().reverse().map(x => `<div class="review"><span class="stars"><b>${starTxt(x.rating)}</b></span><p>${esc(x.text)}</p><span class="note">${esc(x.name)} · ${esc(x.date)}</span></div>`).join("") : `<p class="muted">No reviews for the ${esc(p.name)} yet. Bought one from us? We'd love to hear how it's going.</p>`}
      <div id="review-slot" style="margin-top:24px"></div>
    </section>
    <section style="padding-bottom:64px"><div class="sec-head"><h2>You may also like</h2>${railNav("also")}</div>
      ${rail("also", acc ? fitsFor(v.storage).filter(x => x.id !== p.id).map(x => card(x, v.storage)).join("") + P.filter(x => x.name === v.storage).map(x => card(x)).join("")
        : P.filter(x => x.id !== p.id).sort((a, b) => (b.series === p.series) - (a.series === p.series)).map(x => card(x)).join(""))}</section>`;
    const form = $("#review-form"); // the static review form lives in product.html so Netlify can detect it
    if (form) { form.hidden = false; form.querySelector("[name=product]").value = p.name; $("#review-slot").appendChild(form); }
    fixImages(root); wireRails(root);
    $("#add").addEventListener("click", () => { addToCart(p.id, v.storage, col[0]); toast(`Added ${p.name} ${v.storage} to your cart`); });
    $("#buy").addEventListener("click", () => { addToCart(p.id, v.storage, col[0]); checkout(); });
  };
  root.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.st) { st.storage = +b.dataset.st; render(); }
    if (b.dataset.col) { st.colour = +b.dataset.col; render(); }
    if (b.dataset.img) { st.img = +b.dataset.img; render(); }
  });
  addEventListener("hashchange", () => { render(); scrollTo(0, 0); });
  render();
}

/* =====================================================================
   SELL, COMING-SOON, THANK-YOU PAGES
   ===================================================================== */
if (page === "sell") {
  const models = ["iPhone 16 Pro Max", "iPhone 16 Pro", "iPhone 16 Plus", "iPhone 16", "iPhone 15 Pro Max", "iPhone 15 Pro", "iPhone 15 Plus", "iPhone 15", "iPhone 14 Pro Max", "iPhone 14 Pro", "iPhone 14 Plus", "iPhone 14", "iPhone 13 Pro Max", "iPhone 13 Pro", "iPhone 13", "iPhone 13 mini", "iPhone 12 Pro Max", "iPhone 12 Pro", "iPhone 12", "iPhone 12 mini", "iPhone 11 Pro Max", "iPhone 11 Pro", "iPhone 11", "Other model"];
  $("#sell-model").insertAdjacentHTML("beforeend", models.map(m => `<option>${m}</option>`).join(""));
}
if (page === "accessories") {
  const models = P.map(p => p.name), sel = $("#acc-model");
  sel.insertAdjacentHTML("beforeend", models.map(m => `<option>${esc(m)}</option>`).join(""));
  const mine = store.get("reshine-myphone", ""); if (models.includes(mine)) sel.value = mine;
  const types = [["all", "All accessories"], ["cases", "Cases"], ["screen", "Screen protectors"]];
  let type = "all";
  const draw = () => {
    const h = location.hash.slice(1); type = types.some(t => t[0] === h) ? h : "all";
    $("#acc-types").innerHTML = types.map(([k, t]) => `<a class="chip" href="accessories.html#${k}" aria-pressed="${k === type}">${t}</a>`).join("");
    const m = sel.value;
    const list = A.filter(a => type === "all" || (type === "cases" ? a.kind === "case" : a.kind === "glass")).filter(a => !m || a.variants.some(v => v.storage === m));
    $("#acc-title").textContent = (type === "cases" ? "Cases" : type === "screen" ? "Screen protectors" : "Cases & screen protectors") + (m ? " for " + m : "");
    $("#acc-grid").innerHTML = list.map(a => card(a, m || undefined)).join("") || '<div class="empty" style="grid-column:1/-1">Nothing for this model yet.</div>';
    fixImages($("#acc-grid"));
  };
  sel.addEventListener("change", () => { if (sel.value) store.set("reshine-myphone", sel.value); draw(); });
  addEventListener("hashchange", draw); draw();
}
if (page === "soon") {
  const draw = () => {
    const c = S.comingSoon.find(x => x.id === location.hash.slice(1)) || S.comingSoon[0];
    $("#soon-title").textContent = `${c.name} is coming soon`;
    $("#soon-cat").value = c.name;
    document.title = `${c.name} — coming soon | ${S.brand}`;
    $("#soon-others").innerHTML = S.comingSoon.filter(x => x !== c).map(x => `<a class="chip" href="coming-soon.html#${x.id}">${esc(x.name)}</a>`).join("") + `<a class="chip" href="shop.html">Shop iPhone now</a>`;
  };
  addEventListener("hashchange", draw); draw();
}
if (page === "thanks" && $("#thanks-wa")) $("#thanks-wa").href = wa(`Hi ${S.brand}, I've just paid for an order. My name is `);
}
