/* Messaging placeholder: real conversations are not implemented yet. */
function chats() {
    return `
        <h1>Chats</h1>

        <div class="box center"
             style="padding:60px 20px">

            <div style="font-size:50px">
                💬
            </div>

            <h2>No conversations yet</h2>

            <p>
                Your conversations will appear here.
            </p>

            <button
                class="btn sm"
                onclick="S.nav='market';render()">

                Explore Marketplace

            </button>

        </div>
    `;
}
