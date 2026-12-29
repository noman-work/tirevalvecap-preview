/* Shop demo in plain JavaScript. The cart, wishlist and make are kept in localStorage.
   In WordPress: cart -> WooCommerce cart, make -> product_brand term saved in a cookie. */
(function () {
  const D = window.TVC, S = window.TVCS, { esc, money } = S, root = document.body.dataset.root, pageName = document.body.dataset.page;
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const byId = {}; D.products.forEach(p => byId[p.id] = p); D.byId = byId;
  const url = p => `${root}${p ? p + '/' : ''}index.html`, purl = p => url('product/' + p.slug), qs = new URLSearchParams(location.search);
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('tvc_' + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('tvc_' + k, JSON.stringify(v)); } catch (e) { } } };
  const name = m => D.brands[m], countOf = m => D.products.filter(p => p.makes.includes(m)).length;
  let make = store.get('make', null); if (!D.brands[make]) make = null;

  /* ---- message at the bottom ---- */
  let tt; const toast = (msg, action) => { const t = $('.toast'); ($('dialog[open]') || document.body).append(t); t.innerHTML = `<span>${msg}</span>`; if (action) { const b = document.createElement(action.href ? 'a' : 'button'); b.textContent = action.label; if (action.href) b.href = action.href; else b.onclick = () => { t.hidden = true; action.run(); }; t.append(b); } t.hidden = false; clearTimeout(tt); tt = setTimeout(() => t.hidden = true, 6000); };

  /* ---- cart ---- */
  let cart = store.get('cart', []).filter(l => l.b ? D.combos[l.b] && l.items.every(i => byId[i.id]) : byId[l.id]);
  const itemPrice = i => byId[i.id].vars ? byId[i.id].vars[i.v || 0].price : byId[i.id].price;
  const lineOne = l => { if (!l.b) return itemPrice(l); const s = l.items.reduce((a, i) => a + itemPrice(i), 0); return s - Math.round(s * D.combos[l.b][1] / 100); };
  const lineKey = l => JSON.stringify([l.b, l.id, l.v, l.items]);
  const saveCart = () => { store.set('cart', cart); const n = cart.reduce((a, l) => a + l.q, 0); $$('[data-cartcount]').forEach(e => e.textContent = n || ''); $$('[data-cartlink]').forEach(e => e.setAttribute('aria-label', `Cart, ${n} items`)); };
  const addLine = l => { const f = cart.find(x => lineKey(x) === lineKey(l)); if (f) f.q = Math.min(99, f.q + l.q); else cart.push(l); saveCart(); if (pageName === 'cart') { drawCarts(); toast('Added to your cart'); } else openDrawer(); };
  const optText = i => byId[i.id].vars ? Object.values(byId[i.id].vars[i.v || 0].o).join(', ') : '';
  const picOf = i => { const p = byId[i.id], c = p.vars && p.vars[i.v || 0].cut; return c ? `<img src="${root}assets/img/cut/${c}" alt="" width="90" height="90">` : S.img(root, p); };

  /* ---- cart lines, savings tip and totals: the same in the side cart and on the cart page ---- */
  const totals = () => cart.reduce((a, l) => a + lineOne(l) * l.q, 0);
  const saved = () => cart.reduce((a, l) => a + (l.b ? (l.items.reduce((x, i) => x + itemPrice(i), 0) - lineOne(l)) * l.q : 0), 0);
  const sumList = () => `<dl>${saved() ? `<dt>Parts</dt><dd>${money(totals() + saved())}</dd><dt>Set savings</dt><dd>−${money(saved())}</dd>` : ''}<dt>Shipping</dt><dd>Free</dd><dt class="big">Total</dt><dd class="big">${money(totals())}</dd></dl>`;
  const emptyCart = `<div class="empty"><p class="lead">Your cart is empty.</p><a class="btn" href="${url(make ? 'brand/' + make : 'shop')}">${make ? `Shop ${esc(name(make))} parts` : 'Go to the shop'}</a></div>`;
  const cleanRef = i => byId[i.id].vars ? { id: i.id, v: i.v || 0 } : { id: i.id };
  const KEYS = Object.keys(D.combos).sort((a, b) => D.combos[b][2].length - D.combos[a][2].length || D.combos[b][1] - D.combos[a][1]);
  const findPack = () => { // single items in the cart that the shop already sells cheaper as a set
    const units = []; cart.forEach((l, n) => { if (!l.b) for (let k = 0; k < Math.min(l.q, 3); k++) units.push({ n, i: cleanRef(l), cat: byId[l.id].cat }); });
    for (const k of KEYS) { const left = units.slice(), got = D.combos[k][2].map(c => { const x = left.findIndex(o => o.cat === c); return x < 0 ? null : left.splice(x, 1)[0]; }); if (got.every(Boolean)) return { k, got, t: S.setPrice(D.combos[k], got.map(g => itemPrice(g.i))) }; }
  };
  const PAIR = { 'tire-valve-caps': ['tvc_key', 'keychains'], keychains: ['tvc_key', 'tire-valve-caps'], 'license-plate-frames': ['frm_blt', 'license-plate-bolts'], 'license-plate-bolts': ['frm_blt', 'license-plate-frames'], 'led-ashtray': ['ash2', 'led-ashtray'], 'sunglasses-clip-holder': ['sun2', 'sunglasses-clip-holder'], 'car-air-freshener': ['air2', 'car-air-freshener'] };
  const findAdd = () => { for (let n = 0; n < cart.length; n++) { const l = cart[n]; if (l.b) continue; const p = byId[l.id], pr = PAIR[p.cat]; if (!pr) continue; let q = byId[(D.sets[p.makes[0]] || {})[pr[1]]]; if (pr[1] === p.cat && (!q || q.id === p.id)) q = p; if (!q) continue; const t = S.setPrice(D.combos[pr[0]], [itemPrice(l), itemPrice(cleanRef(q))]); return { k: pr[0], n, q, more: t.now - itemPrice(l), off: t.off }; } };
  const tip = () => { const a = findPack(); if (a) return `<div class="tip"><span class="tip-pics">${a.got.map(g => picOf(g.i)).join('')}</span><p><b>These ${a.got.length} items are cheaper as a set.</b> Save ${money(a.t.off)}.</p><button class="btn small" type="button" data-pack>Use the set price</button></div>`; const b = findAdd(); return b ? `<div class="tip"><span class="tip-pics">${S.img(root, b.q)}</span><p><b>Add ${b.q.id === cart[b.n].id ? 'a second one' : esc(b.q.short)} for ${money(b.more)}.</b> You save ${money(b.off)} on both.</p><button class="btn small" type="button" data-addon>Add it</button></div>` : ''; };
  const toSet = (k, refs) => { refs.forEach(g => cart[g.n].q--); const line = { b: k, items: refs.map(g => g.i), q: 1 }; cart = cart.filter(l => l.q > 0); const f = cart.find(x => lineKey(x) === lineKey(line)); if (f) f.q++; else cart.push(line); saveCart(); drawCarts(); };
  const lineHtml = (l, n) => { const its = l.b ? l.items : [l]; return `<div class="line-item"><div class="pic${l.b ? ' stack' : ''}">${its.map(picOf).join('')}</div><div class="what">${l.b ? `<b>${S.setName(D, l)}</b><p>Set, ${D.combos[l.b][1]}% off</p>${its.map(i => `<p><a href="${purl(byId[i.id])}">${esc(byId[i.id].short)}</a>${optText(i) ? ', ' + optText(i) : ''}</p>`).join('')}` : `<b><a href="${purl(byId[l.id])}">${esc(byId[l.id].short)}</a></b>${optText(l) || byId[l.id].sub ? `<p>${optText(l) || esc(byId[l.id].sub)}</p>` : ''}`}<button class="remove" type="button" data-rm="${n}">Remove</button></div><div class="qty"><button type="button" data-cq="-1" data-n="${n}" aria-label="1 less">−</button><input type="number" min="1" max="99" value="${l.q}" data-cn="${n}" aria-label="Quantity"><button type="button" data-cq="1" data-n="${n}" aria-label="1 more">+</button></div><div class="lp">${money(lineOne(l) * l.q)}</div></div>`; };
  const trust = '<ul class="ticks"><li>Pay by card through PayPal</li><li>30-day return policy</li></ul>'.replace(/<li>/g, '<li><svg class="tick" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7"/></svg>');
  const drawCarts = () => {
    const d = $('[data-drawer]'), c = $('[data-cart]');
    d.innerHTML = !cart.length ? emptyCart : `<div class="dr-lines">${cart.map(lineHtml).join('')}${tip()}</div><div class="dr-foot">${sumList()}<a class="btn" href="${url('checkout')}">Go to checkout</a><a class="link" href="${url('cart')}">View cart</a></div>`;
    if (c) c.innerHTML = !cart.length ? emptyCart : `<div class="cart"><div>${cart.map(lineHtml).join('')}${tip()}</div><aside class="summary"><h2>Summary</h2>${sumList()}<a class="btn" href="${url('checkout')}">Go to checkout</a>${trust}</aside></div>`;
  };
  const openDrawer = () => { drawCarts(); openDlg($('#drawer')); };
  const cartEvents = box => { if (!box) return;
    box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const s = b.dataset;
      if (s.rm) { const i = +s.rm, l = cart.splice(i, 1)[0]; saveCart(); drawCarts(); toast('Removed from your cart', { label: 'Undo', run() { cart.splice(i, 0, l); saveCart(); drawCarts(); } }); }
      else if (s.cq) { const l = cart[s.n]; l.q = Math.max(1, Math.min(99, l.q + +s.cq)); saveCart(); drawCarts(); $(`[data-n="${s.n}"][data-cq="${s.cq}"]`, box).focus(); }
      else if ('pack' in s) { const a = findPack(); toSet(a.k, a.got); }
      else if ('addon' in s) { const a = findAdd(), l = cart[a.n]; let m = cart.findIndex(x => !x.b && x.id === a.q.id); if (m === a.n) l.q++; else { cart.push({ ...cleanRef(a.q), q: 1 }); m = cart.length - 1; } const one = { n: a.n, i: cleanRef(l) }, two = { n: m, i: cleanRef(a.q) }; toSet(a.k, D.combos[a.k][2][0] === byId[l.id].cat ? [one, two] : [two, one]); } });
    box.addEventListener('change', e => { if (e.target.dataset.cn) { cart[e.target.dataset.cn].q = Math.max(1, Math.min(99, parseInt(e.target.value) || 1)); saveCart(); drawCarts(); } }); };

  /* ---- wishlist ---- */
  let wish = store.get('wish', []).filter(i => byId[i]);
  const paintWish = () => { $$('[data-wishcount]').forEach(e => e.textContent = wish.length || ''); $$('[data-wish]').forEach(b => { const on = wish.includes(+b.dataset.wish); b.setAttribute('aria-pressed', on); if ('text' in b.dataset) b.textContent = on ? 'Saved. Remove from wishlist' : 'Save to wishlist'; }); };
  const toggleWish = id => { wish = wish.includes(id) ? wish.filter(x => x !== id) : [...wish, id]; store.set('wish', wish); paintWish(); if (pageName === 'wishlist') drawWish(); document.dispatchEvent(new CustomEvent('wish')); };
  const drawWish = () => { $('[data-wishlist]').innerHTML = wish.length ? `<ul class="tiles">${wish.map(i => S.tile(root, byId[i])).join('')}</ul>` : `<div class="empty"><p class="lead">You have not saved anything yet. Use the heart on a product to save it here.</p><a class="btn" href="${url('shop')}">Go to the shop</a></div>`; paintWish(); };

  /* ---- your make ---- */
  const paintMake = () => { $$('[data-clearmake]').forEach(b => b.hidden = !make); $$('[data-plate]').forEach(b => { b.textContent = make ? name(make) : 'Pick your make'; b.classList.toggle('unset', !make); b.setAttribute('aria-label', make ? `Your make is ${name(make)}. Change it` : 'Pick your make'); }); };
  const setMake = (m, quiet) => { make = m; store.set('make', m); paintMake(); document.dispatchEvent(new CustomEvent('make')); if (!quiet) toast(m ? `Showing ${esc(name(m))} parts` : 'Showing all makes'); };
  const drawMakes = q => { const w = (q || '').toLowerCase().trim(), btn = m => `<button type="button" data-make="${m}" aria-pressed="${m === make}">${esc(name(m))}<span>${countOf(m)}</span></button>`; $('.makes-list').innerHTML = D.kinds.map(([n, l]) => [n, l.filter(m => name(m).toLowerCase().includes(w))]).filter(x => x[1].length).map(([n, l]) => `<h3>${n}</h3><div>${l.map(btn).join('')}</div>`).join('') || '<p>No make with that name. Try the search instead.</p>'; $('#makes [data-clearmake]').hidden = !make; };
  $('#mk-q').addEventListener('input', e => drawMakes(e.target.value));

  /* ---- panels: slide in, slide out, then close. Side panels can also be swiped away ---- */
  const openDlg = dl => { if (dl.classList.contains('closing')) { dl.classList.remove('closing'); return; } if (!dl.open) dl.showModal(); };
  const closeDlg = (dl, then) => { if (!dl.open || dl.classList.contains('closing')) return; dl.classList.add('closing'); Promise.allSettled(dl.getAnimations({ subtree: true }).map(a => a.finished)).then(() => { if (!dl.classList.contains('closing')) return; dl.close(); dl.classList.remove('closing'); if (then) then(); }); };
  $$('dialog').forEach(dl => dl.addEventListener('cancel', e => { if (e.target !== dl) return; e.preventDefault(); closeDlg(dl); }));
  [['#menu', -1], ['#drawer', 1]].forEach(([id, dir]) => {
    const dl = $(id); let x0, y0, t0, dx = 0, on = null;
    dl.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = e.timeStamp; dx = 0; on = e.touches.length === 1 && !e.target.closest('input') ? null : false; }, { passive: true });
    dl.addEventListener('touchmove', e => { if (on === false) return; const mx = e.touches[0].clientX - x0, my = e.touches[0].clientY - y0; if (on === null) { if (Math.abs(mx) < 10 && Math.abs(my) < 10) return; on = Math.abs(mx) > Math.abs(my) && mx * dir > 0; if (!on) return; } dx = Math.max(0, mx * dir); dl.style.transform = `translateX(${dx * dir}px)`; }, { passive: true });
    const end = e => { if (!on) return; on = false; const gone = e.type === 'touchend' && (dx > dl.offsetWidth * .35 || dx / (e.timeStamp - t0) > .5), from = `translateX(${dx * dir}px)`; dl.style.transform = '';
      if (gone) { dl.style.setProperty('--from', from); closeDlg(dl, () => dl.style.removeProperty('--from')); } else dl.animate([{ transform: from }, { transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.32,.72,0,1)' }); };
    dl.addEventListener('touchend', end); dl.addEventListener('touchcancel', end);
  });

  document.addEventListener('click', e => {
    const t = e.target.closest('button,a,dialog'); if (!t) return;
    const d = t.dataset;
    if (d.open) { const from = t.closest('dialog'), dl = document.getElementById(d.open); if (d.open === 'makes') { $('#mk-q').value = ''; drawMakes(); } if (from) closeDlg(from, () => openDlg(dl)); else openDlg(dl); }
    else if ('close' in d) closeDlg(t.closest('dialog'));
    else if (t.tagName === 'DIALOG' && e.target === t) closeDlg(t);
    else if (d.make && t.closest('.makes-list')) { closeDlg(t.closest('dialog')); if (pageName === 'brand') { store.set('make', d.make); location.href = url('brand/' + d.make); } else setMake(d.make); }
    else if ('clearmake' in d) { const dl = t.closest('dialog'); if (dl) closeDlg(dl); setMake(null); }
    else if (d.add) { const p = byId[d.add]; addLine(p.vars ? { id: p.id, v: 0, q: 1 } : { id: p.id, q: 1 }); }
    else if (d.addset) addLine({ ...JSON.parse(d.addset), q: 1 });
    else if ('cartlink' in d && pageName !== 'cart' && pageName !== 'checkout' && !e.metaKey && !e.ctrlKey) { e.preventDefault(); openDrawer(); }
    else if ('allmakes' in d) { store.set('make', null); }
    else if (d.wish) toggleWish(+d.wish);
  });
  document.addEventListener('click', e => $$('details.drop[open]').forEach(x => { if (!x.contains(e.target)) x.open = false; }));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { $$('details.drop[open]').forEach(x => { x.open = false; $('summary', x).focus(); }); $$('.hints').forEach(h => h.hidden = true); } });

  /* ---- search with suggestions ---- */
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, ' ').trim();
  D.products.forEach(p => p.find = ' ' + norm(`${p.short} ${p.makes.map(name).join(' ')} ${D.cats[p.cat].name} ${D.cats[p.cat].place} tire tyre stem ${p.colors.join(' ')}`));
  const search = q => { const w = norm(q).split(' ').filter(Boolean).map(x => x.length > 3 ? x.replace(/s$/, '') : x); return w.length ? D.products.filter(p => w.every(x => p.find.includes(' ' + x) || (x.length > 3 && p.find.includes(x)))) : []; };
  $$('form.search').forEach(f => { const q = $('input', f), hints = $('.hints', f); if (qs.get('s')) q.value = qs.get('s');
    q.addEventListener('input', () => { const l = search(q.value).sort((a, b) => a.rank - b.rank); hints.hidden = !q.value.trim(); hints.innerHTML = l.slice(0, 6).map(p => `<a href="${purl(p)}">${S.img(root, p)}<span>${esc(p.short)}</span><b>${money(p.price)}</b></a>`).join('') + (l.length ? `<a href="${url('shop')}?s=${encodeURIComponent(q.value)}"><b style="margin:0">See all ${l.length} results</b></a>` : '<a href="' + url('shop') + '">Nothing found. See all products</a>'); }); });
  document.addEventListener('click', e => { if (!e.target.closest('.search')) $$('.hints').forEach(h => h.hidden = true); });

  /* ---- home: turn the cap ---- */
  const dialEl = $('.dial');
  const fit = n => { const w = Math.max(...n.split(' ').map(x => x.length)); return Math.min(34, 250 / Math.max(6, w)); };
  const swapPic = (box, p, wide) => { box.innerHTML = p ? S.img(root, p).replace(' loading="lazy"', '') : ''; box.classList.remove('on'); void box.offsetWidth; box.classList.add('on'); };
  const frameBundle = m => { const b = $('[data-framebundle]'); if (!b) return; const f = byId[D.sets[m]['license-plate-frames']] || byId[D.sets[D.start]['license-plate-frames']], fm = f.makes[0], bo = byId[(D.sets[fm] || {})['license-plate-bolts']] || byId[D.sets[D.start]['license-plate-bolts']]; const s = f.price + bo.price; const st = { b: 'frm_blt', items: [{ id: f.id, v: 0 }, { id: bo.id }] }; b.innerHTML = `${S.img(root, bo)}<span class="sum">1 frame and ${/KTM|Ninja/.test(bo.short) ? 2 : 4} bolts, 15% off<br><s>${money(s)}</s> <b>${money(s - Math.round(s * .15))}</b></span><button class="btn" type="button" data-addset="${esc(JSON.stringify(st))}">Add frame and bolts</button>`; };
  const af = $('[data-addfresh]'); if (af) af.onclick = () => { const w = $('[data-swatch]'); addLine({ id: +w.dataset.swatch, v: +$('input:checked', w).value, q: 1 }); };
  const showMake = m => {
    const set = D.sets[m], n = name(m);
    if (dialEl) {
      $('span', dialEl).textContent = n; dialEl.style.setProperty('--fs', (dialEl.offsetWidth / 252 * fit(n)).toFixed(1) + 'px');
      /* a part the make does not have is replaced by another item of the same make, so the board stays full */
      const used = Object.values(set), spare = D.products.filter(p => p.makes.includes(m) && p.cut && !used.includes(p.id)), kinds = {}; used.forEach(i => kinds[byId[i].style] = 1);
      const next = () => { const i = spare.findIndex(p => p.style && !kinds[p.style]), p = spare.splice(i < 0 ? 0 : i, 1)[0]; if (p) kinds[p.style] = 1; return p; };
      $$('[data-spot]').forEach(a => { const c = a.dataset.spot, p = byId[set[c]] || next(), pic = $('.pic', a); a.classList.toggle('none', !p); const ln = $('a', a), pl = $('.plus', a); if (p) { ln.href = purl(p); pl.hidden = !!p.vars; pl.dataset.add = p.id; pl.setAttribute('aria-label', `Add ${p.short} to cart`); swapPic(pic, p); $('b', a).textContent = D.cats[p.cat].one; $('[data-p]', a).innerHTML = S.price(p); } });
      const b = $('[data-shopmake]'), k = countOf(m); b.href = url('brand/' + m); b.textContent = `Shop ${k} ${n} ${k === 1 ? 'part' : 'parts'}`; $('#make').value = m;
    }
    $$('.caps li,.rail li').forEach(li => { const p = byId[D.styles[m][li.dataset.style]], b = $('[data-add]', li); if (p && p.cut && !(li.dataset.style === 'metal')) { $('.pic', li).innerHTML = S.img(root, p); if (b) { b.dataset.add = p.id; b.setAttribute('aria-label', `Add ${p.short} to cart`); } } });
    const sb = $('[data-sets]'); if (sb && pageName === 'home') { const h = S.readySets(root, D, m); sb.innerHTML = h || `<p class="lead">There is no ready set for ${esc(n)}. You can <a href="${url('bundle-deals')}">build your own</a> from all makes.</p>`; $('[data-setname]').textContent = n; }
    $$('[data-carplate]').forEach(c => { const p = byId[set['license-plate-frames']]; if (p) { $('img', c).outerHTML = S.img(root, p); const sh = $('.sheet', c); sh.textContent = n; sh.style.setProperty('--pf', Math.min(17, 88 / Math.max(4, n.length) * 1.75).toFixed(1)); } });
    $$('[data-seat]').forEach(li => { const p = byId[set[li.dataset.seat]]; if (p) $('.pic', li).innerHTML = S.img(root, p); });
    const fr = byId[set['car-air-freshener']]; if (fr && $('[data-freshpic]')) { $('[data-freshpic]').innerHTML = S.img(root, fr); $('[data-swatch]').dataset.swatch = fr.id; $('[data-freshlink]').href = purl(fr); const o = $$('[data-swatch] input').find((x, i) => fr.vars[i].o.Color === 'Orange'); if (o) o.checked = true; }
    frameBundle(m);
  };
  if (dialEl) {
    let turn = 0, shown = make || D.start;
    const ring = () => D.dial.includes(shown) ? D.dial : [...D.dial, shown].sort((a, b) => name(a).localeCompare(name(b)));
    const go = m => { shown = m; setMake(m, true); };
    const step = n => { const l = ring(); turn += n * 24; dialEl.style.setProperty('--turn', turn + 'deg'); go(l[(l.indexOf(shown) + n + l.length) % l.length]); };
    $$('[data-step]').forEach(b => b.onclick = () => step(+b.dataset.step));
    $('#make').onchange = e => { turn += 48; dialEl.style.setProperty('--turn', turn + 'deg'); go(e.target.value); };
    let a0 = null, acc = 0, moved = false; const ang = e => { const r = dialEl.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; };
    dialEl.addEventListener('pointerdown', e => { a0 = ang(e); acc = 0; moved = false; dialEl.setPointerCapture(e.pointerId); });
    dialEl.addEventListener('pointermove', e => { if (a0 === null) return; let d = ang(e) - a0; if (d > 180) d -= 360; if (d < -180) d += 360; a0 = ang(e); acc += d; dialEl.classList.add('drag'); dialEl.style.setProperty('--turn', turn + acc + 'deg'); if (Math.abs(acc) > 3) moved = true; if (Math.abs(acc) >= 24) { const s = Math.sign(acc); acc -= 24 * s; step(s); dialEl.style.setProperty('--turn', turn + acc + 'deg'); } });
    const up = () => { a0 = null; dialEl.classList.remove('drag'); dialEl.style.setProperty('--turn', turn + 'deg'); }; dialEl.addEventListener('pointerup', up); dialEl.addEventListener('pointercancel', up);
    dialEl.addEventListener('click', () => { if (!moved) step(1); moved = false; });
    dialEl.addEventListener('keydown', e => { const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (k) { e.preventDefault(); step(k); } });
    document.addEventListener('make', () => { shown = make || D.start; showMake(shown); });
    addEventListener('resize', () => dialEl.style.setProperty('--fs', (dialEl.offsetWidth / 252 * fit(name(shown))).toFixed(1) + 'px'));
    showMake(shown);
  } else if ($('.chooser')) { const f = () => showMake(make || D.start); f(); document.addEventListener('make', f); }
  document.addEventListener('change', e => { const box = e.target.closest('[data-swatch]'); if (box) { const p = byId[box.dataset.swatch], c = p.vars[e.target.value].cut; if (c) $('[data-freshpic] img').src = `${root}assets/img/cut/${c}`; } });

  /* ---- shop and category lists ---- */
  if (pageName === 'list') {
    const cat = document.body.dataset.cat, form = $('#filters'), term = qs.get('s') || ''; let shown = 24;
    if (D.brands[qs.get('make')]) { make = qs.get('make'); store.set('make', make); }
    ['cat', 'style', 'color', 'price'].forEach(k => qs.getAll(k).forEach(v => { const i = form.querySelector(`[name="${k}"][value="${CSS.escape(v)}"]`); if (i) i.checked = true; }));
    const vals = k => $$(`[name="${k}"]:checked`, form).map(i => i.value), inP = (p, v) => { const [a, b] = v.split('-').map(Number); return p.price >= a && p.price < b; };
    const test = { cat: (p, v) => v.includes(p.cat), style: (p, v) => v.includes(p.style), color: (p, v) => v.some(c => p.colors.includes(c)), price: (p, v) => v.some(x => inP(p, x)) };
    const draw = () => {
      let base = term ? search(term) : D.products; if (cat) base = base.filter(p => p.cat === cat);
      const none = make && !term && !base.some(p => p.makes.includes(make)), use = make && !none; if (use) base = base.filter(p => p.makes.includes(make));
      const on = Object.keys(test).map(k => [k, vals(k)]).filter(x => x[1].length), pass = (p, skip) => on.every(([k, v]) => k === skip || test[k](p, v));
      const l = base.filter(p => pass(p)), s = $('#sort').value; l.sort({ top: (a, b) => a.rank - b.rank, new: (a, b) => b.id - a.id, low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, az: (a, b) => a.short.localeCompare(b.short) }[s]);
      $$('[data-n]', form).forEach(e => { const [k, v] = e.dataset.n.split(/:(.+)/); const n = base.filter(p => pass(p, k) && test[k](p, [v])).length; e.textContent = n; });
      const word = l.length === 1 ? 'product' : 'products'; $('[data-total]').textContent = `${l.length} ${word}`;
      $('.tiles').innerHTML = l.slice(0, shown).map(p => S.tile(root, p)).join('');
      const old = $('.empty'); if (old) old.remove();
      if (!l.length) $('.tiles').insertAdjacentHTML('afterend', `<div class="empty"><h2>Nothing matches</h2><p>${term ? `We found nothing for “${esc(term)}”${use ? ` in ${esc(name(make))}` : ''}.` : 'No product has all of these filters.'}</p><button class="btn" type="button" data-reset>Clear filters</button></div>`);
      $('.more').hidden = l.length <= shown; $('[data-shown]').textContent = `${Math.min(shown, l.length)} of ${l.length} shown`; $('[data-more]').textContent = `Show ${Math.min(24, l.length - shown)} more`;
      $('span', $('[data-mine]')).textContent = !make ? 'Which car is it for?' : none ? `We have no ${D.cats[cat] ? D.cats[cat].name.toLowerCase() : 'parts'} for ${name(make)} yet. Here are all makes.` : `Showing ${name(make)} only`; $('[data-mine]').classList.toggle('set', !!make);
      const nOn = on.reduce((a, x) => a + x[1].length, 0); $('[data-on]').textContent = nOn ? ` (${nOn})` : ''; $('.done', form).textContent = `Show ${l.length} ${word}`;
      if (term && $('[data-head]')) { $('[data-head]').textContent = `Results for “${term}”`; const pb = $('.partbar'); if (pb) pb.hidden = true; }
      paintWish();
    };
    const redo = () => { shown = 24; draw(); };
    form.addEventListener('change', redo); form.addEventListener('submit', e => e.preventDefault()); $('#sort').onchange = redo; $('[data-more]').onclick = () => { const at = shown; shown += 24; draw(); const a = $$('.tile h3 a')[at]; if (a) a.focus({ preventScroll: true }); };
    document.addEventListener('click', e => { const t = e.target.closest('[data-reset],[data-stylelink],[data-filteropen],[data-filterclose]'); if (!t) return; if ('reset' in t.dataset) { form.reset(); $$('input', form).forEach(i => i.checked = false); if (term) location.href = url('shop'); else if (t.closest('.empty') && make) setMake(null, true); redo(); } else if (t.dataset.stylelink) { e.preventDefault(); $$('[name=style]', form).forEach(i => i.checked = i.value === t.dataset.stylelink); redo(); $('#products').scrollIntoView(); } else { const o = 'filteropen' in t.dataset; form.classList.toggle('open', o); document.body.classList.toggle('lock', o); (o ? $('[data-filterclose]', form) : $('[data-filteropen]')).focus(); } });
    document.addEventListener('make', redo); draw();
  }
  if (pageName === 'brand') { const m = document.body.dataset.make; if (m !== make) setMake(m, true); }

  /* ---- product page ---- */
  if (pageName === 'product') {
    const p = byId[document.body.dataset.id], f = $('[data-buy]'), stage = $('.stage');
    const vi = () => { if (!p.vars) return undefined; const i = p.vars.findIndex(v => Object.entries(v.o).every(([k, x]) => (f.elements[k].value === x))); return i < 0 ? 0 : i; };
    const show = (src, cls) => { const i = $('img', stage); if (!i) return; i.src = src; i.className = cls || ''; $$('.thumbs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.src === src)); };
    const upd = pic => { if (!p.vars) return; const v = p.vars[vi()]; $('[data-price]').textContent = money(v.price); $('[data-price2]').textContent = money(v.price); pairPrice(); const c = $('[data-colorname]'); if (c) c.textContent = v.o.Color; if (v.cut && pic) show(`${root}assets/img/cut/${v.cut}`); };
    const tg = $('[data-together]'), pairNow = () => { const o = JSON.parse(tg.dataset.together); o.items = o.items.map(i => i.id === p.id && p.vars ? { id: i.id, v: vi() } : i); return o; };
    const pairPrice = () => { if (!tg) return; const o = pairNow(), t = S.setPrice(D.combos[o.b], o.items.map(itemPrice)); $('[data-tnow]').textContent = money(t.now); $('[data-tfull]').textContent = money(t.full); };
    if (tg) $('[data-addpair]').onclick = () => addLine({ ...pairNow(), q: 1 });
    const bb = $('.buybar'), mainBtn = $('.addrow .btn'); const bar = () => { bb.hidden = mainBtn.getBoundingClientRect().bottom > 60; }; addEventListener('scroll', bar, { passive: true }); addEventListener('resize', bar); bar(); $('[data-barbuy]').onclick = () => f.requestSubmit();
    f.addEventListener('change', e => { if (e.target.name !== 'qty') upd(true); }); upd(p.cat === 'headrest-hooks' || p.cat === 'car-air-freshener');
    $$('.thumbs button').forEach(b => b.onclick = () => show(b.dataset.src, b.dataset.full));
    const qn = f.elements.qty; $$('[data-q]', f).forEach(b => b.onclick = () => qn.value = Math.max(1, Math.min(99, (+qn.value || 1) + +b.dataset.q)));
    f.onsubmit = e => { e.preventDefault(); const l = { id: p.id, q: Math.max(1, Math.min(99, parseInt(qn.value) || 1)) }; if (p.vars) l.v = vi(); addLine(l); };
  }

  /* ---- bundle builder ---- */
  const bs = $('[data-bundle]');
  if (bs) {
    let key = bs.dataset.bundle, items = []; const eq = $('.eq', bs), withP = byId[qs.get('with')];
    const listFor = c => { const all = D.products.filter(p => p.cat === c); const m = make && all.filter(p => p.makes.includes(make)); return m && m.length ? m : all; };
    const init = () => { const used = []; let given = withP; items = D.combos[key][2].map(c => { const l = listFor(c); let p; if (given && given.cat === c) { p = given; given = null; } else { p = byId[(D.sets[make || (withP && withP.makes[0]) || D.start] || {})[c]] || l[0]; if (used.includes(p.id)) p = l.find(x => !used.includes(x.id)) || D.products.find(x => x.cat === c && !used.includes(x.id)); } used.push(p.id); return { id: p.id, v: p.vars ? 0 : undefined }; }); draw(); };
    const draw = () => {
      const [nm, pc, cs] = D.combos[key], sum = items.reduce((a, i) => a + itemPrice(i), 0), off = Math.round(sum * pc / 100); eq.style.setProperty('--n', cs.length);
      eq.innerHTML = items.map((it, n) => { const p = byId[it.id]; let l = listFor(cs[n]); if (!l.includes(p)) l = [p, ...l]; return `<div class="slot"><div class="pic">${picOf(it)}</div><div><label for="s${n}">${D.cats[cs[n]].one}${cs[0] === cs[1] ? ` ${n + 1}` : ''}</label><select id="s${n}" data-slot="${n}">${l.slice().sort((a, b) => a.short.localeCompare(b.short)).map(x => `<option value="${x.id}"${x.id === it.id ? ' selected' : ''}>${esc(x.short)}</option>`).join('')}</select>${p.vars ? `<label class="sr" for="o${n}">Option</label><select id="o${n}" data-opt="${n}">${p.vars.map((v, k) => `<option value="${k}"${k === it.v ? ' selected' : ''}>${Object.values(v.o).join(', ')}</option>`).join('')}</select>` : ''}<p class="p">${money(itemPrice(it))}</p></div></div>`; }).join('') + `<div class="total"><dl><dt>${items.length} parts</dt><dd>${money(sum)}</dd><dt>${pc}% off</dt><dd>−${money(off)}</dd><dt class="big">Total</dt><dd class="big">${money(sum - off)}</dd></dl><button class="btn" type="button" data-addbundle>Add bundle to cart</button></div>`;
    };
    $('#combo').onchange = e => { key = e.target.value; init(); };
    eq.addEventListener('change', e => { const s = e.target.dataset; const f = e.target.id; if (s.slot) { const p = byId[e.target.value]; items[s.slot] = { id: p.id, v: p.vars ? 0 : undefined }; } else items[s.opt].v = +e.target.value; draw(); const el = document.getElementById(f); if (el) el.focus(); });
    eq.addEventListener('click', e => { if (e.target.closest('[data-addbundle]')) addLine({ b: key, items: items.map(i => ({ ...i })), q: 1 }); });
    document.addEventListener('make', init); init();
  }

  /* ---- cart, checkout, thank you ---- */
  cartEvents($('[data-drawer]')); cartEvents($('[data-cart]')); drawCarts();
  const orderRows = o => o.lines.map(l => `<dt>${esc(l[0])}</dt><dd>${l[1]}</dd>`).join('') + `<dt class="big">Total</dt><dd class="big">${o.total}</dd>`;
  if (pageName === 'checkout') {
    if (!cart.length) $('[data-checkout]').outerHTML = emptyCart; else {
      const n = cart.reduce((a, l) => a + l.q, 0);
      $('[data-summary]').innerHTML = `<details${innerWidth > 1020 ? ' open' : ''}><summary><h2>Your order</h2><span>${n} ${n === 1 ? 'item' : 'items'}, <b>${money(totals())}</b></span></summary><ul>${cart.map(l => `<li><span class="pic${l.b ? ' stack' : ''}">${(l.b ? l.items : [l]).map(picOf).join('')}</span><span>${l.q} × ${l.b ? S.setName(D, l) + ', set' : esc(byId[l.id].short) + (optText(l) ? ', ' + optText(l) : '')}</span><b>${money(lineOne(l) * l.q)}</b></li>`).join('')}</ul>${sumList()}<p><a href="${url('cart')}">Change cart</a></p></details>${trust}`;
      const ad = store.get('address', {}); Object.keys(ad).forEach(k => { const i = document.getElementById(k); if (i) i.value = ad[k]; });
    }
  }
  if (pageName === 'thanks') { const o = store.get('orders', [])[0]; if (o) $('[data-order]').innerHTML = `<div class="total" style="max-width:560px;margin-top:28px"><dl>${orderRows(o)}</dl></div>`; }

  /* ---- my account: demo area kept in this browser ---- */
  if (pageName === 'account') {
    const out = $('[data-out]'), inn = $('[data-in]'), pan = $('[data-panel]'), tabs = $$('[role=tab]');
    const pick = t => { tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; }); };
    tabs.forEach((t, i) => { t.onclick = () => pick(t); t.onkeydown = e => { if (/Arrow(Left|Right)/.test(e.key)) { const o = tabs[1 - i]; pick(o); o.focus(); } }; });
    const orderCard = (o, n) => `<article class="order"><div class="order-top"><b>Demo order ${o.no}</b><span>${o.date}</span></div><dl>${orderRows(o)}</dl><button class="btn small" type="button" data-again="${n}">Order again</button></article>`;
    const none = (t, b, h) => `<div class="empty"><p class="lead">${t}</p><a class="btn" href="${h}">${b}</a></div>`;
    const shopLink = () => url(make ? 'brand/' + make : 'shop');
    const V = {
      overview: () => { const o = store.get('orders', []); return `<h1>Your account</h1><div class="acc-grid"><section><h2>Your make</h2><p>${make ? `The shop shows ${esc(name(make))} parts first.` : 'Pick a make and the shop shows its parts first.'}</p><button class="plate${make ? '' : ' unset'}" type="button" data-open="makes" data-plate>${make ? esc(name(make)) : 'Pick your make'}</button></section><section><h2>Saved items</h2><p>${wish.length ? `You saved ${wish.length} ${wish.length === 1 ? 'item' : 'items'}.` : 'Nothing saved yet.'}</p><a class="btn small line" href="${wish.length ? '#saved' : shopLink()}">${wish.length ? 'See saved items' : 'Go to the shop'}</a></section></div><h2 class="mt">Last order</h2>${o.length ? orderCard(o[0], 0) : none('You have no orders yet.', 'Go to the shop', shopLink())}`; },
      orders: () => { const o = store.get('orders', []); return `<h1>Orders</h1>${o.length ? o.map(orderCard).join('') : none('You have no orders yet.', 'Go to the shop', shopLink())}`; },
      address: () => { const a = store.get('address', {}), F = [['first', 'First name'], ['last', 'Last name'], ['address', 'Street address'], ['city', 'City'], ['zip', 'ZIP or postal code'], ['country', 'Country']]; return `<h1>Address</h1><p>We fill this in for you at checkout.</p><form class="form" data-addr><div class="two">${F.map(([k, l]) => `<div class="field"><label for="a-${k}">${l}</label><input id="a-${k}" name="${k}" value="${esc(a[k] || '')}"></div>`).join('')}</div><button class="btn">Save address</button></form>`; },
      saved: () => `<h1>Saved items</h1>${wish.length ? `<ul class="tiles">${wish.map(i => S.tile(root, byId[i])).join('')}</ul>` : none('You have not saved anything yet. Use the heart on a product.', 'Go to the shop', shopLink())}`,
      details: () => `<h1>Account details</h1><form class="form" data-det style="max-width:460px"><div class="field"><label for="d-email">Email</label><input id="d-email" type="email" name="email" required value="${esc(store.get('user', ''))}"></div><p class="small">Password change is part of the finished shop.</p><button class="btn">Save email</button></form>`
    };
    const draw = focus => { const u = store.get('user', null); out.hidden = !!u; inn.hidden = !u; if (!u) return; const k = V[location.hash.slice(1)] ? location.hash.slice(1) : 'overview'; $('[data-email]').textContent = u; $$('[data-tab]').forEach(a => a.dataset.tab === k ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); pan.innerHTML = V[k](); paintWish(); if (focus) { pan.focus({ preventScroll: true }); scrollTo(0, 0); } };
    addEventListener('hashchange', () => draw(true)); document.addEventListener('make', () => draw()); document.addEventListener('wish', () => { if (location.hash === '#saved') draw(); });
    $('[data-signout]').onclick = () => { store.set('user', null); draw(); toast('You are signed out'); };
    pan.addEventListener('click', e => { const b = e.target.closest('[data-again]'); if (b) { store.get('orders', [])[b.dataset.again].raw.forEach(l => { const f = cart.find(x => lineKey(x) === lineKey(l)); if (f) f.q += l.q; else cart.push({ ...l }); }); saveCart(); openDrawer(); } });
    pan.addEventListener('submit', e => { e.preventDefault(); const v = Object.fromEntries(new FormData(e.target)); if ('addr' in e.target.dataset) { store.set('address', v); toast('Address saved'); } else { store.set('user', v.email); draw(); toast('Email saved'); } });
    document.addEventListener('signin', () => draw(true)); draw();
  }
  if (pageName === 'wishlist') drawWish();

  /* ---- forms: check the fields, say what to fix, send nothing ---- */
  $$('[data-form]').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault(); let first;
    $$('input,textarea', f).forEach(i => { const er = document.getElementById(i.id + '-e'); if (!er) return; const v = i.value.trim(), lab = $(`label[for="${i.id}"]`, f).textContent; const msg = i.required && !v ? `Fill in: ${lab.toLowerCase()}` : i.type === 'email' && v && !/^\S+@\S+\.\S+$/.test(v) ? 'Write a full email, like name@example.com' : ''; er.textContent = msg; er.hidden = !msg; if (msg) { i.setAttribute('aria-invalid', 'true'); i.setAttribute('aria-describedby', er.id); first = first || i; } else { i.removeAttribute('aria-invalid'); i.removeAttribute('aria-describedby'); } });
    if (first) return first.focus();
    if (f.dataset.form === 'checkout') { const o = store.get('orders', []), v = Object.fromEntries(new FormData(f)); store.set('address', { first: v.first, last: v.last, address: v.address, city: v.city, zip: v.zip, country: v.country }); o.unshift({ no: o.length + 1, date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }), raw: cart, lines: cart.map(l => [`${l.q} × ${l.b ? S.setName(D, l) + ', set' : byId[l.id].short}`, money(lineOne(l) * l.q)]), total: money(totals()) }); store.set('orders', o); cart = []; saveCart(); location.href = url('thank-you-transaction-result'); return; }
    if (f.dataset.form !== 'contact') { store.set('user', $('input', f).value.trim()); document.dispatchEvent(new CustomEvent('signin')); return; }
    const txt = 'Your message is complete. On the finished shop it goes to our support email. This preview sends nothing.';
    let ok = $('.ok', f); if (!ok) { ok = document.createElement('p'); ok.className = 'ok'; ok.setAttribute('role', 'status'); f.append(ok); } ok.textContent = txt;
  }));
  paintMake(); saveCart(); paintWish();
})();
