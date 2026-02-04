// Tea Time SPA - Menu, Cart, Billing, Reports (localStorage only)

const STORAGE_KEYS = {
  MENU: "teaShop_menuItems",
  SALES: "teaShop_sales",
};

let menuItems = [];
let cart = {};
let sales = [];

// ---------- Storage Helpers ----------
function loadFromStorage(key, defaultValue) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return defaultValue;
    return JSON.parse(raw);
  } catch (e) {
    console.error("Error reading storage", key, e);
    return defaultValue;
  }
}

function saveToStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error("Error writing storage", key, e);
  }
}

function formatCurrency(amount) {
  return "₹" + amount.toFixed(2);
}

function generateId() {
  return "id_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7);
}

// ---------- Seed Data ----------
function getSeedMenuItems() {
  return [
    {
      id: generateId(),
      name: "Tea",
      category: "Tea",
      price: 10,
      imageUrl:
        "https://images.pexels.com/photos/1417945/pexels-photo-1417945.jpeg?auto=compress&cs=tinysrgb&w=400",
      isAvailable: true,
    },
    {
      id: generateId(),
      name: "Masala Tea",
      category: "Tea",
      price: 15,
      imageUrl:
        "https://images.pexels.com/photos/1793032/pexels-photo-1793032.jpeg?auto=compress&cs=tinysrgb&w=400",
      isAvailable: true,
    },
    {
      id: generateId(),
      name: "Coffee",
      category: "Beverages",
      price: 20,
      imageUrl:
        "https://images.pexels.com/photos/374885/pexels-photo-374885.jpeg?auto=compress&cs=tinysrgb&w=400",
      isAvailable: true,
    },
    {
      id: generateId(),
      name: "Boost",
      category: "Beverages",
      price: 25,
      imageUrl:
        "https://images.pexels.com/photos/3028959/pexels-photo-3028959.jpeg?auto=compress&cs=tinysrgb&w=400",
      isAvailable: true,
    },
    {
      id: generateId(),
      name: "Vada",
      category: "Snacks",
      price: 12,
      imageUrl:
        "https://images.pexels.com/photos/5410414/pexels-photo-5410414.jpeg?auto=compress&cs=tinysrgb&w=400",
      isAvailable: true,
    },
    {
      id: generateId(),
      name: "Bonda",
      category: "Snacks",
      price: 12,
      imageUrl:
        "https://images.pexels.com/photos/3731474/pexels-photo-3731474.jpeg?auto=compress&cs=tinysrgb&w=400",
      isAvailable: true,
    },
    {
      id: generateId(),
      name: "Snacks Plate",
      category: "Snacks",
      price: 30,
      imageUrl:
        "https://images.pexels.com/photos/5908252/pexels-photo-5908252.jpeg?auto=compress&cs=tinysrgb&w=400",
      isAvailable: true,
    },
    {
      id: generateId(),
      name: "Cake Slice",
      category: "Bakery",
      price: 35,
      imageUrl:
        "https://images.pexels.com/photos/291528/pexels-photo-291528.jpeg?auto=compress&cs=tinysrgb&w=400",
      isAvailable: true,
    },
    {
      id: generateId(),
      name: "Biscuits",
      category: "Bakery",
      price: 8,
      imageUrl:
        "https://images.pexels.com/photos/890577/pexels-photo-890577.jpeg?auto=compress&cs=tinysrgb&w=400",
      isAvailable: true,
    },
  ];
}

function initData() {
  menuItems = loadFromStorage(STORAGE_KEYS.MENU, null);
  if (!Array.isArray(menuItems) || menuItems.length === 0) {
    menuItems = getSeedMenuItems();
    saveToStorage(STORAGE_KEYS.MENU, menuItems);
  }

  sales = loadFromStorage(STORAGE_KEYS.SALES, []);
  cart = {};
}

// ---------- Menu Rendering ----------
function getCategoriesFromMenu() {
  const set = new Set(menuItems.map((m) => m.category));
  return Array.from(set).sort();
}

let activeCategoryFilter = "All";

