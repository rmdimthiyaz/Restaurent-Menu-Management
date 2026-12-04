// ==========================================
// MENUPRO - RESTAURANT MENU MANAGEMENT SYSTEM
// ==========================================

// ---------- CONSTANTS ----------

const DIET_TAGS = [
    "Vegetarian",
    "Non-Vegetarian",
    "Vegan",
    "Gluten-Free",
    "Dairy-Free",
    "Spicy",
    "Chef's Special"
];

const DEFAULT_CATEGORIES = [
    { id: "cat1", name: "Appetizers", emoji: "🥗" },
    { id: "cat2", name: "Soups & Salads", emoji: "🍲" },
    { id: "cat3", name: "Main Course", emoji: "🍛" },
    { id: "cat4", name: "Pizzas", emoji: "🍕" },
    { id: "cat5", name: "Burgers", emoji: "🍔" },
    { id: "cat6", name: "Desserts", emoji: "🍰" },
    { id: "cat7", name: "Beverages", emoji: "🥤" },
    { id: "cat8", name: "Specials", emoji: "⭐" }
];

const DEFAULT_ITEMS = [
    {
        id: "item1",
        name: "Paneer Butter Masala",
        category: "Main Course",
        price: 220,
        discount: 0,
        stock: 20,
        status: "Available",
        image: "",
        description: "Rich creamy paneer curry with Indian spices.",
        tags: ["Vegetarian", "Chef's Special"],
        popular: true
    },
    {
        id: "item2",
        name: "Chicken Biriyani",
        category: "Main Course",
        price: 180,
        discount: 5,
        stock: 15,
        status: "Available",
        image: "",
        description: "Aromatic rice with flavorful chicken and spices.",
        tags: ["Non-Vegetarian", "Spicy"],
        popular: true
    },
    {
        id: "item3",
        name: "Veg Pizza",
        category: "Pizzas",
        price: 250,
        discount: 0,
        stock: 8,
        status: "Available",
        image: "",
        description: "Fresh vegetables, cheese and pizza sauce.",
        tags: ["Vegetarian"],
        popular: true
    },
    {
        id: "item4",
        name: "Classic Burger",
        category: "Burgers",
        price: 150,
        discount: 10,
        stock: 4,
        status: "Limited Stock",
        image: "",
        description: "Classic burger with fresh vegetables.",
        tags: ["Vegetarian"],
        popular: true
    },
    {
        id: "item5",
        name: "Tomato Soup",
        category: "Soups & Salads",
        price: 100,
        discount: 0,
        stock: 18,
        status: "Available",
        image: "",
        description: "Fresh tomato soup served hot.",
        tags: ["Vegetarian", "Vegan", "Gluten-Free"],
        popular: false
    },
    {
        id: "item6",
        name: "French Fries",
        category: "Appetizers",
        price: 90,
        discount: 0,
        stock: 3,
        status: "Limited Stock",
        image: "",
        description: "Crispy golden potato fries.",
        tags: ["Vegetarian", "Vegan", "Gluten-Free"],
        popular: false
    },
    {
        id: "item7",
        name: "Chocolate Brownie",
        category: "Desserts",
        price: 120,
        discount: 0,
        stock: 12,
        status: "Available",
        image: "",
        description: "Rich chocolate brownie.",
        tags: ["Vegetarian"],
        popular: true
    },
    {
        id: "item8",
        name: "Fresh Lime Juice",
        category: "Beverages",
        price: 60,
        discount: 0,
        stock: 25,
        status: "Available",
        image: "",
        description: "Refreshing fresh lime drink.",
        tags: ["Vegan", "Gluten-Free", "Dairy-Free"],
        popular: false
    }
];

// ---------- STORAGE ----------

function loadData(key, fallback) {
    try {
        const stored = localStorage.getItem(key);
        return stored ? JSON.parse(stored) : fallback;
    } catch (error) {
        return fallback;
    }
}

