// UNFOLD - interactive features
// 1. Mobile menu   2. Product list + category filter   3. Shopping cart
// 4. Contact form validation   5. Back-to-top button

// ---------- Helpers ----------
const peso = (n) => "₱" + n.toLocaleString("en-PH");

// ---------- 1. Mobile menu ----------
const menuToggle = document.getElementById("menu-toggle");
const navList = document.getElementById("nav-list");

menuToggle.addEventListener("click", () => {
    const isOpen = navList.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", isOpen);
});

// Close the menu after tapping a link
navList.addEventListener("click", (e) => {
    if (e.target.tagName === "A") {
        navList.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
    }
});

// ---------- 2. Products ----------
// Sample products. Replace names, prices and colors with your real items.
// "image" is the photo file inside the images folder. If the file is missing,
// the card shows the colored "color" block instead.
const products = [
    { id: 1, image: "images/knit-top.jpg", name: "Cropped Knit Top",      category: "tops",    price: 299,  color: "#F5E8E8", desc: "Soft, stretchy and easy to style.", isNew: true },
    { id: 2, image: "images/satin-cami.jpg", name: "Satin Cami Top",        category: "tops",    price: 299,  color: "#D7E4D1", desc: "Smooth satin with adjustable straps.", isNew: false },
    { id: 3, image: "images/floral-midi.jpg", name: "Floral Midi Dress",     category: "dresses", price: 599,  color: "#F2C9C9", desc: "Light fabric for everyday outings.", isNew: true },
    { id: 4, image: "images/sage-wrap.jpg", name: "Sage Wrap Dress",       category: "dresses", price: 699,  color: "#C3D2BC", desc: "A flattering wrap fit in sage green.", isNew: false },
    { id: 5, image: "images/trousers.jpg", name: "High-Waist Trousers",   category: "bottoms", price: 399,  color: "#E8DCC8", desc: "Comfortable wide-leg cut.", isNew: false },
    { id: 6, image: "images/pleated-skirt.jpg", name: "Pleated Mini Skirt",    category: "bottoms", price: 249,  color: "#F5E8E8", desc: "Pleats that move with you.", isNew: true },
    { id: 7, image: "images/linen-set.jpg", name: "Linen Co-ord Set",      category: "sets",    price: 899, color: "#D7E4D1", desc: "Matching top and pants in breathable linen.", isNew: false },
    { id: 8, image: "images/lounge-set.jpg", name: "Ribbed Lounge Set",     category: "sets",    price: 859, color: "#F2C9C9", desc: "Cozy matching set for home or errands.", isNew: true }
];

const sizes = ["s", "m", "l", "xl"];
const grid = document.getElementById("product-grid");
const shopStatus = document.getElementById("shop-status");
const filterBar = document.getElementById("filter-bar");

function showProducts(category) {
    const list = products.filter((p) => {
        if (category === "all") return true;
        if (category === "new") return p.isNew;
        return p.category === category;
    });

    grid.innerHTML = list.map((p) => `
        <article class="product">
            <div class="product-swatch" style="background-color:${p.color}">
                <img src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.remove()">
                ${p.isNew ? '<span class="product-tag">New</span>' : ""}
            </div>
            <div class="product-body">
                <h3>${p.name}</h3>
                <p>${p.desc}</p>
                <span class="product-price">${peso(p.price)}</span>
                <label for="size-${p.id}" class="visually-label">Size</label>
                <select id="size-${p.id}">
                    ${sizes.map((s) => `<option value="${s}">${s}</option>`).join("")}
                </select>
                <button class="btn add-btn" data-id="${p.id}">Add to Cart</button>
            </div>
        </article>
    `).join("");

    shopStatus.textContent = `Showing ${list.length} item${list.length === 1 ? "" : "s"}.`;
}

filterBar.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;
    filterBar.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    showProducts(btn.dataset.category);
});

// ---------- 3. Shopping cart ----------
let cart = [];
try {
    cart = JSON.parse(localStorage.getItem("unfoldCart")) || [];
} catch (err) {
    cart = [];
}

const drawer = document.getElementById("cart-drawer");
const overlay = document.getElementById("overlay");
const cartItems = document.getElementById("cart-items");
const cartTotal = document.getElementById("cart-total");
const cartCount = document.getElementById("cart-count");
const checkoutMsg = document.getElementById("checkout-msg");

function saveCart() {
    localStorage.setItem("unfoldCart", JSON.stringify(cart));
}

