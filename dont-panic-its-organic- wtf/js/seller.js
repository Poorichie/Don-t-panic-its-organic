
/* ==========================================
   SELLER.JS

   01. Seller products
   02. Seller dashboard
   03. Product card
   04. Product validation
   05. Product publishing
   06. Product ownership
   07. Product editing
   08. Inventory restocking
   ========================================== */


/* ==========================================
   01. SELLER PRODUCTS
   ========================================== */

function myProducts() {
    if (!canSell()) return [];

    return P.filter(product =>
        product.sellerEmail === S.me.email
    );
}


/* ==========================================
   02. SELLER DASHBOARD
   ========================================== */

function sellerHome() {
    if (!canSell()) return home();

    const products = myProducts();

    const totalStock = products.reduce(
        (total, product) => total + product.stock,
        0
    );

    const orders = S.tx.filter(order =>
        order.sellerEmail === S.me.email
    );

    return `
        <div class="seller-home">

            <div class="banner seller-banner">
                Welcome, Seller!
            </div>

            <h2>Seller Dashboard</h2>

            <div class="seller-stats">

                <div class="box">
                    Total Products
                    <h2>${products.length}</h2>
                </div>

                <div class="box">
                    Available Stock
                    <h2>${totalStock} kg</h2>
                </div>

                <div class="box">
                    Received Orders
                    <h2>${orders.length}</h2>
                </div>

            </div>

            <!-- PRODUCT PUBLISHING -->

            <h2>Post a New Product</h2>

            <div class="box">

                <label>Product Name</label>

                ${field('spname', 'Enter product name')}

                <label>Price per Kilogram (₱)</label>

                <input
                    class="in"
                    id="spprice"
                    type="number"
                    min="0.01"
                    step="0.01"
                    placeholder="Enter price"
                >

                <label>Available Stock (kg)</label>

                <input
                    class="in"
                    id="spstock"
                    type="number"
                    min="0"
                    step="1"
                    placeholder="Enter stock"
                >

                <p class="er" id="seller-error"></p>

                <button
                    class="btn seller-btn"
                    onclick="postProduct()">

                    Publish Product

                </button>

            </div>

            <!-- PRODUCT MANAGEMENT -->

            <h2>Manage My Products</h2>

            <div class="seller-products">

                ${
                    products.length
                        ? products.map(sellerProductCard).join('')
                        : '<div class="box">You have no products yet.</div>'
                }

            </div>

            <!-- INCOMING ORDERS -->

            <h2>Received Orders</h2>

            <div class="seller-orders">

                ${
                    orders.length
                        ? orders.map(sellerOrderCard).join('')
                        : '<div class="box">No orders received yet.</div>'
                }

            </div>

        </div>
    `;
}


/* ==========================================
   03. PRODUCT CARD
   ========================================== */

function sellerProductCard(product) {

    const stockClass =
        product.stock === 0
            ? 'stock-out'
            : product.stock <= 10
                ? 'stock-low'
                : 'stock-available';

    const stockLabel =
        product.stock === 0
            ? 'Out of stock'
            : product.stock <= 10
                ? 'Low stock'
                : 'In stock';

    return `
        <div class="box seller-product">

            <div class="ph"
                 style="background:${product.c}">

                ${product.e}

            </div>

            <h3>${esc(product.name)}</h3>

            <p class="${stockClass}">
                ${stockLabel}
            </p>

            <!-- EDIT PRICE -->

            <label>Price per kg (₱)</label>

            <input
                class="in"
                id="price-${product.id}"
                type="number"
                min="0.01"
                step="0.01"
                value="${product.price}"
            >

            <!-- EDIT STOCK -->

            <label>Available stock (kg)</label>

            <input
                class="in"
                id="stock-${product.id}"
                type="number"
                min="0"
                step="1"
                value="${product.stock}"
            >

            <button
                class="btn seller-btn"
                onclick="updateProduct(${product.id})">

                Save Changes

            </button>

            <hr>

            <!-- ADD MORE STOCK -->

            <label>Add More Stock (kg)</label>

            <input
                class="in"
                id="restock-${product.id}"
                type="number"
                min="1"
                step="1"
                placeholder="Additional stock"
            >

            <button
                class="btn sm"
                onclick="restockProduct(${product.id})">

                Add Stock

            </button>

        </div>
    `;
}