let categories = loadData("menuProCategories", DEFAULT_CATEGORIES);
let menuItems = loadData("menuProItems", DEFAULT_ITEMS);
let versions = loadData("menuProVersions", []);
let currentUser = loadData("menuProUser", {
    name: "Menu Admin",
    role: "Admin"
});

function saveData() {
    localStorage.setItem("menuProCategories", JSON.stringify(categories));
    localStorage.setItem("menuProItems", JSON.stringify(menuItems));
    localStorage.setItem("menuProVersions", JSON.stringify(versions));
    localStorage.setItem("menuProUser", JSON.stringify(currentUser));
}

// ---------- HELPERS ----------

function uid() {
    return "id_" + Date.now() + "_" + Math.floor(Math.random() * 1000);
}

function money(value) {
    return "₹" + Number(value || 0).toLocaleString("en-IN", {
        maximumFractionDigits: 2
    });
}

function finalPrice(item) {
    return Number(item.price) * (1 - Number(item.discount || 0) / 100);
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[char];
    });
}

function categoryEmoji(categoryName) {
    const category = categories.find(c => c.name === categoryName);
    return category ? category.emoji : "🍽️";
}

function getStatus(item) {
    if (Number(item.stock) <= 0) return "Out of Stock";
    if (Number(item.stock) <= 5) return "Limited Stock";
    return item.status === "Out of Stock" ? "Available" : item.status || "Available";
}

function statusClass(status) {
    if (status === "Available") return "available";
    if (status === "Limited Stock") return "limited";
    return "out";
}

function showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

function emptyState(message) {
    return `<div class="empty-state"><span>🍽️</span>${escapeHTML(message)}</div>`;
}

// ---------- NAVIGATION ----------

function showPage(pageName) {
    const page = document.getElementById("page-" + pageName);
    if (!page) return;

    document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
    page.classList.add("active");

    document.querySelectorAll(".nav-item[data-page]").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.page === pageName);
    });

    const titles = {
        dashboard: "Dashboard",
        categories: "Categories",
        items: "Menu Items",
        digital: "Digital Menu",
        pricing: "Pricing",
        inventory: "Inventory",
        analytics: "Analytics",
        reports: "Reports",
        versions: "Version History",
        login: "Login / Account"
    };

    document.getElementById("pageTitle").textContent = titles[pageName] || pageName;
    document.getElementById("sidebar").classList.remove("open");

    renderAll();
}

document.addEventListener("click", function (event) {
    const pageButton = event.target.closest("[data-page]");
    if (pageButton) {
        showPage(pageButton.dataset.page);
    }

    const closeButton = event.target.closest("[data-close]");
    if (closeButton) {
        closeModal(closeButton.dataset.close);
    }
});

// ---------- MODALS ----------

function openModal(id) {
    document.getElementById(id).classList.add("show");
}

function closeModal(id) {
    document.getElementById(id).classList.remove("show");
}

document.querySelectorAll(".modal-overlay").forEach(modal => {
    modal.addEventListener("click", function (event) {
        if (event.target === modal) {
            closeModal(modal.id);
        }
    });
});

// ---------- CATEGORY MANAGEMENT ----------

function renderCategories() {
    const container = document.getElementById("categoryCards");
    document.getElementById("categoryCountLabel").textContent =
        categories.length + " categories";

    if (categories.length === 0) {
        container.innerHTML = emptyState("No categories yet. Add your first category.");
        return;
    }

    container.innerHTML = categories.map(category => {
        const itemCount = menuItems.filter(
            item => item.category === category.name
        ).length;

        return `
        <div class="category-card">
            <div class="category-card-top">
                <div class="category-emoji">${escapeHTML(category.emoji)}</div>
                <span class="count-label">${itemCount} items</span>
            </div>
            <h3>${escapeHTML(category.name)}</h3>
            <p>Menu category</p>
            <div class="category-actions">
                <button class="small-btn" onclick="editCategory('${category.id}')">✎ Edit</button>
                <button class="small-btn delete-btn" onclick="deleteCategory('${category.id}')">✕ Delete</button>
            </div>
        </div>`;
    }).join("");
}

