/* Account settings, logout, and account-data export. */
function settings() {
    const A = S.acct, tg = (k, t, s) => `
        <div class="ts">
            <div style="width:240px">
                <b style="font-size:20px">${t}</b>
                <div style="font-size:9px">
                    ${s || ''}</div>
            </div>
            <div>
                <button class="sw ${A[k] ? 'on' : ''}" onclick="S.acct.${k}=!S.acct.${k};render()">
                </button>
                <div class="small" style="color:${A[k] ? 'var(--grn)' : 'var(--red)'}">
                    ${A[k] ? 'Enabled' : 'Disabled'}</div>
            </div>
        </div>
    `, ob = (t, s, f) => `<button class="opt" style="width:260px" onclick="${f}"><b>${t}</b><div class="small">${s}</div></button>`;
    return `
        <div style="background:var(--tan);margin:-18px -24px;padding:40px 40px;min-height:100vh;border-radius:20px 0 0 0">
            <div class="card">
                <h1 style="font-weight:800;font-size:32px;margin:0 0 10px">
                    ACCOUNT MANAGEMENT</h1>
                <div class="small" style="margin-bottom:10px">
                    ${esc(S.me.email)}</div>
                ${tg('buyer', 'Buyer Account', 'If disabled you can’t purchase products listed')}${tg('seller', 'Seller Account', 'If disabled you can’t list or show products')}${tg('locked', 'Locked profile')}
                <div>
                    ${ob('Switch Account', 'Switch between accounts', "S.modal='switch';render()")}${ob('Change account roles', 'Change into organization/courier account', "S.modal='roles';render()")}${ob('Log out', '', "logout()")}${ob('Request export account data', '', "exportData()")}</div>
                <div class="center" style="margin-top:20px">
                    <button class="del" onclick="S.modal='del';render()">
                        DELETE ACCOUNT</button>
                </div>
            </div>
        </div>
    `;
}

function logout() {
    S.me = null;
    S.cart = [];
    save();
    S.view = 'login';
    render();
}

function exportData() {
    const d = JSON.stringify({
        account: {
            email: S.me.email,
            role: S.me.role,
            address: S.me.addr
        },
        transactions: S.tx,
        cart: S.cart
    }, null, 1);
    const a = document.createElement('a');
    a.href = 'data:application/json;charset=utf-8,' + encodeURIComponent(d);
    a.download = 'my-account-data.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    toast('Export requested — file prepared');
}
/* ==========================================
   MESSAGING SYSTEM
   ========================================== */


/* ==========================================
   01. MESSAGING PAGE
   ========================================== */

function chats() {
    return `
        <h1>Chats</h1>

        <div class="box center"
             style="padding:60px 20px">

            <div style="font-size:50px">
                💬
            </div>

            <h2>No conversations yet</h2>

            <p>
                Your conversations will appear here.
            </p>

            <button
                class="btn sm"
                onclick="S.nav='market';render()">

                Explore Marketplace

            </button>

        </div>
    `;
}