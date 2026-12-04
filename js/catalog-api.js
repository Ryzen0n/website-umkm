const DATA_URL = "data/products.json";

const catalogStatus = document.querySelector("#catalog-status");
const produkGrid = document.querySelector("#produk-dinamis");
const produkRingkasan = document.querySelector("#produk-ringkasan");
const produkUnggulan = document.querySelector("#produk-unggulan");
const tombolFilter = document.querySelectorAll("[data-filter]");
const tombolFilterStok = document.querySelectorAll("[data-stok]");

let products = [];
let activeCategory = "Semua";
let activeStock = "Semua";
let hasLoaded = false;


function formatRupiah(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}


function getStockStatus(stock) {
  if (stock <= 0) {
    return { label: "Habis", className: "empty" };
  }

  if (stock <= 5) {
    return { label: "Stok terbatas", className: "warning" };
  }

  return { label: "Tersedia", className: "" };
}


function setStatus(state, message) {
  if (!catalogStatus) return;

  catalogStatus.className = "catalog-status";
  if (state) {
    catalogStatus.classList.add(state);
  }
  catalogStatus.textContent = message;
}

function createProductCard(product) {
  const col = document.createElement("article");
  col.className = "col-md-6 col-lg-4";
  col.dataset.productId = product.id;

  const card = document.createElement("div");
  card.className = "card product-card js-product-card h-100 shadow-sm";

  const body = document.createElement("div");
  body.className = "card-body d-flex flex-column gap-2";

  if (product.featured) {
    const featuredBadge = document.createElement("span");
    featuredBadge.className = "featured-badge badge align-self-start";
    featuredBadge.textContent = "Produk Unggulan";
    body.append(featuredBadge);
  }

  const title = document.createElement("h3");
  title.className = "h5 card-title mb-0";
  title.textContent = product.name;

  const category = document.createElement("p");
  category.className = "product-category mb-0";
  category.textContent = product.category;

  const description = document.createElement("p");
  description.className = "product-desc card-text mb-0";
  description.textContent = product.description;

  const price = document.createElement("p");
  price.className = "price mb-1";
  price.textContent = formatRupiah(product.price);

  const stockWrapper = document.createElement("div");
  const stockBadge = document.createElement("span");
  const stockInfo = getStockStatus(product.stock);
  stockBadge.className = "stock-badge";
  if (stockInfo.className) {
    stockBadge.classList.add(stockInfo.className);
  }
  stockBadge.textContent = stockInfo.label;
  stockWrapper.append(stockBadge);

  const actionNote = document.createElement("p");
  actionNote.className = "card-action mt-auto pt-2";
  actionNote.textContent = product.stock > 0 ? "Siap dipesan" : "Hubungi admin";

  body.append(title, category, description, price, stockWrapper, actionNote);
  card.append(body);
  col.append(card);
  return col;
}

function createEmptyState() {
  const wrapper = document.createElement("div");
  wrapper.className = "col-12";

  const empty = document.createElement("p");
  empty.className = "empty-state";

  if (products.length === 0) {
    empty.textContent = "Belum ada produk yang tersedia di katalog.";
    wrapper.append(empty);
    return wrapper;
  }

  if (activeStock === "Semua") {
    empty.textContent = `Belum ada produk pada kategori ${activeCategory}.`;
  } else {
    empty.textContent = `Belum ada produk pada kategori ${activeCategory} dengan status stok "${activeStock}".`;
  }

  wrapper.append(empty);
  return wrapper;
}

function createErrorState(message) {
  const wrapper = document.createElement("div");
  wrapper.className = "col-12";

  const box = document.createElement("div");
  box.className = "error-state";
  box.setAttribute("role", "alert");

  const text = document.createElement("p");
  text.textContent = `Tidak dapat memuat data katalog (${message}). Periksa lokasi file JSON lalu coba lagi.`;

  const retryButton = document.createElement("button");
  retryButton.type = "button";
  retryButton.className = "ghost-button";
  retryButton.textContent = "Coba lagi";
  retryButton.addEventListener("click", () => {
    loadProducts();
  });

  box.append(text, retryButton);
  wrapper.append(box);
  return wrapper;
}


