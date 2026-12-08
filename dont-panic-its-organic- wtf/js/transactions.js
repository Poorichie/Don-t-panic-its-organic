
/* ==========================================
   TRANSACTION AND ORDER MANAGEMENT
   ========================================== */

// Normalize orders created by the previous version
function orderStatus(order) {
    return order.st === 'Pending'
        ? 'Waiting'
        : order.st;
}

// Get transactions belonging to the current user
function getMyOrders() {
    if (!S.me) return [];

    return S.tx
        .filter(order =>
            order.buyerEmail === S.me.email ||
            order.sellerEmail === S.me.email
        )
        .map(order => {
            const selling =
                order.sellerEmail === S.me.email;

            return {
                ...order,
                st: orderStatus(order),
                dir: selling ? 'Selling' : 'Buying',
                who: selling
                    ? order.buyerEmail
                    : order.who
            };
        });
}

// Check whether the user owns the incoming order
function canManageOrder(order) {
    return Boolean(
        canSell() &&
        order &&
        order.sellerEmail === S.me.email
    );
}

// Retrieve the latest saved transactions
function refreshOrders() {
    const savedOrders = store.get('tx');

    if (Array.isArray(savedOrders)) {
        S.tx = savedOrders;
    }
}

// Retrieve the latest saved inventory
function refreshInventory() {
    const savedProducts = store.get('products');

    if (Array.isArray(savedProducts)) {
        P.splice(0, P.length, ...savedProducts);
    }
}

// Accept a buyer's order
function acceptOrder(id) {
    refreshOrders();

    const order = S.tx.find(
        item => item.id === Number(id)
    );

    if (!canManageOrder(order)) {
        return toast(
            "You cannot manage this order."
        );
    }

    if (orderStatus(order) !== 'Waiting') {
        return toast(
            "This order has already been processed."
        );
    }

    order.st = 'Accepted';
    order.acceptedAt = new Date().toISOString();

    store.set('tx', S.tx);

    toast("Order accepted successfully!");
}

// Reject a buyer's order
function rejectOrder(id) {
    refreshOrders();

    const order = S.tx.find(
        item => item.id === Number(id)
    );

    if (!canManageOrder(order)) {
        return toast(
            "You cannot manage this order."
        );
    }

    if (orderStatus(order) !== 'Waiting') {
        return toast(
            "Only waiting orders can be rejected."
        );
    }

    const reason = prompt(
        "Enter the reason for rejecting this order:"
    );

    if (reason === null) return;

    if (!reason.trim()) {
        return toast(
            "Please provide a rejection reason."
        );
    }

    // Recheck the latest order after the prompt
    refreshOrders();

    const latestOrder = S.tx.find(
        item => item.id === Number(id)
    );

    if (
        !canManageOrder(latestOrder) ||
        orderStatus(latestOrder) !== 'Waiting'
    ) {
        return toast(
            "This order is no longer waiting."
        );
    }

    refreshInventory();

    const product = getProduct(
        latestOrder.productId
    );

    if (
        !product ||
        !Number.isSafeInteger(latestOrder.qty) ||
        latestOrder.qty <= 0
    ) {
        return toast(
            "Unable to restore product stock."
        );
    }

    // Return reserved stock
    product.stock += latestOrder.qty;

    latestOrder.st = 'Rejected';

    latestOrder.rejectedAt =
        new Date().toISOString();

    latestOrder.rejectionReason =
        reason.trim().slice(0, 500);

    saveProducts();
    store.set('tx', S.tx);

    toast("Order rejected. Stock restored.");
}

// Mark an accepted order as completed
function completeOrder(id) {
    refreshOrders();

    const order = S.tx.find(
        item => item.id === Number(id)
    );

    if (!canManageOrder(order)) {
        return toast(
            "You cannot manage this order."
        );
    }

    if (orderStatus(order) !== 'Accepted') {
        return toast(
            "Accept the order first."
        );
    }

    if (!confirm("Mark this order as completed?")) {
        return;
    }

    refreshOrders();

    const latestOrder = S.tx.find(
        item => item.id === Number(id)
    );

    if (
        !canManageOrder(latestOrder) ||
        orderStatus(latestOrder) !== 'Accepted'
    ) {
        return toast(
            "This order can no longer be completed."
        );
    }

    latestOrder.st = 'Finished';

    latestOrder.completedAt =
        new Date().toISOString();

    store.set('tx', S.tx);

    toast("Order completed successfully!");
}

