/* Main app shell, navigation, dashboard, and transaction display helpers. */
/* ---------- APP ---------- */
const icons = [['home', '⌂'], ['chats', '💬'], ['notes', '🔔'], ['market', '🏪'], ['cart', '🛒'], ['history', '↺'], ['settings', '⚙']];

function shell(body) { const un = S.chats.filter(c => c.un).length; return `<div class="sidebar"><div class="logo">🍃</div>${icons.map(i => `<button class="nav ${S.nav == i[0] ? 'on' : ''}" title="${i[0]}" onclick="S.nav='${i[0]}';S.chat=S.chat;render()">${i[1]}${i[0] == 'cart' && S.cart.length ? `<sup style="color:var(--org)">${S.cart.length}</sup>` : ''}${i[0] == 'chats' && un ? `<sup style="color:var(--org)">${un}</sup>` : ''}${i[0] == 'notes' && S.notes.length ? `<sup style="color:var(--org)">${S.notes.length}</sup>` : ''}</button>`).join('')}<div style="flex:1"></div><button class="nav" style="background:#e9dcc3;border-radius:50%;width:38px;height:38px;font-size:18px" title="${esc(S.me.email)}" onclick="S.nav='settings';render()">👤</button></div><div class="main" style="${S.nav == 'chats' ? 'padding-bottom:0' : ''}">${body}</div>`; }

const ptx = () => S.tx.filter(t => S.txf == 'ALL' || t.dir.toUpperCase() == (S.txf == 'BUYING' ? 'BUYING' : 'SELLING'));

function txList(list, ctx) { return list.map(t => `<div class="tx"><div style="font-size:50px">${t.e}</div><div><b>${esc(t.name)}</b><div style="font-size:20px">Order no. ${t.id}</div><div class="small"><span style="color:${t.dir == 'Buying' ? 'var(--grn)' : 'var(--red)'}">${t.dir}</span> ${t.dir == 'Buying' ? 'from' : 'to'} ${esc(t.who)}<br>Quantity: ${t.qty}KG</div></div><b style="font-size:26px">₱ ${t.total}</b><div><span class="tag ${t.st}">${t.st}</span><br><button class="link" style="color:#000;margin-top:8px" onclick="S.modal=${t.id};render()">${t.st == 'Finished' ? 'View details' : 'Track order'} →</button></div></div>`).join('') || `<div class="center" style="padding:30px">No transactions in this filter.</div>`; }

const pills = (cur, arr, fn) => `<div class="pills">${arr.map(a => `<button class="pill ${cur == a ? 'on' : ''}" onclick="${fn}('${a}')">${a}</button>`).join('')}</div>`;

function home() {
    const h = new Date().getHours(), g = h < 12 ? 'Good Morning' : h < 18 ? 'Good Afternoon' : 'Good Evening', l = ptx();
    return `<div class="banner">${g}!!</div><h2 style="font-weight:400;margin:28px 0 0 100px">Current Transactions</h2><div style="display:flex;justify-content:space-between;align-items:center">${pills(S.txf, ['ALL', 'BUYING', 'SELLING'], 'setTx').replace('class="pills"', 'class="pills" style="margin-left:100px"')}<button class="link small" style="color:#000" onclick="S.nav='history';render()">View all →</button></div>
<div class="box">${l.length ? txList(l.slice(0, 3)) : `<div class="center"><div style="font-size:50px">🌱</div><h1>No transactions yet</h1><p>Start trading products to see your transaction here</p><button class="btn sm" onclick="S.nav='market';render()">Explore Marketplace</button></div>`}</div>
<div class="center" style="margin:20px;color:var(--tan2);font-size:22px;cursor:pointer" onclick="S.nav='feed';render()">⌄⌄<br>Explore community feed</div>`;
}

const setTx = v => { S.txf = v; render(); };
