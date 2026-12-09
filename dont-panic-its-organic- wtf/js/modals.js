/* Modal dialogs and transaction status progression. */
function modal() {
    const m = S.modal;
    if (m === null)
        return '';
    let b = '';
    if (typeof m === 'number') {
        b = orderDetails(m);
    }
    else if (m == 'pay')
        b = `
            <h2>
                Choose payment</h2>
            ${['Cash on delivery', 'GCash', 'Maya', 'Bank transfer'].map(x => `<button class="opt" style="width:100%" onclick="checkout('${x}')">${x}</button>`).join('')}
        `;
    else if (m == 'switch')
        b = `
            <h2>
                Switch account</h2>
            ${S.users.map(u => `
                <button class="opt" style="width:100%" onclick="S.me=u=S.users.find(x=>x.email=='${esc(u.email)}');S.modal=null;save();toast('Switched');render()">
                    ${esc(u.email)}${u.email == S.me.email ? ' ✔' : ''}</button>
            `).join('')}
            <button class="opt" style="width:100%" onclick="S.modal=null;logout()">
                + Add / log in to another account</button>
        `;
    // Edit personal information

    else if (m === 'edit-profile') {

      b = editProfileForm();
 
    }
// Change account password
    else if (m === 'change-password') {
        b = changePasswordForm();
    }

// Seller application

    else if (m === 'seller-application') {

       b = sellerApplicationForm();

    }
    else if (m == 'del')
        b = `
            <h2>
                Delete account?</h2>
            <p class="small">
                This permanently removes your account and data. This cannot be undone.</p>
            ${field('dc', 'Type DELETE to confirm')}
            <p class="er" id="er">
            </p>
            <button class="del" onclick="if(val('dc')=='DELETE'){S.users=S.users.filter(u=>u.email!=S.me.email);S.tx=[];S.cart=[];S.modal=null;logout()}else err('Type DELETE exactly.')">
                Delete</button>
        `;
    return `
        <div class="modal" onclick="if(event.target==this){S.modal=null;render()}">
            <div class="card">
                ${b}
                <p>
                    <button class="link" onclick="S.modal=null;render()">
                        Close</button>
                </p>
            </div>
        </div>
    `;
}