function renderFeaturedProduct(items) {
  if (!produkUnggulan) return;

  const featuredItems = items.filter((product) => product.featured === true);
  if (featuredItems.length === 0) {
    produkUnggulan.textContent = "Belum ada produk unggulan.";
    return;
  }

  const names = featuredItems.map((product) => product.name).join(", ");
  produkUnggulan.textContent = `Produk unggulan: ${names}`;
}


function renderProducts(items) {
  if (!produkGrid || !produkRingkasan) return;

  produkGrid.replaceChildren();

  if (items.length === 0) {
    produkGrid.append(createEmptyState());
    produkRingkasan.textContent = "0 produk ditemukan.";
    setStatus(
      "success",
      products.length === 0
        ? "Request berhasil, tetapi data kosong."
        : `0 produk cocok untuk filter kategori ${activeCategory}.`
    );
    return;
  }

  items.forEach((product) => {
    produkGrid.append(createProductCard(product));
  });

  produkRingkasan.textContent = `${items.length} produk ditampilkan.`;
  if (items.length === products.length) {
    setStatus("success", `${products.length} produk berhasil dimuat.`);
  } else {
    setStatus("success", `${items.length} dari ${products.length} produk ditampilkan.`);
  }
}

function applyFilter(category = activeCategory, stock = activeStock) {
  activeCategory = category;
  activeStock = stock;

  if (!hasLoaded) return;

  const filtered = products.filter((product) => {
    const matchCategory =
      activeCategory === "Semua" || product.category === activeCategory;
    const matchStock =
      activeStock === "Semua" || getStockStatus(product.stock).label === activeStock;
    return matchCategory && matchStock;
  });

  renderProducts(filtered);
}

async function loadProducts() {
  if (!catalogStatus || !produkGrid || !produkRingkasan || !produkUnggulan) {
    return;
  }

  hasLoaded = false;
  setStatus("loading", "Memuat data produk...");
  produkRingkasan.textContent = "Mengambil data katalog...";

  try {
    const response = await fetch(DATA_URL);

    if (!response.ok) {
      throw new Error(`HTTP status ${response.status}`);
    }

    const data = await response.json();
    if (!Array.isArray(data)) {
      throw new Error("Format JSON harus berupa array produk.");
    }

    products = data;
    hasLoaded = true;
    renderFeaturedProduct(products);
    applyFilter(activeCategory, activeStock);
  } catch (error) {
    products = [];
    hasLoaded = false;
    setStatus("error", `Gagal memuat produk: ${error.message}`);
    produkRingkasan.textContent = "Data produk gagal dimuat.";
    produkUnggulan.textContent = "Produk unggulan belum tersedia.";
    produkGrid.replaceChildren(createErrorState(error.message));
  }
}

function updateButtonGroup(buttons, activeButton) {
  buttons.forEach((item) => {
    const isSelected = item === activeButton;
    item.classList.toggle("is-active", isSelected);
    item.setAttribute("aria-pressed", String(isSelected));
  });
}

tombolFilter.forEach((button) => {
  button.addEventListener("click", (event) => {
    const selectedButton = event.currentTarget;
    updateButtonGroup(tombolFilter, selectedButton);
    applyFilter(selectedButton.dataset.filter ?? "Semua", activeStock);
  });
});

tombolFilterStok.forEach((button) => {
  button.addEventListener("click", (event) => {
    const selectedButton = event.currentTarget;
    updateButtonGroup(tombolFilterStok, selectedButton);
    applyFilter(activeCategory, selectedButton.dataset.stok ?? "Semua");
  });
});

loadProducts();
