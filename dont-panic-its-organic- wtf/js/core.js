/* Core helpers, product data, application state, and shared utilities. */
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let mem={};const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return mem[k]??null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){mem[k]=v}}};
// ==========================================
// PRODUCT DATA
// ==========================================

const defaultProducts = [
    ["Egg shells", "Miguel happy poultry farm", 9, "🥚", "#f3eee6"],
    ["Vegetable peels", "Poorichie", 4, "🥬", "#d9e6c8"],
    ["Egg shells", "Miguel happy poultry farm", 25, "🥚", "#f3eee6"],
    ["Leftover food", "user12344", 10, "🍲", "#ead7b8"],
    ["Food scraps", "AI RAMOS", 67, "🍖", "#e4cfae"],
    ["Garden waste", "BTS", 4, "🌿", "#cfe3c4"],
    ["Kitchen scraps", "Hindi ko alam", 5, "🥕", "#f0dcc0"],
    ["Garden waste", "Mooonnoadj", 3, "🍂", "#e8d9b5"]
].map((p, i) => ({
    id: i,
    name: p[0],
    by: p[1],
    price: p[2],
    e: p[3],
    c: p[4],
    stock: 100,
    sellerEmail: null
}));

// Load saved products or use default products
const P = store.get("products") || defaultProducts;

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
    return Boolean(
        S.me &&
        /Seller|Organization/i.test(S.me.role || "")
    );
}
const S=Object.assign({view:'login',nav:'home',users:store.get('users')||[],me:store.get('me')||null,
cart:store.get('cart')||[],sel:0,qty:0,txf:'ALL',nf:'All',chat:0,chf:'All',q:'',
tx:store.get('tx')||[{id:66,name:'Vegetable peels',e:'🥬',dir:'Buying',who:'i buy shit inc.',qty:100,total:750,st:'Waiting'},{id:67,name:'Leftover foods',e:'🍲',dir:'Buying',who:'i buy shit inc.',qty:157,total:684,st:'Pending'},{id:68,name:'Garden waste',e:'🌿',dir:'Selling',who:'random person',qty:54,total:390,st:'Finished'}],
notes:store.get('notes')||[{id:1,t:'All',a:'Miguel Happy life poultry',m:'Egg shells rush sale  only 25 pesos per kg',time:'2:35 pm'},{id:2,t:'Social',a:'I buy shit inc.',m:'Posted: Ayoko na po huuuhuhuuh',time:'12:20 pm'}],
posts:store.get('posts')||[{id:1,a:'Lucas fish market',txt:'Available today!!! fish scraps',e:'🐟',l:false,c:[]},{id:2,a:'I buy shit inc.',txt:'Did you know that food scraps and vegetable peels can be converted into biogas? We’re turning organic waste into renewable energy ♻️',l:true,c:[]},{id:3,a:'Miguel happy life poultry',txt:'Good morning everyone have a blessed day!!!',l:false,c:[]}],
chats:store.get('chats')||[{n:'Waste PH - Private waste management (Cebu)',loc:'Meridian, Cebu',k:'W',col:'#2db05c',un:false,ar:false,m:[{f:'them',t:'Waste PH is handling your order! You can track its real-time location here: https://share.waste.ph.com/?PH1002610'},{f:'me',t:'Thank you!'}]},{n:'CleanHaul Environmental services',loc:'Quezon City',k:'C',col:'#2a85b5',un:true,ar:false,m:[{f:'them',t:'See you next time.'}]},{n:'PIDS - Philippine Institute for Development Studies',loc:'Makati',k:'P',col:'#e07b2a',un:false,ar:false,m:[{f:'them',t:'Receipt'}]}],
su:{signup:{}},step:0,otp:null,fp:{step:0,email:''},toast:'',modal:null,timer:0,acct:{buyer:false,seller:false,locked:false}},{});
const save=()=>{store.set('users',S.users);sessionStorage.setItem('me', JSON.stringify(S.me));sessionStorage.setItem('cart', JSON.stringify(S.cart));store.set('tx',S.tx);store.set('notes',S.notes);store.set('posts',S.posts);store.set('chats',S.chats)};
function toast(m){S.toast=m;render();setTimeout(()=>{S.toast='';render()},2200)}
const go=v=>{S.view=v;render();scrollTo(0,0)};
const em=e=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
const leaf=`<svg class="leaf" viewBox="0 0 240 240"><path d="M60 60 A90 90 0 0 1 170 40" stroke="#2db05c" stroke-width="22" fill="none"/><path d="M200 90 A90 90 0 0 1 150 200" stroke="#3cc16d" stroke-width="22" fill="none"/><path d="M110 210 A90 90 0 0 1 40 120" stroke="#6fd197" stroke-width="22" fill="none"/><path d="M90 110 C120 60 190 80 160 150 C120 170 90 150 90 110Z" fill="#1c9a4c"/></svg>`;
const brand=`<div class="serif" style="font-size:42px;line-height:1.2">Don’t Panic<br>Its Organic</div>`;
const field=(id,ph,type='text',v='')=>`<input class="in" id="${id}" placeholder="${ph}" type="${type}" value="${esc(v)}" autocomplete="off">`;
const val=id=>($('#'+id)||{}).value||'';
const err=m=>{const e=$('#er');if(e)e.textContent=m;return false};
