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
    else if (m === 'switch') {
        b = `<h2>Switch account</h2><p>Sign out and log in with the other account.</p><button class="btn" onclick="logout()">Log out</button>`;
    }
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
    else if (m === 'del') {
        b = '<h2>Account deletion unavailable</h2><p>Disabled in this prototype to protect shared orders.</p>';
    }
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
