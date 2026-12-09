/* Login, registration, OTP demo, and password-reset screens. */
/* ---------- AUTH ---------- */
function login() {
    return `
        <div class="split">
            <div class="pane">
                <div class="small" style="margin-bottom:40px">
                    Don’t Panic, It’s Organic</div>
                <h1 style="color:#000">
                    Welcome, Mabuhay!</h1>
                <h1 class="t">
                    Don’t Panic, It’s Organic</h1>
                <div class="small" style="color:var(--mut);margin-bottom:16px">
                    Find meaningful ways to reduce your waste</div>
                ${field('em', 'Email')}${field('pw', 'Password', 'password')}
                <div style="display:flex;gap:40px;margin:6px 0;align-items:center;font-size:13px">
                    <label>
                        <input type="checkbox" id="rm" checked>
                        Remember me</label>
                    <button class="link" style="color:#000" onclick="S.fp={step:0,email:''};go('forgot')">
                        Forgot your password?</button>
                </div>
                <p class="er" id="er">
                </p>
                <div>
                    <button class="btn" onclick="doLogin()">
                        Sign-in</button>
                </div>
                <p class="small" style="margin-top:100px">
                    Don’t have an account? Sign-up
                    <button class="link" onclick="S.step=0;S.su={signup:{}};go('signup')">
                        here.</button>
                </p>
            </div>
            <div class="pane tan">
                <div>
                    ${leaf}${brand.replace('42px', '54px')}</div>
                <div class="dots">
                    <i class="on"></i><i></i><i></i><i></i><i></i>
                </div>
            </div>
        </div>
    `;
}


/* ==========================================
   ACCOUNT LOGIN
   ========================================== */

function doLogin() {

    const email = val('em').trim().toLowerCase();

    const password = val('pw');

    if (!em(email)) {

        return err('Enter a valid email address.');

    }

    if (!password) {

        return err('Enter your password.');

    }


    // Administrator login

    if (email === ADMIN_ACCOUNT.email) {

        return adminLogin(email, password);

    }


    // Retrieve latest registered accounts

    S.users = store.get('users') || [];

    const user = S.users.find(user =>
        user.email === email
    );


    // Verify credentials

    if (
        !user ||
        user.pw !== password ||
        user.role === 'Admin'
    ) {

        return err('Incorrect email or password.');

    }


    // Check registration approval

    const status = registrationStatus(user);

    if (status === 'Pending') {

        return err(
            'Your account is awaiting administrator approval.'
        );

    }

    if (status === 'Rejected') {

        return err(
            'Your registration has been rejected.'
        );

    }

    if (status !== 'Approved') {

        return err('Your account is unavailable.');

    }


    // Restore user account

    S.me = user;

    S.acct = {

        buyer:
            /Buyer|Organization/i.test(user.role),

        seller:
            /Seller|Organization/i.test(user.role),

        locked: false

    };


    // Open the normal dashboard

    S.view = 'app';

    S.nav = 'home';

    S.modal = null;


    // Save only the login session

    sessionStorage.setItem(
        'me',
        JSON.stringify(S.me)
    );


    // Record activity

    adminLog('Signed in');


    render();

}


