
/* ==========================================
   SETTINGS.JS

   01. Account management page
   02. Account data management
   03. Edit account information
   04. Seller application
   05. Logout
   06. Export account data
   ========================================== */


/* ==========================================
   01. ACCOUNT MANAGEMENT PAGE
   ========================================== */

function settings() {

    const user = S.me;

    const application = user.sellerApplication;

    const option = (title, description, action) => `
        <button
            class="opt"
            style="width:260px"
            onclick="${action}">

            <b>${title}</b>

            <div class="small">
                ${description}
            </div>

        </button>
    `;

    return `
        <div style="
            background:var(--tan);
            margin:-18px -24px;
            padding:40px;
            min-height:100vh;
            border-radius:20px 0 0 0">

            <div class="card">

                <h1 style="
                    font-weight:800;
                    font-size:32px;
                    margin-bottom:20px">

                    ACCOUNT MANAGEMENT

                </h1>

                <!-- ACCOUNT INFORMATION -->

                <h2>Personal Information</h2>

                <div class="account-information">

                    <p>
                        <b>Email Address</b>
                    </p>

                    <p>${esc(user.email)}</p>

                    <p>
                        <b>Account Role</b>
                    </p>

                    <p>${esc(user.role)}</p>

                    <p>
                        <b>Complete Address</b>
                    </p>

                    <p>
                        ${esc(user.addr || 'Not provided')}
                    </p>

                    <p>
                        <b>Mobile Number</b>
                    </p>

                    <p>
                        ${
                            user.ph
                                ? '+63 ' + esc(user.ph)
                                : 'Not provided'
                        }
                    </p>

                    <button
                        class="btn sm"
                        onclick="S.modal='edit-profile';render()">

                        Edit Personal Information

                    </button>

                </div>

                <hr>

                <!-- SELLER APPLICATION -->

                ${
                    isRegularBuyer(user)
                        ? sellerApplicationSection(application)
                        : ''
                }

                <!-- ACCOUNT OPTIONS -->

                <h2>Account Settings</h2>

                <div>

                    ${option(
                        'Switch Account',
                        'Log in using another account',
                        'logout()'
                    )}

                    ${option(
                        'Log out',
                        'Sign out of your account',
                        'logout()'
                    )}

                    ${option(
                        'Export Account Data',
                        'Download your personal data',
                        'exportData()'
                    )}

                    ${option(
                      'Change Password',
                      'Update your account password',
                      "S.modal='change-password';render()"
                    )}

                </div>

                <hr>

                <!-- DELETE ACCOUNT -->

                <div class="center"
                     style="margin-top:20px">

                    <button
                        class="del"
                        disabled title="Account deletion is disabled in this prototype to protect shared orders.">

                        DELETE ACCOUNT

                    </button>

                </div>

            </div>

        </div>
    `;
}


/* ==========================================
   02. ACCOUNT DATA MANAGEMENT
   ========================================== */

// Retrieve the latest saved account
function getSavedAccount() {

    if (!S.me) return null;

    const users = store.get('users') || S.users;

    return users.find(user =>
        user.email === S.me.email
    ) || null;

}


// Save changes to the current account
function saveAccountChanges(changes) {

    if (!S.me) return false;

    const users = store.get('users') || S.users;

    const index = users.findIndex(user =>
        user.email === S.me.email
    );

    if (index === -1) {

        toast('Account not found.');

        return false;

    }

    // Merge existing account information
    // with the updated information

    users[index] = {
        ...users[index],
        ...changes
    };

    // Update application state

    S.users = users;
    S.me = users[index];

    // Save registered account information

    store.set('users', S.users);

    // Update the current login session

    save();

    return true;

}


/* ==========================================
   03. EDIT ACCOUNT INFORMATION
   ========================================== */

// Display the personal information form

/* ==========================================
   EDIT PERSONAL INFORMATION FORM
   ========================================== */

