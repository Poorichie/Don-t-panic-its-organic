/* Core helpers, product data, application state, and shared utilities. */
const $ = s => document.querySelector(s);

const esc = s => String(s).replace(/[&<>"]/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;'
}[c]));

let mem = {};

const store = {
    get(k) {
        try {
            return JSON.parse(localStorage.getItem(k));
        }
        catch (e) {
            return mem[k] ?? null;
        }
    },
    set(k, v) {
        try {
            localStorage.setItem(k, JSON.stringify(v));
        }
        catch (e) {
            mem[k] = v;
        }
    }
};

// ==========================================
// PRODUCT DATA
// ==========================================
// Marketplace starts empty until sellers publish products.
const P = store.get("products") || [];

// Save products to localStorage
function saveProducts() {
    store.set("products", P);
}

// Find a product using its ID
function getProduct(id) {
    return P.find(product => product.id === Number(id));
}

// Check if the current account has a seller role
function canSell() {
    return Boolean(S.me &&
        /Seller|Organization/i.test(S.me.role || ""));
}

function readSession(key, fallback) {
    try { return JSON.parse(sessionStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
}

function canBuy() {
    return Boolean(S.me && /Buyer|Organization/i.test(S.me.role || ''));
}

// APPLICATION STATE
const S = Object.assign({
    // Navigation
    view: 'login',
    nav: 'home',

    // Accounts and tab-specific session
    users: store.get('users') || [],
    me: readSession('me', null),

    // Shopping cart
    cart: readSession('cart', []),

    // Marketplace and filters
    sel: 0,
    qty: 0,
    txf: 'ALL',
    nf: 'All',
    chat: 0,
    chf: 'All',
    q: '',

    // Shared user-generated data
    tx: store.get('tx') || [],
    notes: store.get('notes') || [],
    posts: store.get('posts') || [],
    chats: store.get('chats') || [],

    // Registration and verification
    su: {
        signup: {}
    },
    step: 0,
    otp: null,
    fp: {
        step: 0,
        email: ''
    },

    // Interface state
    toast: '',
    modal: null,
    timer: 0,
    acct: {
        buyer: false,
        seller: false,
        locked: false
    }
}, {});

// DATA PERSISTENCE
const save = () => {
    // Shared records are saved in the feature that changes them.
    // Never overwrite another tab's data just to update the cart.
    if (S.me) {
        sessionStorage.setItem('me', JSON.stringify({email: S.me.email, role: S.me.role}));
        sessionStorage.setItem('cart', JSON.stringify(S.cart));
    } else {
        sessionStorage.removeItem('me');
        sessionStorage.removeItem('cart');
    }
};

let toastTimer;
function toast(m) {
    S.toast = m;
    render();
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        S.toast = '';
        document.querySelector('.toast')?.remove();
    }, 3500);
}

const go = v => {
    S.view = v;
    render();
    scrollTo(0, 0);
};

const em = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

// SHARED UI
const leaf = `
    <svg class="leaf" viewBox="0 0 240 240">
        <path d="M60 60 A90 90 0 0 1 170 40" stroke="#2db05c" stroke-width="22" fill="none"/>
        <path d="M200 90 A90 90 0 0 1 150 200" stroke="#3cc16d" stroke-width="22" fill="none"/>
        <path d="M110 210 A90 90 0 0 1 40 120" stroke="#6fd197" stroke-width="22" fill="none"/>
        <path d="M90 110 C120 60 190 80 160 150 C120 170 90 150 90 110Z" fill="#1c9a4c"/>
    </svg>
`;

const brand = `<div class="serif" style="font-size:42px;line-height:1.2">Don’t Panic<br>Its Organic</div>`;

const field = (id, ph, type = 'text', v = '') => `
    <input
        class="in"
        id="${id}"
        placeholder="${ph}"
        type="${type}"
        value="${esc(v)}"
        autocomplete="off"
    >
`;

const val = id => ($('#' + id) || {}).value || '';

const err = m => {
    const e = $('#er');
    if (e)
        e.textContent = m;
    return false;
};
/* ==========================================
   USERNAME MANAGEMENT
   ========================================== */

// Validate username format

function validUsername(username) {

    return /^[a-zA-Z0-9_]{3,24}$/.test(username);

}


// Check whether a username is already taken

function usernameTaken(username, exceptEmail = null) {

    const users = store.get('users') || S.users;

    return users.some(user =>

        user.email !== exceptEmail &&

        (user.username || '').toLowerCase() ===
        username.toLowerCase()

    );

}


// Retrieve a user's display name

function displayName(user, fallback = 'User') {

    return user?.username || fallback;

}