/* Reshine — per-phone listings demo. One listing = one physical phone with its own reference. */
{
const S = window.SETTINGS, L = window.LISTINGS, ACC = window.ACCESSORIES;
const $ = (q, r = document) => r.querySelector(q);
const $$ = (q, r = document) => [...r.querySelectorAll(q)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const hk = n => "HK$" + Number(n).toLocaleString("en-HK");
const wa = t => "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent(t);
const page = document.body.dataset.page;
const byRef = r => L.find(x => x.ref === r);
const avail = () => L.filter(x => x.status === "available");
const slug = s => s.toLowerCase().replace(/\s+/g, "-");
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};

/* ---------- colours ---------- */
const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const hex = a => "#" + a.map(c => Math.max(0, Math.min(255, Math.round(c))).toString(16).padStart(2, "0")).join("");
const shade = (h, amt) => hex(rgb(h).map(c => c + amt * 2.55));
const tint = (h, k = .86) => hex(rgb(h).map(c => c + (255 - c) * k));
const light = h => { const [r, g, b] = rgb(h); return .299 * r + .587 * g + .114 * b > 170; };

/* ---------- illustrations: the six standard views (replace with real photos) ---------- */
const VIEWS = ["Back", "Screen on", "Screen off", "Sides and ports", "Wear close-up", "Battery health"];
let gid = 0;
const svg = (inner, vb = "0 0 100 205") => `<svg viewBox="${vb}" aria-hidden="true">${inner}</svg>`;
function back(h, pro) {
  const id = ++gid, lt = light(h), ring = shade(h, lt ? -28 : 18), side = shade(h, -25);
  const pos = pro ? [[19, 19], [19, 37], [35, 28]] : [[19, 19], [19, 37]], fl = pro ? [36, 13] : [35, 19];
  return svg(`<defs><linearGradient id="b${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shade(h, 14)}"/><stop offset=".55" stop-color="${h}"/><stop offset="1" stop-color="${shade(h, -12)}"/></linearGradient><radialGradient id="l${id}" cx=".38" cy=".35" r=".7"><stop offset="0" stop-color="#4d6278"/><stop offset=".55" stop-color="#141a22"/><stop offset="1" stop-color="#05070a"/></radialGradient><clipPath id="c${id}"><rect x="2.2" y="2.2" width="95.6" height="200.6" rx="14.6"/></clipPath></defs>
    <rect x="98.6" y="52" width="1.4" height="24" rx=".7" fill="${side}"/><rect x="0" y="44" width="1.4" height="12" rx=".7" fill="${side}"/><rect x="0" y="62" width="1.4" height="18" rx=".7" fill="${side}"/>
    <rect x=".8" y=".8" width="98.4" height="203.4" rx="16" fill="${shade(h, lt ? -22 : 22)}"/>
    <rect x="2.2" y="2.2" width="95.6" height="200.6" rx="14.6" fill="url(#b${id})"/>
    <g clip-path="url(#c${id})"><path d="M0 70 L70 0 L92 0 L0 92Z" fill="#fff" opacity=".09"/><path d="M0 110 L100 10 L100 24 L0 124Z" fill="#fff" opacity=".05"/></g>
    <rect x="7.5" y="7.5" width="41" height="41" rx="11.5" fill="${shade(h, lt ? -7 : 9)}" stroke="${shade(h, lt ? -16 : 20)}" stroke-width=".8"/>
    ${pos.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7.6" fill="#16191d" stroke="${ring}" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="4.3" fill="url(#l${id})"/><circle cx="${x - 1.5}" cy="${y - 1.6}" r="1.1" fill="#fff" opacity=".55"/>`).join("")}
    <circle cx="${fl[0]}" cy="${fl[1]}" r="2.6" fill="#F4ECD3" stroke="${ring}" stroke-width=".6"/>`);
}
const frame = h => `<rect x=".8" y=".8" width="98.4" height="203.4" rx="16" fill="${shade(h, light(h) ? -22 : 22)}"/><rect x="2.4" y="2.4" width="95.2" height="200.2" rx="14.6" fill="#08090b"/>`;
function front(h, on) {
  const id = ++gid;
  const screen = on
    ? `<defs><linearGradient id="w${id}" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="${shade(h, 28)}"/><stop offset=".6" stop-color="${shade(h, -18)}"/><stop offset="1" stop-color="${shade(h, -45)}"/></linearGradient></defs>
       <rect x="4.6" y="4.6" width="90.8" height="195.8" rx="12.6" fill="url(#w${id})"/>
       <circle cx="78" cy="150" r="38" fill="#fff" opacity=".12"/><circle cx="20" cy="170" r="26" fill="#000" opacity=".1"/>
       <text x="50" y="52" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="24" font-weight="600" fill="#fff">10:08</text>
       <text x="50" y="30" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="5.6" fill="#fff" opacity=".9">Sunday 13 December</text>
       <rect x="34" y="193" width="32" height="2.2" rx="1.1" fill="#fff" opacity=".8"/>`
    : `<defs><linearGradient id="o${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22262b"/><stop offset="1" stop-color="#050607"/></linearGradient></defs>
       <rect x="4.6" y="4.6" width="90.8" height="195.8" rx="12.6" fill="url(#o${id})"/><path d="M5 120 L95 30 L95 44 L5 134Z" fill="#fff" opacity=".07"/>`;
  return svg(frame(h) + screen + `<rect x="40" y="8.5" width="20" height="5.6" rx="2.8" fill="#000"/>`);
}
function battery(h, pct) {
  return svg(frame(h) + `<rect x="4.6" y="4.6" width="90.8" height="195.8" rx="12.6" fill="#F2F4F3"/><rect x="40" y="8.5" width="20" height="5.6" rx="2.8" fill="#000"/>
    <text x="10" y="34" font-family="Inter,Arial,sans-serif" font-size="9" font-weight="700" fill="#111">Battery</text>
    <rect x="8" y="44" width="84" height="58" rx="6" fill="#fff"/>
    <text x="14" y="58" font-family="Inter,Arial,sans-serif" font-size="6.2" fill="#444">Maximum capacity</text>
    <text x="14" y="82" font-family="Inter,Arial,sans-serif" font-size="20" font-weight="700" fill="#1D6B48">${pct}%</text>
    <rect x="14" y="90" width="72" height="4.5" rx="2.2" fill="#E3E8E5"/><rect x="14" y="90" width="${72 * pct / 100}" height="4.5" rx="2.2" fill="#1D6B48"/>
    <text x="10" y="118" font-family="Inter,Arial,sans-serif" font-size="5" fill="#666">Checked by Reshine before listing</text>`);
}
function sides(h) {
  const e = shade(h, light(h) ? -20 : 18), b = shade(h, -30);
  const prof = x => `<rect x="${x}" y="4" width="13" height="150" rx="6.5" fill="${e}"/><rect x="${x + 2}" y="4" width="3" height="150" rx="1.5" fill="#fff" opacity=".18"/>`;
  return svg(`${prof(16)}<rect x="13.6" y="36" width="2.6" height="10" rx="1.2" fill="${b}"/><rect x="13.6" y="52" width="2.6" height="17" rx="1.2" fill="${b}"/><rect x="13.6" y="74" width="2.6" height="17" rx="1.2" fill="${b}"/>
    ${prof(62)}<rect x="74.8" y="50" width="2.6" height="26" rx="1.2" fill="${b}"/>
    <text x="22.5" y="166" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="6" fill="#55605a">Left</text><text x="68.5" y="166" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="6" fill="#55605a">Right</text>
    <rect x="8" y="176" width="84" height="15" rx="7.5" fill="${e}"/><rect x="43" y="181" width="14" height="5" rx="2.5" fill="#15181b"/>
    ${[22, 26, 30, 34, 66, 70, 74, 78].map(x => `<circle cx="${x}" cy="183.5" r="1.1" fill="#15181b"/>`).join("")}
    <text x="50" y="201" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="6" fill="#55605a">Bottom</text>`);
}
function closeup(h, wear) {
  const id = ++gid, lt = light(h);
  const spots = { edge: [[60, 128], [74, 124]], frame: [[30, 70], [28, 92]], corner: [[44, 44], [52, 40]], camera: [[110, 60], [116, 54]], back: [[96, 104], [104, 98]] }[wear];
  const marks = spots ? spots.map(([x, y]) => `<path d="M${x - 6} ${y + 2} q6 -5 12 -3" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".85"/><path d="M${x - 3} ${y + 5} l7 -2" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".7"/>`).join("") : "";
  const ring = spots ? `<circle cx="${(spots[0][0] + spots[1][0]) / 2}" cy="${(spots[0][1] + spots[1][1]) / 2}" r="22" fill="none" stroke="#E8A400" stroke-width="2.4" stroke-dasharray="5 4"/>` : "";
  return svg(`<defs><linearGradient id="z${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shade(h, 16)}"/><stop offset="1" stop-color="${shade(h, -14)}"/></linearGradient></defs>
    <rect x="14" y="14" width="230" height="230" rx="52" fill="${shade(h, lt ? -24 : 24)}"/><rect x="22" y="22" width="220" height="220" rx="46" fill="url(#z${id})"/>
    ${wear === "camera" ? `<rect x="80" y="30" width="80" height="80" rx="22" fill="${shade(h, lt ? -7 : 9)}"/><circle cx="104" cy="58" r="15" fill="#16191d"/>` : ""}
    <path d="M22 120 L120 22 L150 22 L22 150Z" fill="#fff" opacity=".07"/>${marks}${ring}`, "0 0 160 160");
}
const viewArt = (x, i) => [() => back(x.hex, /pro/i.test(x.model)), () => front(x.hex, true), () => front(x.hex, false), () => sides(x.hex), () => closeup(x.hex, x.wear), () => battery(x.hex, x.battery)][i]();
const artBox = (x, i = 0) => `<span class="art${i === 4 ? " sq" : ""}">${viewArt(x, i)}</span>`;
function accArt(a, h) {
  const id = ++gid;
  if (a.kind === "glass") {
    const dark = !light(h);
    return svg(`<defs><linearGradient id="g${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${dark ? "#56606a" : "#fff"}"/><stop offset=".45" stop-color="${dark ? "#2b3238" : "#dbe8f1"}"/><stop offset=".52" stop-color="${dark ? "#4a545e" : "#fff"}"/><stop offset="1" stop-color="${dark ? "#22282d" : "#cfdee9"}"/></linearGradient></defs>
      <rect x="1" y="1" width="98" height="203" rx="16" fill="url(#g${id})" stroke="#9fb3c2"/><circle cx="50" cy="11" r="2.8" fill="#1b1f23" opacity=".55"/><path d="M8 120 L92 36 L92 46 L8 130Z" fill="#fff" opacity="${dark ? ".08" : ".55"}"/>`);
  }
  const clear = a.colours.length === 1 && /clear/i.test(a.colours[0][0]), edge = clear ? "#a9bdcb" : shade(h, light(h) ? -14 : 12);
  return svg(`<rect x="1" y="1" width="98" height="203" rx="17" fill="${edge}"/><rect x="3" y="3" width="94" height="199" rx="15" fill="${clear ? "#dfe9f0" : h}"${clear ? ' fill-opacity=".7"' : ""}/>
    <path d="M3 70 L70 3 L92 3 L3 92Z" fill="#fff" opacity="${clear ? ".55" : ".05"}"/><rect x="5.5" y="5.5" width="45" height="45" rx="13" fill="#F4F6F5" stroke="${edge}" stroke-width="1.6"/>
    ${/magnetic/i.test(a.name) ? '<circle cx="50" cy="118" r="25" fill="none" stroke="#6e8798" stroke-opacity=".55" stroke-width="3"/>' : ""}`);
}

/* ---------- cart: phones are unique (no quantity); accessories have a quantity ---------- */
let cart = store.get("reshine2-cart", { phones: [], acc: [] });
cart.phones = cart.phones.filter(byRef);
const saveCart = () => { store.set("reshine2-cart", cart); const n = cart.phones.length + cart.acc.reduce((a, x) => a + x.qty, 0), b = $("#bag-n"); if (b) { b.textContent = n; b.hidden = !n; } };
const inCart = ref => cart.phones.includes(ref);
function addPhone(ref) { if (!inCart(ref)) cart.phones.push(ref); saveCart(); toast(`Added ${ref} to your cart`); }
function addAcc(id, fit, colour) { const l = cart.acc.find(x => x.id === id && x.fit === fit && x.colour === colour); if (l) l.qty = Math.min(5, l.qty + 1); else cart.acc.push({ id, fit, colour, qty: 1 }); saveCart(); toast(`Added ${ACC.find(a => a.id === id).name}`); }
let tt; function toast(t) { const el = $("#toast"); el.innerHTML = `<span>${esc(t)}</span><a href="cart.html">View cart</a>`; el.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => el.classList.remove("on"), 3500); }

/* ---------- header, footer ---------- */
const icon = (d, s = 24) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const spark = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M12 2c.7 5.2 2.6 7.6 9 10-6.4 2.4-8.3 4.8-9 10-.7-5.2-2.6-7.6-9-10 6.4-2.4 8.3-4.8 9-10z"/></svg>';
const navItems = [["shop.html", "Shop iPhones", "shop"], ["accessories.html", "Accessories", "acc"], ["why.html", "Why Reshine", "why"], ["sell.html", "Sell your iPhone", "sell"]];
$("#hdr").outerHTML = `${S.demoMode ? `<div class="demo-bar" role="note"><b>Demo website for review.</b> Not a live shop: listings, photos, battery readings and conditions are examples, and no payments are taken.</div>` : ""}
<header class="hdr"><div class="wrap">
  <button class="icon-btn burger" type="button" id="burger" aria-label="Menu" aria-expanded="false">${icon('<path d="M4 7h16M4 12h16M4 17h16"/>')}</button>
  <a class="logo" href="index.html"><span class="logo-mark">${spark}</span>${esc(S.brand)}</a>
  <nav class="nav" aria-label="Main">${navItems.map(([h, t, k]) => `<a href="${h}"${k === page ? ' aria-current="page"' : ""}>${t}</a>`).join("")}</nav>
  <div class="icons"><button class="icon-btn" type="button" id="search-btn" aria-label="Search" aria-expanded="false">${icon('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>')}</button>
  <a class="icon-btn" href="cart.html" aria-label="Cart">${icon('<path d="M6 7h12l1 14H5z"/><path d="M9 7a3 3 0 0 1 6 0"/>')}<span class="badge" id="bag-n" hidden>0</span></a></div>
</div>
<nav class="mnav" id="mnav" aria-label="Menu" hidden>${navItems.map(([h, t]) => `<a href="${h}">${t}</a>`).join("")}<a href="cart.html">Cart</a></nav>
<div class="search" id="search" hidden><div class="wrap"><label class="sr" for="q">Search available iPhones</label><input id="q" type="search" placeholder="Search model, storage, colour or ref (e.g. 15 Pro, 256GB, R-1042)" autocomplete="off"><div class="results" id="q-out"></div></div></div>
</header>`;
$("#ftr").outerHTML = `<footer class="ftr"><div class="wrap">
  <div style="flex:1 1 260px;display:flex;flex-direction:column;gap:8px"><a class="logo" href="index.html" style="color:#fff"><span class="logo-mark">${spark}</span>${esc(S.brand)}</a><span>Certified pre-owned iPhone, Hong Kong. Every listing is one real phone.</span></div>
  <div><h4>Shop</h4>${navItems.map(([h, t]) => `<a href="${h}">${t}</a>`).join("")}</div>
  <div><h4>Contact</h4><a href="${wa("Hi " + S.brand)}" target="_blank" rel="noopener">WhatsApp +${esc(S.whatsapp)}</a><a href="mailto:${esc(S.email)}">${esc(S.email)}</a></div>
  <p class="legal">iPhone is a trademark of Apple Inc. ${esc(S.brand)} is an independent seller, not affiliated with Apple. Demo: illustrations, listing references, battery readings and condition details are examples; prices use the draft catalogue.</p>
</div></footer><div class="toast" id="toast" role="status" aria-live="polite"></div>`;
saveCart();
const toggle = (btn, el, on) => { on = on ?? el.hidden; el.hidden = !on; btn.setAttribute("aria-expanded", on); };
$("#burger").addEventListener("click", () => toggle($("#burger"), $("#mnav")));
$("#search-btn").addEventListener("click", () => { toggle($("#search-btn"), $("#search")); if (!$("#search").hidden) { $("#q").focus(); drawSearch(""); } });
document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("#search").hidden) toggle($("#search-btn"), $("#search"), false); });

/* ---------- search across available listings ---------- */
const hay = x => `${x.model} ${x.storage} ${x.colour} ${x.ref} ${x.battery}%`.toLowerCase();
const row = x => `<a class="hcard" href="phone.html#${x.ref}" style="background:${tint(x.hex, .9)};padding:12px"><span class="art" style="height:70px;width:36px">${back(x.hex, /pro/i.test(x.model))}</span><span style="flex:1"><span class="card-name" style="font-size:17px">${esc(x.model)}</span><br><span class="card-meta">${esc(x.storage)} · ${esc(x.colour)} · ${x.battery}% battery · ${x.ref}</span></span><b>${hk(x.price)}</b></a>`;
function drawSearch(q) {
  const w = q.toLowerCase().split(/\s+/).filter(Boolean);
  const list = avail().filter(x => w.every(t => hay(x).split(/\s+/).some(h => h.startsWith(t) || h === t)));
  $("#q-out").innerHTML = !w.length ? `<p class="muted" style="font-size:14px">${avail().length} iPhones available. Try “15 Pro”, “256GB”, “blue” or a reference like “R-1042”.</p>`
    : list.length ? list.slice(0, 8).map(row).join("") : `<p class="muted">No available phone matches “${esc(q)}”. <a class="link" href="${wa("Hi, do you have " + q + "?")}" target="_blank" rel="noopener">Ask us on WhatsApp</a></p>`;
}
$("#q").addEventListener("input", e => drawSearch(e.target.value));

/* ---------- cards ---------- */
const vcard = x => `<a class="vcard" href="phone.html#${x.ref}"><span class="tile" style="background:${tint(x.hex)}">${x.status === "sold" ? '<span class="flag sold">Sold</span>' : ""}${artBox(x)}</span>
  <span class="card-name">${esc(x.model)}</span><span class="card-meta">${esc(x.storage)} · ${x.battery}% battery</span><span class="card-price">${hk(x.price)}</span></a>`;
const hcard = x => `<a class="hcard" href="phone.html#${x.ref}" style="background:${tint(x.hex, .88)}"><span class="art">${back(x.hex, /pro/i.test(x.model))}</span><span><span class="card-name">${esc(x.model)}</span><br><span class="card-meta">${esc(x.storage)} · ${x.battery}% battery</span><br><span class="card-price">${hk(x.price)}</span></span></a>`;
const similar = (x, n) => avail().filter(y => y.ref !== x.ref).sort((a, b) => (b.model === x.model) - (a.model === x.model) || Math.abs(a.price - x.price) - Math.abs(b.price - x.price)).slice(0, n);

/* ================= HOME: one phone in the spotlight ================= */
if (page === "home") {
  const f = (byRef(S.featured) && byRef(S.featured).status === "available") ? byRef(S.featured) : avail().sort((a, b) => b.price - a.price)[0];
  $("#spot").style.background = tint(f.hex, .88);
  $("#spot").innerHTML = `<div class="wrap">
    <div class="spot-copy"><span class="eyebrow">FEATURED IPHONE <span class="dot">/</span> ${f.ref}</span>
      <h1>${esc(f.model)}</h1>
      <p class="spot-meta">${esc(f.storage)}<span class="dot">·</span>${esc(f.colour)}<span class="dot">·</span>${f.battery}% battery health</p>
      <p class="spot-price">${hk(f.price)}</p>
      <div class="actions"><a class="btn btn-green" href="phone.html#${f.ref}">View this iPhone</a><a class="link" href="shop.html">View all iPhones</a></div></div>
    <a class="spot-art" href="phone.html#${f.ref}" aria-label="See all 6 photos of ${f.ref}">${artBox(f)}<span class="counter">1 / 6</span></a></div>`;
  const more = []; avail().filter(x => x.model !== f.model).sort((a, b) => b.price - a.price).forEach(x => { if (!more.some(m => m.model === x.model)) more.push(x); });
  $("#more").innerHTML = more.slice(0, 3).map(hcard).join("");
  $("#count").textContent = avail().length;
}

/* ================= SHOP: available iPhones ================= */
if (page === "shop") {
  const A = avail();
  const uniq = k => [...new Set(A.map(x => x[k]))];
  const order = S.models;
  const groups = {
    model: uniq("model").sort((a, b) => order.indexOf(a) - order.indexOf(b)),
    storage: uniq("storage").sort((a, b) => parseInt(a) * (a.includes("TB") ? 1024 : 1) - parseInt(b) * (b.includes("TB") ? 1024 : 1)),
    colour: uniq("colour"),
    price: [["u5", "Under HK$5,000", 0, 5000], ["5-7", "HK$5,000–7,000", 5000, 7000], ["7-9", "HK$7,000–9,000", 7000, 9000], ["o9", "HK$9,000+", 9000, 1e9]]
  };
  const f = { model: new Set(), storage: new Set(), colour: new Set(), price: new Set() };
  let sort = "new";
  const chips = (k, items) => `<legend>${{ model: "Model", storage: "Storage", colour: "Colour", price: "Price" }[k]}</legend>` + items.map(v => {
    const val = Array.isArray(v) ? v[0] : v, label = Array.isArray(v) ? v[1] : v;
    const sw = k === "colour" ? `<i style="background:${A.find(x => x.colour === v).hex}"></i>` : "";
    return `<button class="chip" type="button" data-k="${k}" data-v="${esc(val)}" aria-pressed="${f[k].has(val)}">${sw}${esc(label)}</button>`;
  }).join("");
  const draw = () => {
    ["model", "storage", "colour", "price"].forEach(k => { $("#f-" + k).innerHTML = chips(k, groups[k]); });
    let list = A.filter(x => (!f.model.size || f.model.has(x.model)) && (!f.storage.size || f.storage.has(x.storage)) && (!f.colour.size || f.colour.has(x.colour))
      && (!f.price.size || groups.price.some(([id, , lo, hi]) => f.price.has(id) && x.price >= lo && x.price < hi)));
    if (sort === "new") list.sort((a, b) => b.ref.localeCompare(a.ref));
    if (sort === "low") list.sort((a, b) => a.price - b.price);
    if (sort === "high") list.sort((a, b) => b.price - a.price);
    if (sort === "battery") list.sort((a, b) => b.battery - a.battery);
    const n = Object.values(f).reduce((a, s) => a + s.size, 0);
    $("#count").textContent = `${list.length} of ${A.length} iPhones`;
    $("#filters-btn").textContent = n ? `Filters (${n})` : "Filters";
    $("#grid").innerHTML = list.map(vcard).join("") || `<div class="empty">No available phone matches these filters. <button class="link" type="button" id="clear2" style="border:0;background:none;cursor:pointer;font-size:16px">Clear filters</button></div>`;
    const c2 = $("#clear2"); if (c2) c2.addEventListener("click", clear);
  };
  const clear = () => { Object.values(f).forEach(s => s.clear()); history.replaceState(null, "", "shop.html"); draw(); };
  $("#side").addEventListener("click", e => { const b = e.target.closest("[data-k]"); if (!b) return; const s = f[b.dataset.k]; s.has(b.dataset.v) ? s.delete(b.dataset.v) : s.add(b.dataset.v); draw(); });
  $("#clear").addEventListener("click", clear);
  $$(".sort").forEach(s => s.addEventListener("change", e => { sort = e.target.value; $$(".sort").forEach(o => { o.value = sort; }); draw(); }));
  $("#filters-btn").addEventListener("click", () => { const sd = $("#side"); sd.classList.toggle("open"); $("#filters-btn").setAttribute("aria-expanded", sd.classList.contains("open")); });
  const fromHash = () => { const h = location.hash.slice(1), m = groups.model.find(x => slug(x) === h); if (m) { Object.values(f).forEach(z => z.clear()); f.model.add(m); } draw(); };
  addEventListener("hashchange", fromHash);
  fromHash();
}

/* ================= PHONE: one listing ================= */
if (page === "phone") {
  const root = $("#pdp");
  let i = 0, x;
  const fitsAcc = () => ACC.filter(a => a.kind === "case").slice(0, 1).concat(ACC.filter(a => a.kind === "glass").slice(0, 1));
  const buyBtn = () => x.status === "sold" ? `<button class="btn btn-green" type="button" disabled>Sold</button>`
    : inCart(x.ref) ? `<a class="btn btn-ghost" href="cart.html">In your cart · View</a>` : `<button class="btn btn-green add" type="button">Add to cart</button>`;
  const render = () => {
    x = byRef(location.hash.slice(1).toUpperCase());
    if (!x) { root.innerHTML = `<div style="padding:80px 0;text-align:center"><h1 style="font-size:36px">We couldn't find that phone</h1><p class="muted" style="margin:12px 0 24px">Check the reference, or browse what's available now.</p><a class="btn btn-green" href="shop.html">See available iPhones</a></div>`; return; }
    store.set("reshine2-last", x.model);
    document.title = `${x.model} ${x.storage} ${x.colour} · ${x.ref} | ${S.brand}`;
    const sold = x.status === "sold";
    root.innerHTML = `
    <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a> / <a href="shop.html">iPhones</a> / ${esc(x.model)} · ${x.ref}</nav>
    <div class="pdp">
      <div class="gallery">
        <div style="position:relative">
          <button class="stage" type="button" id="stage" style="background:${tint(x.hex)}" aria-label="Zoom photo ${i + 1} of 6: ${VIEWS[i]}">${artBox(x, i)}</button>
          <button class="nav-arrow prev" type="button" data-step="-1" aria-label="Previous photo">${icon('<path d="m15 6-6 6 6 6"/>', 20)}</button>
          <button class="nav-arrow next" type="button" data-step="1" aria-label="Next photo">${icon('<path d="m9 6 6 6-6 6"/>', 20)}</button>
          <span class="caption">${VIEWS[i]}</span><span class="counter">${i + 1} / 6</span>
        </div>
        <div class="dots" role="group" aria-label="Photos">${VIEWS.map((v, k) => `<button type="button" data-i="${k}" aria-label="Photo ${k + 1}: ${v}" aria-current="${k === i}"></button>`).join("")}</div>
        <div class="thumbs">${VIEWS.map((v, k) => `<button type="button" data-i="${k}" aria-label="${v}" aria-current="${k === i}" style="background:${tint(x.hex, .9)}">${artBox(x, k)}</button>`).join("")}</div>
        <p class="muted" style="font-size:13px;text-align:center">Illustrations for the demo. The live shop shows six real photos of this exact phone.</p>
      </div>
      <div class="info">
        ${sold ? '<div class="sold-note"><b>This phone has been sold.</b> Similar available phones are below.</div>' : ""}
        <h1 style="font-size:clamp(32px,4vw,48px)">${esc(x.model)}</h1>
        <p class="meta">${esc(x.storage)}<span class="dot">·</span>${esc(x.colour)}<span class="dot">·</span>${x.ref}</p>
        <div><p class="battery">${x.battery}% battery health</p><div class="bar" role="img" aria-label="${x.battery}% of original battery capacity"><span style="width:${x.battery}%"></span></div><p class="muted" style="font-size:14px;margin-top:6px">Measured by us before listing. Photo 6 shows the reading.</p></div>
        <div><h3 style="margin-bottom:6px">Condition</h3><p class="muted">${esc(x.condition)}${x.wear ? ` <button class="link" type="button" data-i="4" style="border:0;background:none;padding:0;cursor:pointer;font-size:16px">See photo 5</button>` : ""}</p></div>
        <p class="exact">${sold ? "Each listing is one real phone, so this one can't be bought again." : "You'll receive this exact phone."}</p>
        <div class="buy"><span class="price">${hk(x.price)}</span>${buyBtn()}</div>
        ${sold ? "" : `<a class="link" href="${wa(`Hi ${S.brand}, a question about ${x.ref} (${x.model} ${x.storage} ${x.colour}):`)}" target="_blank" rel="noopener">Ask about ${x.ref} on WhatsApp</a>`}
        <ul class="ticks"><li>${S.warrantyMonths}-month warranty</li><li>${S.returnDays}-day returns</li><li>${esc(S.deliveryNote)}</li><li>Unlocked for every Hong Kong network</li></ul>
        ${sold ? "" : `<div class="box"><b>Add protection for this ${esc(x.model)}</b>${fitsAcc().map(a => `<div style="display:flex;align-items:center;gap:12px;padding-top:8px"><span class="art" style="height:48px;width:24px">${accArt(a, a.colours[0][1])}</span><span style="flex:1">${esc(a.name)}<br><span class="muted" style="font-size:14px">${hk(a.price)}</span></span><button class="btn btn-ghost" type="button" style="min-height:44px;padding:0 18px;font-size:15px" data-acc="${a.id}">Add</button></div>`).join("")}</div>`}
      </div>
    </div>
    <section style="padding:8px 0 56px"><div class="sec-head"><h2>${sold ? "Available alternatives" : "Other available iPhones"}</h2><a class="link" href="shop.html">See all</a></div>
      <div class="grid">${similar(x, 4).map(vcard).join("")}</div></section>`;
    $("#sticky").innerHTML = `<span class="price">${hk(x.price)}</span>${buyBtn()}`;
    $("#sticky").hidden = false;
  };
  const go = k => { i = (k + 6) % 6; render(); if (!$("#lb").hidden) openLB(); };
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-i],[data-step],.add,[data-acc],#stage"); if (!b || !x) return;
    if (b.dataset.i) go(+b.dataset.i);
    else if (b.dataset.step) go(i + +b.dataset.step);
    else if (b.classList.contains("add")) { addPhone(x.ref); render(); }
    else if (b.dataset.acc) addAcc(b.dataset.acc, x.model, ACC.find(a => a.id === b.dataset.acc).colours[0][0]);
    else if (b.id === "stage") openLB();
  });
  /* swipe between photos on phones */
  let sx = null;
  root.addEventListener("touchstart", e => { if (e.target.closest("#stage")) sx = e.touches[0].clientX; }, { passive: true });
  root.addEventListener("touchend", e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1)); });
  /* zoom */
  function openLB() {
    const lb = $("#lb");
    lb.innerHTML = `${artBox(x, i)}<button class="icon-btn close" type="button" aria-label="Close zoom">${icon('<path d="M6 6l12 12M18 6 6 18"/>')}</button>
      <button class="nav-arrow prev" type="button" data-step="-1" aria-label="Previous photo">${icon('<path d="m15 6-6 6 6 6"/>', 20)}</button><button class="nav-arrow next" type="button" data-step="1" aria-label="Next photo">${icon('<path d="m9 6 6 6-6 6"/>', 20)}</button>
      <span class="caption">${i + 1} / 6 · ${VIEWS[i]}</span>`;
    lb.hidden = false; document.body.style.overflow = "hidden"; lb.querySelector(".close").focus();
  }
  const closeLB = () => { $("#lb").hidden = true; document.body.style.overflow = ""; const s = $("#stage"); if (s) s.focus(); };
  $("#lb").addEventListener("click", e => { if (e.target.closest(".close") || e.target === $("#lb")) closeLB(); });
  document.addEventListener("keydown", e => { if ($("#lb").hidden) return; if (e.key === "Escape") closeLB(); if (e.key === "ArrowRight") go(i + 1); if (e.key === "ArrowLeft") go(i - 1); });
  addEventListener("hashchange", () => { i = 0; render(); scrollTo(0, 0); });
  render();
}

/* ================= CART ================= */
if (page === "cart") {
  const draw = msg => {
    const phones = cart.phones.map(byRef), lines = cart.acc.map(l => ({ ...l, a: ACC.find(a => a.id === l.id) })).filter(l => l.a);
    const count = phones.length + lines.reduce((a, l) => a + l.qty, 0);
    const okPhones = phones.filter(p => p.status === "available");
    const total = okPhones.reduce((a, p) => a + p.price, 0) + lines.reduce((a, l) => a + l.a.price * l.qty, 0);
    if (!count) { $("#cart").innerHTML = `<div class="cart-head"><h1 style="font-size:40px">Your cart</h1></div><p class="muted" style="margin-bottom:24px">Your cart is empty.</p><a class="btn btn-green" href="shop.html">See available iPhones</a>`; return; }
    const order = `Hi ${S.brand}, I'd like to order:\n` + okPhones.map(p => `• ${p.model} ${p.storage} ${p.colour}, ${p.battery}% battery — Ref. ${p.ref} — ${hk(p.price)}`).join("\n") + (lines.length ? "\n" + lines.map(l => `• ${l.qty} × ${l.a.name} for ${l.fit}${l.a.colours.length > 1 ? ", " + l.colour : ""} — ${hk(l.a.price * l.qty)}`).join("\n") : "") + `\nTotal: ${hk(total)}`;
    $("#cart").innerHTML = `<div class="cart-head"><h1 style="font-size:40px">Your cart</h1><span class="muted">${count} item${count > 1 ? "s" : ""}</span></div>
      ${phones.map((p, k) => `<div class="line"><a class="tile" href="phone.html#${p.ref}" style="background:${tint(p.hex)}">${artBox(p)}</a>
        <div class="line-body"><span class="line-name">${esc(p.model)}</span><span class="muted">${esc(p.storage)} · ${esc(p.colour)}</span><span class="muted">${p.battery}% battery health</span><span class="muted">Ref. ${p.ref}</span>
        ${p.status === "sold" ? '<b style="color:#9A3412">No longer available</b>' : `<b>${hk(p.price)}</b>`}<button class="rm" type="button" data-rm-phone="${k}">Remove</button></div></div>`).join("")}
      ${lines.map((l, k) => `<div class="line"><span class="tile" style="background:#F1F4F3"><span class="art" style="height:84%">${accArt(l.a, l.a.colours.find(c => c[0] === l.colour)[1])}</span></span>
        <div class="line-body"><span class="line-name">${esc(l.a.name)}</span><span class="muted">For ${esc(l.fit)}${l.a.colours.length > 1 ? " · " + esc(l.colour) : ""}</span>
        <span class="qty"><button type="button" data-dec="${k}" aria-label="One fewer">−</button><span>${l.qty}</span><button type="button" data-inc="${k}" aria-label="One more">+</button></span>
        <b>${hk(l.a.price * l.qty)}</b><button class="rm" type="button" data-rm-acc="${k}">Remove</button></div></div>`).join("")}
      <div class="sumrow"><span>Delivery in Hong Kong</span><b style="color:var(--green)">Free</b></div>
      <div class="sumrow total"><span>Total</span><span>${hk(total)}</span></div>
      ${msg || ""}
      <button class="btn btn-green" type="button" id="checkout" style="width:100%;margin-top:14px"${okPhones.length || lines.length ? "" : " disabled"}>Checkout</button>
      <p class="muted" style="margin-top:12px;font-size:15px">${okPhones.length ? "We'll check availability and reserve " + (okPhones.length > 1 ? "these phones" : "this phone") + " when you start checkout." : ""}</p>
      <p style="text-align:center;margin-top:22px;display:flex;flex-direction:column;gap:12px"><a class="link" href="${esc(wa(order))}" target="_blank" rel="noopener">Order on WhatsApp instead</a><a class="link" href="shop.html">Continue shopping</a></p>`;
    $("#checkout").addEventListener("click", () => draw(S.demoMode ? `<div class="msg">This is a demo, so checkout is switched off. In the live shop, Checkout reserves ${okPhones.length ? "your phone" : "your order"} for 15 minutes and opens secure payment. You can send this order on WhatsApp below.</div>` : ""));
  };
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-rm-phone],[data-rm-acc],[data-inc],[data-dec]"); if (!b) return;
    if (b.dataset.rmPhone) cart.phones.splice(+b.dataset.rmPhone, 1);
    if (b.dataset.rmAcc) cart.acc.splice(+b.dataset.rmAcc, 1);
    if (b.dataset.inc) cart.acc[+b.dataset.inc].qty = Math.min(5, cart.acc[+b.dataset.inc].qty + 1);
    if (b.dataset.dec) { const l = cart.acc[+b.dataset.dec]; if (!--l.qty) cart.acc.splice(+b.dataset.dec, 1); }
    saveCart(); draw();
  });
  draw();
}