function signup() {
    const st = S.step;
    const d = S.su;
    if (
    d.signup.email.trim().toLowerCase() ===
    ADMIN_ACCOUNT.email
    ) {
    S.step = 0;

    return toast(
        'This email is reserved.'
    );
}

    if (
     !['Buyer', 'Seller', 'Buyer and seller']
        .includes(d.role)
   ) {
     S.step = 1;

       return toast('Invalid account role.');
}
    const h = t => `
        <div class="hdr">Account Registration</div>
        <div class="wrap">
            <h2>${t}</h2>
    `;
    if (st == 0)
        return `
            <div class="split rev">
                <div class="pane tan" style="align-items:flex-start;text-align:left;font-size:12px;gap:14px">
                    <div>
                        Don’t Panic, It’s Organic</div>
                    <b style="color:var(--org)">⏱ Save Time</b>
                    Skip endless searching—our app automatically matches your organic waste
                    with the right partner or disposal service.
                    <b style="color:var(--org)">⚡ Fast &amp; Easy</b>
                    Book a pickup in just a few clicks with upfront rates,
                    cutting out the back-and-forth calls and haggling
                    <b style="color:var(--org)">✿ Convenient &amp; Efficient</b>
                    Clear, upfront tracking and pricing give you complete peace of mind
                    from pickup to repurposing.
                </div>
                <div class="pane" style="align-items:center">
                    <h1 style="color:#000">
                        Hello, Welcome</h1>
                    <h1 class="t" style="color:var(--tan)">
                        Create your account here</h1>
                    <div style="width:100%;max-width:420px;margin-top:20px">
                        <button class="in" style="background:#eee;cursor:pointer" onclick="S.su.signup.email='you@gmail.com';S.su.signup.google=1;S.step=1;render()">
                            G&nbsp; Sign-up with Google</button>
                        <div class="center small" style="color:var(--mut);margin:8px">
                            — or —</div>
                        ${field('em', 'Enter email', 'email', d.signup.email || '')}
                        <p class="er" id="er">
                        </p>
                        <button class="in" style="background:var(--org);color:#fff;cursor:pointer" onclick="signupEmail()">
                            Sign-up with email</button>
                    </div>
                    <p class="small" style="margin-top:80px;align-self:flex-end">
                        Already have an account? Log-in
                        <button class="link" onclick="go('login')">
                            here.</button>
                    </p>
                </div>
            </div>
        `;
    const nav = (back, next) => `
        <p class="er" id="er">
        </p>
        <div style="display:flex;justify-content:space-between;margin-top:30px">
            <button class="btn sm" style="background:var(--org);color:#fff" onclick="S.step=${back};render()">
                Back</button>
            <button class="btn sm" style="background:var(--org);color:#fff" onclick="${next}">
                Next</button>
        </div>
        </div>
    `;
    // Step 1: Account type
    if (st == 1) {
        const roles = ['Buyer', 'Seller', 'Buyer and seller'];
        const buttons = roles.map(r => `
            <button
                class="opt"
                style="display:block;width:100%;${d.role == r ? 'outline:3px solid var(--org)' : ''}"
                onclick="S.su.role='${r}';render()">
                ${r}
            </button>
        `).join('');

        return h('Select your account type') + buttons + nav(0, 'roleNext()');
    }

    // Step 2: Waste preferences
    if (st == 2) {
        const L = [
            'Produce Scraps',
            'Leftover Foods',
            'Garden Waste',
            'Egg Shells'
        ];
        const r = d.role || '';

        const chk = (k, t) => `
            <h3>${t}</h3>
            ${L.map(x => `
                <label style="display:block;margin:8px 0">
                    <input
                        type="checkbox"
                        ${(d[k] || []).includes(x) ? 'checked' : ''}
                        onchange="tg('${k}','${x}')">
                    ${x}
                </label>
            `).join('')}
            <input
                class="in"
                style="height:38px"
                placeholder="Others, please specify"
                value="${esc(d[k + 'o'] || '')}"
                oninput="S.su['${k}o']=this.value">
        `;

        const offer = r.includes('Seller') || r == 'Organization' || r == 'Buyer and seller';
        const want = r.includes('Buyer') || r == 'Organization';

        return h('Tell us about your waste')
            + (offer ? chk('offer', 'What do you offer??') : '')
            + (want ? chk('want', 'What do you want??') : '')
            + (r == 'Courier' ? `
                <h3>Vehicle type</h3>
                ${field('veh', 'e.g. Truck, Van, Motorcycle', 'text', d.veh || '')}
            ` : '')
            + nav(1, 'wasteNext()');
    }

    // Step 3: Address
    if (st == 3) {
        const fields = [
            ['hn', 'House/Building no.'],
            ['sn', 'Street Name'],
            ['bg', 'Subdivision/Village/Barangay'],
            ['ct', 'City/ Municipality'],
            ['pv', 'Province'],
            ['pc', 'Postal code'],
            ['lm', 'Additional Landmarks (Optional)']
        ];
        return h('Complete Address')
            + fields.map(a => `
                <label class="small">${a[1]}</label>
                ${field(a[0], '', 'text', d[a[0]] || '')}
            `).join('')
            + nav(2, 'addrNext()');
    }

    // Step 4: Password and phone
    if (st == 4) {

    return h('Create your account credentials')

        + field(
            'un',
            'Create username',
            'text',
            d.username || ''
        )

        + `<p class="small">
            Username must contain 3–24 characters.
            Letters, numbers and underscores only.
           </p>`

        + field(
            'pw',
            'Password (min 8 chars, with a number)',
            'password'
        )

        + field(
            'pw2',
            'Confirm password',
            'password'
        )

        + field(
            'ph',
            'Mobile number e.g. 9171234567',
            'tel',
            d.ph || ''
        )

        + nav(3, 'pwNext()');

}

    // Step 5: OTP
    if (st == 5)
        return otpView();
    return `
        <div class="center wrap">
            <div style="font-size:90px;color:var(--grn)">
                ✔</div>
            <h2>
                verification complete!</h2>
            <p>
             Submit your registration for administrator approval.
              </p>
             <button class="btn" onclick="finishSignup()">
                submit registration
             </button>
        </div>
    `;
}

