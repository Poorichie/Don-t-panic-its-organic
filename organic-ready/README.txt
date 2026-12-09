DON'T PANIC, IT'S ORGANIC - LOCAL DEMO

1. Back up your original project folder.
2. Copy index.html, css/style.css and all 14 files in js/ into your existing project folder, replacing the same names.
3. Start VS Code Live Server on the SAME host and port you used before to retain localStorage data.
4. Hard refresh any old open tabs, then use separate tabs for administrator and new registrations.

Admin: admin@organic.local / OrganicAdmin2026 (demo only)
Existing accounts without registrationStatus remain approved. New registrations wait for admin approval. The waiting screen survives refresh in the same tab and updates from storage events. Click Go to Dashboard when approved.

No database reset required. Opening on a different origin (including another port) will use a different localStorage database.

Local prototype only: no Firebase, secure authentication, real messaging, SMS, payments or cross-device data. Google sign-up and account deletion are disabled for this demo. Activity logging is limited to instrumented actions. Admin UI excludes addresses, phone numbers and password fields, but localStorage is not private or secure. Do not deploy publicly.

Verified: node syntax checks for all 14 JavaScript files; JavaScript VM simulations of admin login, pending/rejected/approved registrations, waiting state restore, seller listing, buyer checkout, inventory and order completion, profile/password changes, seller application and all navigation views. Actual Chromium page navigation was blocked by the execution environment, so browser layout and actual browser event behavior still require a local smoke test.
