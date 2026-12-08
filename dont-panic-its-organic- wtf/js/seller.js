
/* ==========================================
   SELLER DASHBOARD AND PRODUCT MANAGEMENT
   ========================================== */

// Get products belonging to the logged-in seller
function myProducts() {
    if (!canSell()) return [];

    return P.filter(product =>
        product.sellerEmail === S.me.email
    );
}

// Seller homepage
function sellerHome() {
    if (!canSell()) return home();

    const products = myProducts();

    const totalStock = products.reduce(
        (total, product) => total + product.stock, 0
    );

    const orders = S.tx.filter(
        order => order.sellerEmail === S.me.email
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
                    placeholder="Enter price">

                <label>Available Stock (kg)</label>
                <input
                    class="in"
                    id="spstock"
                    type="number"
                    min="0"
                    step="1"
                    placeholder="Enter stock">

                <p class="er" id="seller-error"></p>

                <button
                    class="btn seller-btn"
                    onclick="postProduct()">
                    Publish Product
                </button>
            </div>

            <h2>Manage My Products</h2>

            <div class="seller-products">
                ${
                    products.length
                        ? products.map(sellerProductCard).join('')
                        : '<div class="box">You have no products yet.</div>'
                }
            </div>

            <<h2>Received Orders</h2>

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

// Display an editable product card
function sellerProductCard(product) {
    return `
        <div class="box seller-product">

            <div class="ph" style="background:${product.c}">
                ${product.e}
            </div>

            <h3>${esc(product.name)}</h3>

            <p class="${
                product.stock === 0
                    ? 'stock-out'
                    : product.stock <= 10
                        ? 'stock-low'
                        : 'stock-available'
            }">
                ${
                    product.stock === 0
                        ? 'Out of stock'
                        : product.stock <= 10
                            ? 'Low stock'
                            : 'In stock'
                }
            </p>

            <label>Price per kg (₱)</label>
            <input
                class="in"
                id="price-${product.id}"
                type="number"
                min="0.01"
                step="0.01"
                value="${product.price}">

            <label>Available stock (kg)</label>
            <input
                class="in"
                id="stock-${product.id}"
                type="number"
                min="0"
                step="1"
                value="${product.stock}">

            <button
                class="btn seller-btn"
                onclick="updateProduct(${product.id})">
                Save Changes
            </button>

            <hr>

            <label>Add More Stock (kg)</label>
            <input
                class="in"
                id="restock-${product.id}"
                type="number"
                min="1"
                step="1"
                placeholder="Additional stock">

            <button
                class="btn sm"
                onclick="restockProduct(${product.id})">
                Add Stock
            </button>

        </div>
    `;
}

// Validate price
function validProductPrice(price) {
    return Number.isFinite(price)
        && price >= 0.01
        && price <= 1000000;
}

// Validate stock
function validProductStock(stock) {
    return Number.isSafeInteger(stock)
        && stock >= 0
        && stock <= 1000000;
}

// Display seller form errors
function sellerError(message) {
    const element = $('#seller-error');

    if (element) {
        element.textContent = message;
    }
}

// Publish a new product
function postProduct() {
    if (!canSell()) {
        return toast("Only sellers can publish products.");
    }

    const name = val('spname').trim();
    const priceText = val('spprice').trim();
    const stockText = val('spstock').trim();

    const price = Number(priceText);
    const stock = Number(stockText);

    if (!name || name.length > 100) {
        return sellerError(
            "Enter a product name of 1–100 characters."
        );
    }

    if (!priceText || !validProductPrice(price)) {
        return sellerError("Enter a valid product price.");
    }

    if (!stockText || !validProductStock(stock)) {
        return sellerError(
            "Stock must be a non-negative whole number."
        );
    }

    const id = P.reduce(
        (maximum, product) => Math.max(maximum, product.id),
        -1
    ) + 1;

    const product = {
        id: id,
        name: name,
        by: S.me.email.split('@')[0],
        price: Math.round(price * 100) / 100,
        stock: stock,
        sellerEmail: S.me.email,
        e: "🌱",
        c: "#d9e6c8"
    };

    P.push(product);

    saveProducts();

    toast("Product published successfully!");
}

// Check product ownership
function ownsProduct(product) {
    return Boolean(
        canSell() &&
        product &&
        product.sellerEmail === S.me.email
    );
}

// Update product price and stock
function updateProduct(id) {
    const product = getProduct(id);

    if (!ownsProduct(product)) {
        return toast("You cannot edit this product.");
    }

    const priceText = val(`price-${id}`).trim();
    const stockText = val(`stock-${id}`).trim();

    const price = Number(priceText);
    const stock = Number(stockText);

    if (!priceText || !validProductPrice(price)) {
        return toast("Invalid product price.");
    }

    if (!stockText || !validProductStock(stock)) {
        return toast("Enter a valid stock quantity.");
    }

    product.price = Math.round(price * 100) / 100;
    product.stock = stock;

    saveProducts();

    toast("Product updated successfully!");
}

// Add additional inventory
function restockProduct(id) {
    const product = getProduct(id);

    if (!ownsProduct(product)) {
        return toast("You cannot restock this product.");
    }

    const additionalStock = Number(
        val(`restock-${id}`)
    );

    if (
        !Number.isSafeInteger(additionalStock) ||
        additionalStock <= 0 ||
        !validProductStock(product.stock + additionalStock)
    ) {
        return toast("Enter a valid restock quantity.");
    }

    product.stock += additionalStock;

    saveProducts();

    toast(`Successfully added ${additionalStock} kg!`);
}