/* ================= ACCESSORIES ================= */
if (page === "acc") {
  const sel = $("#model");
  sel.innerHTML = S.models.map(m => `<option>${esc(m)}</option>`).join("");
  const guess = cart.phones.map(byRef).map(p => p.model)[0] || store.get("reshine2-last", "");
  if (S.models.includes(guess)) sel.value = guess;
  const pick = {};
  const draw = () => {
    $("#acc-grid").innerHTML = ACC.map(a => { const c = pick[a.id] ?? 0;
      return `<div class="vcard"><span class="tile" style="background:#F1F4F3"><span class="art">${accArt(a, a.colours[c][1])}</span></span>
        <span class="card-name">${esc(a.name)}</span><span class="card-meta">For ${esc(sel.value)}</span>
        ${a.colours.length > 1 ? `<span style="display:flex;gap:6px;flex-wrap:wrap" role="group" aria-label="Colour">${a.colours.map((col, k) => `<button type="button" class="chip" style="min-height:36px;padding:0 10px;font-size:13px" data-col="${a.id}:${k}" aria-pressed="${k === c}"><i style="background:${col[1]}"></i>${esc(col[0])}</button>`).join("")}</span>` : ""}
        <span style="display:flex;justify-content:space-between;align-items:center;gap:10px"><span class="card-price">${hk(a.price)}</span><button class="btn btn-ghost" type="button" style="min-height:44px;padding:0 18px;font-size:15px" data-add="${a.id}">Add</button></span></div>`; }).join("");
  };
  sel.addEventListener("change", draw);
  $("#acc-grid").addEventListener("click", e => {
    const c = e.target.closest("[data-col]"), a = e.target.closest("[data-add]");
    if (c) { const [id, k] = c.dataset.col.split(":"); pick[id] = +k; draw(); }
    if (a) { const it = ACC.find(z => z.id === a.dataset.add); addAcc(it.id, sel.value, it.colours[pick[it.id] ?? 0][0]); }
  });
  draw();
}

/* ================= WHY ================= */
if (page === "why") {
  const f = byRef(S.featured) || avail()[0];
  $("#views").innerHTML = VIEWS.map((v, k) => `<figure><span class="tile" style="background:${tint(f.hex)}">${artBox(f, k)}</span><figcaption>${k + 1} · ${v}</figcaption></figure>`).join("");
  $("#views-ref").textContent = `${f.model} ${f.storage}, ${f.ref}`;
}

/* ================= SELL ================= */
if (page === "sell") {
  $("#sell-model").innerHTML += S.models.concat(["iPhone 12 or older", "Other"]).map(m => `<option>${esc(m)}</option>`).join("");
  $("#sell-form").addEventListener("submit", e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    const text = `Hi ${S.brand}, I'd like a quote for my iPhone.\nModel: ${d.model}\nStorage: ${d.storage}\nCondition: ${d.condition}\nBattery: ${d.battery || "not sure"}\nName: ${d.name}`;
    $("#sell-msg").hidden = false;
    $("#sell-msg").innerHTML = `Thanks, ${esc(d.name)}. In this demo, quotes are sent on WhatsApp: <a class="link" href="${esc(wa(text))}" target="_blank" rel="noopener">send your details</a>.`;
  });
}
}