function renderCategoryFilters() {
  const container = document.getElementById("category-filters");
  if (!container) return;
  container.innerHTML = "";

  const categories = ["All", ...getCategoriesFromMenu()];
  categories.forEach((cat) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = cat;
    btn.className = "filter-chip" + (cat === activeCategoryFilter ? " active" : "");
    btn.addEventListener("click", () => {
      activeCategoryFilter = cat;
      renderCategoryFilters();
      renderMenuGrid();
    });
    container.appendChild(btn);
  });
}

function renderMenuGrid() {
  const grid = document.getElementById("menu-grid");
  if (!grid) return;
  grid.innerHTML = "";

  const items =
    activeCategoryFilter === "All"
      ? menuItems
      : menuItems.filter((m) => m.category === activeCategoryFilter);

  if (items.length === 0) {
    const empty = document.createElement("p");
    empty.textContent = "No items found in this category.";
    empty.style.color = "#777";
    grid.appendChild(empty);
    return;
  }

  items.forEach((item) => {
    const card = document.createElement("article");
    card.className = "menu-card";

    const img = document.createElement("img");
    img.src = item.imageUrl || "https://via.placeholder.com/300x200?text=Tea+Time";
    img.alt = item.name;
    img.onerror = () => {
      img.src = "https://via.placeholder.com/300x200?text=Tea+Time";
    };

    const body = document.createElement("div");
    body.className = "menu-card-body";

    const title = document.createElement("div");
    title.className = "menu-card-title";
    title.textContent = item.name;

    const price = document.createElement("div");
    price.className = "menu-card-price";
    price.textContent = formatCurrency(item.price);

    const footer = document.createElement("div");
    footer.className = "menu-card-footer";

    const badge = document.createElement("span");
    badge.className = "badge" + (item.isAvailable ? "" : " unavailable");
    badge.textContent = item.isAvailable ? item.category : "Unavailable";

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "btn primary small";
    addBtn.textContent = "Add";
    addBtn.disabled = !item.isAvailable;
    addBtn.addEventListener("click", () => addToCart(item.id));

    footer.appendChild(badge);
    footer.appendChild(addBtn);

    body.appendChild(title);
    body.appendChild(price);
    body.appendChild(footer);

    card.appendChild(img);
    card.appendChild(body);
    grid.appendChild(card);
  });
}

// ---------- Cart Logic ----------
function addToCart(itemId) {
  const item = menuItems.find((m) => m.id === itemId);
  if (!item || !item.isAvailable) return;

  if (!cart[itemId]) {
    cart[itemId] = { item, quantity: 0 };
  }
  cart[itemId].quantity += 1;
  renderCart();
}

function updateCartQuantity(itemId, delta) {
  const entry = cart[itemId];
  if (!entry) return;
  entry.quantity += delta;
  if (entry.quantity <= 0) {
    delete cart[itemId];
  }
  renderCart();
}

function removeFromCart(itemId) {
  delete cart[itemId];
  renderCart();
}

function clearCart() {
  cart = {};
  renderCart();
}

function getCartItemsArray() {
  return Object.values(cart);
}

function getCartTotal() {
  return getCartItemsArray().reduce((sum, entry) => sum + entry.item.price * entry.quantity, 0);
}