function openCart() {
    drawer.classList.add("open");
    overlay.classList.add("show");
    drawer.setAttribute("aria-hidden", "false");
}

function closeCart() {
    drawer.classList.remove("open");
    overlay.classList.remove("show");
    drawer.setAttribute("aria-hidden", "true");
}

function renderCart() {
    let total = 0;
    let count = 0;

    if (cart.length === 0) {
        cartItems.innerHTML = "<p>Your cart is empty. Add something you love from the shop.</p>";
    } else {
        cartItems.innerHTML = cart.map((item, index) => {
            total += item.price * item.qty;
            count += item.qty;
            return `
                <div class="cart-item">
                    <div class="cart-item-top">
                        <span>${item.name}<small>Size ${item.size}</small></span>
                        <span>${peso(item.price * item.qty)}</span>
                    </div>
                    <div class="qty">
                        <button data-action="minus" data-index="${index}" aria-label="Decrease quantity">-</button>
                        <span>${item.qty}</span>
                        <button data-action="plus" data-index="${index}" aria-label="Increase quantity">+</button>
                        <button class="remove-btn" data-action="remove" data-index="${index}">Remove</button>
                    </div>
                </div>`;
        }).join("");
    }

    cartTotal.textContent = peso(total);
    cartCount.textContent = count;
    saveCart();
}

function addToCart(id, size) {
    const product = products.find((p) => p.id === id);
    const existing = cart.find((item) => item.id === id && item.size === size);
    if (existing) {
        existing.qty++;
    } else {
        cart.push({ id: product.id, name: product.name, price: product.price, size: size, qty: 1 });
    }
    checkoutMsg.textContent = "";
    renderCart();
}

// "Add to Cart" buttons (event delegation: one listener for all cards)
grid.addEventListener("click", (e) => {
    const btn = e.target.closest(".add-btn");
    if (!btn) return;
    const id = Number(btn.dataset.id);
    const size = document.getElementById("size-" + id).value;
    addToCart(id, size);
    openCart();
});

// Quantity buttons inside the cart
cartItems.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const index = Number(btn.dataset.index);
    const action = btn.dataset.action;

    if (action === "plus") cart[index].qty++;
    if (action === "minus") cart[index].qty--;
    if (action === "remove" || cart[index].qty <= 0) cart.splice(index, 1);
    renderCart();
});

document.getElementById("cart-toggle").addEventListener("click", (e) => {
    e.preventDefault();
    openCart();
});
document.getElementById("cart-close").addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeCart();
});

document.getElementById("clear-btn").addEventListener("click", () => {
    cart = [];
    checkoutMsg.textContent = "";
    renderCart();
});

//-- The new one --
document.getElementById("checkout-btn").addEventListener("click", () => {
    if (cart.length === 0) {
        checkoutMsg.textContent = "Your cart is empty.";
        return;
    }
    const user = getUser();
    if (!user) {
        closeCart();
        openAccount("Please log in or sign up to checkout.");
        return;
    }
    user.orders.push({
        date: new Date().toLocaleDateString("en-PH"),
        total: cart.reduce((sum, i) => sum + i.price * i.qty, 0),
        items: cart.map((i) => `${i.qty}x ${i.name} (${i.size})`).join(", ")
    });
    saveUser(user);
    cart = [];
    renderCart();
    checkoutMsg.textContent = "Thank you! Your order has been placed.";
});


// ---------- 4. Contact form ----------
const form = document.getElementById("contact-form");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const messageInput = document.getElementById("message");
const charCount = document.getElementById("char-count");
const success = document.getElementById("form-success");

function setError(input, errorId, text) {
    document.getElementById(errorId).textContent = text;
    input.classList.toggle("invalid", text !== "");
    return text === "";
}

// Live character counter
messageInput.addEventListener("input", () => {
    charCount.textContent = `${messageInput.value.length} / 300`;
});

form.addEventListener("submit", (e) => {
    e.preventDefault();
    success.textContent = "";

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const message = messageInput.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const okName = setError(nameInput, "name-error", name.length < 2 ? "Please enter your name." : "");
    const okEmail = setError(emailInput, "email-error", emailPattern.test(email) ? "" : "Please enter a valid email, like name@example.com.");
    const okMessage = setError(messageInput, "message-error", message.length < 10 ? "Your message should be at least 10 characters." : "");

    if (okName && okEmail && okMessage) {
        success.textContent = `Thanks, ${name}! We got your message and will reply soon.`;
        form.reset();
        charCount.textContent = "0 / 300";
    }
});

