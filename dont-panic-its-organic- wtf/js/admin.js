
/* ==========================================
   ADMIN.JS

   01. Built-in administrator
   02. Admin authentication
   03. Activity monitoring
   04. Admin dashboard
   05. Registration management
   06. Seller application management
   07. User directory
   08. Product monitoring
   09. Transaction monitoring
   ========================================== */


/* ==========================================
   01. BUILT-IN ADMINISTRATOR

   DEMO ONLY - NOT PRODUCTION CREDENTIALS
   ========================================== */

const ADMIN_ACCOUNT = Object.freeze({

    email: 'admin@organic.local',

    password: 'OrganicAdmin2026',

    username: 'Administrator',

    role: 'Admin'

});

let adminPage = 'overview';


/* ==========================================
   02. ADMIN AUTHENTICATION
   ========================================== */

function isAdmin() {

    return Boolean(
        S.me &&
        S.me.role === 'Admin' &&
        S.me.email === ADMIN_ACCOUNT.email
    );

}


function adminLogin(email, password) {

    if (
        email !== ADMIN_ACCOUNT.email ||
        password !== ADMIN_ACCOUNT.password
    ) {
        return err('Incorrect admin credentials.');
    }

    // Create administrator session

    S.me = {
        email: ADMIN_ACCOUNT.email,
        username: ADMIN_ACCOUNT.username,
        role: 'Admin',
        buyer: false,
        seller: false
    };

    S.acct = {
        buyer: false,
        seller: false,
        locked: false
    };

    S.cart = [];
    S.modal = null;

    adminPage = 'overview';

    S.view = 'admin';

    adminLog('Administrator signed in');

    render();

}


/* ==========================================
   03. SYSTEM ACTIVITY MONITORING
   ========================================== */

function adminLog(action, email = S.me?.email) {

    if (!email) return;

    const logs = store.get('activityLogs') || [];

    logs.unshift({

        email: email,

        action: action,

        date: new Date().toISOString()

    });

    // Keep the latest 1000 activities

    store.set('activityLogs', logs.slice(0, 1000));

}


function adminDate(date) {

    if (!date) return 'Not recorded';

    const value = new Date(date);

    return Number.isNaN(value.getTime())
        ? 'Not recorded'
        : value.toLocaleString();

}


function adminUsers() {

    return (store.get('users') || [])
        .filter(user =>
            user.role !== 'Admin' &&
            user.email !== ADMIN_ACCOUNT.email
        );

}


function registrationStatus(user) {

    // Older accounts retain existing access

    return user.registrationStatus || 'Approved';

}


function adminStatus(status) {

    const colors = {

        Approved: '#15803d',

        Pending: '#d97706',

        Rejected: '#dc2626',

        Waiting: '#d97706',

        Accepted: '#2563eb',

        Finished: '#15803d'

    };

    return `
        <span class="admin-status"
              style="color:${colors[status] || '#555'}">

            ${esc(status)}

        </span>
    `;

}


/* ==========================================
   04. ADMIN DASHBOARD
   ========================================== */

function adminNavigate(page) {

    if (!isAdmin()) return;

    adminPage = page;

    render();

}


function adminDashboard() {

    if (!isAdmin()) {

        return '<h1>Access denied.</h1>';

    }

    const users = adminUsers();

    const pending = users.filter(user =>
        registrationStatus(user) === 'Pending'
    ).length;

    const applications = users.filter(user =>
        user.sellerApplication?.status === 'Pending'
    ).length;

    const pages = [

        ['overview', 'Overview'],

        ['registrations', `Registrations (${pending})`],

        ['users', 'Registered Users'],

        ['applications', `Seller Applications (${applications})`],

        ['products', 'Product Listings'],

        ['orders', 'Transactions'],

        ['activity', 'Activity Logs']

    ];

    const views = {

        overview: adminOverview,

        registrations: adminRegistrations,

        users: adminUserDirectory,

        applications: adminSellerApplications,

        products: adminProducts,

        orders: adminOrders,

        activity: adminActivity

    };

    const currentView =
        views[adminPage] || adminOverview;

    return `
        <div class="admin-layout">

            <aside class="admin-sidebar">

                <div class="admin-brand">

                    🛡️

                    <h2>ADMIN</h2>

                    <p>System Administrator</p>

                </div>

                ${pages.map(([page, label]) => `
                    <button

                        class="admin-nav ${
                            adminPage === page ? 'on' : ''
                        }"

                        onclick="adminNavigate('${page}')">

                        ${esc(label)}

                    </button>
                `).join('')}

                <button
                    class="admin-nav admin-logout"
                    onclick="logout()">

                    Log Out

                </button>

            </aside>


            <main class="admin-main">

                <div class="admin-banner">

                    <h1>Administrator Control Panel</h1>

                    <p>
                        Don't Panic, It's Organic
                    </p>

                </div>

                ${currentView()}

            </main>

        </div>
    `;

}


/* ==========================================
   ADMIN OVERVIEW
   ========================================== */