function renderCart() {
  const container = document.getElementById("cart-items");
  const totalEl = document.getElementById("cart-total");
  if (!container || !totalEl) return;

  container.innerHTML = "";
  const items = getCartItemsArray();

  if (items.length === 0) {
    const empty = document.createElement("div");
    empty.className = "cart-empty";
    empty.textContent = "Cart is empty. Click an item to add.";
    container.appendChild(empty);
  } else {
    items.forEach((entry) => {
      const row = document.createElement("div");
      row.className = "cart-item-row";

      const main = document.createElement("div");
      main.className = "cart-item-main";

      const name = document.createElement("div");
      name.className = "cart-item-name";
      name.textContent = entry.item.name;

      const price = document.createElement("div");
      price.className = "cart-item-price";
      price.textContent = formatCurrency(entry.item.price) + " each";

      main.appendChild(name);
      main.appendChild(price);

      const qty = document.createElement("div");
      qty.className = "cart-item-qty";

      const minusBtn = document.createElement("button");
      minusBtn.type = "button";
      minusBtn.textContent = "−";
      minusBtn.addEventListener("click", () => updateCartQuantity(entry.item.id, -1));

      const qtySpan = document.createElement("span");
      qtySpan.textContent = entry.quantity;

      const plusBtn = document.createElement("button");
      plusBtn.type = "button";
      plusBtn.textContent = "+";
      plusBtn.addEventListener("click", () => updateCartQuantity(entry.item.id, 1));

      qty.appendChild(minusBtn);
      qty.appendChild(qtySpan);
      qty.appendChild(plusBtn);

      const lineTotal = document.createElement("div");
      lineTotal.className = "cart-item-line-total";
      lineTotal.textContent = formatCurrency(entry.item.price * entry.quantity);

      const remove = document.createElement("div");
      remove.className = "cart-item-remove";
      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.textContent = "×";
      removeBtn.title = "Remove item";
      removeBtn.addEventListener("click", () => removeFromCart(entry.item.id));
      remove.appendChild(removeBtn);

      row.appendChild(main);
      row.appendChild(qty);
      row.appendChild(lineTotal);
      row.appendChild(remove);

      container.appendChild(row);
    });
  }

  totalEl.textContent = formatCurrency(getCartTotal());
}

// ---------- Billing & Modal ----------
function openPaymentModal() {
  const items = getCartItemsArray();
  if (items.length === 0) {
    alert("Cart is empty. Add items before paying.");
    return;
  }
  const modal = document.getElementById("payment-modal");
  if (!modal) return;

  renderBillPreview();
  modal.classList.remove("hidden");
}

function closePaymentModal() {
  const modal = document.getElementById("payment-modal");
  if (!modal) return;
  modal.classList.add("hidden");
}

function renderBillPreview() {
  const container = document.getElementById("bill-preview");
  if (!container) return;

  const items = getCartItemsArray();
  const total = getCartTotal();

  const now = new Date();
  const dateStr = now.toLocaleString();

  let html = `
    <h3>Current Bill</h3>
    <p><strong>Date:</strong> ${dateStr}</p>
    <table>
      <thead>
        <tr>
          <th>Item</th>
          <th>Qty</th>
          <th>Price</th>
          <th>Total</th>
        </tr>
      </thead>
      <tbody>
  `;

  items.forEach((entry) => {
    html += `
      <tr>
        <td>${entry.item.name}</td>
        <td>${entry.quantity}</td>
        <td>${formatCurrency(entry.item.price)}</td>
        <td>${formatCurrency(entry.item.price * entry.quantity)}</td>
      </tr>
    `;
  });

  html += `
      </tbody>
      <tfoot>
        <tr>
          <td colspan="3" style="text-align:right;"><strong>Total:</strong></td>
          <td><strong>${formatCurrency(total)}</strong></td>
        </tr>
      </tfoot>
    </table>
  `;

  container.innerHTML = html;
}

function fillPrintBillAndPrint() {
  const container = document.getElementById("print-bill-details");
  const wrapper = document.getElementById("print-bill");
  if (!container || !wrapper) return;

  const items = getCartItemsArray();
  const total = getCartTotal();
  const now = new Date();

  let html = `
    <p><strong>Date:</strong> ${now.toLocaleString()}</p>
    <table style="width:100%;border-collapse:collapse;font-size:0.9rem;">
      <thead>
        <tr>
          <th style="text-align:left;border-bottom:1px solid #ccc;">Item</th>
          <th style="text-align:right;border-bottom:1px solid #ccc;">Qty</th>
          <th style="text-align:right;border-bottom:1px solid #ccc;">Price</th>
          <th style="text-align:right;border-bottom:1px solid #ccc;">Total</th>
        </tr>
      </thead>
      <tbody>
  `;

  items.forEach((entry) => {
    html += `
      <tr>
        <td>${entry.item.name}</td>
        <td style="text-align:right;">${entry.quantity}</td>
        <td style="text-align:right;">${formatCurrency(entry.item.price)}</td>
        <td style="text-align:right;">${formatCurrency(entry.item.price * entry.quantity)}</td>
      </tr>
    `;
  });

  html += `
      </tbody>
      <tfoot>
        <tr>
          <td colspan="3" style="text-align:right;border-top:1px solid #ccc;"><strong>Total:</strong></td>
          <td style="text-align:right;border-top:1px solid #ccc;"><strong>${formatCurrency(
            total
          )}</strong></td>
        </tr>
      </tfoot>
    </table>
  `;

  container.innerHTML = html;
  window.print();
}

