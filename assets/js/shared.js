/* Used by the page builder (Node) and by the browser, so tiles and sets are written once.
   In WordPress: tile -> woocommerce/content-product.php, readySets -> a template part. */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.TVCS = make(); })(this, function () {
  const money = c => '$' + (c / 100).toFixed(2);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const SWATCH = { black: '#17191c', white: '#e9e3da', red: '#b3263a', blue: '#2f4a7a', silver: '#c3c8cd', chrome: '#dfe4e8', gold: '#c9a24a', green: '#2f7d4f', grey: '#7d8389', orange: '#d9683c', yellow: '#e8c21c', pink: '#dd9aa8' };
  const colorName = c => c[0].toUpperCase() + c.slice(1);
  const img = (r, p, cls = '') => p.cut
    ? `<img class="${cls}" src="${r}assets/img/cut/${p.cut[0]}" width="${p.cut[1]}" height="${p.cut[2]}" alt="${esc(p.short)}" loading="lazy" decoding="async">`
    : `<span class="nophoto">No photo on the shop yet</span>`;
  const price = p => p.max > p.price ? `<span class="from">from</span> ${money(p.price)}` : money(p.price);
  const hasVars = p => p.vars && p.vars.length;
  const tile = (r, p) => `<li class="tile" data-id="${p.id}">
<a class="tile-pic pic-${p.cat}" href="${r}product/${p.slug}/index.html" tabindex="-1" aria-hidden="true">${img(r, p)}</a>
<button class="heart" type="button" data-wish="${p.id}" aria-pressed="false" aria-label="Save ${esc(p.short)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5 4.2 12.8a5 5 0 0 1 7.1-7.1l.7.8.7-.8a5 5 0 0 1 7.1 7.1z"/></svg></button>
<h3><a href="${r}product/${p.slug}/index.html">${esc(p.short)}</a></h3>${p.sub ? `<p class="sub">${esc(p.sub)}</p>` : ''}${p.bogo ? '<p class="sub"><b>Buy 1, get 1 free</b></p>' : ''}
<div class="tile-buy"><p class="price">${price(p)}</p>${hasVars(p) ? `<a class="btn small line" href="${r}product/${p.slug}/index.html" aria-label="Choose options for ${esc(p.short)}">Choose</a>` : `<button class="btn small" type="button" data-add="${p.id}" aria-label="Add ${esc(p.short)} to cart">Add</button>`}</div></li>`;

  /* ---- ready-made sets: the shop's own bundle discounts, filled with parts of 1 make ---- */
  const setPrice = (combo, prices) => { const full = prices.reduce((a, b) => a + b, 0), off = Math.round(full * combo[1] / 100); return { full, off, now: full - off }; };
  const ORDER = ['frm_tvc_key', 'tvc_key', 'frm_blt', 'key2', 'sun2', 'ash2', 'tvc2'];
  const NAMES = { 'tire-valve-caps': 'valve caps', 'license-plate-frames': 'plate frame', 'license-plate-bolts': 'plate bolts', keychains: 'keychain', 'led-ashtray': 'ashtray', 'sunglasses-clip-holder': 'glasses clip', 'car-air-freshener': 'air freshener' };
  const DOUBLE = { key2: '2 keychains', sun2: '2 glasses clips', ash2: '2 ashtrays', tvc2: '2 sets of valve caps' };
  const pickSets = (D, m) => {
    const out = [], mine = D.products.filter(p => p.makes.includes(m) && p.cut);
    for (const k of ORDER) {
      const used = [], ids = D.combos[k][2].map(c => { const f = D.sets[m][c]; const p = f && !used.includes(f) ? f : (mine.find(x => x.cat === c && !used.includes(x.id)) || {}).id; used.push(p); return p; });
      if (ids.every(Boolean)) out.push({ b: k, items: ids.map(id => hasVars(D.byId[id]) ? { id, v: 0 } : { id }) });
      if (out.length === 3) break;
    }
    return out;
  };
  const list = a => a.length < 2 ? a[0] : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  const setName = (D, s) => { const n = DOUBLE[s.b] || list(s.items.map(i => NAMES[D.byId[i.id].cat])); return n[0].toUpperCase() + n.slice(1); };
  const setCard = (r, D, s, big) => { const ps = s.items.map(i => D.byId[i.id]), t = setPrice(D.combos[s.b], ps.map(p => p.price)); return `<li class="setcard${big ? ' big' : ''}" data-count="${ps.length}"><div class="setpics">${ps.map(p => `<a class="pic" href="${r}product/${p.slug}/index.html" title="${esc(p.short)}">${img(r, p)}</a>`).join('')}</div><div class="setinfo"><h3>${setName(D, s)}</h3><p class="setprice"><b>${money(t.now)}</b> <s><span class="sr">Bought one by one </span>${money(t.full)}</s></p><p class="save">You save ${money(t.off)}</p><button class="btn" type="button" data-addset="${esc(JSON.stringify(s))}">Add set to cart</button></div></li>`; };
  const readySets = (r, D, m) => { const l = pickSets(D, m); return l.length ? `<ul class="sets n${l.length}">${l.map((s, i) => setCard(r, D, s, !i)).join('')}</ul>` : ''; };
  return { money, esc, img, tile, price, SWATCH, colorName, setPrice, pickSets, setName, readySets, hasVars, NAMES };
});