function openCategoryForm(category = null) {
    document.getElementById("categoryEditId").value = category?.id || "";
    document.getElementById("categoryName").value = category?.name || "";
    document.getElementById("categoryEmoji").value = category?.emoji || "🍽️";

    document.getElementById("categoryModalTitle").textContent =
        category ? "Edit Category" : "Add Category";

    openModal("categoryModal");
}

function editCategory(id) {
    const category = categories.find(c => c.id === id);
    if (category) openCategoryForm(category);
}

function deleteCategory(id) {
    const category = categories.find(c => c.id === id);
    if (!category) return;

    const used = menuItems.some(item => item.category === category.name);

    if (used) {
        alert("This category contains menu items. Move or delete those items before deleting the category.");
        return;
    }

    if (!confirm(`Delete category "${category.name}"?`)) return;

    categories = categories.filter(c => c.id !== id);
    saveData();
    renderAll();
    showToast("Category deleted successfully");
}

document.getElementById("addCategoryBtn").addEventListener("click", () => {
    openCategoryForm();
});

document.getElementById("categoryForm").addEventListener("submit", function (event) {
    event.preventDefault();

    const id = document.getElementById("categoryEditId").value;
    const name = document.getElementById("categoryName").value.trim();
    const emoji = document.getElementById("categoryEmoji").value.trim() || "🍽️";

    if (!name) return;

    const duplicate = categories.some(c =>
        c.name.toLowerCase() === name.toLowerCase() && c.id !== id
    );

    if (duplicate) {
        alert("This category already exists.");
        return;
    }

    if (id) {
        const oldCategory = categories.find(c => c.id === id);
        const oldName = oldCategory.name;

        oldCategory.name = name;
        oldCategory.emoji = emoji;

        // Update menu items when category name changes
        menuItems.forEach(item => {
            if (item.category === oldName) item.category = name;
        });
    } else {
        categories.push({ id: uid(), name, emoji });
    }

    saveData();
    closeModal("categoryModal");
    renderAll();
    showToast(id ? "Category updated" : "Category added");
});

// ---------- CATEGORY SELECTS ----------

function populateCategorySelects() {
    const options = categories.map(c =>
        `<option value="${escapeHTML(c.name)}">${escapeHTML(c.name)}</option>`
    ).join("");

    const itemSelect = document.getElementById("itemCategory");
    const previousValue = itemSelect.value;

    itemSelect.innerHTML = options || `<option value="">Create a category first</option>`;

    if (categories.some(c => c.name === previousValue)) {
        itemSelect.value = previousValue;
    }

    const filterSelect = document.getElementById("itemCategoryFilter");
    const digitalSelect = document.getElementById("digitalCategoryFilter");

    const oldFilter = filterSelect.value;
    const oldDigital = digitalSelect.value;

    filterSelect.innerHTML =
        `<option value="all">All Categories</option>` + options;

    digitalSelect.innerHTML =
        `<option value="all">All Categories</option>` + options;

    filterSelect.value = categories.some(c => c.name === oldFilter)
        ? oldFilter : "all";

    digitalSelect.value = categories.some(c => c.name === oldDigital)
        ? oldDigital : "all";
}

// ---------- DIETARY TAGS ----------

function renderDietTagOptions(selected = []) {
    document.getElementById("dietTagOptions").innerHTML =
        DIET_TAGS.map(tag => `
            <label class="tag-option">
                <input type="checkbox" name="dietTag" value="${escapeHTML(tag)}"
                ${selected.includes(tag) ? "checked" : ""}>
                ${escapeHTML(tag)}
            </label>
        `).join("");
}

// ---------- MENU ITEM CRUD ----------