function confirmPaid() {
  const items = getCartItemsArray();
  if (items.length === 0) {
    alert("Cart is empty.");
    return;
  }

  const now = new Date();
  const saleRecord = {
    id: generateId(),
    timestamp: now.toISOString(),
    items: items.map((entry) => ({
      id: entry.item.id,
      name: entry.item.name,
      category: entry.item.category,
      quantity: entry.quantity,
      price: entry.item.price,
    })),
    total: getCartTotal(),
  };

  sales.push(saleRecord);
  saveToStorage(STORAGE_KEYS.SALES, sales);

  clearCart();
  closePaymentModal();
  alert("Payment recorded and cart cleared.");
  renderMonthlyReport();
}

// ---------- Manage Menu (CRUD) ----------
function resetMenuForm() {
  const idEl = document.getElementById("menu-item-id");
  const nameEl = document.getElementById("item-name");
  const catEl = document.getElementById("item-category");
  const priceEl = document.getElementById("item-price");
  const imgEl = document.getElementById("item-image-url");
  const availEl = document.getElementById("item-available");

  if (!idEl) return;
  idEl.value = "";
  if (nameEl) nameEl.value = "";
  if (catEl) catEl.value = "";
  if (priceEl) priceEl.value = "";
  if (imgEl) imgEl.value = "";
  if (availEl) availEl.checked = true;
}

function onMenuFormSubmit(event) {
  event.preventDefault();
  const idEl = document.getElementById("menu-item-id");
  const nameEl = document.getElementById("item-name");
  const catEl = document.getElementById("item-category");
  const priceEl = document.getElementById("item-price");
  const imgEl = document.getElementById("item-image-url");
  const availEl = document.getElementById("item-available");

  if (!nameEl || !catEl || !priceEl || !imgEl || !availEl || !idEl) return;

  const name = nameEl.value.trim();
  const category = catEl.value;
  const price = parseFloat(priceEl.value);
  const imageUrl = imgEl.value.trim();
  const isAvailable = availEl.checked;

  if (!name || !category || isNaN(price)) {
    alert("Please fill name, category and a valid price.");
    return;
  }

  const existingId = idEl.value;
  if (existingId) {
    // Update
    const idx = menuItems.findIndex((m) => m.id === existingId);
    if (idx !== -1) {
      menuItems[idx] = {
        ...menuItems[idx],
        name,
        category,
        price,
        imageUrl,
        isAvailable,
      };
    }
  } else {
    // Create
    menuItems.push({
      id: generateId(),
      name,
      category,
      price,
      imageUrl,
      isAvailable,
    });
  }

  saveToStorage(STORAGE_KEYS.MENU, menuItems);
  resetMenuForm();
  renderMenuGrid();
  renderCategoryFilters();
  renderMenuTable();
}

function editMenuItem(id) {
  const item = menuItems.find((m) => m.id === id);
  if (!item) return;

  const idEl = document.getElementById("menu-item-id");
  const nameEl = document.getElementById("item-name");
  const catEl = document.getElementById("item-category");
  const priceEl = document.getElementById("item-price");
  const imgEl = document.getElementById("item-image-url");
  const availEl = document.getElementById("item-available");

  if (!idEl || !nameEl || !catEl || !priceEl || !imgEl || !availEl) return;

  idEl.value = item.id;
  nameEl.value = item.name;
  catEl.value = item.category;
  priceEl.value = item.price.toString();
  imgEl.value = item.imageUrl || "";
  availEl.checked = item.isAvailable;
}

function deleteMenuItem(id) {
  const item = menuItems.find((m) => m.id === id);
  if (!item) return;

  if (!window.confirm(`Delete menu item "${item.name}"?`)) {
    return;
  }

  menuItems = menuItems.filter((m) => m.id !== id);
  saveToStorage(STORAGE_KEYS.MENU, menuItems);

  // Remove from cart if present
  if (cart[id]) {
    delete cart[id];
    renderCart();
  }

  renderMenuGrid();
  renderCategoryFilters();
  renderMenuTable();
}