function editProfileForm() {

    if (!S.me) return '';

    const user = getSavedAccount() || S.me;

    const address = getAddressParts(user);

    return `
        <h2>Edit Personal Information</h2>

        <!-- EMAIL ADDRESS -->
         <!-- USERNAME -->

         <label>Username</label>

        <input
          class="in"
          id="edit-username"
          type="text"
          minlength="3"
          maxlength="24"
          value="${esc(user.username || '')}"
          placeholder="Enter your username"
            >

        <p class="small">
           Letters, numbers and underscores only.
        </p>
        <label>Email Address</label>

        <input
            class="in"
            type="email"
            value="${esc(user.email)}"
            disabled
        >

        <hr>

        <!-- ADDRESS INFORMATION -->

        <h3>Complete Address</h3>

        ${
            !user.addressParts && user.addr
                ? `
                    <p class="small">
                        Previous address:
                        ${esc(user.addr)}
                    </p>

                    <p class="small">
                        Please verify the individual
                        address fields below.
                    </p>
                `
                : ''
        }

        <div class="address-form">

            ${addressFields.map(([key, label]) => `
                <div>

                    <label>${label}</label>

                    <input
                        class="in"
                        id="edit-${key}"
                        type="text"
                        value="${esc(address[key] || '')}"
                        placeholder="${label}"
                        ${
                            key === 'pc'
                                ? 'maxlength="4" inputmode="numeric"'
                                : ''
                        }
                    >

                </div>
            `).join('')}

        </div>

        <hr>

        <!-- MOBILE NUMBER -->

        <label>Mobile Number</label>

        <input
            class="in"
            id="edit-phone"
            type="tel"
            value="${esc(user.ph || '')}"
            placeholder="9171234567"
        >

        <!-- VALIDATION MESSAGE -->

        <p class="er" id="er"></p>

        <!-- SAVE BUTTON -->

        <button
            class="btn"
            onclick="updateProfile()">

            Save Changes

        </button>
    `;

}


// Validate and save updated information

/* ==========================================
   SAVE UPDATED PERSONAL INFORMATION
   ========================================== */

function updateProfile() {

    if (!S.me) return;

    // Retrieve updated username
const username = val('edit-username').trim();


// Validate username format

if (!validUsername(username)) {
    return err(
        'Username must contain 3–24 letters, numbers or underscores.'
    );
}


// Check duplicate usernames

if (usernameTaken(username, S.me.email)) {
    return err('This username is already taken.');
}

    // Retrieve individual address fields
    const address = {};

    

    for (const [key] of addressFields) {

        address[key] = val(`edit-${key}`).trim();

    }

    // Retrieve mobile number
    const phone = val('edit-phone')
        .replace(/\D/g, '')
        .replace(/^63|^0/, '');


    // Required address fields
    const required = [
        'hn',
        'sn',
        'bg',
        'ct',
        'pv',
        'pc'
    ];


    // Validate required information
    for (const key of required) {

        if (!address[key]) {

            return err(
                'Please complete all required address fields.'
            );

        }

    }


    // Validate address length
    if (
        Object.values(address).some(
            value => value.length > 200
        )
    ) {
        return err('An address field is too long.');
    }


    // Validate postal code
    if (!/^\d{4}$/.test(address.pc)) {

        return err(
            'Postal code must contain exactly 4 digits.'
        );

    }


    // Validate Philippine mobile number
    if (!/^9\d{9}$/.test(phone)) {

        return err(
            'Enter a valid Philippine mobile number.'
        );

    }


    // Save individual and combined addresses
    const saved = saveAccountChanges({
    username: username,
    addressParts: address,
    addr: formatAddress(address),
    ph: phone
});

       if (!saved) return;

    S.modal = null;

    // NEW: Record administrator activity
    adminLog('Updated personal information');

    toast(
        'Personal information updated successfully!'
    );

}


/* ==========================================
   04. SELLER APPLICATION
   ========================================== */

// Check whether the user is a regular buyer
function isRegularBuyer(user) {

    return Boolean(
        user &&
        /^(Buyer|Individual)$/i.test(user.role || '')
    );

}


// Display the seller application section
function sellerApplicationSection(application) {

    const status = application?.status;

    return `
        <h2>Become a Seller</h2>

        <div class="seller-application">

            ${
                status === 'Pending'

                    ? `
                        <h3 class="application-pending">
                            Application Pending
                        </h3>

                        <p>
                            Your seller application has
                            been submitted and is waiting
                            for administrator approval.
                        </p>
                    `

                    : status === 'Approved'

                        ? `
                            <h3 class="application-approved">
                                Application Approved
                            </h3>
                        `

                        : `
                            ${
                                status === 'Rejected'

                                    ? `
                                        <h3 class="application-rejected">
                                            Application Rejected
                                        </h3>

                                        <p>
                                            ${esc(
                                                application.reason ||
                                                'You may submit another application.'
                                            )}
                                        </p>
                                    `

                                    : `
                                        <p>
                                            Become a seller to publish
                                            organic waste products and
                                            receive orders from buyers.
                                        </p>
                                    `
                            }

                            <button
                                class="btn seller-btn"
                                onclick="S.modal='seller-application';render()">

                                ${
                                    status === 'Rejected'
                                        ? 'Apply Again'
                                        : 'Apply to Become a Seller'
                                }

                            </button>
                        `
            }

        </div>

        <hr>
    `;

}


