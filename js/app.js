

let products = [];
let cart = {};

const productsContainer = document.getElementById("products");
const categoriesContainer = document.getElementById("categories");
const cartOverlay = document.getElementById("cart-overlay");
const cartProductsContainer = document.getElementById("cart-products");

// Загружаем каталог Larena Café
async function loadProducts() {
    try {
        const response = await fetch("./data/menu.json");

        if (!response.ok) {
            throw new Error("Не удалось загрузить каталог");
        }

        const data = await response.json();

        products = (data.products || []).map(product => ({
            ...product,
            id: String(product.id),
            price: Number(product.price) || 0,
            category: product.category || "Без категории",
            image: product.image || "",
            description: product.description || "",
            weight: product.weight || ""
        }));

        renderCategories();
        renderProducts();
        updateCart();

        console.log("Каталог загружен:", products.length, "товаров");

    } catch (error) {
        console.error("Ошибка загрузки каталога:", error);

        if (productsContainer) {
            productsContainer.innerHTML = `
                <p class="product-description">
                    Не удалось загрузить меню. Обновите страницу.
                </p>
            `;
        }
    }
}

// Создаём категории
function renderCategories() {
    if (!categoriesContainer) return;

    const categories = [
        "Все",
        ...new Set(products.map(product => product.category))
    ];

    categoriesContainer.innerHTML = categories.map((category, index) => `
        <button
            class="category ${index === 0 ? "active" : ""}"
            data-category="${index === 0 ? "all" : escapeHTML(category)}">
            ${index === 0 ? "Все" : escapeHTML(category)}
        </button>
    `).join("");
}

// Защита текста от HTML-разметки
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// Показываем товары
function renderProducts(category = "all") {
    if (!productsContainer) return;

    const filtered = category === "all"
        ? products
        : products.filter(product => product.category === category);

    if (!filtered.length) {
        productsContainer.innerHTML = `
            <p class="product-description">
                В этой категории пока нет товаров.
            </p>
        `;
        return;
    }

    productsContainer.innerHTML = filtered.map(product => `
        <article class="product-card">
            <img
                class="product-image"
                src="${escapeHTML(product.image)}"
                alt="${escapeHTML(product.name)}"
                loading="lazy"
                onerror="this.style.background='#E8E0D0'; this.removeAttribute('src')">

            <div class="product-info">
                <h3>${escapeHTML(product.name)}</h3>

                <p class="product-description">
                    ${escapeHTML(product.description)}
                    ${product.weight ? ` · ${escapeHTML(product.weight)}` : ""}
                </p>

                <div class="product-bottom">
                    <span class="product-price">
                        ${product.price.toLocaleString("ru-RU")} ₽
                    </span>

                    <button
                        class="add-button"
                        onclick="addToCart('${product.id}')">
                        +
                    </button>
                </div>
            </div>
        </article>
    `).join("");
}

// Переключение категорий
if (categoriesContainer) {
    categoriesContainer.addEventListener("click", event => {
        const button = event.target.closest(".category");
        if (!button) return;

        document.querySelectorAll(".category").forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");
        renderProducts(button.dataset.category);
    });
}

// Добавление товара
function addToCart(id) {
    cart[id] = (cart[id] || 0) + 1;
    updateCart();

    if (window.Telegram?.WebApp?.HapticFeedback) {
        window.Telegram.WebApp.HapticFeedback.impactOccurred("light");
    }
}

// Изменение количества
function changeQuantity(id, change) {
    if (!cart[id]) return;

    cart[id] += change;

    if (cart[id] <= 0) {
        delete cart[id];
    }

    updateCart();
}

// Удаление товара
function removeFromCart(id) {
    delete cart[id];
    updateCart();
}

// Очистка корзины
function clearCart() {
    cart = {};
    updateCart();
}

// Общая сумма
function getCartTotal() {
    return Object.entries(cart).reduce((sum, [id, quantity]) => {
        const product = products.find(p => p.id === id);
        return sum + (product ? product.price * quantity : 0);
    }, 0);
}

// Количество товаров
function getCartCount() {
    return Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
}