function renderMenuTable() {
  const body = document.getElementById("menu-table-body");
  if (!body) return;
  body.innerHTML = "";

  menuItems.forEach((item) => {
    const tr = document.createElement("tr");

    const nameTd = document.createElement("td");
    nameTd.textContent = item.name;

    const catTd = document.createElement("td");
    catTd.textContent = item.category;

    const priceTd = document.createElement("td");
    priceTd.textContent = formatCurrency(item.price);

    const availTd = document.createElement("td");
    availTd.textContent = item.isAvailable ? "Yes" : "No";

    const actionsTd = document.createElement("td");
    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn secondary small";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => editMenuItem(item.id));

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "btn small";
    delBtn.style.background = "transparent";
    delBtn.style.color = "var(--danger)";
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", () => deleteMenuItem(item.id));

    actionsTd.appendChild(editBtn);
    actionsTd.appendChild(delBtn);

    tr.appendChild(nameTd);
    tr.appendChild(catTd);
    tr.appendChild(priceTd);
    tr.appendChild(availTd);
    tr.appendChild(actionsTd);

    body.appendChild(tr);
  });
}

// ---------- Monthly Report ----------
function getCurrentMonthRange() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  return { start, end };
}

function renderMonthlyReport() {
  const { start, end } = getCurrentMonthRange();
  const itemBody = document.getElementById("item-report-body");
  const catBody = document.getElementById("category-report-body");
  const periodEl = document.getElementById("report-period");
  const dailyItemBody = document.getElementById("daily-item-report-body");
  const dailyPeriodEl = document.getElementById("daily-report-period");

  if (!itemBody || !catBody || !periodEl || !dailyItemBody || !dailyPeriodEl) return;

  const currentMonthSales = sales.filter((sale) => {
    const ts = new Date(sale.timestamp);
    return ts >= start && ts < end;
  });

  const itemTotals = {};
  const categoryTotals = {};
  const todayTotals = {};

  const today = new Date();
  const todayY = today.getFullYear();
  const todayM = today.getMonth();
  const todayD = today.getDate();

  currentMonthSales.forEach((sale) => {
    const saleDate = new Date(sale.timestamp);

    sale.items.forEach((line) => {
      const key = line.name;
      if (!itemTotals[key]) {
        itemTotals[key] = { name: line.name, category: line.category, quantity: 0, revenue: 0 };
      }
      itemTotals[key].quantity += line.quantity;
      itemTotals[key].revenue += line.quantity * line.price;

      const catKey = line.category;
      if (!categoryTotals[catKey]) {
        categoryTotals[catKey] = { category: catKey, quantity: 0, revenue: 0 };
      }
      categoryTotals[catKey].quantity += line.quantity;
      categoryTotals[catKey].revenue += line.quantity * line.price;

      // Daily (today) aggregation
      if (
        saleDate.getFullYear() === todayY &&
        saleDate.getMonth() === todayM &&
        saleDate.getDate() === todayD
      ) {
        const dKey = line.name;
        if (!todayTotals[dKey]) {
          todayTotals[dKey] = {
            name: line.name,
            category: line.category,
            quantity: 0,
            revenue: 0,
          };
        }
        todayTotals[dKey].quantity += line.quantity;
        todayTotals[dKey].revenue += line.quantity * line.price;
      }
    });
  });

  periodEl.textContent = `Reporting period: ${start.toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  })}`;

  itemBody.innerHTML = "";
  const itemValues = Object.values(itemTotals);
  if (itemValues.length === 0) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 4;
    td.textContent = "No sales recorded for this month.";
    td.style.textAlign = "center";
    td.style.color = "#777";
    tr.appendChild(td);
    itemBody.appendChild(tr);
  } else {
    itemValues.forEach((rec) => {
      const tr = document.createElement("tr");
      const nameTd = document.createElement("td");
      nameTd.textContent = rec.name;

      const catTd = document.createElement("td");
      catTd.textContent = rec.category;

      const qtyTd = document.createElement("td");
      qtyTd.textContent = String(rec.quantity);

      const revTd = document.createElement("td");
      revTd.textContent = formatCurrency(rec.revenue);

      tr.appendChild(nameTd);
      tr.appendChild(catTd);
      tr.appendChild(qtyTd);
      tr.appendChild(revTd);

      itemBody.appendChild(tr);
    });
  }

  catBody.innerHTML = "";
  const catValues = Object.values(categoryTotals);
  if (catValues.length === 0) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 3;
    td.textContent = "No sales recorded for this month.";
    td.style.textAlign = "center";
    td.style.color = "#777";
    tr.appendChild(td);
    catBody.appendChild(tr);
  } else {
    catValues.forEach((rec) => {
      const tr = document.createElement("tr");
      const catTd = document.createElement("td");
      catTd.textContent = rec.category;

      const qtyTd = document.createElement("td");
      qtyTd.textContent = String(rec.quantity);

      const revTd = document.createElement("td");
      revTd.textContent = formatCurrency(rec.revenue);

      tr.appendChild(catTd);
      tr.appendChild(qtyTd);
      tr.appendChild(revTd);

      catBody.appendChild(tr);
    });
  }

  // Daily (today) report
  dailyItemBody.innerHTML = "";
  const dailyValues = Object.values(todayTotals);
  if (dailyValues.length === 0) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 4;
    td.textContent = "No sales recorded for today.";
    td.style.textAlign = "center";
    td.style.color = "#777";
    tr.appendChild(td);
    dailyItemBody.appendChild(tr);
  } else {
    dailyValues.forEach((rec) => {
      const tr = document.createElement("tr");
      const nameTd = document.createElement("td");
      nameTd.textContent = rec.name;

      const catTd = document.createElement("td");
      catTd.textContent = rec.category;

      const qtyTd = document.createElement("td");
      qtyTd.textContent = String(rec.quantity);

      const revTd = document.createElement("td");
      revTd.textContent = formatCurrency(rec.revenue);

      tr.appendChild(nameTd);
      tr.appendChild(catTd);
      tr.appendChild(qtyTd);
      tr.appendChild(revTd);

      dailyItemBody.appendChild(tr);
    });
  }

  dailyPeriodEl.textContent = `Today: ${today.toLocaleDateString()}`;
}