function adminOverview() {

    const users = adminUsers();

    const products = store.get('products') || [];

    const orders = store.get('tx') || [];

    const pending = users.filter(user =>
        registrationStatus(user) === 'Pending'
    ).length;

    const approved = users.filter(user =>
        registrationStatus(user) === 'Approved'
    ).length;

    const sellers = users.filter(user =>
        registrationStatus(user) === 'Approved' &&
        /Seller|Organization/i.test(user.role || '')
    ).length;

    const applications = users.filter(user =>
        user.sellerApplication?.status === 'Pending'
    ).length;

    const stats = [

        ['Total Accounts', users.length],

        ['Approved Accounts', approved],

        ['Pending Registrations', pending],

        ['Approved Sellers', sellers],

        ['Product Listings', products.length],

        ['Total Orders', orders.length],

        ['Pending Seller Applications', applications]

    ];

    return `
        <h2>System Overview</h2>

        <div class="admin-stats">

            ${stats.map(([label, value]) => `
                <div class="admin-stat">

                    <p>${label}</p>

                    <h2>${value}</h2>

                </div>
            `).join('')}

        </div>

        <h2>Recent System Activity</h2>

        ${adminActivity(10)}
    `;

}


/* ==========================================
   05. REGISTRATION MANAGEMENT
   ========================================== */

function adminRegistrations() {

    const users = adminUsers().filter(user =>
        registrationStatus(user) === 'Pending'
    );

    return `
        <h2>Pending Registrations</h2>

        <p>
            Review new accounts before granting
            access to the marketplace.
        </p>

        ${
            users.length

                ? users.map(user => `
                    <div class="admin-card">

                        <h3>
                            ${esc(user.username || 'User')}
                        </h3>

                        <p>
                            <b>Email:</b>
                            ${esc(user.email)}
                        </p>

                        <p>
                            <b>Requested Role:</b>
                            ${esc(user.role)}
                        </p>

                        <p>
                            <b>Registered:</b>
                            ${esc(adminDate(user.createdAt))}
                        </p>

                        <p>
                            ${adminStatus('Pending')}
                        </p>

                        <div class="admin-actions">

                            <button
                                class="admin-approve"
                                data-email="${esc(user.email)}"
                                onclick="reviewRegistration(
                                    this.dataset.email,
                                    'Approved'
                                )">

                                Approve

                            </button>

                            <button
                                class="admin-reject"
                                data-email="${esc(user.email)}"
                                onclick="reviewRegistration(
                                    this.dataset.email,
                                    'Rejected'
                                )">

                                Reject

                            </button>

                        </div>

                    </div>
                `).join('')

                : '<div class="admin-card">No pending registrations.</div>'
        }
    `;

}


function reviewRegistration(email, status) {

    if (!isAdmin()) return;

    if (!['Approved', 'Rejected'].includes(status)) {
        return;
    }

    const users = store.get('users') || [];

    const user = users.find(user =>
        user.email === email &&
        user.role !== 'Admin'
    );

    if (
        !user ||
        registrationStatus(user) !== 'Pending'
    ) {
        return alert('This registration is unavailable.');
    }

    if (!confirm(`${status} registration for ${email}?`)) {
        return;
    }

    user.registrationStatus = status;

    user.reviewedAt = new Date().toISOString();

    S.users = users;

    store.set('users', users);

    adminLog(`Registration ${status.toLowerCase()}`, email);

    render();

}


/* ==========================================
   06. SELLER APPLICATION MANAGEMENT
   ========================================== */

function adminSellerApplications() {

    const users = adminUsers().filter(user =>
        registrationStatus(user) === 'Approved' &&
        user.sellerApplication?.status === 'Pending'
    );

    return `
        <h2>Seller Applications</h2>

        ${
            users.length

                ? users.map(user => {

                    const application =
                        user.sellerApplication;

                    return `
                        <div class="admin-card">

                            <h3>
                                ${esc(application.businessName)}
                            </h3>

                            <p>
                                <b>Applicant:</b>
                                ${esc(user.username || 'User')}
                            </p>

                            <p>
                                <b>Email:</b>
                                ${esc(user.email)}
                            </p>

                            <p>
                                <b>Products:</b>
                                ${esc(application.products)}
                            </p>

                            <p>
                                <b>Application Reason:</b>
                                ${esc(application.applicationReason)}
                            </p>

                            <p>
                                ${adminStatus(application.status)}
                            </p>

                            <div class="admin-actions">

                                <button
                                    class="admin-approve"
                                    data-email="${esc(user.email)}"
                                    onclick="reviewSellerApplication(
                                        this.dataset.email,
                                        'Approved'
                                    )">

                                    Approve Seller

                                </button>

                                <button
                                    class="admin-reject"
                                    data-email="${esc(user.email)}"
                                    onclick="reviewSellerApplication(
                                        this.dataset.email,
                                        'Rejected'
                                    )">

                                    Reject

                                </button>

                            </div>

                        </div>
                    `;

                }).join('')

                : '<div class="admin-card">No pending seller applications.</div>'
        }
    `;

}