function openItemForm(item = null) {
    populateCategorySelects();
    renderDietTagOptions(item?.tags || []);

    document.getElementById("itemEditId").value = item?.id || "";
    document.getElementById("itemName").value = item?.name || "";
    document.getElementById("itemCategory").value = item?.category || "";
    document.getElementById("itemPrice").value = item?.price ?? "";
    document.getElementById("itemDiscount").value = item?.discount ?? 0;
    document.getElementById("itemStock").value = item?.stock ?? 20;
    document.getElementById("itemStatus").value = item?.status || "Available";
    document.getElementById("itemImage").value = item?.image || "";
    document.getElementById("itemDescription").value = item?.description || "";

    document.getElementById("itemModalTitle").textContent =
        item ? "Edit Menu Item" : "Add Menu Item";

    openModal("itemModal");
}

function editItem(id) {
    const item = menuItems.find(i => i.id === id);
    if (item) openItemForm(item);
}

function deleteItem(id) {
    const item = menuItems.find(i => i.id === id);
    if (!item) return;

    if (!confirm(`Delete "${item.name}" from the menu?`)) return;

    menuItems = menuItems.filter(i => i.id !== id);
    saveData();
    renderAll();
    showToast("Menu item deleted");
}

document.getElementById("addItemBtn").addEventListener("click", () => {
    if (categories.length === 0) {
        alert("Please create a category first.");
        showPage("categories");
        return;
    }
    openItemForm();
});

document.getElementById("addItemBtn").addEventListener("click", () => {
    // Additional guard for empty category list
    if (!categories.length) return;
});

document.getElementById("itemForm").addEventListener("submit", function (event) {
    event.preventDefault();

    const id = document.getElementById("itemEditId").value;
    const name = document.getElementById("itemName").value.trim();
    const category = document.getElementById("itemCategory").value;
    const price = Number(document.getElementById("itemPrice").value);
    const discount = Number(document.getElementById("itemDiscount").value);
    const stock = Number(document.getElementById("itemStock").value);

    if (!name || !category || price < 0 || discount < 0 || discount > 100 || stock < 0) {
        alert("Please enter valid menu item details.");
        return;
    }

    const tags = Array.from(document.querySelectorAll('input[name="dietTag"]:checked'))
        .map(input => input.value);

    const itemData = {
        id: id || uid(),
        name,
        category,
        price,
        discount,
        stock,
        status: document.getElementById("itemStatus").value,
        image: document.getElementById("itemImage").value.trim(),
        description: document.getElementById("itemDescription").value.trim(),
        tags,
        popular: id ? (menuItems.find(i => i.id === id)?.popular || false) : false
    };

    if (id) {
        const index = menuItems.findIndex(i => i.id === id);
        if (index !== -1) menuItems[index] = itemData;
    } else {
        menuItems.unshift(itemData);
    }

    saveData();
    closeModal("itemModal");
    renderAll();
    showToast(id ? "Menu item updated" : "Menu item added");
});

// ---------- MENU TABLE ----------

function renderItemsTable() {
    const tbody = document.getElementById("itemsTable");
    const search = document.getElementById("itemSearch").value.toLowerCase();
    const catFilter = document.getElementById("itemCategoryFilter").value;
    const statusFilter = document.getElementById("itemStatusFilter").value;

    const filtered = menuItems.filter(item => {
        const matchesSearch = item.name.toLowerCase().includes(search) ||
            item.category.toLowerCase().includes(search);

        const matchesCategory = catFilter === "all" ||
            item.category === catFilter;

        const matchesStatus = statusFilter === "all" ||
            getStatus(item) === statusFilter;

        return matchesSearch && matchesCategory && matchesStatus;
    });

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6">${emptyState("No menu items found.")}</td></tr>`;
        return;
    }

    tbody.innerHTML = filtered.map(item => {
        const status = getStatus(item);

        return `
        <tr>
            <td>
                <div class="item-cell">
                    <div class="food-thumb">${renderFoodImage(item)}</div>
                    <div>
                        <strong>${escapeHTML(item.name)}</strong>
                        <small>${escapeHTML((item.tags || []).join(", "))}</small>
                    </div>
                </div>
            </td>
            <td><span class="category-tag">${escapeHTML(item.category)}</span></td>
            <td>
                ${item.discount > 0
                    ? `<span class="old-price">${money(item.price)}</span><span class="discount-price">${money(finalPrice(item))}</span>`
                    : `<strong>${money(item.price)}</strong>`}
            </td>
            <td>${Number(item.stock)}</td>
            <td><span class="status ${statusClass(status)}">${escapeHTML(status)}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="small-btn" onclick="editItem('${item.id}')">✎</button>
                    <button class="small-btn delete-btn" onclick="deleteItem('${item.id}')">✕</button>
                </div>
            </td>
        </tr>`;
    }).join("");
}