// Display seller application form
function sellerApplicationForm() {

    if (!isRegularBuyer(S.me)) {

        return '<h2>Application unavailable.</h2>';

    }

    const application = getSavedAccount()?.sellerApplication;

    if (application?.status === 'Pending') {

        return '<h2>Your application is already pending.</h2>';

    }

    if (application?.status === 'Approved') {

        return '<h2>Your application is already approved.</h2>';

    }

    return `
        <h2>Seller Application</h2>

        <p>
            Complete the following information
            to apply for a seller account.
        </p>

        <label>Seller or Business Name</label>

        <input
            class="in"
            id="application-name"
            placeholder="Enter seller or business name"
        >

        <label>Products You Plan to Sell</label>

        <textarea
            class="in"
            id="application-products"
            style="height:100px;padding:12px"
            placeholder="Describe the organic waste products you plan to sell"
        ></textarea>

        <label>Reason for Becoming a Seller</label>

        <textarea
            class="in"
            id="application-reason"
            style="height:100px;padding:12px"
            placeholder="Tell us why you want to become a seller"
        ></textarea>

        <p class="er" id="er"></p>

        <button
            class="btn seller-btn"
            onclick="submitSellerApplication()">

            Submit Application

        </button>
    `;

}


// Submit seller application
function submitSellerApplication() {

    const user = getSavedAccount();

    // Only regular buyers can apply

    if (!isRegularBuyer(user)) {

        return toast(
            'Only regular buyers can submit applications.'
        );

    }


    // Prevent duplicate applications

    const status = user.sellerApplication?.status;

    if (status === 'Pending' || status === 'Approved') {

        return toast(
            'You already have a seller application.'
        );

    }


    // Retrieve application details

    const name = val('application-name').trim();

    const products = val('application-products').trim();

    const reason = val('application-reason').trim();


    // Validate application

    if (!name || name.length > 100) {

        return err(
            'Enter a valid seller or business name.'
        );

    }

    if (!products || products.length > 1000) {

        return err(
            'Describe the products you plan to sell.'
        );

    }

    if (!reason || reason.length > 1000) {

        return err(
            'Provide a reason for becoming a seller.'
        );

    }


    // Create seller application

    const application = {

        businessName: name,

        products: products,

        applicationReason: reason,

        status: 'Pending',

        submittedAt: new Date().toISOString(),

        reviewedAt: null,

        reason: ''

    };


    // Save application without changing account role

    const saved = saveAccountChanges({
        sellerApplication: application
    });

    if (!saved) return;

    S.modal = null;

    // NEW: Record administrator activity
    adminLog('Submitted seller application');

    toast('Seller application submitted successfully!');

}


/* ==========================================
   05. LOGOUT
   ========================================== */


function logout() {

    // Record activity before removing the user

    if (S.me) {
        adminLog('Signed out');
    }

    // Clear current account

    S.me = null;
    S.cart = [];
    S.modal = null;

    // Reset account permissions

    S.acct = {
        buyer: false,
        seller: false,
        locked: false
    };

    // Clear current session

    sessionStorage.removeItem('me');
    sessionStorage.removeItem('cart');
    sessionStorage.removeItem('pendingEmail');
    S.toast = '';

    // Return to login

    S.view = 'login';
    S.nav = 'home';

    render();

}



/* ==========================================
   06. EXPORT ACCOUNT DATA
   ========================================== */

function exportData() {

    if (!S.me) return;

    const data = {

        account: {

            email: S.me.email,

            role: S.me.role,

            address: S.me.addr,

            mobile: S.me.ph,

            sellerApplication:
                S.me.sellerApplication || null

        },

        transactions: getMyOrders(),

        cart: S.cart

    };


    // Convert information to JSON

    const json = JSON.stringify(data, null, 4);


    // Create downloadable file

    const link = document.createElement('a');

    link.href =
        'data:application/json;charset=utf-8,' +
        encodeURIComponent(json);

    link.download = 'my-account-data.json';


    // Download file

    document.body.appendChild(link);

    link.click();

    link.remove();

    toast('Account data exported successfully!');

}


/* ==========================================
   END OF SETTINGS.JS
   ========================================== */

/* ==========================================
   ADDRESS MANAGEMENT
   ========================================== */