// Обновление корзины
function updateCart() {
    const count = getCartCount();
    const total = getCartTotal();

    const cartCount = document.getElementById("cart-count");
    const cartTotal = document.getElementById("cart-total");
    const cartItemsText = document.getElementById("cart-items-text");
    const cartBar = document.getElementById("cart-bar");

    if (cartCount) cartCount.textContent = count;

    if (cartTotal) {
        cartTotal.textContent = total.toLocaleString("ru-RU") + " ₽";
    }

    if (cartItemsText) {
        cartItemsText.textContent = count + " товаров";
    }

    if (cartBar) {
        cartBar.classList.toggle("visible", count > 0);
    }

    renderCart();
}

// Отрисовка корзины
function renderCart() {
    if (!cartProductsContainer) return;

    const entries = Object.entries(cart);

    if (entries.length === 0) {
        cartProductsContainer.innerHTML = `
            <div class="cart-empty">
                <div class="cart-empty-icon">🛍️</div>
                <h3>Корзина пока пуста</h3>
                <p>Добавьте что-нибудь вкусное из нашего меню</p>
            </div>
        `;
    } else {
        cartProductsContainer.innerHTML = entries.map(([id, quantity]) => {
            const product = products.find(p => p.id === id);

            if (!product) return "";

            return `
                <article class="cart-item">
                    <img
                        class="cart-item-image"
                        src="${escapeHTML(product.image)}"
                        alt="${escapeHTML(product.name)}"
                        onerror="this.style.background='#E8E0D0'; this.removeAttribute('src')">

                    <div class="cart-item-info">
                        <h3>${escapeHTML(product.name)}</h3>

                        <div class="cart-item-price">
                            ${(product.price * quantity).toLocaleString("ru-RU")} ₽
                        </div>

                        <div class="cart-item-controls">
                            <button
                                class="quantity-button"
                                onclick="changeQuantity('${id}', -1)">
                                −
                            </button>

                            <span>${quantity}</span>

                            <button
                                class="quantity-button"
                                onclick="changeQuantity('${id}', 1)">
                                +
                            </button>
                        </div>
                    </div>

                    <button
                        class="remove-cart-item"
                        onclick="removeFromCart('${id}')"
                        aria-label="Удалить товар">
                        ×
                    </button>
                </article>
            `;
        }).join("");
    }

    const pageTotal = document.getElementById("cart-page-total");

    if (pageTotal) {
        pageTotal.textContent =
            getCartTotal().toLocaleString("ru-RU") + " ₽";
    }
}

// Открытие корзины
function showCart() {
    if (getCartCount() === 0) {
        alert("Корзина пока пуста");
        return;
    }

    if (!cartOverlay) {
        console.error("Не найден элемент cart-overlay");
        return;
    }

    renderCart();
    cartOverlay.classList.add("active");

    // Блокируем прокрутку фоновой страницы
    document.body.classList.add("cart-open");

    if (window.Telegram?.WebApp?.HapticFeedback) {
        window.Telegram.WebApp.HapticFeedback.impactOccurred("light");
    }
}

// Закрытие корзины
function closeCart() {
    if (cartOverlay) {
        cartOverlay.classList.remove("active");
    }

    // Возвращаем прокрутку страницы
    document.body.classList.remove("cart-open");
}

// Закрытие по нажатию на затемнённый фон
if (cartOverlay) {
    cartOverlay.addEventListener("click", event => {
        if (event.target === cartOverlay) {
            closeCart();
        }
    });
}

// Прокрутка к меню
function scrollToMenu() {
    closeCart();

    const menu = document.getElementById("menu");

    if (menu) {
        menu.scrollIntoView({
            behavior: "smooth"
        });
    }
}

// Главная
function showHome() {
    closeCart();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// Оформление заказа
function checkout() {
    if (getCartCount() === 0) {
        alert("Добавьте товары в корзину");
        return;
    }

    alert(
        "Корзина готова! Следующим этапом подключим оформление и отправку заказа в кафе."
    );
}

// Профиль
function showProfile() {
    alert("Личный кабинет Larena Café появится в следующем этапе.");
}

// Запуск
loadProducts();

