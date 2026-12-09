
/* ==========================================
   PROFILE.JS

   01. Account profile page
   ========================================== */


/* ==========================================
   01. ACCOUNT PROFILE PAGE
   ========================================== */

function profile() {

    if (!S.me) return '';

    const user = S.me;

    return `
        <div class="profile-page">

            <h1>My Profile</h1>

            <!-- PROFILE HEADER -->

            <div class="box profile-header">

                ${esc(displayName(user, 'User').charAt(0).toUpperCase())}

                <h2>
                   ${esc(displayName(user, 'Set your username'))}
                </h2>

                <p>${esc(user.email)}</p>

                <span class="profile-role ${
                  user.role === 'Buyer and seller'
                ? 'profile-both'
                : canSell()
                 ? 'profile-seller'
                 : 'profile-buyer'
}">

            </div>


            <!-- PERSONAL INFORMATION -->

            <h2>Personal Information</h2>

            <div class="profile-detail">

              <label>Username</label>

             <p>
                  ${esc(user.username || 'Not yet set')}
             </p>

            </div>

            <div class="box">

                <div class="profile-detail">

                    <label>Email Address</label>

                    <p>${esc(user.email)}</p>

                </div>


                <h3>Address Information</h3>

                ${addressDetails(user)}


                <div class="profile-detail">

                    <label>Mobile Number</label>

                    <p>
                        ${
                            user.ph
                                ? '+63 ' + esc(user.ph)
                                : 'Not provided'
                        }
                    </p>

                </div>


                <div class="profile-detail">

                    <label>Account Type</label>

                    <p>${esc(user.role)}</p>

                </div>


                <button
                    class="btn"
                    onclick="S.modal='edit-profile';render()">

                    Edit Profile

                </button>

                <button
                   class="btn sm"
                   onclick="S.modal='change-password';render()">

                   Change Password

                </button>

            </div>


            <!-- ACCOUNT SETTINGS -->

            <div class="profile-footer">

                <button
                    class="btn sm"
                    onclick="S.nav='settings';render()">

                    Account Settings

                </button>

                <button
                    class="btn sm"
                    onclick="S.nav='home';render()">

                    Back to Dashboard

                </button>

            </div>

        </div>
    `;

}


/* ==========================================
   END OF PROFILE.JS
   ========================================== */