// ---------- 5. Back-to-top button ----------
const toTop = document.getElementById("to-top");

window.addEventListener("scroll", () => {
    toTop.classList.toggle("show", window.scrollY > 400);
});
toTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
});

// ---------- 7. My Account (demo: saved in this browser only) ----------
const accountModal = document.getElementById("account-modal");
const authView = document.getElementById("auth-view");
const profileView = document.getElementById("profile-view");
const loginForm = document.getElementById("login-form");
const signupForm = document.getElementById("signup-form");
const accountLink = document.getElementById("account-toggle");
let currentEmail = localStorage.getItem("unfoldCurrent");

function getUsers() {
    try {
        return JSON.parse(localStorage.getItem("unfoldUsers")) || [];
    } catch (err) {
        return [];
    }
}

function getUser() {
    return getUsers().find((u) => u.email === currentEmail);
}

function saveUser(user) {
    const users = getUsers();
    const index = users.findIndex((u) => u.email === user.email);
    if (index === -1) users.push(user);
    else users[index] = user;
    localStorage.setItem("unfoldUsers", JSON.stringify(users));
}

function showAccountView() {
    const user = getUser();
    if (user) {
        authView.hidden = true;
        profileView.hidden = false;
        document.getElementById("profile-name").textContent = user.name;
        document.getElementById("profile-email").textContent = user.email;
        const list = document.getElementById("order-list");
        if (user.orders.length === 0) {
            list.innerHTML = "<p>No orders yet.</p>";
        } else {
            list.innerHTML = [...user.orders].reverse().map((o) => `
                <div class="order">
                    <strong>${o.date}</strong> - ${peso(o.total)}<br>
                    <small>${o.items}</small>
                </div>`).join("");
        }
        accountLink.textContent = "Hi, " + user.name.split(" ")[0];
    } else {
        authView.hidden = false;
        profileView.hidden = true;
        accountLink.textContent = "My Account";
    }
}

function openAccount(note) {
    showAccountView();
    document.getElementById("auth-note").textContent = note || "";
    accountModal.classList.add("open");
    accountModal.setAttribute("aria-hidden", "false");
}

function closeAccount() {
    accountModal.classList.remove("open");
    accountModal.setAttribute("aria-hidden", "true");
}

accountLink.addEventListener("click", (e) => {
    e.preventDefault();
    openAccount();
});
document.getElementById("account-close").addEventListener("click", closeAccount);
accountModal.addEventListener("click", (e) => {
    if (e.target === accountModal) closeAccount();   // click outside the box
});
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAccount();
});

// Log In / Sign Up tabs
document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
        document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        const isLogin = tab.dataset.tab === "login";
        loginForm.hidden = !isLogin;
        signupForm.hidden = isLogin;
    });
});

// Sign up
signupForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("signup-name").value.trim();
    const email = document.getElementById("signup-email").value.trim().toLowerCase();
    const password = document.getElementById("signup-password").value;
    const confirm = document.getElementById("signup-confirm").value;
    const error = document.getElementById("signup-error");
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (name.length < 2) { error.textContent = "Please enter your name."; return; }
    if (!emailPattern.test(email)) { error.textContent = "Please enter a valid email."; return; }
    if (password.length < 6) { error.textContent = "Password must be at least 6 characters."; return; }
    if (password !== confirm) { error.textContent = "Passwords do not match."; return; }
    if (getUsers().some((u) => u.email === email)) { error.textContent = "That email already has an account."; return; }

    saveUser({ name: name, email: email, password: password, orders: [] });
    currentEmail = email;
    localStorage.setItem("unfoldCurrent", email);
    signupForm.reset();
    error.textContent = "";
    showAccountView();
});

// Log in
loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("login-email").value.trim().toLowerCase();
    const password = document.getElementById("login-password").value;
    const error = document.getElementById("login-error");
    const user = getUsers().find((u) => u.email === email && u.password === password);

    if (!user) {
        error.textContent = "Wrong email or password.";
        return;
    }
    currentEmail = email;
    localStorage.setItem("unfoldCurrent", email);
    loginForm.reset();
    error.textContent = "";
    showAccountView();
});

// Log out
document.getElementById("logout-btn").addEventListener("click", () => {
    currentEmail = null;
    localStorage.removeItem("unfoldCurrent");
    showAccountView();
});

// ---------- Start ----------
showProducts("all");
renderCart();