DON'T PANIC, IT'S ORGANIC — ORGANIZED JAVASCRIPT VERSION

HOW TO RUN
1. Extract this folder.
2. Open the folder in VS Code.
3. Run index.html with Live Server (or another local web server).

FOLDER STRUCTURE
- index.html: the page entry point; loads CSS and JavaScript files.
- css/style.css: the app's stylesheet copied from the earlier separated project.
- js/core.js: shared helpers, demo product data, application state, and storage.
- js/auth.js: login, signup, OTP demo, and forgot-password flow.
- js/dashboard.js: app shell, navigation, dashboard, and transaction display helpers.
- js/community.js: community posts, likes, and comments.
- js/marketplace.js: marketplace, quantity selection, cart, and checkout.
- js/messaging.js: chats and demo message replies.
- js/notifications.js: notification list and actions.
- js/transactions.js: transaction history page.
- js/settings.js: account settings, logout, and data export.
- js/modals.js: modal dialogs and demo transaction status progression.
- js/main.js: render function and app startup; loaded last.

IMPORTANT IMPLEMENTATION NOTE
These files are loaded as classic scripts (not ES modules) and in the exact order shown in index.html. This is intentional: the current app uses inline HTML handlers such as onclick="doLogin()" and shared global names such as S and render(). Keeping classic scripts avoids a large rewrite of those handlers. Do not add type="module" to these script tags unless the app is refactored to use imports/exports and event listeners.

SCOPE
This is a structural split of the supplied main.js. The existing demo behavior and its limitations are intentionally retained rather than silently rewritten. It is not a production security or backend upgrade. In particular, the original app's demo OTP is not sent by SMS, passwords are stored as plain text in browser storage, and transactions/messages are local demo data.
