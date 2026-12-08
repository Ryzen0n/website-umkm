const DATA_URL = "data/products.json";

const catalogStatus = document.querySelector("#catalog-status");
const produkGrid = document.querySelector("#produk-dinamis");
const produkRingkasan = document.querySelector("#produk-ringkasan");
const produkUnggulan = document.querySelector("#produk-unggulan");
const daftarHargaBody = document.querySelector("#daftar-harga-body");
const tombolFilter = document.querySelectorAll("[data-filter]");
const tombolFilterStok = document.querySelectorAll("[data-stok]");

const modalEl = document.querySelector("#produkModal");
const modalTitle = document.querySelector("#produkModalTitle");
const modalImage = document.querySelector("#produkModalImage");
const modalCategory = document.querySelector("#produkModalCategory");
const modalDesc = document.querySelector("#produkModalDesc");
const modalNotes = document.querySelector("#produkModalNotes");
const modalRecommended = document.querySelector("#produkModalRecommended");
const modalPrice = document.querySelector("#produkModalPrice");
const modalStock = document.querySelector("#produkModalStock");
const modalAction = document.querySelector("#produkModalAction");

let products = [];
let activeCategory = "Semua";
let activeStock = "Semua";
let hasLoaded = false;
let lastModalTrigger = null;

function formatRupiah(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function getFinalPrice(product) {
  if (
    typeof product.discountPercent === "number" &&
    product.discountPercent > 0 &&
    product.discountPercent <= 100
  ) {
    return Math.max(0, Math.round(product.price * (1 - product.discountPercent / 100)));
  }
  return product.price;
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

function buildPriceNode(product, className = "price mb-1") {
  const priceEl = document.createElement("p");
  priceEl.className = className;

  const finalPrice = getFinalPrice(product);
  if (finalPrice < product.price) {
    const promo = document.createElement("span");
    promo.className = "price-promo";
    promo.textContent = formatRupiah(finalPrice);

    const original = document.createElement("del");
    original.className = "price-original";
    original.textContent = formatRupiah(product.price);

    const discount = document.createElement("span");
    discount.className = "discount-badge";
    discount.textContent = `-${product.discountPercent}%`;

    priceEl.append(promo, " ", original, " ", discount);
  } else {
    priceEl.textContent = formatRupiah(product.price);
  }

  return priceEl;
}

function buildStockBadge(stock) {
  const stockInfo = getStockStatus(stock);
  const badge = document.createElement("span");
  badge.className = "stock-badge";
  if (stockInfo.className) {
    badge.classList.add(stockInfo.className);
  }
  badge.textContent = stockInfo.label;
  return badge;
}

function openProductModal(product, triggerButton) {
  if (!modalEl || !modalTitle) return;

  modalTitle.textContent = product.name;
  if (modalImage) {
    modalImage.src = product.image || "assets/images/etalase-kopi.svg";
    modalImage.alt = product.alt || product.name;
  }
  if (modalCategory) modalCategory.textContent = product.category;
  if (modalDesc) modalDesc.textContent = product.description;
  if (modalNotes) modalNotes.textContent = product.notes || "-";
  if (modalRecommended) modalRecommended.textContent = product.recommendedFor || "-";

  if (modalPrice) {
    modalPrice.replaceChildren();
    const priceContent = buildPriceNode(product, "price mb-0");
    modalPrice.append(...priceContent.childNodes);
  }

  if (modalStock) {
    modalStock.replaceChildren(buildStockBadge(product.stock));
  }

  if (modalAction) {
    modalAction.href = `kontak.html?produk=${encodeURIComponent(product.id)}`;
    modalAction.textContent =
      product.stock > 0 ? "Pesan / Tanya Produk Ini" : "Tanya Jadwal Stok";
  }

  if (window.bootstrap?.Modal) {
    lastModalTrigger = triggerButton instanceof HTMLElement ? triggerButton : null;
    window.bootstrap.Modal.getOrCreateInstance(modalEl).show(triggerButton);
  }
}

modalEl?.addEventListener("hidden.bs.modal", () => {
  if (lastModalTrigger && lastModalTrigger.isConnected) {
    lastModalTrigger.focus();
  }
  lastModalTrigger = null;
});

function createProductCard(product) {
  const col = document.createElement("article");
  col.className = "col-md-6 col-lg-4";
  col.dataset.productId = product.id;

  const card = document.createElement("div");
  card.className = "card product-card js-product-card h-100 shadow-sm";

  if (product.image) {
    const thumb = document.createElement("img");
    thumb.src = product.image;
    thumb.alt = product.alt || product.name;
    thumb.width = 640;
    thumb.height = 360;
    thumb.loading = "lazy";
    thumb.className = "card-img-top product-thumb";
    card.append(thumb);
  }

  const body = document.createElement("div");
  body.className = "card-body d-flex flex-column gap-2";

  if (product.featured) {
    const featuredBadge = document.createElement("span");
    featuredBadge.className = "featured-badge badge align-self-start";
    featuredBadge.textContent = "Menu Unggulan";
    body.append(featuredBadge);
  }

  const title = document.createElement("h3");
  title.className = "h5 card-title mb-0";
  title.textContent = product.name;

  const meta = document.createElement("p");
  meta.className = "product-category mb-0";
  meta.textContent = product.category;

  const description = document.createElement("p");
  description.className = "product-desc card-text mb-0";
  description.textContent = product.description;

  const price = buildPriceNode(product);

  const stockWrapper = document.createElement("div");
  stockWrapper.append(buildStockBadge(product.stock));

  const actions = document.createElement("div");
  actions.className = "card-actions mt-auto pt-2";

  const orderLink = document.createElement("a");
  orderLink.className = "btn btn-primary btn-sm";
  orderLink.href = `kontak.html?produk=${encodeURIComponent(product.id)}`;
  orderLink.textContent = product.stock > 0 ? "Pesan / Tanya" : "Tanya Stok";

  const detailBtn = document.createElement("button");
  detailBtn.type = "button";
  detailBtn.className = "btn btn-outline-secondary btn-sm";
  detailBtn.textContent = "Detail";
  detailBtn.setAttribute("aria-label", `Lihat detail ${product.name}`);
  detailBtn.addEventListener("click", (event) => {
    openProductModal(product, event.currentTarget);
  });

  actions.append(orderLink, detailBtn);

  body.append(title, meta, description, price, stockWrapper, actions);
  card.append(body);
  col.append(card);
  return col;
}

function resetAllFilters() {
  activeCategory = "Semua";
  activeStock = "Semua";

  const firstCategoryBtn = document.querySelector('[data-filter="Semua"]');
  const firstStockBtn = document.querySelector('[data-stok="Semua"]');
  if (firstCategoryBtn) updateButtonGroup(tombolFilter, firstCategoryBtn);
  if (firstStockBtn) updateButtonGroup(tombolFilterStok, firstStockBtn);
  applyFilter();
}

function createEmptyState() {
  const wrapper = document.createElement("div");
  wrapper.className = "col-12";

  const box = document.createElement("div");
  box.className = "empty-state";

  const empty = document.createElement("p");
  empty.className = "mb-3";

  if (products.length === 0) {
    empty.textContent = "Belum ada produk yang tersedia di katalog.";
    box.append(empty);
    wrapper.append(box);
    return wrapper;
  }

  const parts = [];
  if (activeCategory !== "Semua") parts.push(`kategori ${activeCategory}`);
  if (activeStock !== "Semua") parts.push(`status stok "${activeStock}"`);
  empty.textContent = `Tidak ditemukan produk untuk ${parts.join(", ") || "filter saat ini"}.`;

  const resetBtn = document.createElement("button");
  resetBtn.type = "button";
  resetBtn.className = "ghost-button";
  resetBtn.textContent = "Reset semua filter";
  resetBtn.addEventListener("click", resetAllFilters);

  box.append(empty, resetBtn);
  wrapper.append(box);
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
  const promoCount = items.filter((product) => getFinalPrice(product) < product.price).length;
  produkUnggulan.textContent =
    promoCount > 0
      ? `Menu unggulan: ${names} (${promoCount} produk sedang promo -10%)`
      : `Menu unggulan: ${names}`;
}

function renderPriceTable(items) {
  if (!daftarHargaBody) return;

  daftarHargaBody.replaceChildren();

  if (items.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 4;
    cell.textContent = "Data harga belum tersedia.";
    row.append(cell);
    daftarHargaBody.append(row);
    return;
  }

  items.forEach((product) => {
    const row = document.createElement("tr");

    const nameCell = document.createElement("th");
    nameCell.scope = "row";
    nameCell.textContent = product.name;

    const categoryCell = document.createElement("td");
    categoryCell.textContent = product.category;

    const priceCell = document.createElement("td");
    const finalPrice = getFinalPrice(product);
    if (finalPrice < product.price) {
      priceCell.textContent = `${formatRupiah(finalPrice)} (Promo -${product.discountPercent}%)`;
    } else {
      priceCell.textContent = formatRupiah(product.price);
    }

    const stockCell = document.createElement("td");
    stockCell.append(buildStockBadge(product.stock));

    row.append(nameCell, categoryCell, priceCell, stockCell);
    daftarHargaBody.append(row);
  });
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
        ? "Request berhasil, tetapi data katalog kosong."
        : "0 produk cocok dengan kombinasi filter saat ini."
    );
    return;
  }

  items.forEach((product) => {
    produkGrid.append(createProductCard(product));
  });

  produkRingkasan.textContent = `${items.length} produk ditampilkan.`;
  if (items.length === products.length) {
    setStatus("success", `${products.length} produk berhasil dimuat dari katalog.`);
  } else {
    setStatus("success", `${items.length} dari ${products.length} produk ditampilkan.`);
  }
}

function applyFilter() {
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
    renderPriceTable(products);
    applyFilter();
  } catch (error) {
    products = [];
    hasLoaded = false;
    setStatus("error", `Gagal memuat produk: ${error.message}`);
    produkRingkasan.textContent = "Data produk gagal dimuat.";
    produkUnggulan.textContent = "Menu unggulan belum tersedia.";
    produkGrid.replaceChildren(createErrorState(error.message));
    renderPriceTable([]);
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
    activeCategory = selectedButton.dataset.filter ?? "Semua";
    updateButtonGroup(tombolFilter, selectedButton);
    applyFilter();
  });
});

tombolFilterStok.forEach((button) => {
  button.addEventListener("click", (event) => {
    const selectedButton = event.currentTarget;
    activeStock = selectedButton.dataset.stok ?? "Semua";
    updateButtonGroup(tombolFilterStok, selectedButton);
    applyFilter();
  });
});

loadProducts();
