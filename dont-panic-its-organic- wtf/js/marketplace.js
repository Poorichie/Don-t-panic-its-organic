
/* ==========================================
   MARKETPLACE, CART AND CHECKOUT
   ========================================== */

// Display marketplace
function market() {
    const query = S.q.toLowerCase();

    const products = P.filter(product =>
        (product.name + product.by)
            .toLowerCase()
            .includes(query)
    );

    const product = getProduct(S.sel) || P[0];

    if (!product) {
        return '<h2>No products available.</h2>';
    }

    S.sel = product.id;

    S.qty = Math.max(
        0, Math.min(product.stock, S.qty)
    );

    return `
        <div class="mk"
             style="margin:-18px -24px;min-height:100vh">

            <div style="padding:30px 40px">

                <div class="center">
                    <input
                        class="in"
                        id="market-search"
                        placeholder="Search products"
                        value="${esc(S.q)}"
                        oninput="searchProducts(this.value)">
                </div>

                <div class="grid">
                    ${
                        products.length
                            ? products.map(marketProductCard).join('')
                            : '<p>No products found.</p>'
                    }
                </div>

            </div>

            <div class="side">

                <div class="ph"
                     style="height:180px;background:${product.c}">
                    ${product.e}
                </div>

                <h3>${esc(product.name)}</h3>

                <p>Seller: ${esc(product.by)}</p>

                <p class="${
                    product.stock > 0
                        ? 'stock-available'
                        : 'stock-out'
                }">
                    Available: ${product.stock} kg
                </p>

                <div style="
                    display:flex;
                    gap:14px;
                    justify-content:center;
                    align-items:center;
                    margin:20px">

                    <button onclick="qty(-1)">−</button>

                    <input
                        class="in"
                        style="width:110px;text-align:center"
                        id="q"
                        type="number"
                        min="0"
                        max="${product.stock}"
                        step="1"
                        value="${S.qty}"
                        onchange="setQuantity(this.value)">

                    <button onclick="qty(1)">+</button>

                </div>

                <p>Quantity: ${S.qty} kg</p>

                <p>Price per kg: ₱${product.price}</p>

                <hr>

                <h3>
                    Total: ₱${(S.qty * product.price).toFixed(2)}
                </h3>

                <p class="er" id="er"></p>

                <button
                    class="btn sm"
                    style="width:100%"
                    onclick="addCart()"
                    ${product.stock === 0 ? 'disabled' : ''}>
                    ${
                        product.stock === 0
                            ? 'Out of Stock'
                            : 'Add to Cart'
                    }
                </button>

                <button
                    class="btn sm"
                    style="width:100%;margin-top:8px"
                    onclick="addCart(1)"
                    ${product.stock === 0 ? 'disabled' : ''}>
                    Proceed to Payment
                </button>

            </div>

        </div>
    `;
}

// Display each marketplace product
function marketProductCard(product) {
    return `
        <button
            class="prod ${S.sel === product.id ? 'sel' : ''}"
            onclick="selectProduct(${product.id})">

            <div class="ph"
                 style="background:${product.c}">
                ${product.e}
            </div>

            <b>${esc(product.name)}</b>

            <div class="small">
                By: ${esc(product.by)}
            </div>

            <h3>₱${product.price} per kg</h3>

            <div class="${
                product.stock > 0
                    ? 'stock-available'
                    : 'stock-out'
            }">
                ${
                    product.stock > 0
                        ? `${product.stock} kg available`
                        : 'Out of stock'
                }
            </div>

        </button>
    `;
}

// Search products
function searchProducts(query) {
    S.q = query;

    render();

    const input = $('#market-search');

    if (input) {
        input.focus();
        input.setSelectionRange(query.length, query.length);
    }
}

// Select a product
function selectProduct(id) {
    S.sel = id;
    S.qty = 0;

    render();
}

// Set purchase quantity
function setQuantity(value) {
    const product = getProduct(S.sel);

    if (!product) return;

    S.qty = Math.max(
        0,
        Math.min(
            product.stock,
            Math.floor(Number(value) || 0)
        )
    );

    render();
}

// Increase or decrease quantity
function qty(amount) {
    setQuantity(S.qty + amount);
}

// Add a product to the cart
function addCart(pay) {
    const product = getProduct(S.sel);

    if (!product) {
        return err("Product not found.");
    }

    if (!Number.isSafeInteger(S.qty) || S.qty < 1) {
        return err("Choose at least 1 kg.");
    }

    const existing = S.cart.find(
        item => item.id === product.id
    );

    const currentQuantity = existing
        ? existing.qty
        : 0;

    if (currentQuantity + S.qty > product.stock) {
        return err("Not enough available stock.");
    }

    if (existing) {
        existing.qty += S.qty;
    } else {
        S.cart.push({
            id: product.id,
            qty: S.qty
        });
    }

    S.qty = 0;

    save();

    if (pay) {
        S.nav = 'cart';
        render();
    } else {
        toast("Added to cart!");
    }
}

