
const products = [
    {
        id: 1,
        name: "Classic Linen Shirt",
        category: "Fashion",
        price: 1499,
        rating: 4.8,
        image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&q=80"
    },
    {
        id: 2,
        name: "Minimal Sneakers",
        category: "Fashion",
        price: 2299,
        rating: 4.6,
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80"
    },
    {
        id: 3,
        name: "Premium Headphones",
        category: "Electronics",
        price: 3499,
        rating: 4.9,
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80"
    },
    {
        id: 4,
        name: "Smart Watch",
        category: "Electronics",
        price: 4999,
        rating: 4.7,
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80"
    },
    {
        id: 5,
        name: "Ceramic Table Vase",
        category: "Home",
        price: 899,
        rating: 4.5,
        image: "https://images.unsplash.com/photo-1578500494198-246f612d3b3d?w=600&q=80"
    },
    {
        id: 6,
        name: "Modern Lounge Chair",
        category: "Home",
        price: 7999,
        rating: 4.9,
        image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=600&q=80"
    },
    {
        id: 7,
        name: "Luxury Skincare Set",
        category: "Beauty",
        price: 1899,
        rating: 4.8,
        image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=600&q=80"
    },
    {
        id: 8,
        name: "Classic Sunglasses",
        category: "Fashion",
        price: 1299,
        rating: 4.4,
        image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600&q=80"
    }
];

let cart = JSON.parse(localStorage.getItem("novaCart")) || [];
let wishlist = JSON.parse(localStorage.getItem("novaWishlist")) || [];
let selectedCategory = "All";

const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");

// Format Indian currency
function formatPrice(price) {
    return "₹" + price.toLocaleString("en-IN");
}

// Save cart and wishlist
function saveData() {
    localStorage.setItem("novaCart", JSON.stringify(cart));
    localStorage.setItem("novaWishlist", JSON.stringify(wishlist));
}

// Display products
function displayProducts(list = products) {
    productGrid.innerHTML = "";

    if (list.length === 0) {
        productGrid.innerHTML =
            '<p class="empty-message">No products found. Try another search.</p>';
        return;
    }

    list.forEach(product => {
        const isWishlisted = wishlist.includes(product.id);

        const card = document.createElement("article");
        card.className = "product-card";

        card.innerHTML = `
            <div class="product-image">
                <img src="${product.image}" alt="${product.name}" loading="lazy">
                <button class="wishlist-btn ${isWishlisted ? "selected" : ""}"
                    data-wishlist="${product.id}"
                    aria-label="Toggle wishlist">
                    ${isWishlisted ? "♥" : "♡"}
                </button>
            </div>

            <div class="product-info">
                <p class="product-category">${product.category}</p>
                <h3>${product.name}</h3>
                <p class="product-rating">★ ${product.rating} / 5</p>

                <div class="product-bottom">
                    <span class="product-price">${formatPrice(product.price)}</span>
                    <button class="add-btn" data-add="${product.id}">
                        Add to Bag +
                    </button>
                </div>
            </div>
        `;

        productGrid.appendChild(card);
    });

    document.getElementById("productResult").textContent =
        `${list.length} products found`;
}

// Search, category and sorting
function applyFilters() {
    const searchTerm = searchInput.value.toLowerCase().trim();

    let filtered = products.filter(product => {
        const matchesCategory =
            selectedCategory === "All" ||
            product.category === selectedCategory;

        const matchesSearch =
            product.name.toLowerCase().includes(searchTerm) ||
            product.category.toLowerCase().includes(searchTerm);

        return matchesCategory && matchesSearch;
    });

    const sortValue = sortSelect.value;

    if (sortValue === "low") {
        filtered.sort((a, b) => a.price - b.price);
    } else if (sortValue === "high") {
        filtered.sort((a, b) => b.price - a.price);
    } else if (sortValue === "rating") {
        filtered.sort((a, b) => b.rating - a.rating);
    }

    displayProducts(filtered);
}