function renderFoodImage(item) {
    if (item.image) {
        return `<img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}" onerror="this.parentElement.textContent='🍽️'">`;
    }
    return categoryEmoji(item.category);
}

// ---------- DASHBOARD ----------

function renderDashboard() {
    document.getElementById("statItems").textContent = menuItems.length;
    document.getElementById("statCategories").textContent = categories.length;
    document.getElementById("statAvailable").textContent =
        menuItems.filter(i => getStatus(i) === "Available").length;
    document.getElementById("statLowStock").textContent =
        menuItems.filter(i => Number(i.stock) > 0 && Number(i.stock) <= 5).length;

    const popular = menuItems.filter(i => i.popular).slice(0, 5);
    const popularContainer = document.getElementById("popularItems");

    popularContainer.innerHTML = popular.length ? popular.map(item => `
        <div class="popular-row">
            <div class="food-thumb">${renderFoodImage(item)}</div>
            <div class="popular-info">
                <strong>${escapeHTML(item.name)}</strong>
                <small>${escapeHTML(item.category)}</small>
            </div>
            <div class="popular-price">${money(finalPrice(item))}</div>
        </div>
    `).join("") : emptyState("No popular items yet.");

    // Category overview
    const overview = document.getElementById("categoryOverview");

    overview.innerHTML = categories.map(category => {
        const count = menuItems.filter(i => i.category === category.name).length;
        const percent = menuItems.length ? (count / menuItems.length) * 100 : 0;

        return `
        <div class="category-overview-row">
            <div style="flex:1">
                <span>${category.emoji} ${escapeHTML(category.name)}</span>
                <div class="progress-track">
                    <div class="progress-fill" style="width:${percent}%"></div>
                </div>
            </div>
            <span>${count}</span>
        </div>`;
    }).join("") || emptyState("No categories added.");

    // Recent items
    const recent = menuItems.slice(0, 5);

    document.getElementById("recentItemsTable").innerHTML = recent.map(item => `
        <tr>
            <td>
                <div class="item-cell">
                    <div class="food-thumb">${renderFoodImage(item)}</div>
                    <strong>${escapeHTML(item.name)}</strong>
                </div>
            </td>
            <td>${escapeHTML(item.category)}</td>
            <td>${money(finalPrice(item))}</td>
            <td><span class="status ${statusClass(getStatus(item))}">${escapeHTML(getStatus(item))}</span></td>
        </tr>
    `).join("") || `<tr><td colspan="4">${emptyState("No menu items yet.")}</td></tr>`;
}

// ---------- DIGITAL MENU DISPLAY ----------

function renderDigitalMenu() {
    const search = document.getElementById("digitalSearch").value.toLowerCase();
    const filter = document.getElementById("digitalCategoryFilter").value;
    const container = document.getElementById("digitalMenu");

    const availableItems = menuItems.filter(item => getStatus(item) !== "Out of Stock");

    const matchingItems = availableItems.filter(item =>
        item.name.toLowerCase().includes(search) &&
        (filter === "all" || item.category === filter)
    );

    const usedCategories = categories.filter(category =>
        matchingItems.some(item => item.category === category.name)
    );

    if (matchingItems.length === 0) {
        container.innerHTML = emptyState("No menu items available.");
        return;
    }

    container.innerHTML = usedCategories.map(category => {
        const items = matchingItems.filter(item => item.category === category.name);

        return `
        <div class="digital-category">
            <h3>${category.emoji} ${escapeHTML(category.name)}</h3>
            ${items.map(item => `
                <div class="digital-food">
                    <div class="digital-food-image">${renderFoodImage(item)}</div>
                    <div class="digital-food-info">
                        <strong>${escapeHTML(item.name)}</strong>
                        <p>${escapeHTML(item.description || "Freshly prepared for you.")}</p>
                        <div class="diet-tags">
                            ${(item.tags || []).map(tag =>
                                `<span class="diet-tag">${escapeHTML(tag)}</span>`
                            ).join("")}
                        </div>
                        <div class="digital-price">
                            ${item.discount > 0
                                ? `<span class="old-price">${money(item.price)}</span> ${money(finalPrice(item))}`
                                : money(item.price)}
                        </div>
                    </div>
                </div>
            `).join("")}
        </div>`;
    }).join("");
}