// Address field definitions
const addressFields = [
    ['hn', 'House / Building Number'],
    ['sn', 'Street Name'],
    ['bg', 'Subdivision / Village / Barangay'],
    ['ct', 'City / Municipality'],
    ['pv', 'Province'],
    ['pc', 'Postal Code'],
    ['lm', 'Additional Landmarks (Optional)']
];


// Retrieve individual address fields
function getAddressParts(user) {

    if (user.addressParts) {
        return user.addressParts;
    }

    // Support accounts registered before this update
    const parts = (user.addr || '')
        .split(',')
        .map(part => part.trim());

    // Original registration saved six address fields
    if (
        parts.length === 6 &&
        /^\d{4}$/.test(parts[5])
    ) {
        return {
            hn: parts[0],
            sn: parts[1],
            bg: parts[2],
            ct: parts[3],
            pv: parts[4],
            pc: parts[5],
            lm: ''
        };
    }

    // If the old address cannot be separated reliably,
    // allow the user to enter the individual fields.
    return {
        hn: '',
        sn: '',
        bg: '',
        ct: '',
        pv: '',
        pc: '',
        lm: ''
    };

}


// Combine address fields for display
function formatAddress(address) {

    return [
        address.hn,
        address.sn,
        address.bg,
        address.ct,
        address.pv,
        address.pc,
        address.lm
    ].filter(Boolean).join(', ');

}


// Display individual address information
function addressDetails(user) {

    const address = getAddressParts(user);

    if (!address.hn && user.addr) {
        return `
            <p>${esc(user.addr)}</p>

            <p class="small">
                Edit your profile to separate
                your address information.
            </p>
        `;
    }

    return addressFields.map(([key, label]) => `
        <div class="profile-detail">

            <label>${label}</label>

            <p>
                ${esc(address[key] || 'Not provided')}
            </p>

        </div>
    `).join('');

}

/* ==========================================
   PASSWORD MANAGEMENT
   ========================================== */

// Display change password form
function changePasswordForm() {

    if (!S.me) return '';

    return `
        <h2>Change Password</h2>

        <p class="small">
            Enter your current password to
            confirm this account change.
        </p>

        <!-- CURRENT PASSWORD -->

        <label>Current Password</label>

        <input
            class="in"
            id="current-password"
            type="password"
            placeholder="Enter current password"
            autocomplete="current-password"
        >

        <!-- NEW PASSWORD -->

        <label>New Password</label>

        <input
            class="in"
            id="new-password"
            type="password"
            placeholder="Enter new password"
            autocomplete="new-password"
        >

        <p class="small">
            Password must contain at least
            8 characters and one number.
        </p>

        <!-- CONFIRM PASSWORD -->

        <label>Confirm New Password</label>

        <input
            class="in"
            id="confirm-password"
            type="password"
            placeholder="Confirm new password"
            autocomplete="new-password"
        >

        <!-- VALIDATION MESSAGE -->

        <p class="er" id="er"></p>

        <!-- SAVE PASSWORD -->

        <button
            class="btn"
            onclick="updatePassword()">

            Change Password

        </button>
    `;

}


// Validate and update account password
function updatePassword() {

    // Retrieve the latest registered account
    const user = getSavedAccount();

    if (!user) {

        return err('Account not found.');

    }


    // Retrieve password fields
    const currentPassword =
        val('current-password');

    const newPassword =
        val('new-password');

    const confirmPassword =
        val('confirm-password');


    // Check whether the fields are complete
    if (
        !currentPassword ||
        !newPassword ||
        !confirmPassword
    ) {

        return err(
            'Please complete all password fields.'
        );

    }


    // Verify current password
    if (currentPassword !== user.pw) {

        return err(
            'Your current password is incorrect.'
        );

    }


    // Validate new password length
    if (newPassword.length < 8) {

        return err(
            'Password must contain at least 8 characters.'
        );

    }


    // Require at least one number
    if (!/\d/.test(newPassword)) {

        return err(
            'Password must contain at least one number.'
        );

    }


    // Prevent reuse of current password
    if (newPassword === currentPassword) {

        return err(
            'Your new password must be different.'
        );

    }


    // Confirm new password
    if (newPassword !== confirmPassword) {

        return err(
            'Your new passwords do not match.'
        );

    }


    // Save new password
        const saved = saveAccountChanges({
        pw: newPassword
    });

    if (!saved) return;

    S.modal = null;

    // NEW: Record administrator activity
    adminLog('Changed password');

    toast('Password changed successfully!');

}