// ---------- Navigation ----------
function setupNavigation() {
  const buttons = document.querySelectorAll(".nav-btn");
  const sections = document.querySelectorAll(".view-section");

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-target");
      sections.forEach((sec) => {
        sec.classList.toggle("active", sec.id === targetId);
      });
    });
  });
}

// ---------- Event Wiring ----------
function setupEvents() {
  const clearCartBtn = document.getElementById("clear-cart-btn");
  const payNowBtn = document.getElementById("pay-now-btn");
  const printBillBtn = document.getElementById("print-bill-btn");
  const confirmPaidBtn = document.getElementById("confirm-paid-btn");
  const closeModalBtn = document.getElementById("close-modal-btn");
  const menuForm = document.getElementById("menu-form");
  const resetMenuFormBtn = document.getElementById("reset-menu-form-btn");

  if (clearCartBtn) clearCartBtn.addEventListener("click", clearCart);
  if (payNowBtn) payNowBtn.addEventListener("click", openPaymentModal);
  if (printBillBtn) printBillBtn.addEventListener("click", fillPrintBillAndPrint);
  if (confirmPaidBtn) confirmPaidBtn.addEventListener("click", confirmPaid);
  if (closeModalBtn) closeModalBtn.addEventListener("click", closePaymentModal);

  const modal = document.getElementById("payment-modal");
  if (modal) {
    const backdrop = modal.querySelector(".modal-backdrop");
    if (backdrop) {
      backdrop.addEventListener("click", closePaymentModal);
    }
  }

  if (menuForm) menuForm.addEventListener("submit", onMenuFormSubmit);
  if (resetMenuFormBtn) resetMenuFormBtn.addEventListener("click", resetMenuForm);
}

// ---------- Init ----------
document.addEventListener("DOMContentLoaded", () => {
  initData();
  setupNavigation();
  setupEvents();

  renderCategoryFilters();
  renderMenuGrid();
  renderCart();
  renderMenuTable();
  renderMonthlyReport();
});

