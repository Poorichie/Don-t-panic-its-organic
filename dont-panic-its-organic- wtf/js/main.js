/* Application renderer and startup. Load this file last. */
function render() {
        // Administrator dashboard

    if (S.view === 'admin') {

        if (!isAdmin()) {

            S.me = null;

            S.view = 'login';

            return render();

        }

        $('#app').innerHTML = adminDashboard();

        return;

    }
    const a = document.activeElement;
    const id = a && a.id;
    const v = a && a.value;
    let h;
    if (S.view == 'login')
        h = login();
    else if (S.view == 'signup')
        h = signup();
    else if (S.view == 'forgot')
        h = forgot();
    else {
        if (!S.me) {
            S.view = 'login';
            return render();
            
        }
        const f = {
          home,
          feed,
          market,
          cart,
          chats,
          notes,
          history,
          settings,
          profile
        }[S.nav];
        h = shell(f());
    }
    $('#app').innerHTML = h + modal() + (S.toast ? `<div class="toast">${esc(S.toast)}</div>` : '');
    if (id && $('#' + id) && ['em', 'pw', 'pw2', 'ph', 'cm', 'np'].includes(id)) {
        const e = $('#' + id);
        e.value = v;
        e.focus();
    }
    const m = $('#ms');
    if (m)
        m.scrollTop = m.scrollHeight;
}

// ==========================================
// APPLICATION STARTUP
// ==========================================
// Clear previous login session
sessionStorage.removeItem('me');

sessionStorage.removeItem('cart');

// Reset current account
S.me = null;

S.cart = [];

S.modal = null;

// Reset account capabilities
S.acct = {
    buyer: false,
    seller: false,
    locked: false
};

// Always start at the login page
S.view = 'login';

S.nav = 'home';

render();

// Synchronize shared data between browser tabs
window.addEventListener('storage', function (event) {
    if (event.key === 'products') {
        const updatedProducts = store.get('products');
        if (Array.isArray(updatedProducts)) {
            P.splice(0, P.length, ...updatedProducts);
        }
    }
    else if (event.key === 'tx') {
        S.tx = store.get('tx') || [];
    }
    else if (event.key === 'users') {
        S.users = store.get('users') || [];
    }
    else {
        return;
    }
    render();
});
/* ==========================================
   ADMIN ACTIVITY SYNCHRONIZATION
   ========================================== */

window.addEventListener('storage', function (event) {

    if (
        isAdmin() &&
        event.key === 'activityLogs'
    ) {
        render();
    }

});