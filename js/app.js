
let products = [];
let cart = {};

const productsContainer = document.getElementById("products");
const categoriesContainer = document.getElementById("categories");

// Загружаем настоящий каталог Larena Café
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

        productsContainer.innerHTML = `
            <p class="product-description">
                Не удалось загрузить меню. Обновите страницу.
            </p>
        `;
    }
}

// Создаём категории автоматически
function renderCategories() {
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
    const filtered = category === "all"
        ? products
        : products.filter(product => product.category === category);

    if (!filtered.length) {
        productsContainer.innerHTML = `
            <p class="product-description">В этой категории пока нет товаров.</p>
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
categoriesContainer.addEventListener("click", event => {
    const button = event.target.closest(".category");
    if (!button) return;

    document.querySelectorAll(".category").forEach(item => {
        item.classList.remove("active");
    });

    button.classList.add("active");
    renderProducts(button.dataset.category);
});

// Добавление товара в корзину
function addToCart(id) {
    cart[id] = (cart[id] || 0) + 1;
    updateCart();

    if (window.Telegram?.WebApp?.HapticFeedback) {
        window.Telegram.WebApp.HapticFeedback.impactOccurred("light");
    }
}

// Обновление корзины
function updateCart() {
    const count = Object.values(cart).reduce((a, b) => a + b, 0);

    const total = Object.entries(cart).reduce((sum, [id, quantity]) => {
        const product = products.find(p => p.id === id);
        return sum + (product ? product.price * quantity : 0);
    }, 0);

    document.getElementById("cart-count").textContent = count;
    document.getElementById("cart-total").textContent =
        total.toLocaleString("ru-RU") + " ₽";

    document.getElementById("cart-items-text").textContent =
        count + " товаров";

    document.getElementById("cart-bar").classList.toggle(
        "visible",
        count > 0
    );
}

// Прокрутка к меню
function scrollToMenu() {
    document.getElementById("menu").scrollIntoView({
        behavior: "smooth"
    });
}

// Главная
function showHome() {
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// Открытие корзины
function showCart() {
    const count = Object.values(cart).reduce((a, b) => a + b, 0);

    if (count === 0) {
        alert("Корзина пока пустая");
        return;
    }

    const order = Object.entries(cart).map(([id, quantity]) => {
        const product = products.find(p => p.id === id);

        if (!product) return "";

        return `${product.name} × ${quantity} — ${
            (product.price * quantity).toLocaleString("ru-RU")
        } ₽`;
    }).filter(Boolean);

    const total = Object.entries(cart).reduce((sum, [id, quantity]) => {
        const product = products.find(p => p.id === id);
        return sum + (product ? product.price * quantity : 0);
    }, 0);

    alert(
        "ВАШ ЗАКАЗ\n\n" +
        order.join("\n") +
        "\n\nИтого: " + total.toLocaleString("ru-RU") + " ₽"
    );
}

// Профиль
function showProfile() {
    alert("Личный кабинет Larena Café появится в следующем этапе.");
}

// Запуск
loadProducts();