function signupEmail() {
    const e = val('em').trim().toLowerCase();
    if (!em(e))
        return err('Enter a valid email address.');
    if (S.users.some(u => u.email === e))
        return err('That email already has an account. Log in instead.');
    S.su.signup.email = e;
    S.step = 1;
    render();
}

function roleNext() {
    if (!S.su.role)
        return err('Choose an account type.');
    S.step = 2;
    render();
}

function tg(k, x) {
    const a = S.su[k] = S.su[k] || [];
    const i = a.indexOf(x);
    i > -1 ? a.splice(i, 1) : a.push(x);
}

function wasteNext() {
    const d = S.su;
    if (d.role == 'Courier') {
        d.veh = val('veh').trim();
        if (!d.veh)
            return err('Enter your vehicle type.');
    }
    else {
        const need = [];
        if (/Seller|Organization/i.test(d.role))
            need.push('offer');
        if (/Buyer|Organization/.test(d.role))
            need.push('want');
        for (const k of need)
            if (!(d[k] || []).length && !(d[k + 'o'] || '').trim())
                return err('Select at least one option for each question.');
    }
    S.step = 3;
    render();
}

function addrNext() {
    const d = S.su;
    for (const k of ['hn', 'sn', 'bg', 'ct', 'pv', 'pc'])
        d[k] = val(k).trim();
    d.lm = val('lm').trim();
    if (['hn', 'sn', 'bg', 'ct', 'pv'].some(k => !d[k]))
        return err('Please complete all required address fields.');
    if (!/^\d{4}$/.test(d.pc))
        return err('Postal code must be 4 digits.');
    S.step = 4;
    render();
}


/* ==========================================
   VALIDATE ACCOUNT CREDENTIALS
   ========================================== */

function pwNext() {

    // Retrieve registration inputs

    const username = val('un').trim();

    const p = val('pw');

    const ph = val('ph')
        .replace(/\D/g, '')
        .replace(/^0|^63/, '');


    // Validate username

    if (!validUsername(username)) {

        return err(
            'Username must contain 3–24 letters, numbers or underscores.'
        );

    }


    // Check duplicate username

    if (usernameTaken(username)) {

        return err(
            'This username is already taken.'
        );

    }


    // Validate password

    if (p.length < 8 || !/\d/.test(p)) {

        return err(
            'Password needs 8+ characters and a number.'
        );

    }


    // Confirm password

    if (p !== val('pw2')) {

        return err(
            'Passwords do not match.'
        );

    }


    // Validate mobile number

    if (!/^9\d{9}$/.test(ph)) {

        return err(
            'Enter a valid Philippine mobile number.'
        );

    }


    // Save registration information

    S.su.username = username;

    S.su.pw = p;

    S.su.ph = ph;


    // Proceed to OTP verification

    sendOtp();

    S.step = 5;

    render();

}


