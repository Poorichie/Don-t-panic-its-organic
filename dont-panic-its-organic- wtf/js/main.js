/* Application renderer and startup. Load this file last. */
function render(){const a=document.activeElement,id=a&&a.id,v=a&&a.value;
let h;if(S.view=='login')h=login();else if(S.view=='signup')h=signup();else if(S.view=='forgot')h=forgot();else{if(!S.me){S.view='login';return render()}const f={home,feed,market,cart,chats,notes,history,settings}[S.nav];h=shell(f())}
$('#app').innerHTML=h+modal()+(S.toast?`<div class="toast">${esc(S.toast)}</div>`:'');
if(id&&$('#'+id)&&['em','pw','pw2','ph','cm','np'].includes(id)){const e=$('#'+id);e.value=v;e.focus()}
const m=$('#ms');if(m)m.scrollTop=m.scrollHeight}
if(S.me)S.view='app';render();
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