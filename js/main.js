/* ==========================================================================
   HUCO CHOCOLATES — interactions
   Plain JS, no framework. Everything reads from window.HUCO (js/data.js).
   ========================================================================== */
(() => {
  "use strict";
  const D = window.HUCO;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const P = Object.fromEntries(D.products.map(p => [p.id, p]));
  const CAT = Object.fromEntries(D.categories.map(c => [c.id, c]));
  const img = n => `assets/img/${n}.webp`;
  const inr = n => "₹" + Math.round(n).toLocaleString("en-IN");
  const store = path => D.brand.store + path;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const mqMobile = matchMedia("(max-width: 760px)");
  const mqTablet = matchMedia("(max-width: 1020px)");
  const mqHover = matchMedia("(hover: hover)");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const priceLabel = p => (p.from ? "from " : "") + inr(p.price);
  const off = p => (p.mrp ? Math.round((1 - p.price / p.mrp) * 100) : 0);

  /* ---------------- toast ---------------- */
  const toastEl = $("#toast"); let toastT;
  function toast(msg) {
    toastEl.textContent = msg; toastEl.classList.add("is-on");
    clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove("is-on"), 2200);
  }

  /* ==========================================================================
     BOX STATE (shared by hero, box builder, catalogue, modal and order form)
     ========================================================================== */
  const box = new Map();
  try { JSON.parse(localStorage.getItem("huco-box") || "[]").forEach(([id, q]) => P[id] && !P[id].soldOut && box.set(id, q)); } catch (e) { /* storage blocked */ }
  const listeners = [];
  const onBox = fn => listeners.push(fn);
  function saveBox() { try { localStorage.setItem("huco-box", JSON.stringify([...box])); } catch (e) { /* ignore */ } }
  function addToBox(id, quiet) {
    const p = P[id]; if (!p) return;
    if (p.soldOut) { toast(`${p.name} is sold out right now`); return; }
    box.set(id, (box.get(id) || 0) + 1); saveBox();
    listeners.forEach(fn => fn({ added: id }));
    if (!quiet) toast(`${p.name} added to your box`);
  }
  function removeFromBox(id) {
    const q = (box.get(id) || 0) - 1;
    q > 0 ? box.set(id, q) : box.delete(id); saveBox();
    listeners.forEach(fn => fn({ removed: id }));
  }
  function clearBox() { box.clear(); saveBox(); listeners.forEach(fn => fn({})); }
  const boxCount = () => [...box.values()].reduce((a, b) => a + b, 0);
  const boxTotal = () => [...box].reduce((s, [id, q]) => s + P[id].price * q, 0);

  /* ==========================================================================
     NAV
     ========================================================================== */
  const nav = $("#nav"), burger = $(".nav__burger"), drawer = $("#drawer");
  burger.addEventListener("click", () => {
    const open = burger.getAttribute("aria-expanded") !== "true";
    burger.setAttribute("aria-expanded", open); drawer.hidden = !open;
    document.body.style.overflow = open ? "hidden" : "";
  });
  drawer.addEventListener("click", e => { if (e.target.closest("a")) { burger.click(); } });
  const spyLinks = $$(".nav__links a");
  const spyIO = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const id = en.target.id === "hero" ? "top" : en.target.id;
      spyLinks.forEach(a => a.classList.toggle("is-active", a.dataset.spy === id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  ["hero", "box", "editions", "catalogue", "story"].forEach(id => spyIO.observe(document.getElementById(id)));

  /* ==========================================================================
     MODAL
     ========================================================================== */
  const modal = $("#modal");
  let modalId = null;
  function openProduct(id) {
    const p = P[id]; if (!p) return; modalId = id;
    $("#modalImg").src = img(p.img); $("#modalImg").alt = p.name;
    $("#modalCat").textContent = CAT[p.cat].name + (p.tag ? " · " + p.tag : "");
    $("#modalName").textContent = p.name;
    $("#modalDesc").textContent = p.desc;
    $("#modalMrp").textContent = p.mrp ? inr(p.mrp) : "";
    $("#modalPrice").textContent = priceLabel(p);
    $("#modalOff").textContent = off(p) ? `SAVE ${off(p)}%` : "";
    const add = $("#modalAdd");
    add.disabled = !!p.soldOut; add.textContent = p.soldOut ? "Sold out" : "+ Add to box";
    $("#modalBuy").href = store(p.url);
    if (!modal.open) modal.showModal();
  }
  $("#modalX").addEventListener("click", () => modal.close());
  modal.addEventListener("click", e => { if (e.target === modal) modal.close(); });
  $("#modalAdd").addEventListener("click", () => { addToBox(modalId); modal.close(); });
  document.addEventListener("click", e => {
    const t = e.target.closest("[data-open]"); if (t) { e.preventDefault(); openProduct(t.dataset.open); }
    const a = e.target.closest("[data-add]"); if (a) { e.preventDefault(); e.stopPropagation(); addToBox(a.dataset.add); }
  });

  /* ==========================================================================
     1. HERO TURNTABLE
     ========================================================================== */
  const heroItems = D.products.filter(p => p.hero);
  const N = heroItems.length, STEP = 360 / N;
  const disc = $("#disc"), items = $("#tableItems"), table = $("#table");
  items.innerHTML = heroItems.map((p, i) =>
    `<button class="dish" style="--a:${i * STEP}deg" data-i="${i}" aria-label="${esc(p.name)}">
       <span class="dish__plate"><img src="${img(p.img)}" alt="" ${i > 2 ? 'loading="lazy"' : ""} width="300" height="300"></span>
     </button>`).join("");
  $("#heroTotal").textContent = String(N).padStart(2, "0");
  $("#heroDash").innerHTML = heroItems.map((p, i) => `<button aria-label="${esc(p.name)}" data-i="${i}"></button>`).join("");
  const dishes = $$(".dish", items), dashes = $$("#heroDash button");
  let cur = 0, rot = 0, k = 0; // k = unwrapped step count
  // active bar faces the copy: left on desktop, top on tablets, bottom on phones (disc sits above the text)
  const baseAngle = () => (mqMobile.matches ? 180 : mqTablet.matches ? 0 : -90);

  function setRot(r) { rot = r; disc.style.transform = `rotate(${r}deg)`; disc.style.setProperty("--counter", `${-r}deg`); }
  function heroGo(target, fromDrag) {
    if (!fromDrag) { // shortest path
      let d = ((target - cur) % N + N) % N; if (d > N / 2) d -= N; k += d;
    }
    cur = ((k % N) + N) % N;
    setRot(baseAngle() - k * STEP);
    const p = heroItems[cur];
    dishes.forEach((d, i) => d.classList.toggle("is-on", i === cur));
    dashes.forEach((d, i) => d.classList.toggle("is-on", i === cur));
    $("#heroIdx").textContent = String(cur + 1).padStart(2, "0");
    $("#heroCat").textContent = CAT[p.cat].name;
    const words = p.name.split(" "); const last = words.pop();
    const nameEl = $("#heroName");
    nameEl.innerHTML = `<span>${esc(words.join(" ") || "Huco")}</span><em>${esc(last)}</em>`;
    nameEl.classList.remove("swap"); void nameEl.offsetWidth; nameEl.classList.add("swap");
    $("#heroDesc").textContent = p.desc;
    $("#heroMrp").textContent = p.mrp ? inr(p.mrp) : "";
    $("#heroPrice").textContent = priceLabel(p);
  }
  $("#heroPrev").addEventListener("click", () => { stopAuto(); heroGo(cur - 1); });
  $("#heroNext").addEventListener("click", () => { stopAuto(); heroGo(cur + 1); });
  $("#heroDash").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { stopAuto(); heroGo(+b.dataset.i); } });
  $("#heroAdd").addEventListener("click", () => addToBox(heroItems[cur].id));
  $("#heroView").addEventListener("click", () => { burst(); openProduct(heroItems[cur].id); });
  mqTablet.addEventListener("change", () => heroGo(cur));
  mqMobile.addEventListener("change", () => heroGo(cur));

  // drag to rotate
  let drag = null;
  const angleAt = e => { const r = disc.getBoundingClientRect(); return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI; };
  disc.addEventListener("pointerdown", e => {
    drag = { a: angleAt(e), rot, x: e.clientX, y: e.clientY, moved: false, id: e.pointerId };
  });
  window.addEventListener("pointermove", e => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 8) {
      drag.moved = true; disc.classList.add("is-drag"); stopAuto();
      try { disc.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    }
    if (!drag.moved) return;
    let d = angleAt(e) - drag.a; if (d > 180) d -= 360; if (d < -180) d += 360;
    drag.a += d; drag.rot += d; setRot(drag.rot);
  });
  window.addEventListener("pointerup", e => {
    if (!drag || e.pointerId !== drag.id) return;
    const wasMoved = drag.moved; drag = null; disc.classList.remove("is-drag");
    if (wasMoved) { k = Math.round((baseAngle() - rot) / STEP); heroGo(0, true); return; }
    const dish = e.target.closest(".dish");
    if (dish) { stopAuto(); const i = +dish.dataset.i; if (i === cur) { burst(); openProduct(heroItems[i].id); } else heroGo(i); }
  });
  window.addEventListener("pointercancel", () => { if (drag) { drag = null; disc.classList.remove("is-drag"); heroGo(cur); } });
  disc.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.closest(".dish")) { e.preventDefault(); const i = +e.target.closest(".dish").dataset.i; i === cur ? openProduct(heroItems[i].id) : heroGo(i); } });

  // ingredient sprites around the active bar
  function burst() {
    if (reduced) return;
    const d = dishes[cur].getBoundingClientRect(), h = $("#hero").getBoundingClientRect();
    const cx = d.left - h.left + d.width / 2, cy = d.top - h.top + d.height / 2;
    ["🍫", "🥜", "🌰", "✨", "❤", "🍫", "🥜", "✨"].forEach((s, i) => {
      const el = document.createElement("span"); el.className = "sprite"; el.textContent = s;
      const a = (i / 8) * Math.PI * 2 + Math.random() * .4, r = d.width * (.75 + Math.random() * .3);
      el.style.cssText = `left:${cx - 23}px;top:${cy - 23}px;--x:${Math.cos(a) * r}px;--y:${Math.sin(a) * r}px;--r:${(Math.random() - .5) * 120}deg;animation-delay:${i * 30}ms`;
      $("#hero").appendChild(el); setTimeout(() => el.remove(), 1500);
    });
  }

  // autoplay while visible
  let autoT = null, autoOn = !reduced, heroVisible = true;
  function startAuto() { if (!autoOn || autoT) return; autoT = setInterval(() => heroVisible && !document.hidden && heroGo(cur + 1), 5200); }
  function stopAuto() { autoOn = false; clearInterval(autoT); autoT = null; }
  new IntersectionObserver(([en]) => { heroVisible = en.isIntersecting; }).observe($("#hero"));
  heroGo(0); startAuto();

  // open / closed pill from opening hours
  (function openPill() {
    const now = new Date(), o = D.brand.open, h = now.getHours() + now.getMinutes() / 60;
    const isOpen = o.days.includes(now.getDay()) && h >= o.from && h < o.to;
    const pill = $("#openPill");
    const fmtH = x => (x > 12 ? x - 12 : x) + (x >= 12 ? " PM" : " AM");
    pill.classList.toggle("is-closed", !isOpen);
    $("span", pill).textContent = isOpen ? `Store open · until ${fmtH(o.to)}` : "Online orders open 24×7";
  })();

  /* ---------------- ticker ---------------- */
  const tick = D.ticker.map(t => `<span>${esc(t)}</span>`).join("");
  $("#ticker").innerHTML = tick + tick;

  /* ==========================================================================
     2. BUILD YOUR OWN BOX
     ========================================================================== */
  let tab = "bars";
  const tabsEl = $("#boxTabs"), listEl = $("#boxList");
  tabsEl.innerHTML = D.categories.map(c => `<button role="tab" data-c="${c.id}" aria-selected="${c.id === tab}">${esc(c.name)}</button>`).join("");
  tabsEl.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return; tab = b.dataset.c;
    $$("button", tabsEl).forEach(x => x.setAttribute("aria-selected", x === b)); renderList();
  });
  function renderList() {
    listEl.innerHTML = D.products.filter(p => p.cat === tab).map((p, i) => {
      const q = box.get(p.id) || 0;
      return `<li class="prow" style="animation-delay:${i * 40}ms">
        <span class="prow__img" data-open="${p.id}"><img src="${img(p.img)}" alt="${esc(p.name)}" loading="lazy" width="84" height="84">${q ? `<span class="prow__badge">${q}</span>` : ""}</span>
        <div><h3>${esc(p.name)}${p.soldOut ? '<span class="prow__tag prow__tag--out">Sold out</span>' : p.tag ? `<span class="prow__tag">${esc(p.tag)}</span>` : ""}</h3><p>${esc(p.desc)}</p></div>
        <div class="prow__price">${p.from ? "<small>from</small>" : ""}<b>${inr(p.price)}</b>${p.mrp ? `<s>${inr(p.mrp)}</s>` : ""}</div>
        <button class="add" data-add="${p.id}" aria-label="Add ${esc(p.name)}" ${p.soldOut ? "disabled" : ""}>+</button>
      </li>`;
    }).join("");
  }

  const grid = $("#boxGrid"), giftbox = $("#giftbox");
  grid.innerHTML = Array.from({ length: 9 }, () => '<div class="slot"></div>').join("");
  const slots = $$(".slot", grid);
  function renderGiftbox(ev = {}) {
    const entries = [...box];
    slots.forEach((s, i) => {
      const e = entries[i];
      if (!e) { s.innerHTML = ""; s.dataset.id = ""; return; }
      const [id, q] = e;
      const more = i === 8 && entries.length > 9 ? entries.length - 8 : 0;
      if (s.dataset.id !== id) {
        s.dataset.id = id;
        s.innerHTML = `<div class="slot__item"><img src="${img(P[id].img)}" alt="${esc(P[id].name)}"></div><span class="slot__qty"></span>`;
      } else if (ev.added === id) {
        const it = $(".slot__item", s); it.classList.remove("bump"); void it.offsetWidth; it.classList.add("bump");
      }
      const badge = $(".slot__qty", s);
      badge.textContent = more ? `+${more}` : `×${q}`;
      badge.style.display = q > 1 || more ? "" : "none";
    });
    giftbox.classList.toggle("has-items", entries.length > 0);
  }

  const linesEl = $("#ticketLines");
  function renderTicket() {
    const n = boxCount();
    $("#ticketCount").textContent = `${n} item${n === 1 ? "" : "s"}`;
    $("#ticketTotal").textContent = inr(boxTotal());
    linesEl.innerHTML = box.size ? [...box].map(([id, q]) =>
      `<li><span>${q > 1 ? `<small>${q}×</small>` : ""}${esc(P[id].name)}</span><b>${inr(P[id].price * q)}</b><button data-rm="${id}" aria-label="Remove one ${esc(P[id].name)}">−</button></li>`).join("")
      : '<li class="ticket__none">Nothing yet. Start with a Special bar.</li>';
  }
  linesEl.addEventListener("click", e => { const b = e.target.closest("[data-rm]"); if (b) removeFromBox(b.dataset.rm); });
  $("#ticketClear").addEventListener("click", clearBox);
  $("#ticketGo").addEventListener("click", () => {
    if (!box.size) { toast("Add a few bars to your box first"); return; }
    document.getElementById("order").scrollIntoView({ behavior: "smooth" });
    setTimeout(() => $("#orderForm [name=name]").focus({ preventScroll: true }), 900);
  });
  onBox(ev => { renderGiftbox(ev); renderTicket(); renderList(); });
  renderList(); renderGiftbox(); renderTicket();

  /* ==========================================================================
     3. COMBO CARDS
     ========================================================================== */
  $("#combos").innerHTML = D.combos.map(c => {
    const p = P[c.id];
    return `<article class="combo rv" data-open="${p.id}">
      <div class="combo__img"><img src="${img(p.img)}" alt="${esc(p.name)}" loading="lazy"><span class="combo__tag">${esc(c.tag)}</span></div>
      <div class="combo__body"><h3>${esc(p.name)}</h3><p>${esc(c.note)}</p>
        <div class="combo__foot"><b>${priceLabel(p)}</b>${p.mrp ? `<s>${inr(p.mrp)}</s>` : ""}<span>${p.mrp ? "Save " + inr(p.mrp - p.price) : esc(p.tag || "")}</span></div>
      </div></article>`;
  }).join("");

  /* ==========================================================================
     4. INSIDE HUCO STRIPS
     ========================================================================== */
  const stripsEl = $("#strips");
  stripsEl.innerHTML = D.strips.map((s, i) => `<div class="strip${i === 1 ? " is-open" : ""}" tabindex="0">
      <img src="${img(s.img)}" alt="" loading="lazy">
      <span class="strip__v">${esc(s.title)}</span>
      <div class="strip__info"><span class="kn">${esc(s.kn)}</span><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></div>
    </div>`).join("");
  const strips = $$(".strip", stripsEl);
  const openStrip = s => strips.forEach(x => x.classList.toggle("is-open", x === s));
  let tapLock = null;
  strips.forEach(s => {
    s.addEventListener("mouseenter", () => mqHover.matches && !mqMobile.matches && openStrip(s));
    s.addEventListener("focus", () => openStrip(s));
    s.addEventListener("click", () => { openStrip(s); tapLock = scrollY; });
  });
  function stripsOnScroll() { // phones: open the strip under 55% of the screen
    if (!mqMobile.matches) return;
    if (tapLock !== null) { if (Math.abs(scrollY - tapLock) < innerHeight / 3) return; tapLock = null; }
    const line = innerHeight * .55;
    const hit = strips.find(s => { const r = s.getBoundingClientRect(); return r.top <= line && r.bottom >= line; });
    if (hit && !hit.classList.contains("is-open")) openStrip(hit);
  }

  /* ==========================================================================
     5. SPECIAL EDITIONS REEL
     ========================================================================== */
  const reel = $("#editions"), track = $("#reelTrack");
  const eds = D.editions.map(id => P[id]);
  track.innerHTML = eds.map((p, i) => `<article class="ecard" style="--base:${[-3, 2, -2, 3, -1, 2][i % 6]}deg" data-open="${p.id}">
      <span class="ecard__num">${String(i + 1).padStart(2, "0")}</span>
      <div class="ecard__img"><img src="${img(p.img)}" alt="${esc(p.name)}" loading="lazy"></div>
      <div class="ecard__txt"><small>${esc(p.tag || CAT[p.cat].name)}</small><h3>${esc(p.name)}</h3>
        <p><b>${priceLabel(p)}</b>${p.mrp ? `<s>${inr(p.mrp)}</s>` : ""}${p.soldOut ? '<span class="ecard__out">Sold out</span>' : ""}</p></div>
    </article>`).join("");
  const reelCards = $$(".ecard", track);
  let reelTop = 0, reelMax = 0, reelHold = 0, reelX = 0, reelP = -1;
  function measureReel() {
    reelHold = innerHeight * .2;
    reelMax = Math.max(0, track.scrollWidth - innerWidth);
    reel.style.height = innerHeight + reelMax + reelHold * 2 + "px";
    reelTop = reel.getBoundingClientRect().top + scrollY;
  }
  function frameReel() {
    const y = scrollY;
    if (y + innerHeight < reelTop - 200 || y > reelTop + reel.offsetHeight + 200) return;
    const p = reelMax ? clamp((y - reelTop - reelHold) / reelMax, 0, 1) : 0;
    const target = -p * reelMax;
    const prev = reelX; reelX += (target - reelX) * .1;
    if (Math.abs(target - reelX) < .3) reelX = target;
    track.style.transform = `translate3d(${reelX.toFixed(1)}px,0,0)`;
    const tilt = clamp((reelX - prev) * .25, -7, 7);
    track.style.setProperty("--tilt", tilt.toFixed(2) + "deg");
    reelCards.forEach(c => c.style.setProperty("--tilt", tilt.toFixed(2) + "deg"));
    if (p !== reelP) {
      reelP = p;
      $("#reelProg").style.transform = `scaleX(${p})`;
      $("#reelNum").textContent = `${String(Math.min(eds.length, 1 + Math.round(p * (eds.length - 1)))).padStart(2, "0")} / ${String(eds.length).padStart(2, "0")}`;
    }
  }
  // typing word
  (function typeLoop() {
    const words = ["Limited", "Collectible", "Festive", "Cinematic"], el = $("#typeWord");
    let w = 0, i = words[0].length, del = true;
    if (reduced) return;
    (function step() {
      const word = words[w];
      if (del) { i--; if (i <= 0) { del = false; w = (w + 1) % words.length; } }
      else { i++; if (i >= words[w].length) { del = true; el.textContent = words[w]; return setTimeout(step, 1800); } }
      el.textContent = (del ? word : words[w]).slice(0, Math.max(0, i));
      setTimeout(step, del ? 55 : 95);
    })();
  })();

  // jelly ribbon
  const ribbonSvg = $("#ribbon"), band = $("#ribbonBand"), rPath = $("#ribbonPath"), rText = $("#ribbonText");
  const ribbonWords = eds.map(p => p.name).concat(["Namma Huco", "60% Cocoa"]);
  const unit = ribbonWords.map(w => `${esc(w)} <tspan class="g">◆</tspan> `).join("");
  rText.innerHTML = unit + unit + unit + unit;
  let mouse = { x: -9999, y: 0 }, ribbonOff = 0, unitLen = 0;
  ribbonSvg.parentElement.addEventListener("pointermove", e => {
    const r = ribbonSvg.getBoundingClientRect();
    mouse = { x: (e.clientX - r.left) / r.width * 1600, y: (e.clientY - r.top) / r.height * 160 };
  });
  ribbonSvg.parentElement.addEventListener("pointerleave", () => { mouse.x = -9999; });
  function frameRibbon(t) {
    const pts = [];
    for (let i = 0; i <= 16; i++) {
      const x = i * 100;
      let y = 80 + Math.sin(i * .7 + t / 900) * 16 + Math.sin(i * .3 + t / 1500) * 8;
      const dx = x - mouse.x; if (Math.abs(dx) < 260) y += (mouse.y - 80) * .5 * (1 - Math.abs(dx) / 260);
      pts.push([x, y]);
    }
    const line = (o) => pts.map(([x, y], i) => {
      if (!i) return `M${x},${y + o}`;
      const [px, py] = pts[i - 1]; const cx = (px + x) / 2;
      return `C${cx},${py + o} ${cx},${y + o} ${x},${y + o}`;
    }).join("");
    rPath.setAttribute("d", line(12));
    const top = line(-34), bot = pts.slice().reverse().map(([x, y], i, arr) => {
      if (!i) return `L${x},${y + 34}`;
      const [px, py] = arr[i - 1]; const cx = (px + x) / 2; return `C${cx},${py + 34} ${cx},${y + 34} ${x},${y + 34}`;
    }).join("");
    band.setAttribute("d", top + bot + "Z");
    if (!unitLen) { try { unitLen = rText.parentElement.getComputedTextLength() / 4; } catch (e) { unitLen = 1600; } }
    ribbonOff = (ribbonOff + 1.1) % (unitLen || 1600);
    rText.setAttribute("startOffset", -ribbonOff);
  }

  /* ==========================================================================
     6. OFFERS
     ========================================================================== */
  const slidesEl = $("#offerSlides"), dotsEl = $("#offerDots");
  slidesEl.innerHTML = D.offers.map((o, i) => `<article class="oslide${i ? "" : " is-on"}">
      <div class="oslide__copy"><p class="eyebrow eyebrow--gold">${esc(o.kicker)}</p><h3>${esc(o.title)}</h3><p>${esc(o.text)}</p>
        <span class="oslide__save">${esc(o.save)}</span><button class="btn btn--gold btn--sm" data-open="${o.id}">View offer</button></div>
      <div class="oslide__img"><img src="${img(o.img)}" alt="" loading="lazy"></div></article>`).join("");
  dotsEl.innerHTML = D.offers.map((o, i) => `<button aria-label="Offer ${i + 1}" class="${i ? "" : "is-on"}"></button>`).join("");
  const oslides = $$(".oslide", slidesEl), odots = $$("button", dotsEl);
  let oi = 0, oT;
  function offerGo(i) {
    oi = (i + oslides.length) % oslides.length;
    oslides.forEach((s, j) => s.classList.toggle("is-on", j === oi));
    odots.forEach((d, j) => d.classList.toggle("is-on", j === oi));
    clearInterval(oT); if (!reduced) oT = setInterval(() => offerGo(oi + 1), 6000);
  }
  $("#offerPrev").addEventListener("click", () => offerGo(oi - 1));
  $("#offerNext").addEventListener("click", () => offerGo(oi + 1));
  odots.forEach((d, j) => d.addEventListener("click", () => offerGo(j)));
  offerGo(0);

  /* ==========================================================================
     7. CATALOGUE BOOK
     ========================================================================== */
  const bookEl = $("#book"), catSec = $("#catalogue"), chipsEl = $("#bookChips");
  const HEART = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 90'%3E%3Cpath d='M50 88 8 46C-4 34-1 12 16 5c12-5 25 0 34 12C59 5 72 0 84 5c17 7 20 29 8 41Z'/%3E%3C/svg%3E\")";
  document.documentElement.style.setProperty("--heart", HEART);
  const wave = '<svg class="wave" viewBox="0 0 300 12" preserveAspectRatio="none"><path d="M0 6 Q 37.5 0 75 6 T 150 6 T 225 6 T 300 6" fill="none" stroke="#b8741f" stroke-width="1.6"/></svg>';
  let pageNo = 1;
  const num = () => `<span class="page__no">${String(pageNo++).padStart(2, "0")}</span>`;
  const coverPage = () => `<div class="cover"><span class="cover__heart"></span><span class="kn">ಹುಕೋ</span><h3>Huco</h3><p>Chocolates</p><small>The catalogue</small></div>`;
  const welcomePage = () => `<div class="page page--left">
      <img class="page__photo" src="${img("banner-1")}" alt="" loading="lazy" style="aspect-ratio:2.5">
      <span class="kn-big">ಹುಕೋ</span>
      <h4>Welcome to <em>Huco</em></h4>
      <p class="page__intro">Chocolate is not just a sweet, it's an emotion. Everything in this book is made by hand in small batches in Bengaluru, with 60% premium cocoa and nothing artificial.</p>
      <ul class="toc">${D.book.map((b, i) => `<li data-spread="${i + 1}"><span class="kn">${b.kn}</span>${esc(CAT[b.cat].name)}<i></i><b>${String(i ? i * 2 + 1 : 2).padStart(2, "0")}</b></li>`).join("")}</ul>
      ${num()}</div>`;
  const listPage = (b, i) => {
    const ps = D.products.filter(p => p.cat === b.cat);
    return `<div class="page">
      <div class="chap"><span class="kn">${b.kn}</span><div><small>Chapter ${["I", "II", "III", "IV"][i]}</small><h4>${esc(CAT[b.cat].name)}</h4></div><span class="chap__stamp kn">${b.kn.slice(0, 2)}</span></div>
      ${wave}<p class="page__lead">${esc(b.lead)}</p>
      <ul class="mlist${ps.length > 6 ? " mlist--dense" : ""}">${ps.map(p => `<li data-open="${p.id}"><div class="row"><span class="mark"></span><h5>${esc(p.name)}</h5><i></i><b>${p.mrp ? `<s>${inr(p.mrp)}</s>` : ""}${priceLabel(p)}</b></div><p>${esc(p.line)}${p.soldOut ? " · sold out" : ""}</p></li>`).join("")}</ul>
      <p class="page__key"><span class="mark"></span> 100% natural · no preservatives</p>
      ${num()}</div>`;
  };
  const photoPage = b => `<div class="page page--left">
      <img class="page__photo page__photo--tall" src="${img(b.photo)}" alt="" loading="lazy">
      <span class="kn-big">${b.kn}</span><h4>${esc(CAT[b.cat].name)}</h4>
      <p class="page__intro">${esc(b.lead)}</p>${num()}</div>`;
  const promisePage = () => `<div class="page page--left">
      <span class="kn-big">ಪ್ರೀತಿ</span><h4>Our <em>promise</em></h4>
      <p class="page__intro">Because life deserves sweetness, one bite at a time.</p>
      <ul class="promise">
        <li><span>❤</span>Handcrafted with love</li><li><span>60</span>60% premium cocoa</li>
        <li><span>✿</span>Natural &amp; wholesome</li><li><span>✕</span>No artificial flavours or preservatives</li>
        <li><span>🙏</span>Customer first</li><li><span>📦</span>All over India delivery</li>
      </ul>${num()}</div>`;
  const backPage = () => `<div class="backcover"><h3>Ready to order?</h3><p>Build a box, send it on WhatsApp, or pay online on our store.</p><a class="btn btn--gold" href="#order">Order now</a></div>`;

  function buildPages() {
    pageNo = 1;
    const pages = [coverPage(), welcomePage()];
    D.book.forEach((b, i) => { if (i) pages.push(photoPage(b)); pages.push(listPage(b, i)); });
    // pages now: cover, welcome, L1, P2, L2, P3, L3, P4, L4
    pages.push(promisePage(), backPage());
    return pages;
  }
  const chipNames = ["Cover", ...D.book.map(b => CAT[b.cat].name), "Promise"];
  chipsEl.innerHTML = chipNames.map((n, i) => `<button data-s="${i}">${esc(n)}</button>`).join("");
  const chips = $$("button", chipsEl);
  let leaves = [], turns = 0, bookP = 0, bookTarget = 0, bookFlat = false, catTop = 0, catH = 0, lastDrawn = -1;

  function buildBook() {
    const pages = buildPages();
    bookFlat = mqMobile.matches;
    bookEl.classList.toggle("book--flat", bookFlat);
    bookEl.style.transform = "";
    if (bookFlat) {
      bookEl.innerHTML = pages.map(p => `<div class="fpage">${p}</div>`).join("");
      catSec.style.height = "";
      leaves = []; return;
    }
    if (pages.length % 2) pages.push('<div class="page page--left"></div>');
    const n = pages.length / 2; turns = n - 1;
    bookEl.innerHTML = Array.from({ length: n }, (_, i) =>
      `<div class="leaf"><div class="leaf__face leaf__front">${pages[i * 2]}<span class="leaf__shade"></span></div><div class="leaf__face leaf__back">${pages[i * 2 + 1]}<span class="leaf__shade"></span></div></div>`).join("");
    leaves = $$(".leaf", bookEl);
    lastDrawn = -1; measureBook(); drawBook(true);
  }
  function measureBook() {
    if (bookFlat) return;
    catSec.style.height = innerHeight * (1 + turns * .8) + "px";
    catTop = catSec.getBoundingClientRect().top + scrollY; catH = catSec.offsetHeight;
  }
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function drawBook(force) {
    if (!force && Math.abs(bookP - lastDrawn) < .0005) return;
    lastDrawn = bookP;
    const ts = leaves.map((_, i) => ease(clamp((bookP - i - .1) / .8, 0, 1)));
    const rightTop = ts.findIndex(t => t === 0);
    let leftTop = -1; ts.forEach((t, i) => { if (t === 1) leftTop = i; });
    leaves.forEach((lf, i) => {
      const t = ts[i];
      let tf, z, vis;
      if (t === 0) { tf = "none"; z = leaves.length - i; vis = i === rightTop; }
      else if (t === 1) { tf = "rotateY(-180deg)"; z = i; vis = i === leftTop; }
      else {
        const lift = Math.sin(Math.PI * t);
        tf = `translateZ(${(lift * 30).toFixed(1)}px) rotateY(${(-180 * t).toFixed(2)}deg) skewY(${(lift * -1.5).toFixed(2)}deg)`;
        z = leaves.length + 5; vis = true;
      }
      // pages beneath a turning leaf must stay visible
      if (t === 0 && i === rightTop + 1 && ts[rightTop - 1] > 0 && ts[rightTop - 1] < 1) vis = true;
      lf.style.transform = tf; lf.style.zIndex = z; lf.style.visibility = vis ? "visible" : "hidden";
      const shade = t > 0 && t < 1 ? (Math.sin(Math.PI * t) * .8).toFixed(2) : 0;
      lf.style.setProperty("--shade", shade);
    });
    // when a leaf turns, the one beneath (rightTop) and the left pile top are both drawn above
    const pw = bookEl.offsetWidth / 2;
    const open = clamp(bookP / 1, 0, 1), close = clamp(bookP - (turns - 1), 0, 1) * 0; // end stays centred as a spread
    bookEl.style.transform = `translate3d(${Math.round(-(pw / 2) * (1 - open) + close)}px,0,0)`;
    const s = Math.round(bookP);
    chips.forEach((c, i) => c.classList.toggle("is-on", i === clamp(s, 0, chips.length - 1)));
  }
  function frameBook() {
    if (bookFlat || !leaves.length) return;
    const y = scrollY;
    if (y + innerHeight < catTop - 100 || y > catTop + catH + 100) return;
    bookTarget = clamp((y - catTop) / (catH - innerHeight), 0, 1) * turns;
    bookP += (bookTarget - bookP) * .09;
    if (Math.abs(bookTarget - bookP) < .001) bookP = bookTarget;
    drawBook();
  }
  const flatIndex = [0, 2, 3, 5, 7, 9];
  function goSpread(s) {
    s = clamp(s, 0, chipNames.length - 1);
    if (bookFlat) {
      const pg = $$(".fpage", bookEl)[flatIndex[s] ?? 0];
      if (pg) bookEl.scrollTo({ left: pg.offsetLeft - bookEl.offsetLeft, behavior: "smooth" });
      chips.forEach((c, i) => c.classList.toggle("is-on", i === s));
      return;
    }
    const y = catTop + (s / turns) * (catH - innerHeight) + 2;
    scrollTo({ top: y, behavior: "smooth" });
  }
  chipsEl.addEventListener("click", e => { const b = e.target.closest("button"); if (b) goSpread(+b.dataset.s); });
  $("#bookPrev").addEventListener("click", () => goSpread(Math.round(bookP) - 1));
  $("#bookNext").addEventListener("click", () => goSpread(Math.round(bookP) + 1));
  bookEl.addEventListener("click", e => { const li = e.target.closest("[data-spread]"); if (li) goSpread(+li.dataset.spread); });
  bookEl.addEventListener("scroll", () => {
    if (!bookFlat) return;
    const pages = $$(".fpage", bookEl), x = bookEl.scrollLeft + bookEl.clientWidth / 2;
    const idx = pages.findIndex(p => p.offsetLeft - bookEl.offsetLeft + p.offsetWidth > x);
    let s = 0; flatIndex.forEach((fi, i) => { if (idx >= fi) s = i; });
    chips.forEach((c, i) => c.classList.toggle("is-on", i === s));
  }, { passive: true });
  buildBook();
  mqMobile.addEventListener("change", () => { buildBook(); measureAll(); });

  /* ==========================================================================
     8. STORY
     ========================================================================== */
  $("#founderQuote").textContent = `“${D.founder.quote}”`;
  $("#founderSig").innerHTML = `${esc(D.founder.name)} · ${esc(D.founder.role)}`;
  $("#founderLink").href = store(D.founder.url);

  /* ==========================================================================
     9. MOMENTS
     ========================================================================== */
  const mTrack = $("#momentsTrack");
  const mCard = m => `<article class="mcard" tabindex="0">
      <div class="mcard__img"><img src="${img(m.img)}" alt="" loading="lazy"><span class="mcard__pill">${esc(m.day)}</span></div>
      <div class="mcard__bar"><h3>${esc(m.title)}</h3><span class="mcard__arrow">↗</span></div>
      <div class="mcard__more"><dl><dt>When</dt><dd>${esc(m.when)}</dd></dl><p>${esc(m.text)}</p></div>
    </article>`;
  mTrack.innerHTML = D.moments.map(mCard).join("") + D.moments.map(mCard).join("");
  $$(".mcard", mTrack).forEach((c, i) => { if (i >= D.moments.length) c.setAttribute("aria-hidden", "true"); });
  const mcards = $$(".mcard", mTrack);
  const openM = c => { mcards.forEach(x => x.classList.toggle("is-open", x === c)); mTrack.classList.toggle("is-paused", !!c); };
  mcards.forEach(c => {
    c.addEventListener("mouseenter", () => mqHover.matches && openM(c));
    c.addEventListener("mouseleave", () => mqHover.matches && openM(null));
    c.addEventListener("click", () => openM(c.classList.contains("is-open") ? null : c));
  });

  /* ==========================================================================
     10. ORDER
     ========================================================================== */
  const quickIds = ["special-dark", "special-almond", "special-peanut", "special-fruitnut", "dark-60", "combo-3in1", "devil-collector", "toxic"];
  const quickEl = $("#quick");
  function renderQuick() {
    quickEl.innerHTML = quickIds.map(id => {
      const p = P[id], q = box.get(id) || 0;
      return `<button type="button" class="qitem${q ? " is-on" : ""}" data-add="${id}"><img src="${img(p.img)}" alt="" loading="lazy">${q ? `<em>${q}</em>` : ""}<span>${esc(p.name)}<small>${priceLabel(p)}</small></span></button>`;
    }).join("");
  }
  const form = $("#orderForm"), slip = $("#slip");
  function renderSlip() {
    const n = boxCount();
    $("#slipBox").textContent = n ? `${n} item${n > 1 ? "s" : ""} · ${[...box].map(([id, q]) => `${q}× ${P[id].name}`).join(", ")}` : "Not built yet";
    $("#slipTotal").textContent = inr(boxTotal());
    const pre = $("#orderPre");
    pre.hidden = !n;
    pre.innerHTML = n ? `<b>Your box:</b> ${n} item${n > 1 ? "s" : ""} · ${inr(boxTotal())} · <a href="#box" style="text-decoration:underline">edit box</a>` : "";
    slip.classList.remove("is-sent");
  }
  form.addEventListener("input", e => {
    if (e.target.name === "city") $("#slipCity").textContent = e.target.value || "—";
    if (e.target.name === "pack") $("#slipPack").textContent = e.target.value;
    e.target.classList.remove("is-bad"); $("#orderErr").textContent = "";
  });
  form.addEventListener("submit", e => {
    e.preventDefault();
    const f = new FormData(form), err = $("#orderErr");
    const name = (f.get("name") || "").trim(), phone = (f.get("phone") || "").replace(/\D/g, "").replace(/^91(?=\d{10}$)/, ""), city = (f.get("city") || "").trim();
    const bad = [];
    if (!name) bad.push("name"); if (!/^[6-9]\d{9}$/.test(phone)) bad.push("phone"); if (!city) bad.push("city");
    bad.forEach(n => form.elements[n].classList.add("is-bad"));
    if (!box.size) { err.textContent = "Add at least one bar to your box (tap a bar above)."; return; }
    if (bad.length) { err.textContent = bad.includes("phone") ? "Please enter a valid 10-digit mobile number." : "Please fill in your name and city."; form.elements[bad[0]].focus(); return; }
    const lines = [...box].map(([id, q]) => `• ${q} × ${P[id].name} – ${inr(P[id].price * q)}`);
    const msg = [`Hi Huco Chocolates! I'd like to order:`, ...lines, ``, `Total: ${inr(boxTotal())}`, `Packing: ${f.get("pack")}`, ``,
      `Name: ${name}`, `Phone: ${phone}`, `Deliver to: ${city}`, f.get("note") ? `Note: ${f.get("note").trim()}` : ""].filter((l, i, a) => l !== "" || a[i - 1] !== "").join("\n");
    window.open(`https://wa.me/${D.brand.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
    slip.classList.add("is-sent"); err.textContent = "";
    toast("Opening WhatsApp with your order…");
  });
  onBox(() => { renderQuick(); renderSlip(); });
  renderQuick(); renderSlip();

  /* ---------------- floating box bar (phones / tablets) ---------------- */
  const mini = $("#minibar"), miniCount = $("#miniCount");
  const hideMiniFor = new Set();
  function renderMini(ev = {}) {
    miniCount.textContent = boxCount();
    $("#miniTotal").textContent = inr(boxTotal());
    mini.classList.toggle("is-on", box.size > 0 && hideMiniFor.size === 0);
    document.body.classList.toggle("has-mini", box.size > 0 && hideMiniFor.size === 0);
    if (ev.added) { miniCount.classList.remove("bump"); void miniCount.offsetWidth; miniCount.classList.add("bump"); }
  }
  // stay out of the way where the full ticket / order form / hero is already on screen
  const miniIO = new IntersectionObserver(es => {
    es.forEach(e => e.isIntersecting ? hideMiniFor.add(e.target.id) : hideMiniFor.delete(e.target.id));
    renderMini();
  }, { threshold: [0, .15] });
  ["hero", "ticket", "editions", "order", "foot"].forEach(id => miniIO.observe(document.getElementById(id)));
  onBox(renderMini); renderMini();

  const oImgs = ["banner-1", "dark-new", "combo-3in1", "devil-collector", "toxic"];
  $("#orderSlides").innerHTML = oImgs.map((n, i) => `<img src="${img(n)}" alt="" loading="lazy" class="${i ? "" : "is-on"}">`).join("");
  const oPics = $$("#orderSlides img"); let opi = 0;
  if (!reduced) setInterval(() => { if (document.hidden) return; oPics[opi].classList.remove("is-on"); opi = (opi + 1) % oPics.length; oPics[opi].classList.add("is-on"); }, 4500);

  const B = D.brand, tel = s => s.replace(/\s/g, "");
  $("#contact").innerHTML = `
    <li><small>Call / WhatsApp</small><a href="tel:${tel(B.phone)}">${B.phone}</a></li>
    <li><small>Hotline</small><a href="tel:${tel(B.hotline)}">${B.hotline}</a></li>
    <li><small>Visit</small><a href="https://maps.google.com/?q=${encodeURIComponent(B.address)}" target="_blank" rel="noopener">${esc(B.address)}</a></li>
    <li><small>Hours</small>${esc(B.hours)}</li>`;

  /* ---------------- footer ---------------- */
  const L = D.links, li = (h, t, ext) => `<li><a href="${h}"${ext ? ' target="_blank" rel="noopener"' : ""}>${t}</a></li>`;
  $("#footShop").innerHTML = li(store(L.shop), "All chocolates", 1) + li("#box", "Build a gift box") + li("#editions", "Special editions") + li("#catalogue", "Catalogue");
  $("#footHelp").innerHTML = li(store(L.track), "Track order", 1) + li(store(L.shipping), "Shipping policy", 1) + li(store(L.refund), "Refunds & returns", 1) + li(store(L.privacy), "Privacy policy", 1) + li(store(L.terms), "Terms & conditions", 1);
  $("#footVisit").innerHTML = `<li>${esc(B.address)}</li><li><a href="tel:${tel(B.phone)}">${B.phone}</a></li><li>${esc(B.hours)}</li>` + li(store(L.blog), "Blog", 1);
  $("#year").textContent = new Date().getFullYear();

  /* ==========================================================================
     REVEAL, MEASURE, MAIN LOOP
     ========================================================================== */
  const rvIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); rvIO.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
  $$(".sec__head, .story__card, .order__card, .offer, .moments__head, .batch__copy").forEach(el => { el.classList.add("rv"); });
  $$(".rv").forEach(el => rvIO.observe(el));

  function measureAll() { measureReel(); measureBook(); }
  let rsT; addEventListener("resize", () => { clearTimeout(rsT); rsT = setTimeout(() => { unitLen = 0; measureAll(); drawBook(true); }, 150); });
  addEventListener("load", measureAll);
  document.fonts && document.fonts.ready.then(() => { unitLen = 0; measureAll(); });
  if ("ResizeObserver" in window) new ResizeObserver(() => { clearTimeout(rsT); rsT = setTimeout(measureAll, 150); }).observe(document.body);
  measureAll();

  let ribbonVisible = false;
  new IntersectionObserver(([en]) => { ribbonVisible = en.isIntersecting; }).observe(reel);
  addEventListener("scroll", () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    nav.style.setProperty("--progress", h > 0 ? (scrollY / h).toFixed(4) : 0);
    stripsOnScroll();
  }, { passive: true });

  (function loop(t) {
    frameReel(); frameBook();
    if (ribbonVisible && !reduced) frameRibbon(t || 0);
    requestAnimationFrame(loop);
  })();
})();