let tmr;

function sendOtp() {
    S.otp = String(Math.floor(100000 + Math.random() * 900000));
    S.timer = 60;
    clearInterval(tmr);
    tmr = setInterval(() => {
        S.timer--;
        const b = $('#rs');
        if (b) {
            b.textContent = S.timer > 0 ? `Resend (${S.timer}s)` : 'Resend';
            b.disabled = S.timer > 0;
        }
        if (S.timer <= 0)
            clearInterval(tmr);
    }, 1000);
}

function otpView() {
    const p = S.su.ph || '';
    return `
        <div class="center wrap" style="padding-top:12vh">
            <div class="card" style="margin:auto;border:4px solid var(--tan);border-radius:30px">
                <h2 style="font-weight:400">
                    Enter OTP Code</h2>
                <p class="small">
                    Check your SMS. We’ve sent a one-time verification code to +63 ${p[0] || '9'}*******${p.slice(-2)}. Enter the code below to verify your account.</p>
                <div class="otp">
                    ${[0, 1, 2, 3, 4, 5].map(i => `<input maxlength="1" inputmode="numeric" data-i="${i}" oninput="otpIn(this)" onkeydown="otpKey(event,this)">`).join('')}</div>
                <p class="er" id="er">
                </p>
                <p class="small" style="color:var(--mut)">
                    Demo mode: no SMS is sent — your code is <b>${S.otp}</b>
                </p>
                <button class="btn sm" id="rs" disabled onclick="sendOtp();toast('New code sent');render()">
                    Resend (${S.timer}s)</button>
                <button class="btn" onclick="otpGo()">
                    Next</button>
                <p>
                    <button class="link" onclick="S.step=4;render()">
                        ← Back</button>
                </p>
            </div>
        </div>
    `;
}

function otpIn(el) {
    el.value = el.value.replace(/\D/g, '');
    const n = document.querySelector(`[data-i="${+el.dataset.i + 1}"]`);
    if (el.value && n)
        n.focus();
}

function otpKey(e, el) {
    if (e.key == 'Backspace' && !el.value) {
        const p = document.querySelector(`[data-i="${+el.dataset.i - 1}"]`);
        if (p)
            p.focus();
    }
}

function otpGo() {
    const c = [...document.querySelectorAll('.otp input')].map(i => i.value).join('');
    if (c.length < 6)
        return err('Enter the 6-digit code.');
    if (c !== S.otp)
        return err('Incorrect code. Please try again.');
    S.step = 6;
    render();
}


/* ==========================================
   COMPLETE ACCOUNT REGISTRATION
   ========================================== */