// ---------- PRICING MANAGEMENT ----------

function renderPricing() {
    document.getElementById("pricingTable").innerHTML = menuItems.map(item => `
        <tr>
            <td><strong>${escapeHTML(item.name)}</strong></td>
            <td>${money(item.price)}</td>
            <td>
                <input type="number" class="stock-input"
                    min="0" max="100"
                    value="${Number(item.discount || 0)}"
                    id="discount_${item.id}">
            </td>
            <td><strong class="discount-price" id="final_${item.id}">${money(finalPrice(item))}</strong></td>
            <td><button class="small-btn" onclick="updateDiscount('${item.id}')">Save</button></td>
        </tr>
    `).join("") || `<tr><td colspan="5">${emptyState("No menu items available.")}</td></tr>`;
}

function updateDiscount(id) {
    const item = menuItems.find(i => i.id === id);
    const input = document.getElementById("discount_" + id);

    if (!item || !input) return;

    const discount = Number(input.value);

    if (discount < 0 || discount > 100) {
        alert("Discount must be between 0 and 100.");
        return;
    }

    item.discount = discount;
    saveData();
    renderAll();
    showToast("Discount updated successfully");
}

// ---------- INVENTORY ----------

function renderInventory() {
    const tracked = menuItems.length;
    const low = menuItems.filter(i => Number(i.stock) > 0 && Number(i.stock) <= 5).length;
    const out = menuItems.filter(i => Number(i.stock) <= 0).length;

    document.getElementById("inventoryTracked").textContent = tracked;
    document.getElementById("inventoryLow").textContent = low;
    document.getElementById("inventoryOut").textContent = out;

    document.getElementById("inventoryTable").innerHTML = menuItems.map(item => {
        let stockLabel = "In Stock";
        let stockClass = "available";

        if (Number(item.stock) <= 0) {
            stockLabel = "Out of Stock";
            stockClass = "out";
        } else if (Number(item.stock) <= 5) {
            stockLabel = "Low Stock";
            stockClass = "limited";
        }

        return `
        <tr>
            <td>
                <div class="item-cell">
                    <div class="food-thumb">${renderFoodImage(item)}</div>
                    <strong>${escapeHTML(item.name)}</strong>
                </div>
            </td>
            <td><strong>${Number(item.stock)}</strong></td>
            <td><span class="status ${stockClass}">${stockLabel}</span></td>
            <td>
                <input class="stock-input" type="number" min="0"
                    value="${Number(item.stock)}" id="stock_${item.id}">
                <button class="small-btn" onclick="updateStock('${item.id}')">Save</button>
            </td>
        </tr>`;
    }).join("") || `<tr><td colspan="4">${emptyState("No inventory items available.")}</td></tr>`;
}

function updateStock(id) {
    const item = menuItems.find(i => i.id === id);
    const input = document.getElementById("stock_" + id);

    if (!item || !input) return;

    const stock = Number(input.value);

    if (!Number.isInteger(stock) || stock < 0) {
        alert("Stock must be a valid non-negative number.");
        return;
    }

    item.stock = stock;
    if (stock <= 0) {
        item.status = "Out of Stock";
    } else if (stock <= 5) {
        item.status = "Limited Stock";
    } else {
        item.status = "Available";
    }

    saveData();
    renderAll();
    showToast("Stock updated successfully");
}

// ---------- ANALYTICS ----------