/* ==========================================
   04. PRODUCT VALIDATION
   ========================================== */

// Validate product price
function validProductPrice(price) {
    return (
        Number.isFinite(price) &&
        price >= 0.01 &&
        price <= 1000000
    );
}


// Validate available stock
function validProductStock(stock) {
    return (
        Number.isSafeInteger(stock) &&
        stock >= 0 &&
        stock <= 1000000
    );
}


// Display seller validation errors
function sellerError(message) {

    const element = $('#seller-error');

    if (element) {
        element.textContent = message;
    }

}


/* ==========================================
   05. PRODUCT PUBLISHING
   ========================================== */

function postProduct() {

    if (!canSell()) {
        return toast(
            'Only sellers can publish products.'
        );
    }

    // Retrieve form values

    const name = val('spname').trim();
    const priceText = val('spprice').trim();
    const stockText = val('spstock').trim();

    const price = Number(priceText);
    const stock = Number(stockText);


    // Validate product name

    if (!name || name.length > 100) {
        return sellerError(
            'Enter a product name of 1–100 characters.'
        );
    }


    // Validate price

    if (!priceText || !validProductPrice(price)) {
        return sellerError(
            'Enter a valid product price.'
        );
    }


    // Validate stock

    if (!stockText || !validProductStock(stock)) {
        return sellerError(
            'Stock must be a non-negative whole number.'
        );
    }


    // Generate product ID

    const id = P.reduce(
        (maximum, product) =>
            Math.max(maximum, product.id),
        -1
    ) + 1;


    // Create product

    const product = {
        id: id,
        name: name,
        by: displayName(S.me, 'Seller'),
        price: Math.round(price * 100) / 100,
        stock: stock,

        sellerEmail: S.me.email,

        e: '🌱',
        c: '#d9e6c8'
    };


    // Save product

    P.push(product);

    saveProducts();

    adminLog('Published a product');

    

    toast('Product published successfully!');

}


/* ==========================================
   06. PRODUCT OWNERSHIP
   ========================================== */

function ownsProduct(product) {
    return Boolean(
        canSell() &&
        product &&
        product.sellerEmail === S.me.email
    );
}


/* ==========================================
   07. PRODUCT EDITING
   ========================================== */

function updateProduct(id) {

    const product = getProduct(id);


    // Check ownership

    if (!ownsProduct(product)) {
        return toast(
            'You cannot edit this product.'
        );
    }


    // Retrieve updated values

    const priceText = val(`price-${id}`).trim();
    const stockText = val(`stock-${id}`).trim();

    const price = Number(priceText);
    const stock = Number(stockText);


    // Validate updated price

    if (!priceText || !validProductPrice(price)) {
        return toast('Invalid product price.');
    }


    // Validate updated stock

    if (!stockText || !validProductStock(stock)) {
        return toast(
            'Enter a valid stock quantity.'
        );
    }


    // Update product information

    product.price = Math.round(price * 100) / 100;
    product.stock = stock;


    // Save changes

    saveProducts();
    adminLog('Updated a product');

    toast('Product updated successfully!');

}


/* ==========================================
   08. INVENTORY RESTOCKING
   ========================================== */

function restockProduct(id) {

    const product = getProduct(id);


    // Check ownership

    if (!ownsProduct(product)) {
        return toast(
            'You cannot restock this product.'
        );
    }


    // Retrieve additional stock quantity

    const additionalStock = Number(
        val(`restock-${id}`)
    );


    // Validate quantity

    if (
        !Number.isSafeInteger(additionalStock) ||
        additionalStock <= 0 ||
        !validProductStock(
            product.stock + additionalStock
        )
    ) {
        return toast(
            'Enter a valid restock quantity.'
        );
    }


    // Increase available inventory

    product.stock += additionalStock;


    // Save inventory

    saveProducts();

    adminLog('Restocked inventory');

    toast(
        `Successfully added ${additionalStock} kg!`
    );

}


/* ==========================================
   END OF SELLER.JS
   ========================================== */