// Display order status with readable labels
function orderStatusLabel(order) {
    const status = orderStatus(order);

    const labels = {
        Waiting: 'Waiting for Approval',
        Accepted: 'Accepted',
        Finished: 'Completed',
        Rejected: 'Rejected'
    };

    return labels[status] || status;
}

// Display buttons according to the order status
function orderActions(order) {
    if (!canManageOrder(order)) {
        return '';
    }

    const status = orderStatus(order);

    if (status === 'Waiting') {
        return `
            <div class="order-actions">

                <button
                    class="btn accept-btn"
                    onclick="acceptOrder(${order.id})">
                    Accept Order
                </button>

                <button
                    class="btn reject-btn"
                    onclick="rejectOrder(${order.id})">
                    Reject Order
                </button>

            </div>
        `;
    }

    if (status === 'Accepted') {
        return `
            <button
                class="btn accept-btn"
                onclick="completeOrder(${order.id})">
                Mark as Completed
            </button>
        `;
    }

    return '';
}

// Display an incoming order on the seller dashboard
function sellerOrderCard(order) {
    if (!canManageOrder(order)) return '';

    return `
        <div class="order-card">

            <h3>Order #${order.id}</h3>

            <span class="tag ${orderStatus(order)}">
                ${esc(orderStatusLabel(order))}
            </span>

            <p>
                <b>Buyer:</b>
                ${esc(order.buyerEmail || 'Unknown')}
            </p>

            <p>
                <b>Product:</b>
                ${esc(order.name)}
            </p>

            <p>
                <b>Quantity:</b>
                ${order.qty} kg
            </p>

            <p>
                <b>Total:</b>
                ₱${Number(order.total).toFixed(2)}
            </p>

            <p>
                <b>Selected payment method:</b>
                ${esc(order.pay || 'Not specified')}
            </p>

            ${
                order.rejectionReason
                    ? `<p>
                        <b>Rejection reason:</b>
                        ${esc(order.rejectionReason)}
                       </p>`
                    : ''
            }

            ${orderActions(order)}

        </div>
    `;
}

// Display order details inside a modal
function orderDetails(id) {
    const order = getMyOrders().find(
        item => item.id === Number(id)
    );

    if (!order) {
        return '<h2>Order unavailable.</h2>';
    }

    return `
        <h2>Order #${order.id}</h2>

        <span class="tag ${orderStatus(order)}">
            ${esc(orderStatusLabel(order))}
        </span>

        <p>
            <b>Product:</b>
            ${esc(order.name)}
        </p>

        <p>
            <b>Buyer:</b>
            ${esc(order.buyerEmail || 'Unknown')}
        </p>

        <p>
            <b>Seller:</b>
            ${esc(order.sellerEmail || order.who)}
        </p>

        <p>
            <b>Quantity:</b>
            ${order.qty} kg
        </p>

        <p>
            <b>Total:</b>
            ₱${Number(order.total).toFixed(2)}
        </p>

        <p>
            <b>Selected payment method:</b>
            ${esc(order.pay || 'Not specified')}
        </p>

        ${
            order.rejectionReason
                ? `<p class="stock-out">
                    <b>Rejection reason:</b>
                    ${esc(order.rejectionReason)}
                   </p>`
                : ''
        }

        ${orderActions(order)}
    `;
}

// Transaction history page
function history() {
    return `
        <h1>My Transactions</h1>

        ${pills(
            S.txf,
            ['ALL', 'BUYING', 'SELLING'],
            'setTx'
        )}

        <div class="box" style="padding:6px 14px">
            ${txList(ptx())}
        </div>
    `;
}