function renderAnalytics() {
    const total = menuItems.length;
    const avg = total
        ? menuItems.reduce((sum, item) => sum + finalPrice(item), 0) / total
        : 0;

    document.getElementById("analyticsItems").textContent = total;
    document.getElementById("analyticsAverage").textContent = money(avg);

    document.getElementById("analyticsVeg").textContent =
        menuItems.filter(i => (i.tags || []).includes("Vegetarian")).length;

    document.getElementById("analyticsNonVeg").textContent =
        menuItems.filter(i => (i.tags || []).includes("Non-Vegetarian")).length;

    const maxCount = Math.max(
        1,
        ...categories.map(c => menuItems.filter(i => i.category === c.name).length)
    );

    document.getElementById("analyticsCategories").innerHTML =
        categories.map(category => {
            const count = menuItems.filter(i => i.category === category.name).length;
            const percent = (count / maxCount) * 100;

            return `
            <div class="analytics-bar-row">
                <div class="analytics-bar-info">
                    <span>${category.emoji} ${escapeHTML(category.name)}</span>
                    <span>${count}</span>
                </div>
                <div class="analytics-bar-track">
                    <div class="analytics-bar-fill" style="width:${percent}%"></div>
                </div>
            </div>`;
        }).join("") || emptyState("No categories.");

    const dietCounts = DIET_TAGS.map(tag => ({
        tag,
        count: menuItems.filter(item => (item.tags || []).includes(tag)).length
    }));

    document.getElementById("dietAnalytics").innerHTML = dietCounts.map(d => `
        <div class="diet-row">
            <span>${escapeHTML(d.tag)}</span>
            <strong>${d.count}</strong>
        </div>
    `).join("");
}

// ---------- REPORTS ----------

function renderReports() {
    const totalValue = menuItems.reduce((sum, item) => sum + finalPrice(item), 0);

    document.getElementById("reportItems").textContent = menuItems.length;
    document.getElementById("reportValue").textContent = money(totalValue);
    document.getElementById("reportCategories").textContent = categories.length;
    document.getElementById("reportUnavailable").textContent =
        menuItems.filter(i => getStatus(i) === "Out of Stock").length;

    document.getElementById("reportTable").innerHTML = menuItems.map(item => `
        <tr>
            <td>${escapeHTML(item.name)}</td>
            <td>${escapeHTML(item.category)}</td>
            <td>${money(finalPrice(item))}</td>
            <td>${Number(item.stock)}</td>
            <td><span class="status ${statusClass(getStatus(item))}">${escapeHTML(getStatus(item))}</span></td>
        </tr>
    `).join("") || `<tr><td colspan="5">${emptyState("No report data available.")}</td></tr>`;
}

document.getElementById("exportReportBtn").addEventListener("click", function () {
    const headers = ["Name", "Category", "Base Price", "Discount", "Final Price", "Stock", "Status", "Dietary Tags"];

    const rows = menuItems.map(item => [
        item.name,
        item.category,
        item.price,
        item.discount || 0,
        finalPrice(item).toFixed(2),
        item.stock,
        getStatus(item),
        (item.tags || []).join(", ")
    ]);

    const csv = [headers, ...rows]
        .map(row => row.map(value =>
            `"${String(value).replace(/"/g, '""')}"`
        ).join(","))
        .join("\n");

    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const link = document.createElement("a");

    link.href = URL.createObjectURL(blob);
    link.download = "MenuPro_Report.csv";
    link.click();

    URL.revokeObjectURL(link.href);
    showToast("Report exported");
});

// ---------- VERSIONING ----------

function saveVersion() {
    const snapshot = {
        id: uid(),
        name: "Menu Version " + (versions.length + 1),
        date: new Date().toLocaleString(),
        items: JSON.parse(JSON.stringify(menuItems)),
        categories: JSON.parse(JSON.stringify(categories))
    };

    versions.unshift(snapshot);
    saveData();
    renderVersions();
    showToast("Menu version saved");
}