function reviewSellerApplication(email, status) {

    if (!isAdmin()) return;

    if (!['Approved', 'Rejected'].includes(status)) {
        return;
    }

    const users = store.get('users') || [];

    const user = users.find(user =>
        user.email === email &&
        user.role === 'Buyer'
    );

    if (
        !user ||
        registrationStatus(user) !== 'Approved' ||
        user.sellerApplication?.status !== 'Pending'
    ) {
        return alert('Application unavailable.');
    }

    let reason = '';

    if (status === 'Rejected') {

        reason = prompt('Enter a rejection reason:');

        if (reason === null) return;

        reason = reason.trim();

        if (!reason) {
            return alert('A rejection reason is required.');
        }

    } else {

        if (!confirm('Approve this seller application?')) {
            return;
        }

    }

    user.sellerApplication.status = status;

    user.sellerApplication.reason = reason;

    user.sellerApplication.reviewedAt =
        new Date().toISOString();

    if (status === 'Approved') {

        // Keep buyer privileges
        // while granting seller privileges

        user.role = 'Buyer and seller';

        user.buyer = true;

        user.seller = true;

        user.sellerProfile = {

            ...user.sellerProfile,

            shopName:
                user.sellerApplication.businessName,

            active: true

        };

    }

    S.users = users;

    store.set('users', users);

    adminLog(
        `Seller application ${status.toLowerCase()}`,
        email
    );

    render();

}


/* ==========================================
   07. REGISTERED USER DIRECTORY
   ========================================== */

function adminUserDirectory() {

    const users = adminUsers();

    return `
        <h2>Registered Users (${users.length})</h2>

        <div class="admin-table-wrap">

            <table class="admin-table">

                <thead>
                    <tr>
                        <th>Username</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Status</th>
                        <th>Registration Date</th>
                    </tr>
                </thead>

                <tbody>

                    ${users.map(user => `
                        <tr>

                            <td>
                                ${esc(user.username || 'Not set')}
                            </td>

                            <td>${esc(user.email)}</td>

                            <td>${esc(user.role)}</td>

                            <td>
                                ${adminStatus(
                                    registrationStatus(user)
                                )}
                            </td>

                            <td>
                                ${esc(adminDate(user.createdAt))}
                            </td>

                        </tr>
                    `).join('')}

                </tbody>

            </table>

        </div>
    `;

}


/* ==========================================
   08. PRODUCT MONITORING
   ========================================== */

function adminProducts() {

    const products = store.get('products') || [];

    return `
        <h2>Marketplace Products (${products.length})</h2>

        <div class="admin-table-wrap">

            <table class="admin-table">

                <thead>
                    <tr>
                        <th>Product</th>
                        <th>Seller</th>
                        <th>Price/kg</th>
                        <th>Stock</th>
                    </tr>
                </thead>

                <tbody>

                    ${products.map(product => `
                        <tr>

                            <td>
                                ${esc(product.name)}
                            </td>

                            <td>
                                ${esc(product.by || 'Unknown')}
                            </td>

                            <td>
                                ₱${Number(product.price).toFixed(2)}
                            </td>

                            <td>
                                ${esc(product.stock)} kg
                            </td>

                        </tr>
                    `).join('')}

                </tbody>

            </table>

        </div>
    `;

}


/* ==========================================
   09. TRANSACTION MONITORING
   ========================================== */

function adminOrders() {

    const orders = store.get('tx') || [];

    return `
        <h2>All Transactions (${orders.length})</h2>

        <div class="admin-table-wrap">

            <table class="admin-table">

                <thead>
                    <tr>
                        <th>Order ID</th>
                        <th>Product</th>
                        <th>Buyer</th>
                        <th>Seller</th>
                        <th>Quantity</th>
                        <th>Total</th>
                        <th>Status</th>
                    </tr>
                </thead>

                <tbody>

                    ${orders.map(order => `
                        <tr>

                            <td>#${esc(order.id)}</td>

                            <td>${esc(order.name)}</td>

                            <td>${esc(order.buyerEmail || '')}</td>

                            <td>${esc(order.sellerEmail || '')}</td>

                            <td>${esc(order.qty)} kg</td>

                            <td>
                                ₱${Number(order.total).toFixed(2)}
                            </td>

                            <td>
                                ${adminStatus(order.st)}
                            </td>

                        </tr>
                    `).join('')}

                </tbody>

            </table>

        </div>
    `;

}


/* ==========================================
   10. ACTIVITY LOGS
   ========================================== */

function adminActivity(limit = 1000) {

    const logs = (store.get('activityLogs') || [])
        .slice(0, limit);

    return `
        <div class="admin-table-wrap">

            <table class="admin-table">

                <thead>
                    <tr>
                        <th>User</th>
                        <th>Activity</th>
                        <th>Date and Time</th>
                    </tr>
                </thead>

                <tbody>

                    ${logs.map(log => `
                        <tr>

                            <td>${esc(log.email)}</td>

                            <td>${esc(log.action)}</td>

                            <td>${esc(adminDate(log.date))}</td>

                        </tr>
                    `).join('')}

                </tbody>

            </table>

            ${
                !logs.length
                    ? '<p>No activity recorded yet.</p>'
                    : ''
            }

        </div>
    `;

}


/* ==========================================
   END OF ADMIN.JS
   ========================================== */
