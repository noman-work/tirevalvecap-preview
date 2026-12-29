/* Used by the page builder (Node) and by the browser, so a product tile is written once.
   In WordPress this becomes woocommerce/content-product.php. */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.TVCS = make(); })(this, function () {
  const money = c => '$' + (c / 100).toFixed(2);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const SWATCH = { black: '#17191c', white: '#e9e3da', red: '#b3263a', blue: '#2f4a7a', silver: '#c3c8cd', chrome: '#dfe4e8', gold: '#c9a24a', green: '#2f7d4f', grey: '#7d8389', orange: '#d9683c', yellow: '#e8c21c', pink: '#dd9aa8' };
  const colorName = c => c[0].toUpperCase() + c.slice(1);
  const img = (r, p, cls = '') => p.cut
    ? `<img class="${cls}" src="${r}assets/img/cut/${p.cut[0]}" width="${p.cut[1]}" height="${p.cut[2]}" alt="${esc(p.short)}" loading="lazy" decoding="async">`
    : `<span class="nophoto">No photo on the shop yet</span>`;
  const price = p => p.max > p.price ? `<span class="from">from</span> ${money(p.price)}` : money(p.price);
  const tile = (r, p) => `<li class="tile" data-id="${p.id}">
<a class="tile-pic pic-${p.cat}" href="${r}product/${p.slug}/index.html">${img(r, p)}</a>
<button class="heart" type="button" data-wish="${p.id}" aria-pressed="false" aria-label="Save ${esc(p.short)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5 4.2 12.8a5 5 0 0 1 7.1-7.1l.7.8.7-.8a5 5 0 0 1 7.1 7.1z"/></svg></button>
<h3><a href="${r}product/${p.slug}/index.html">${esc(p.short)}</a></h3>
<div class="tile-buy"><p class="price">${price(p)}</p>${p.vars && p.vars.length ? `<a class="btn small line" href="${r}product/${p.slug}/index.html">Choose</a>` : `<button class="btn small" type="button" data-add="${p.id}" aria-label="Add ${esc(p.short)} to cart">Add</button>`}</div></li>`;
  return { money, esc, img, tile, price, SWATCH, colorName };
});
