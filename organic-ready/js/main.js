/* Application renderer, session restoration and tab synchronization. Load last. */
function render() {
    const active = document.activeElement;
    const id = active?.id;
    const value = active?.value;
    const previousView = S.renderedView;
    let html;
    if (S.view === 'admin') {
        if (!isAdmin()) { S.me = null; S.view = 'login'; return render(); }
        html = adminDashboard();
    } else if (S.view === 'approval') {
        html = approvalWaiting();
    } else if (S.view === 'login') {
        html = login();
    } else if (S.view === 'signup') {
        html = signup();
    } else if (S.view === 'forgot') {
        html = forgot();
    } else {
        if (!S.me || registrationStatus(S.me) !== 'Approved' || isAdmin()) {
            S.me = null; S.view = 'login'; return render();
        }
        const pages = { home, feed, market, cart, chats, notes, history, settings, profile };
        html = shell((pages[S.nav] || home)());
    }
    $('#app').innerHTML = html + (S.view === 'app' ? modal() : '') +
        (S.toast ? `<div class="toast">${esc(S.toast)}</div>` : '');
    S.renderedView = S.view;
    const input = id && document.getElementById(id);
    if (previousView === S.view && input && ['em','pw','pw2','ph','cm','np','un','market-search'].includes(id)) {
        input.value = value;
        input.focus();
    }
    const messages = $('#ms');
    if (messages) messages.scrollTop = messages.scrollHeight;
}

function restoreSession() {
    const previous = S.me;
    S.me = null;
    S.modal = null;
    S.nav = 'home';
    S.acct = { buyer: false, seller: false, locked: false };
    S.view = 'login';
    if (sessionStorage.getItem('pendingEmail')) {
        S.cart = [];
        S.view = 'approval';
        return;
    }
    if (previous?.email === ADMIN_ACCOUNT.email && previous.role === 'Admin') {
        S.me = { email: ADMIN_ACCOUNT.email, username: ADMIN_ACCOUNT.username, role: 'Admin', buyer: false, seller: false };
        S.cart = [];
        S.view = 'admin';
        return;
    }
    const user = S.users.find(u => u.email === previous?.email && u.role !== 'Admin');
    if (user && registrationStatus(user) === 'Approved') {
        S.me = user;
        S.acct = { buyer: canBuy(), seller: canSell(), locked: false };
        S.view = 'app';
    } else {
        S.cart = [];
        save();
    }
}
restoreSession();
render();

window.addEventListener('storage', event => {
    const key = event.key;
    if (key === null || key === 'products') refreshInventory();
    if (key === null || key === 'tx') S.tx = store.get('tx') || [];
    if (key === null || key === 'posts') S.posts = store.get('posts') || [];
    if (key === null || key === 'notes') S.notes = store.get('notes') || [];
    if (key === null || key === 'chats') S.chats = store.get('chats') || [];
    if (key === null || key === 'users') {
        S.users = store.get('users') || [];
        if (S.me && !isAdmin()) {
            const user = S.users.find(u => u.email === S.me.email);
            if (!user || registrationStatus(user) !== 'Approved') {
                S.me = null; S.cart = []; S.modal = null; S.view = 'login'; save();
                return render();
            }
            S.me = user;
            S.acct = { buyer: canBuy(), seller: canSell(), locked: false };
            save();
        }
    }
    if (S.view === 'approval' || S.view === 'admin') return render();
    // Never wipe in-progress signup, password-reset or editable form fields.
    if (S.view !== 'app' || S.modal || document.activeElement?.matches('input, textarea, select')) return;
    if ([null,'users','products','tx','posts','notes','chats'].includes(key)) render();
});