function finishSignup() {

    const d = S.su;

    // Validate username

    if (!validUsername(d.username || '')) {
        S.step = 4;
        return toast('Please enter a valid username.');
    }

    // Retrieve latest registered accounts

    S.users = store.get('users') || S.users;

    // Check duplicate username

    if (usernameTaken(d.username)) {
        S.step = 4;
        return toast('This username is already taken.');
    }

    // Check duplicate email

    if (S.users.some(user =>
        user.email === d.signup.email
    )) {
        return toast('This email is already registered.');
    }

    // Create registered account

    const u = {

        // Account credentials

        email: d.signup.email,
        username: d.username,
        pw: d.pw,
        role: d.role,

        // Account capabilities

        buyer: /Buyer|Organization/i.test(d.role),
        seller: /Seller|Organization/i.test(d.role),

        // Seller profile

        sellerProfile: {
            shopName: '',
            description: '',
            offers: d.offer || [],
            otherOffer: d.offero || '',
            active: /Seller|Organization/i.test(d.role)
        },

        // Buyer profile

        buyerProfile: {
            wants: d.want || [],
            otherWant: d.wanto || ''
        },

        // Individual address fields

        addressParts: {
            hn: d.hn || '',
            sn: d.sn || '',
            bg: d.bg || '',
            ct: d.ct || '',
            pv: d.pv || '',
            pc: d.pc || '',
            lm: d.lm || ''
        },

        // Complete formatted address

        addr: [
            d.hn,
            d.sn,
            d.bg,
            d.ct,
            d.pv,
            d.pc,
            d.lm
        ].filter(Boolean).join(', '),

        // Mobile number

        ph: d.ph,

        // Seller application

        sellerApplication: null,
        registrationStatus: 'Pending',

        reviewedAt: null,

        // Account creation date

        createdAt: new Date().toISOString()

    };

    // Save the registered account

        // Save new registration

    S.users.push(u);

    store.set('users', S.users);


    // Record the registration

    adminLog('Submitted registration', u.email);


    // Do not automatically log in

    S.me = null;

    S.cart = [];

    S.modal = null;

    S.acct = {
        buyer: false,
        seller: false,
        locked: false
    };

    sessionStorage.removeItem('me');
    sessionStorage.removeItem('cart');


    // Reset registration information

    S.su = { signup: {} };

    S.step = 0;


    // Return to login

    S.view = 'login';

    S.nav = 'home';

    toast(
        'Registration submitted. Please wait for admin approval.'
    );

}
    // Log in the newly registered user

    S.me = u;

    // Set account capabilities

    S.acct = {
        buyer: u.buyer,
        seller: u.seller,
        locked: false
    };

    // Open dashboard

    S.view = 'app';
    S.nav = 'home';

    // Save account data

    save();

    // Render dashboard

    render();



function forgot() {
    const f = S.fp;
    const b = f.step == 0 ? `
        <p>
            Enter your email and we’ll send a reset code.</p>
        ${field('em', 'Email', 'email', f.email)}
        <p class="er" id="er">
        </p>
        <button class="btn" onclick="fpNext()">
            Send code</button>
    ` : f.step == 1 ? `
        <p>
            Enter the 6-digit code sent to ${esc(f.email)}<br><span class="small" style="color:var(--mut)">Demo code: ${f.code}</span>
        </p>
        ${field('cd', '6-digit code')}
        <p class="er" id="er">
        </p>
        <button class="btn" onclick="fpNext()">
            Verify</button>
    ` : `
        <p>
            Create a new password</p>
        ${field('pw', 'New password', 'password')}${field('pw2', 'Confirm password', 'password')}
        <p class="er" id="er">
        </p>
        <button class="btn" onclick="fpNext()">
            Reset password</button>
    `;
    return `
        <div class="wrap center" style="padding-top:14vh">
            <h1>
                Forgot password</h1>
            <div style="margin:20px auto;max-width:570px">
                ${b}</div>
            <button class="link" onclick="go('login')">
                ← Back to log in</button>
        </div>
    `;
}

function fpNext() {
    const f = S.fp;
    if (f.step == 0) {
        const e = val('em').trim().toLowerCase();
        if (!em(e))
            return err('Enter a valid email address.');
        if (!S.users.some(u => u.email === e))
            return err('No account found with that email.');
        f.email = e;
        f.code = String(Math.floor(100000 + Math.random() * 900000));
        f.step = 1;
    }
    else if (f.step == 1) {
        if (val('cd').trim() !== f.code)
            return err('Incorrect code.');
        f.step = 2;
    }
    else {
        const p = val('pw');
        if (p.length < 8 || !/\d/.test(p))
            return err('Password needs 8+ characters and a number.');
        if (p !== val('pw2'))
            return err('Passwords do not match.');
        S.users.find(u => u.email === f.email).pw = p;
        save();
        toast('Password updated. Please log in.');
        return go('login');
    }
    render();
}