// Category buttons
document.querySelectorAll(".category-card").forEach(button => {
    button.addEventListener("click", () => {
        selectedCategory = button.dataset.category;

        document.querySelectorAll(".category-card").forEach(card => {
            card.classList.remove("active");
        });

        button.classList.add("active");
        applyFilters();

        document.getElementById("products").scrollIntoView({
            behavior: "smooth"
        });
    });
});

searchInput.addEventListener("input", applyFilters);
sortSelect.addEventListener("change", applyFilters);

// Product actions using event delegation
productGrid.addEventListener("click", event => {
    const addButton = event.target.closest("[data-add]");
    const wishlistButton = event.target.closest("[data-wishlist]");

    if (addButton) {
        addToCart(Number(addButton.dataset.add));
    }

    if (wishlistButton) {
        toggleWishlist(Number(wishlistButton.dataset.wishlist));
    }
});

// Shopping cart
function addToCart(id) {
    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ id, quantity: 1 });
    }

    saveData();
    updateCart();
    openCart();
}

function updateQuantity(id, change) {
    const item = cart.find(item => item.id === id);

    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {
        cart = cart.filter(cartItem => cartItem.id !== id);
    }

    saveData();
    updateCart();
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveData();
    updateCart();
}

function updateCart() {
    const cartItems = document.getElementById("cartItems");

    const totalQuantity = cart.reduce(
        (sum, item) => sum + item.quantity, 0
    );

    document.getElementById("cartCount").textContent = totalQuantity;

    let total = 0;

    if (cart.length === 0) {
        cartItems.textContent = "Your bag is empty.";
    } else {
        cartItems.innerHTML = cart.map(item => {
            const product = products.find(p => p.id === item.id);

            if (!product) return "";

            total += product.price * item.quantity;

            return `
                <div class="cart-item">
                    <img src="${product.image}" alt="${product.name}">
                    <div class="cart-item-info">
                        <h4>${product.name}</h4>
                        <p>${formatPrice(product.price)}</p>
                        <div class="quantity-controls">
                            <button data-minus="${product.id}">−</button>
                            <span>${item.quantity}</span>
                            <button data-plus="${product.id}">+</button>
                        </div>
                    </div>
                    <button class="remove-btn" data-remove="${product.id}">
                        Remove
                    </button>
                </div>
            `;
        }).join("");
    }

    document.getElementById("cartTotal").textContent =
        formatPrice(total);
}

document.getElementById("cartItems").addEventListener("click", event => {
    const minus = event.target.closest("[data-minus]");
    const plus = event.target.closest("[data-plus]");
    const remove = event.target.closest("[data-remove]");

    if (minus) updateQuantity(Number(minus.dataset.minus), -1);
    if (plus) updateQuantity(Number(plus.dataset.plus), 1);
    if (remove) removeFromCart(Number(remove.dataset.remove));
});

// Wishlist
function toggleWishlist(id) {
    if (wishlist.includes(id)) {
        wishlist = wishlist.filter(item => item !== id);
    } else {
        wishlist.push(id);
    }

    saveData();
    document.getElementById("wishlistCount").textContent = wishlist.length;
    applyFilters();
}

document.getElementById("wishlistBtn").addEventListener("click", () => {
    selectedCategory = "All";
    searchInput.value = "";

    document.querySelectorAll(".category-card").forEach(card => {
        card.classList.toggle(
            "active",
            card.dataset.category === "All"
        );
    });

    displayProducts(products.filter(product => wishlist.includes(product.id)));

    document.getElementById("products").scrollIntoView({
        behavior: "smooth"
    });
});

// Cart drawer
const cartDrawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");

function openCart() {
    cartDrawer.classList.add("open");
    overlay.classList.add("open");
}

function closeCart() {
    cartDrawer.classList.remove("open");
    overlay.classList.remove("open");
}

document.getElementById("cartBtn").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);

// Demo checkout
document.getElementById("checkoutBtn").addEventListener("click", () => {
    if (cart.length === 0) {
        alert("Your shopping bag is empty!");
        return;
    }

    alert("Great! Your demo checkout is ready for the next development phase.");
});

// Initial render
displayProducts();
updateCart();
document.getElementById("wishlistCount").textContent = wishlist.length;
