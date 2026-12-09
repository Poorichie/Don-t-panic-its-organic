/* Main app shell, navigation, dashboard, and transaction display helpers. */
/* ---------- APP ---------- */
const icons = [
    ['home', '⌂'],
    ['chats', '💬'],
    ['notes', '🔔'],
    ['market', '🏪'],
    ['cart', '🛒'],
    ['history', '↺'],
    ['settings', '⚙']
];

function shell(body) {
    const un = S.chats.filter(c => c.un).length;
    const role = S.me?.role || '';
    const theme = role === 'Buyer' ? 'buyer-theme' :
        role === 'Seller' ? 'seller-theme' :
            role === 'Buyer and seller' ? 'both-theme' :
                '';
    return `
        <div class="${theme}">
            <div class="sidebar">
                <button
                  class="logo"
                  type="button"
                  title="My Profile"
                  onclick="S.nav='profile';render()">

                   🍃
</button>
                ${icons.map(i => `<button class="nav ${S.nav == i[0] ? 'on' : ''}" title="${i[0]}" onclick="S.nav='${i[0]}';render()">${i[1]}</button>`).join('')}
            </div>
            <div class="main" style="${S.nav == 'chats' ? 'padding-bottom:0' : ''}">
                ${body}
            </div>
        </div>
    `;
}

const ptx = () => getMyOrders().filter(order => S.txf === 'ALL' ||
    order.dir.toUpperCase() === S.txf);

function txList(list, ctx) {
    return list.map(t => `
        <div class="tx">
            <div style="font-size:50px">
                ${t.e}</div>
            <div>
                <b>${esc(t.name)}</b>
                <div style="font-size:20px">
                    Order no. ${t.id}</div>
                <div class="small">
                    <span style="color:${t.dir == 'Buying' ? 'var(--grn)' : 'var(--red)'}">${t.dir}</span> ${t.dir == 'Buying' ? 'from' : 'to'} ${esc(t.who)}<br>Quantity: ${t.qty}KG</div>
            </div>
            <b style="font-size:26px">₱ ${t.total}</b>
            <div>
                <span class="tag ${t.st}">
            ${esc(orderStatusLabel(t))}
        </span><br>
                <button class="link" style="color:#000;margin-top:8px" onclick="S.modal=${t.id};render()">
                    ${t.st == 'Finished' ? 'View details' : 'Track order'} →</button>
            </div>
        </div>
    `).join('') || `<div class="center" style="padding:30px">No transactions in this filter.</div>`;
}

const pills = (cur, arr, fn) => `<div class="pills">${arr.map(a => `<button class="pill ${cur == a ? 'on' : ''}" onclick="${fn}('${a}')">${a}</button>`).join('')}</div>`;

function home() {
    if (canSell()) {
        return sellerHome();
    }
    const h = new Date().getHours();
    const g = h < 12 ? 'Good Morning' : h < 18 ? 'Good Afternoon' : 'Good Evening';
    const l = ptx();
    return `
        <div class="banner">
            ${g}!!</div>
        <h2 style="font-weight:400;margin:28px 0 0 100px">
            Current Transactions</h2>
        <div style="display:flex;justify-content:space-between;align-items:center">
            ${pills(S.txf, ['ALL', 'BUYING', 'SELLING'], 'setTx').replace('class="pills"', 'class="pills" style="margin-left:100px"')}
            <button class="link small" style="color:#000" onclick="S.nav='history';render()">
                View all →</button>
        </div>
        <div class="box">
            ${l.length ? txList(l.slice(0, 3)) : `
            <div class="center">
                <div style="font-size:50px">
                    🌱</div>
                <h1>
                    No transactions yet</h1>
                <p>
                    Start trading products to see your transaction here</p>
                <button class="btn sm" onclick="S.nav='market';render()">
                    Explore Marketplace</button>
            </div>
        `}</div>
        <div class="center" style="margin:20px;color:var(--tan2);font-size:22px;cursor:pointer" onclick="S.nav='feed';render()">
            ⌄⌄<br>Explore community feed</div>
    `;
}

const setTx = v => {
    S.txf = v;
    render();
};
