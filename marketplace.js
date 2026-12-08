/* Marketplace, product selection, cart, and checkout. */
function market() {
    const q = S.q.toLowerCase(), L = P.filter(p => !q || (p.name + p.by).toLowerCase().includes(q)), p = P[S.sel];
    return `<div class="mk" style="margin:-18px -24px;min-height:100vh"><div style="padding:30px 40px"><div class="center"><input class="in" style="max-width:200px;height:34px;border-radius:20px;margin:0 0 24px" placeholder="🔍 Search" value="${esc(S.q)}" oninput="S.q=this.value;render();const i=document.querySelector('.in');i.focus();i.setSelectionRange(99,99)"></div><div class="grid">${L.map(x => `<button class="prod ${x.id == S.sel ? 'sel' : ''}" onclick="S.sel=${x.id};S.qty=0;render()"><div class="ph" style="background:${x.c}">${x.e}</div><b>${x.name}</b><div style="font-size:9px;color:var(--tan2)">by: ${x.by}</div><div style="font-size:20px;font-weight:700;margin-top:6px">₱ ${x.price} per kg</div></button>`).join('') || '<p>No products match your search.</p>'}</div></div>
<div class="side"><div class="ph" style="height:180px;background:${p.c}">${p.e}</div><h3>${p.name}</h3><div style="display:flex;gap:14px;justify-content:center;align-items:center;margin:20px"><button style="font-size:30px;background:none;border:0" onclick="qty(-1)">−</button><input class="in" style="width:110px;height:36px;background:var(--tan);text-align:center;margin:0" id="q" type="number" min="0" max="1000" value="${S.qty}" onchange="S.qty=Math.max(0,Math.min(1000,+this.value||0));render()"><button style="font-size:30px;background:none;border:0" onclick="qty(1)">+</button></div><div style="text-align:left;display:inline-block;min-width:200px">Quantity= ${S.qty} kg<br>Price per kg= ₱${p.price}<hr>Total= ₱${S.qty * p.price}</div><p class="er" id="er"></p><button class="btn sm" style="width:100%;padding:12px" onclick="addCart()">Add to cart</button><button class="btn sm" style="width:100%;padding:12px;margin-top:8px;background:#d9b878" onclick="addCart(1)">Proceed to payment</button></div></div>`;
}

function qty(n) { S.qty = Math.max(0, Math.min(1000, S.qty + n)); render(); }

function addCart(pay) { if (S.qty < 1)
    return err('Choose a quantity of at least 1 kg.'); const p = P[S.sel], e = S.cart.find(c => c.id == p.id); e ? e.qty += S.qty : S.cart.push({ id: p.id, qty: S.qty }); S.qty = 0; save(); if (pay) {
    S.nav = 'cart';
    render();
}
else
    toast('Added to cart'); }

function cart() { const T = S.cart.reduce((a, c) => a + c.qty * P[c.id].price, 0); return `<h1>Your Cart</h1>` + (S.cart.length ? S.cart.map(c => { const p = P[c.id]; return `<div class="tx"><div class="ph" style="background:${p.c};height:70px;margin:0">${p.e}</div><div><b>${p.name}</b><div class="small">by ${p.by} · ₱${p.price}/kg</div><div>Qty: <button class="btn sm" style="padding:0 10px" onclick="cq(${c.id},-1)">−</button> ${c.qty} kg <button class="btn sm" style="padding:0 10px" onclick="cq(${c.id},1)">+</button></div></div><b style="font-size:22px">₱ ${c.qty * p.price}</b><button class="link" style="color:var(--red)" onclick="S.cart=S.cart.filter(x=>x.id!=${c.id});save();render()">Remove</button></div>`; }).join('') + `<div class="box" style="text-align:right"><h2>Total: ₱ ${T}</h2><button class="btn" onclick="S.modal='pay';render()">Proceed to payment</button></div>` : `<div class="box center"><div style="font-size:50px">🛒</div><h2>Your cart is empty</h2><button class="btn sm" onclick="S.nav='market';render()">Explore Marketplace</button></div>`); }

function cq(id, n) { const c = S.cart.find(c => c.id == id); c.qty = Math.max(1, c.qty + n); save(); render(); }

function checkout(m) { let n = Math.max(0, ...S.tx.map(t => t.id)) + 1; S.cart.forEach(c => { const p = P[c.id]; S.tx.unshift({ id: n++, name: p.name, e: p.e, dir: 'Buying', who: p.by, qty: c.qty, total: c.qty * p.price, st: 'Pending', pay: m }); }); S.cart = []; S.modal = null; S.nav = 'history'; S.txf = 'ALL'; save(); toast('Order placed!'); }