// Display shopping cart
function cart() {
    const total = S.cart.reduce((sum, item) => {
        const product = getProduct(item.id);

        return sum + (
            product ? product.price * item.qty : 0
        );
    }, 0);

    if (!S.cart.length) {
        return `
            <div class="box center">

                <h2>Your cart is empty</h2>

                <button class="btn sm"
                        onclick="S.nav='market';render()">
                    Explore Marketplace
                </button>

            </div>
        `;
    }

    return `
        <h1>Your Cart</h1>

        ${S.cart.map(cartItem).join('')}

        <div class="box" style="text-align:right">

            <h2>Total: ₱${total.toFixed(2)}</h2>

            <button
                class="btn"
                onclick="S.modal='pay';render()">
                Proceed to Payment
            </button>

        </div>
    `;
}

// Display an individual cart item
function cartItem(item) {
    const product = getProduct(item.id);

    if (!product) {
        return `
            <div class="box">
                Product unavailable.

                <button
                    class="link"
                    onclick="removeCart(${item.id})">
                    Remove
                </button>
            </div>
        `;
    }

    return `
        <div class="tx">

            <div class="ph"
                 style="height:70px;background:${product.c}">
                ${product.e}
            </div>

            <div>

                <b>${esc(product.name)}</b>

                <div class="small">
                    By ${esc(product.by)}
                    · ₱${product.price}/kg
                </div>

                <div>
                    Qty:

                    <button class="btn sm"
                            onclick="cq(${item.id},-1)">
                        −
                    </button>

                    ${item.qty} kg

                    <button class="btn sm"
                            onclick="cq(${item.id},1)">
                        +
                    </button>
                </div>

                ${
                    item.qty > product.stock
                        ? '<p class="stock-out">Insufficient stock</p>'
                        : ''
                }

            </div>

            <b>₱${(product.price * item.qty).toFixed(2)}</b>

            <button class="link"
                    style="color:var(--red)"
                    onclick="removeCart(${item.id})">
                Remove
            </button>

        </div>
    `;
}

// Update cart quantity
function cq(id, amount) {
    const item = S.cart.find(item => item.id === id);
    const product = getProduct(id);

    if (!item || !product) return;

    const newQuantity = Math.max(1, item.qty + amount);

    if (amount > 0 && newQuantity > product.stock) {
        return toast("Not enough available stock.");
    }

    item.qty = newQuantity;

    save();
    render();
}

// Remove a cart item
function removeCart(id) {
    S.cart = S.cart.filter(item => item.id !== id);

    save();
    render();
}

// Display checkout error
function checkoutError(message) {
    S.modal = null;
    return toast(message);
}

// Complete an order
function checkout(paymentMethod) {

    if (!S.me) {
        return checkoutError("Please log in first.");
    }

    if (!S.cart.length) {
        return checkoutError("Your cart is empty.");
    }

    // Combine quantities by product ID
    const requested = new Map();

    for (const item of S.cart) {

        if (!Number.isSafeInteger(item.qty) || item.qty < 1) {
            return checkoutError("Invalid order quantity.");
        }

        requested.set(
            item.id,
            (requested.get(item.id) || 0) + item.qty
        );
    }

    // Validate everything before deducting stock
    for (const [id, quantity] of requested) {
        const product = getProduct(id);

        if (!product) {
            return checkoutError("A product is unavailable.");
        
        }
        if (product.sellerEmail === S.me.email) {
             return checkoutError(
            "You cannot purchase your own product."
           );
        }

        if (quantity > product.stock) {
            return checkoutError(
                `Not enough stock for ${product.name}.`
            );
        }
    }

    let orderId = Math.max(
        0, ...S.tx.map(order => order.id)
    ) + 1;

    // Create orders and deduct stock
    for (const [id, quantity] of requested) {

        const product = getProduct(id);

        product.stock -= quantity;

        S.tx.unshift({
            id: orderId++,
            productId: product.id,
            name: product.name,
            e: product.e,
            dir: 'Buying',
            who: product.by,
            qty: quantity,
            total: Math.round(
                quantity * product.price * 100
            ) / 100,
            unitPrice: product.price,
            st: 'Waiting',createdAt: new Date().toISOString(),
            acceptedAt: null,
            completedAt: null,
            rejectedAt: null,
            rejectionReason: '',
            
            pay: paymentMethod,

            buyerEmail: S.me.email,
            sellerEmail: product.sellerEmail
        });
    }

    // Save the new stock quantities
    saveProducts();

    // Clear cart
    S.cart = [];
    S.modal = null;

    // Navigate to transactions
    S.nav = 'history';
    S.txf = 'ALL';

    save();

    toast("Order placed successfully!");
}