function renderVersions() {
    const container = document.getElementById("versionList");

    if (!versions.length) {
        container.innerHTML = emptyState("No saved versions yet. Save your current menu.");
        return;
    }

    container.innerHTML = versions.map(version => `
        <div class="version-card">
            <div>
                <h4>◷ ${escapeHTML(version.name)}</h4>
                <p>${escapeHTML(version.date)} · ${version.items.length} items · ${version.categories.length} categories</p>
            </div>
            <div class="action-buttons">
                <button class="small-btn" onclick="restoreVersion('${version.id}')">Restore</button>
                <button class="small-btn delete-btn" onclick="deleteVersion('${version.id}')">Delete</button>
            </div>
        </div>
    `).join("");
}

function restoreVersion(id) {
    const version = versions.find(v => v.id === id);
    if (!version) return;

    if (!confirm(`Restore "${version.name}"? This replaces your current menu and categories.`)) return;

    menuItems = JSON.parse(JSON.stringify(version.items));
    categories = JSON.parse(JSON.stringify(version.categories));

    saveData();
    renderAll();
    showToast("Version restored");
}

function deleteVersion(id) {
    if (!confirm("Delete this saved version?")) return;

    versions = versions.filter(v => v.id !== id);
    saveData();
    renderVersions();
    showToast("Version deleted");
}

document.getElementById("saveVersionBtn").addEventListener("click", saveVersion);

// ---------- LOGIN / REGISTER DEMO ----------

function renderProfile() {
    document.getElementById("profileName").textContent = currentUser.name;
    document.getElementById("profileRole").textContent = currentUser.role;
}

document.getElementById("loginForm").addEventListener("submit", function (event) {
    event.preventDefault();

    const name = document.getElementById("loginName").value.trim();
    const role = document.getElementById("loginRole").value;

    if (!name) return;

    currentUser = { name, role };
    saveData();
    renderProfile();
    showToast("Welcome, " + name + "!");
    showPage("dashboard");
});

document.getElementById("logoutBtn").addEventListener("click", function () {
    if (!confirm("Logout from this demo account?")) return;

    currentUser = { name: "Menu Admin", role: "Admin" };
    saveData();
    renderProfile();
    showToast("Logged out");
});

// ---------- SEARCH & FILTER EVENTS ----------

document.getElementById("itemSearch").addEventListener("input", renderItemsTable);
document.getElementById("itemCategoryFilter").addEventListener("change", renderItemsTable);
document.getElementById("itemStatusFilter").addEventListener("change", renderItemsTable);

document.getElementById("digitalSearch").addEventListener("input", renderDigitalMenu);
document.getElementById("digitalCategoryFilter").addEventListener("change", renderDigitalMenu);

// ---------- PRINT DIGITAL MENU ----------

document.getElementById("printMenuBtn").addEventListener("click", function () {
    showPage("digital");
    setTimeout(() => window.print(), 200);
});

// ---------- DARK MODE ----------

const savedTheme = localStorage.getItem("menuProTheme");

if (savedTheme === "dark") {
    document.body.classList.add("dark");
}

document.getElementById("themeToggle").addEventListener("click", function () {
    document.body.classList.toggle("dark");

    const theme = document.body.classList.contains("dark") ? "dark" : "light";
    localStorage.setItem("menuProTheme", theme);
});

// ---------- MOBILE SIDEBAR ----------

document.getElementById("mobileMenuBtn").addEventListener("click", function () {
    document.getElementById("sidebar").classList.toggle("open");
});

// ---------- DATE ----------

document.getElementById("currentDate").textContent =
    new Date().toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric"
    });

// ---------- RENDER ALL ----------

function renderAll() {
    populateCategorySelects();
    renderDashboard();
    renderCategories();
    renderItemsTable();
    renderDigitalMenu();
    renderPricing();
    renderInventory();
    renderAnalytics();
    renderReports();
    renderVersions();
    renderProfile();
}

// ---------- INITIALIZATION ----------

saveData();
renderAll();
showPage("dashboard");

console.log("MenuPro Restaurant Menu Management System loaded successfully!");