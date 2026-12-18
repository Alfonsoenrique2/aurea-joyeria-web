/* ==========================================================================
   Áurea Joyería — Catálogo (+650 modelos), moneda COP/USD, favoritos +
   comparador, guía interactiva de tallas, WhatsApp concierge y animaciones
   ========================================================================== */

const PAGE_SIZE = 12;
const WISHLIST_STORAGE_KEY = "aurea_wishlist_v1";
const CURRENCY_STORAGE_KEY = "aurea_currency_v1";
const WHATSAPP_PHONE = "573125752149";

const RING_SIZE_CHART = [
  { mm: 48.0, diameter: 15.3, label: "Talla 4.5" },
  { mm: 49.3, diameter: 15.7, label: "Talla 5" },
  { mm: 50.6, diameter: 16.1, label: "Talla 5.5" },
  { mm: 51.9, diameter: 16.5, label: "Talla 6" },
  { mm: 53.1, diameter: 16.9, label: "Talla 6.5" },
  { mm: 54.4, diameter: 17.3, label: "Talla 7" },
  { mm: 55.7, diameter: 17.7, label: "Talla 7.5" },
  { mm: 57.0, diameter: 18.1, label: "Talla 8" },
  { mm: 58.3, diameter: 18.5, label: "Talla 8.5" },
  { mm: 59.5, diameter: 18.9, label: "Talla 9" },
  { mm: 60.8, diameter: 19.4, label: "Talla 9.5" },
  { mm: 62.1, diameter: 19.8, label: "Talla 10" },
  { mm: 63.4, diameter: 20.2, label: "Talla 10.5" },
  { mm: 64.6, diameter: 20.6, label: "Talla 11" },
  { mm: 65.9, diameter: 21.0, label: "Talla 11.5" },
  { mm: 67.2, diameter: 21.4, label: "Talla 12" },
];

const catalogState = {
  category: "all",
  subcategory: "all",
  budgetRangeId: "all",
  maxPrice: 15000000,
  search: "",
  sort: "featured",
  onlyFavorites: false,
  visibleLimit: PAGE_SIZE,
  currency: loadCurrency(),
};

let wishlistIds = loadWishlist();
let activeModalProduct = null;
let returnToProductModal = null;
let latestCalculatedSizeLabel = "Talla 7";
let openPieceModalHandler = null;

function loadCurrency() {
  try {
    const saved = localStorage.getItem(CURRENCY_STORAGE_KEY);
    return saved === "USD" ? "USD" : "COP";
  } catch {
    return "COP";
  }
}

function saveCurrency(curr) {
  try {
    localStorage.setItem(CURRENCY_STORAGE_KEY, curr);
  } catch {
    // Ignorar si localStorage está restringido
  }
}

function loadWishlist() {
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveWishlist() {
  try {
    localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
  } catch {
    // Ignorar si localStorage está restringido
  }
}

function getCurrentCurrency() {
  return catalogState.currency;
}

function getWishlistProducts() {
  if (typeof AUREA_PRODUCTS === "undefined") return [];
  return wishlistIds
    .map((id) => AUREA_PRODUCTS.find((p) => p.id === id))
    .filter(Boolean);
}

function matchRingByCircumference(mm) {
  return RING_SIZE_CHART.reduce((prev, curr) =>
    Math.abs(curr.mm - mm) < Math.abs(prev.mm - mm) ? curr : prev
  );
}

function matchRingByDiameter(diameter) {
  return RING_SIZE_CHART.reduce((prev, curr) =>
    Math.abs(curr.diameter - diameter) < Math.abs(prev.diameter - diameter) ? curr : prev
  );
}

function recommendBraceletSize(wristCm, fitOffsetCm = 1.5) {
  const target = wristCm + fitOffsetCm;
  if (target < 15.0) return { label: "12-14 cm", note: "Bebé / Bautizo o muñeca muy delgada" };
  if (target < 16.8) return { label: "16 cm", note: "Muñeca delgada" };
  if (target < 18.0) return { label: "17.5 cm", note: "Medida estándar dama" };
  if (target < 19.3) return { label: "18.5 cm", note: "Confort dama / caballero delgada" };
  return { label: "20 cm", note: "Medida estándar caballero" };
}

function selectClosestSizeOption(selectEl, targetSizeLabel) {
  if (!selectEl || !targetSizeLabel) return;
  const options = [...selectEl.options];
  const exact = options.find((opt) =>
    opt.value.toLowerCase().includes(targetSizeLabel.toLowerCase())
  );
  if (exact) {
    selectEl.value = exact.value;
    selectEl.dispatchEvent(new Event("change"));
    return;
  }

  const targetNum = parseFloat(targetSizeLabel.replace(/[^\d.]/g, ""));
  if (Number.isNaN(targetNum)) return;

  let bestOpt = null;
  let bestDiff = Infinity;
  options.forEach((opt) => {
    const valNum = parseFloat(opt.value.replace(/[^\d.]/g, ""));
    if (!Number.isNaN(valNum)) {
      const diff = Math.abs(valNum - targetNum);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestOpt = opt;
      }
    }
  });
  if (bestOpt) {
    selectEl.value = bestOpt.value;
    selectEl.dispatchEvent(new Event("change"));
  }
}

document.addEventListener("DOMContentLoaded", () => {
  syncCatalogStatTarget();
  initHeaderScroll();
  initMobileNavigation();
  initActiveSectionNav();
  initCurrencyToggle();
  initCatalogControls();
  renderCatalog();
  initPieceModal();
  initSizeGuideModal();
  initCompareModal();
  initBespokeCta();
  initScrollReveal();
  initLuxuryCounters();
  updateWishlistCounter();
  setFooterYear();
});

function syncCatalogStatTarget() {
  const statEl = document.getElementById("catalog-stat-count");
  if (statEl && typeof AUREA_PRODUCTS !== "undefined") {
    const rounded = Math.floor(AUREA_PRODUCTS.length / 10) * 10;
    statEl.dataset.count = String(rounded);
  }
}

function initHeaderScroll() {
  const header = document.getElementById("site-header");
  if (!header) return;

  const updateHeader = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  };

  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });
}

function initMobileNavigation() {
  const toggleBtn = document.getElementById("menu-toggle");
  const nav = document.getElementById("main-nav");
  const backdrop = document.getElementById("nav-backdrop");

  if (!toggleBtn || !nav || !backdrop) return;

  const setOpen = (isOpen) => {
    nav.classList.toggle("is-open", isOpen);
    toggleBtn.classList.toggle("is-open", isOpen);
    backdrop.classList.toggle("is-visible", isOpen);
    toggleBtn.setAttribute("aria-expanded", String(isOpen));
    document.body.style.overflow = isOpen ? "hidden" : "";
  };

  toggleBtn.addEventListener("click", () => {
    setOpen(!nav.classList.contains("is-open"));
  });

  backdrop.addEventListener("click", () => setOpen(false));

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      setOpen(false);
    }
  });
}

function initActiveSectionNav() {
  const sections = document.querySelectorAll("main section[id]");
  const links = document.querySelectorAll(".nav-link");
  if (!sections.length || !links.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.getAttribute("id");
        links.forEach((link) => {
          link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
        });
      });
    },
    { rootMargin: "-40% 0px -50% 0px", threshold: 0.01 }
  );

  sections.forEach((section) => observer.observe(section));
}

function syncCurrencyToggleUI() {
  const toggleBtn = document.getElementById("currency-toggle");
  if (!toggleBtn) return;
  toggleBtn.querySelectorAll("[data-curr-label]").forEach((pill) => {
    pill.classList.toggle("is-active", pill.dataset.currLabel === catalogState.currency);
  });
}

function renderBudgetPills() {
  const budgetContainer = document.getElementById("budget-pills");
  if (!budgetContainer || typeof AUREA_BUDGET_RANGES === "undefined") return;

  budgetContainer.innerHTML = AUREA_BUDGET_RANGES.map(
    (range) => `
      <button
        type="button"
        class="budget-pill ${catalogState.budgetRangeId === range.id ? "is-active" : ""}"
        data-budget-id="${range.id}"
      >
        ${getBudgetLabel(range, catalogState.currency)}
      </button>
    `
  ).join("");
}

function refreshBudgetLabels() {
  const budgetSlider = document.getElementById("budget-slider");
  const sliderValueEl = document.getElementById("budget-slider-value");
  const budgetReadoutEl = document.getElementById("budget-readout");

  renderBudgetPills();

  if (budgetSlider && sliderValueEl) {
    const val = Number(budgetSlider.value);
    const unlimited = val >= 15000000;
    sliderValueEl.textContent = unlimited
      ? "Sin límite"
      : `Hasta ${formatPrice(val, catalogState.currency)}`;

    if (budgetReadoutEl) {
      if (!unlimited) {
        budgetReadoutEl.textContent = `Tope máximo: ${formatPrice(val, catalogState.currency)}`;
      } else {
        const activeRange = AUREA_BUDGET_RANGES.find((r) => r.id === catalogState.budgetRangeId);
        budgetReadoutEl.textContent =
          !activeRange || activeRange.id === "all"
            ? "Todos los presupuestos"
            : `Rango: ${getBudgetLabel(activeRange, catalogState.currency)}`;
      }
    }
  }
}

/**
 * Alterna la moneda global entre COP y USD y refresca precios en vivo.
 */
function initCurrencyToggle() {
  const toggleBtn = document.getElementById("currency-toggle");
  if (!toggleBtn) return;

  syncCurrencyToggleUI();

  toggleBtn.addEventListener("click", () => {
    catalogState.currency = catalogState.currency === "COP" ? "USD" : "COP";
    saveCurrency(catalogState.currency);
    syncCurrencyToggleUI();

    refreshBudgetLabels();
    renderCatalog();

    if (typeof AureaCart !== "undefined") {
      AureaCart.renderCart();
    }

    if (activeModalProduct) {
      const priceEl = document.getElementById("modal-price");
      if (priceEl) {
        priceEl.textContent = formatPrice(activeModalProduct.price, catalogState.currency);
      }
      document.getElementById("modal-metal")?.dispatchEvent(new Event("change"));
    }

    const compareModal = document.getElementById("compare-modal");
    if (compareModal && !compareModal.hidden) {
      renderCompareModal();
    }
  });
}

function updateSubcategoryOptions() {
  const select = document.getElementById("subcategory-filter");
  if (!select || typeof AUREA_PRODUCTS === "undefined") return;

  const pool =
    catalogState.category === "all"
      ? AUREA_PRODUCTS
      : AUREA_PRODUCTS.filter((p) => p.category === catalogState.category);

  const uniqueSubs = [...new Set(pool.map((p) => p.subcategory))];
  select.innerHTML =
    `<option value="all">Todas las subcategorías (${uniqueSubs.length})</option>` +
    uniqueSubs.map((sub) => `<option value="${sub}">${sub}</option>`).join("");

  if (!uniqueSubs.includes(catalogState.subcategory)) {
    catalogState.subcategory = "all";
  }
  select.value = catalogState.subcategory;
}

/**
 * Inicializa categorías, subcategorías, favoritos, rangos de presupuesto, slider, búsqueda y paginación.
 */
function initCatalogControls() {
  const catContainer = document.getElementById("category-filters");
  const subSelect = document.getElementById("subcategory-filter");
  const wishBtn = document.getElementById("wishlist-filter-btn");
  const budgetContainer = document.getElementById("budget-pills");
  const budgetSlider = document.getElementById("budget-slider");
  const sliderValueEl = document.getElementById("budget-slider-value");
  const budgetReadoutEl = document.getElementById("budget-readout");
  const searchInput = document.getElementById("catalog-search");
  const sortSelect = document.getElementById("catalog-sort");
  const loadMoreBtn = document.getElementById("load-more-btn");
  const resetBtn = document.getElementById("reset-filters-btn");

  if (catContainer && typeof AUREA_CATEGORIES !== "undefined") {
    catContainer.innerHTML = AUREA_CATEGORIES.map(
      (cat, idx) => `
        <button
          type="button"
          class="filter-btn ${idx === 0 ? "is-active" : ""}"
          data-category="${cat.id}"
          role="tab"
          aria-selected="${idx === 0}"
        >
          ${cat.label}
        </button>
      `
    ).join("");

    catContainer.addEventListener("click", (event) => {
      const btn = event.target.closest(".filter-btn");
      if (!btn) return;

      catalogState.category = btn.dataset.category || "all";
      catalogState.subcategory = "all";
      catalogState.visibleLimit = PAGE_SIZE;

      catContainer.querySelectorAll(".filter-btn").forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });

      updateSubcategoryOptions();
      renderCatalog();
    });
  }

  updateSubcategoryOptions();
  renderBudgetPills();

  if (subSelect) {
    subSelect.addEventListener("change", () => {
      catalogState.subcategory = subSelect.value;
      catalogState.visibleLimit = PAGE_SIZE;
      renderCatalog();
    });
  }

  if (wishBtn) {
    wishBtn.addEventListener("click", () => {
      catalogState.onlyFavorites = !catalogState.onlyFavorites;
      catalogState.visibleLimit = PAGE_SIZE;
      wishBtn.classList.toggle("is-active", catalogState.onlyFavorites);
      wishBtn.setAttribute("aria-pressed", String(catalogState.onlyFavorites));
      renderCatalog();
    });
  }

  if (budgetContainer && typeof AUREA_BUDGET_RANGES !== "undefined") {
    budgetContainer.addEventListener("click", (event) => {
      const pill = event.target.closest(".budget-pill");
      if (!pill) return;

      catalogState.budgetRangeId = pill.dataset.budgetId || "all";
      catalogState.visibleLimit = PAGE_SIZE;
      budgetContainer.querySelectorAll(".budget-pill").forEach((p) => {
        p.classList.toggle("is-active", p === pill);
      });

      const rangeObj = AUREA_BUDGET_RANGES.find((r) => r.id === catalogState.budgetRangeId);
      if (budgetReadoutEl && rangeObj) {
        budgetReadoutEl.textContent =
          rangeObj.id === "all"
            ? "Todos los presupuestos"
            : `Rango: ${getBudgetLabel(rangeObj, catalogState.currency)}`;
      }

      if (budgetSlider && sliderValueEl) {
        budgetSlider.value = "15000000";
        catalogState.maxPrice = 15000000;
        sliderValueEl.textContent = "Sin límite";
      }

      renderCatalog();
    });
  }

  if (budgetSlider && sliderValueEl) {
    budgetSlider.addEventListener("input", () => {
      const maxVal = Number(budgetSlider.value);
      catalogState.maxPrice = maxVal;
      catalogState.budgetRangeId = "all";
      catalogState.visibleLimit = PAGE_SIZE;

      budgetContainer?.querySelectorAll(".budget-pill").forEach((p, idx) => {
        p.classList.toggle("is-active", idx === 0);
      });

      const unlimited = maxVal >= 15000000;
      sliderValueEl.textContent = unlimited
        ? "Sin límite"
        : `Hasta ${formatPrice(maxVal, catalogState.currency)}`;

      if (budgetReadoutEl) {
        budgetReadoutEl.textContent = unlimited
          ? "Todos los presupuestos"
          : `Tope máximo: ${formatPrice(maxVal, catalogState.currency)}`;
      }

      renderCatalog();
    });
  }

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      catalogState.search = searchInput.value.trim().toLowerCase();
      catalogState.visibleLimit = PAGE_SIZE;
      renderCatalog();
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener("change", () => {
      catalogState.sort = sortSelect.value;
      catalogState.visibleLimit = PAGE_SIZE;
      renderCatalog();
    });
  }

  if (loadMoreBtn) {
    loadMoreBtn.addEventListener("click", () => {
      catalogState.visibleLimit += PAGE_SIZE;
      renderCatalog();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      catalogState.category = "all";
      catalogState.subcategory = "all";
      catalogState.budgetRangeId = "all";
      catalogState.maxPrice = 15000000;
      catalogState.search = "";
      catalogState.sort = "featured";
      catalogState.onlyFavorites = false;
      catalogState.visibleLimit = PAGE_SIZE;

      catContainer?.querySelectorAll(".filter-btn").forEach((b, idx) => {
        b.classList.toggle("is-active", idx === 0);
        b.setAttribute("aria-selected", String(idx === 0));
      });
      budgetContainer?.querySelectorAll(".budget-pill").forEach((p, idx) => {
        p.classList.toggle("is-active", idx === 0);
      });
      if (wishBtn) {
        wishBtn.classList.remove("is-active");
        wishBtn.setAttribute("aria-pressed", "false");
      }
      if (budgetSlider) budgetSlider.value = "15000000";
      if (sliderValueEl) sliderValueEl.textContent = "Sin límite";
      if (budgetReadoutEl) budgetReadoutEl.textContent = "Todos los presupuestos";
      if (searchInput) searchInput.value = "";
      if (sortSelect) sortSelect.value = "featured";

      updateSubcategoryOptions();
      renderCatalog();
    });
  }
}

function getFilteredProducts() {
  const activeRange = AUREA_BUDGET_RANGES.find((r) => r.id === catalogState.budgetRangeId);
  const query = catalogState.search;

  let filtered = AUREA_PRODUCTS.filter((product) => {
    const matchCat = catalogState.category === "all" || product.category === catalogState.category;
    const matchSub = catalogState.subcategory === "all" || product.subcategory === catalogState.subcategory;
    const matchRange = !activeRange || (product.price >= activeRange.min && product.price <= activeRange.max);
    const matchSlider = catalogState.maxPrice >= 15000000 || product.price <= catalogState.maxPrice;
    const matchFav = !catalogState.onlyFavorites || wishlistIds.includes(product.id);
    const matchSearch =
      !query ||
      product.name.toLowerCase().includes(query) ||
      product.material.toLowerCase().includes(query) ||
      product.subcategory.toLowerCase().includes(query) ||
      product.categoryLabel.toLowerCase().includes(query) ||
      product.description.toLowerCase().includes(query);

    return matchCat && matchSub && matchRange && matchSlider && matchFav && matchSearch;
  });

  if (catalogState.sort === "price-asc") {
    filtered = [...filtered].sort((a, b) => a.price - b.price);
  } else if (catalogState.sort === "price-desc") {
    filtered = [...filtered].sort((a, b) => b.price - a.price);
  } else if (catalogState.sort === "name-asc") {
    filtered = [...filtered].sort((a, b) => a.name.localeCompare(b.name, "es"));
  } else {
    filtered = [...filtered].sort((a, b) => Number(b.featured) - Number(a.featured));
  }

  return filtered;
}

function renderCatalog() {
  const grid = document.getElementById("collections-grid");
  const counterEl = document.getElementById("catalog-counter");
  const emptyEl = document.getElementById("catalog-empty");
  const paginationEl = document.getElementById("catalog-pagination");
  const loadMoreBtn = document.getElementById("load-more-btn");

  if (!grid || typeof AUREA_PRODUCTS === "undefined") return;

  const filtered = getFilteredProducts();
  const visibleItems = filtered.slice(0, catalogState.visibleLimit);

  if (counterEl) {
    counterEl.textContent = `Mostrando ${visibleItems.length} de ${filtered.length} piezas`;
  }

  if (filtered.length === 0) {
    grid.innerHTML = "";
    if (emptyEl) emptyEl.hidden = false;
    if (paginationEl) paginationEl.hidden = true;
    return;
  }

  if (emptyEl) emptyEl.hidden = true;

  grid.innerHTML = visibleItems
    .map((product) => {
      const liked = wishlistIds.includes(product.id);
      return `
      <article class="collection-card" data-product-id="${product.id}">
        <div class="card-media">
          <img src="${product.image}" alt="${product.name}" loading="lazy" width="800" height="600" />
          <span class="card-badge">${product.badge}</span>
          <button
            type="button"
            class="card-wish-btn ${liked ? "is-liked" : ""}"
            data-wish-id="${product.id}"
            aria-label="${liked ? "Quitar de favoritos" : "Guardar en favoritos"}"
          >
            ${liked ? "♥" : "♡"}
          </button>
        </div>
        <div class="card-body">
          <div class="card-meta">
            <span>${product.categoryLabel} · ${product.subcategory}</span>
          </div>
          <h3>${product.name}</h3>
          <p class="card-material">${product.material}</p>
          <p class="card-desc">${product.description}</p>
          <div class="card-price-row">
            <strong class="card-price">${formatPrice(product.price, catalogState.currency)}</strong>
          </div>
          <div class="card-actions">
            <button type="button" class="btn-card-detail" data-detail-id="${product.id}">
              Ver detalle
            </button>
            <button type="button" class="btn-card-add" data-add-id="${product.id}">
              + Añadir a bolsa
            </button>
          </div>
        </div>
      </article>
    `;
    })
    .join("");

  if (paginationEl && loadMoreBtn) {
    const remaining = filtered.length - visibleItems.length;
    paginationEl.hidden = remaining <= 0;
    if (remaining > 0) {
      loadMoreBtn.textContent = `Mostrar ${Math.min(PAGE_SIZE, remaining)} piezas más (${remaining} restantes)`;
    }
  }
}

function toggleWishlist(productId) {
  const exists = wishlistIds.includes(productId);
  wishlistIds = exists
    ? wishlistIds.filter((id) => id !== productId)
    : [...wishlistIds, productId];

  saveWishlist();
  updateWishlistCounter();
  renderCatalog();

  if (activeModalProduct && activeModalProduct.id === productId) {
    updateModalWishlistBtn(productId);
  }

  const compareModal = document.getElementById("compare-modal");
  if (compareModal && !compareModal.hidden) {
    renderCompareModal();
  }
}

function updateWishlistCounter() {
  const wishCountEl = document.getElementById("wishlist-count");
  const compareCountEl = document.getElementById("compare-count");
  if (wishCountEl) wishCountEl.textContent = String(wishlistIds.length);
  if (compareCountEl) compareCountEl.textContent = String(wishlistIds.length);
}

function updateModalWishlistBtn(productId) {
  const btn = document.getElementById("modal-wishlist-btn");
  if (!btn) return;
  const liked = wishlistIds.includes(productId);
  btn.textContent = liked ? "♥ Guardado" : "♡ Guardar";
}

function initPieceModal() {
  const grid = document.getElementById("collections-grid");
  const modal = document.getElementById("piece-modal");
  const backdrop = document.getElementById("modal-backdrop");
  const closeBtn = document.getElementById("modal-close");
  const addCartBtn = document.getElementById("modal-add-cart-btn");
  const wishModalBtn = document.getElementById("modal-wishlist-btn");
  const waModalBtn = document.getElementById("modal-whatsapp-btn");
  const sizeGuideLink = document.getElementById("modal-size-guide-link");

  const imgEl = document.getElementById("modal-image");
  const titleEl = document.getElementById("modal-title");
  const categoryEl = document.getElementById("modal-category");
  const priceEl = document.getElementById("modal-price");
  const descEl = document.getElementById("modal-desc");
  const metalSelect = document.getElementById("modal-metal");
  const sizeSelect = document.getElementById("modal-size");
  const engravingInput = document.getElementById("modal-engraving");

  // Calculadora rápida integrada dentro del modal de anillos / pulseras
  const inlineCalcToggle = document.getElementById("modal-inline-calc-toggle");
  const inlineCalcBox = document.getElementById("modal-inline-calc");
  const inlineCalcSlider = document.getElementById("inline-calc-slider");
  const inlineCalcReadout = document.getElementById("inline-calc-readout");
  const inlineApplyBtn = document.getElementById("inline-apply-size-btn");
  const inlineTabs = inlineCalcBox?.querySelectorAll("[data-inline-mode]");

  let inlineMode = "finger";
  let inlineRecommendedSize = "Talla 7";

  if (!grid || !modal) return;

  const updateInlineCalc = () => {
    if (!inlineCalcSlider || !inlineCalcReadout) return;
    const val = Number(inlineCalcSlider.value);

    if (inlineMode === "finger") {
      const match = matchRingByCircumference(val);
      inlineRecommendedSize = match.label;
      inlineCalcReadout.textContent = `${val} mm contorno → ${match.label} (${match.diameter} mm Ø)`;
    } else if (inlineMode === "diameter") {
      const match = matchRingByDiameter(val);
      inlineRecommendedSize = match.label;
      inlineCalcReadout.textContent = `${val.toFixed(1)} mm Ø → ${match.label} (${match.mm} mm contorno)`;
    } else {
      const rec = recommendBraceletSize(val, 1.5);
      inlineRecommendedSize = rec.label;
      inlineCalcReadout.textContent = `${val.toFixed(1)} cm muñeca → ${rec.label}`;
    }
  };

  const setInlineMode = (mode) => {
    inlineMode = mode;
    inlineTabs?.forEach((t) => t.classList.toggle("is-active", t.dataset.inlineMode === mode));
    if (!inlineCalcSlider) return;

    if (mode === "finger") {
      inlineCalcSlider.min = "48";
      inlineCalcSlider.max = "67";
      inlineCalcSlider.step = "0.5";
      inlineCalcSlider.value = "54";
    } else if (mode === "diameter") {
      inlineCalcSlider.min = "15.3";
      inlineCalcSlider.max = "21.4";
      inlineCalcSlider.step = "0.1";
      inlineCalcSlider.value = "17.3";
    } else {
      inlineCalcSlider.min = "12.0";
      inlineCalcSlider.max = "21.0";
      inlineCalcSlider.step = "0.5";
      inlineCalcSlider.value = "16.0";
    }
    updateInlineCalc();
  };

  inlineTabs?.forEach((tab) => {
    tab.addEventListener("click", () => setInlineMode(tab.dataset.inlineMode || "finger"));
  });
  inlineCalcSlider?.addEventListener("input", updateInlineCalc);

  inlineApplyBtn?.addEventListener("click", () => {
    selectClosestSizeOption(sizeSelect, inlineRecommendedSize);
    if (inlineCalcBox) inlineCalcBox.hidden = true;
    showCartToast(`Talla aplicada: ${sizeSelect?.value || inlineRecommendedSize}`);
  });

  inlineCalcToggle?.addEventListener("click", () => {
    if (!inlineCalcBox) return;
    inlineCalcBox.hidden = !inlineCalcBox.hidden;
    if (!inlineCalcBox.hidden) updateInlineCalc();
  });

  const updateWhatsAppLink = () => {
    if (!waModalBtn || !activeModalProduct) return;
    const metal = metalSelect?.value || activeModalProduct.material;
    const size = sizeSelect?.value || "Estándar";
    const engraving = engravingInput?.value.trim();
    const engText = engraving ? `, Grabado: "${engraving}"` : "";
    const msg = `Hola Áurea Joyería Bocagrande, me interesa la pieza "${activeModalProduct.name}" (Metal: ${metal}, Talla: ${size}${engText}) vista en su catálogo (${formatPrice(activeModalProduct.price, catalogState.currency)}).`;
    waModalBtn.href = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(msg)}`;
  };

  const openProductModal = (product, preselectedSize = null) => {
    activeModalProduct = product;
    if (imgEl) {
      imgEl.src = product.image;
      imgEl.alt = product.name;
    }
    if (categoryEl) categoryEl.textContent = `${product.categoryLabel} · ${product.subcategory}`;
    if (titleEl) titleEl.textContent = product.name;
    if (priceEl) priceEl.textContent = formatPrice(product.price, catalogState.currency);
    if (descEl) descEl.textContent = product.description;

    if (metalSelect) {
      metalSelect.innerHTML = (product.metals || [product.material])
        .map((m) => `<option value="${m}">${m}</option>`)
        .join("");
    }
    if (sizeSelect) {
      sizeSelect.innerHTML = (product.sizes || ["Estándar"])
        .map((s) => `<option value="${s}">${s}</option>`)
        .join("");
      if (preselectedSize) {
        selectClosestSizeOption(sizeSelect, preselectedSize);
      }
    }
    if (engravingInput) engravingInput.value = "";

    const isRingOrBracelet =
      product.category === "anillos" ||
      product.category === "pulseras" ||
      product.subcategory.toLowerCase().includes("anillo") ||
      product.subcategory.toLowerCase().includes("pulsera");

    if (inlineCalcToggle && inlineCalcBox) {
      inlineCalcToggle.hidden = !isRingOrBracelet;
      inlineCalcBox.hidden = true;
      if (isRingOrBracelet) {
        setInlineMode(product.category === "pulseras" ? "wrist" : "finger");
      }
    }

    updateModalWishlistBtn(product.id);
    updateWhatsAppLink();
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  };

  openPieceModalHandler = openProductModal;

  const closeModal = () => {
    modal.hidden = true;
    activeModalProduct = null;
    document.body.style.overflow = "";
  };

  metalSelect?.addEventListener("change", updateWhatsAppLink);
  sizeSelect?.addEventListener("change", updateWhatsAppLink);
  engravingInput?.addEventListener("input", updateWhatsAppLink);

  grid.addEventListener("click", (event) => {
    const wishBtn = event.target.closest("[data-wish-id]");
    if (wishBtn) {
      toggleWishlist(wishBtn.dataset.wishId);
      return;
    }

    const detailBtn = event.target.closest("[data-detail-id]");
    if (detailBtn) {
      const product = AUREA_PRODUCTS.find((p) => p.id === detailBtn.dataset.detailId);
      if (product) openProductModal(product);
      return;
    }

    const addBtn = event.target.closest("[data-add-id]");
    if (addBtn) {
      const product = AUREA_PRODUCTS.find((p) => p.id === addBtn.dataset.addId);
      if (product && typeof AureaCart !== "undefined") {
        AureaCart.addItem(product);
      }
    }
  });

  wishModalBtn?.addEventListener("click", () => {
    if (activeModalProduct) toggleWishlist(activeModalProduct.id);
  });

  addCartBtn?.addEventListener("click", () => {
    if (!activeModalProduct || typeof AureaCart === "undefined") return;
    AureaCart.addItem(activeModalProduct, {
      metal: metalSelect?.value,
      size: sizeSelect?.value,
      engraving: engravingInput?.value,
    });
    closeModal();
    AureaCart.openDrawer();
  });

  sizeGuideLink?.addEventListener("click", () => {
    returnToProductModal = activeModalProduct;
    const isBracelet = returnToProductModal?.category === "pulseras";
    closeModal();

    const sgModal = document.getElementById("size-guide-modal");
    const applyWrap = document.getElementById("size-guide-apply-wrap");
    if (applyWrap) applyWrap.hidden = !returnToProductModal;
    if (sgModal) {
      sgModal.hidden = false;
      document.body.style.overflow = "hidden";
      const targetTab = sgModal.querySelector(
        `[data-size-mode="${isBracelet ? "wrist" : "finger"}"]`
      );
      targetTab?.click();
    }
  });

  closeBtn?.addEventListener("click", closeModal);
  backdrop?.addEventListener("click", closeModal);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.hidden) {
      closeModal();
    }
  });
}

/**
 * Calculadora interactiva de talla: contorno del dedo (mm), diámetro de anillo (mm) y pulseras.
 */
function initSizeGuideModal() {
  const modal = document.getElementById("size-guide-modal");
  const openBtn = document.getElementById("open-size-guide");
  const closeBtn = document.getElementById("size-guide-close");
  const backdrop = document.getElementById("size-guide-backdrop");
  const applyWrap = document.getElementById("size-guide-apply-wrap");
  const applyBtn = document.getElementById("apply-calculated-size-btn");

  const modeTabs = modal?.querySelectorAll("[data-size-mode]");
  const panelFinger = document.getElementById("size-panel-finger");
  const panelDiameter = document.getElementById("size-panel-diameter");
  const panelWrist = document.getElementById("size-panel-wrist");

  // Modo 1: Contorno
  const fingerSlider = document.getElementById("finger-mm-slider");
  const fingerValueEl = document.getElementById("finger-mm-value");
  const fingerResultEl = document.getElementById("recommended-ring-size");

  // Modo 2: Diámetro
  const diameterSlider = document.getElementById("ring-diameter-slider");
  const diameterValueEl = document.getElementById("ring-diameter-value");
  const diameterResultEl = document.getElementById("recommended-diameter-size");
  const visualCircle = document.getElementById("ring-visual-circle");
  const visualLabel = document.getElementById("ring-visual-label");

  // Modo 3: Muñeca / Pulseras
  const wristSlider = document.getElementById("wrist-cm-slider");
  const wristValueEl = document.getElementById("wrist-cm-value");
  const wristResultEl = document.getElementById("recommended-wrist-size");
  const fitPills = modal?.querySelectorAll("[data-wrist-fit]");

  let activeMode = "finger";
  let wristFitOffset = 1.5;

  if (!modal) return;

  const updateFinger = (mm) => {
    if (fingerValueEl) fingerValueEl.textContent = `${mm} mm`;
    const match = matchRingByCircumference(mm);
    if (fingerResultEl) {
      fingerResultEl.textContent = `${match.label} (${match.diameter} mm diámetro)`;
    }
    if (activeMode === "finger") latestCalculatedSizeLabel = match.label;
  };

  const updateDiameter = (diameter) => {
    if (diameterValueEl) diameterValueEl.textContent = `${diameter.toFixed(1)} mm`;
    const match = matchRingByDiameter(diameter);
    if (diameterResultEl) {
      diameterResultEl.textContent = `${match.label} (${match.mm.toFixed(1)} mm contorno)`;
    }
    if (visualCircle) {
      const px = Math.round(diameter * 3.7);
      visualCircle.style.width = `${px}px`;
      visualCircle.style.height = `${px}px`;
    }
    if (visualLabel) visualLabel.textContent = `${diameter.toFixed(1)} mm`;
    if (activeMode === "diameter") latestCalculatedSizeLabel = match.label;
  };

  const updateWrist = (cm) => {
    if (wristValueEl) wristValueEl.textContent = `${cm.toFixed(1)} cm`;
    const rec = recommendBraceletSize(cm, wristFitOffset);
    if (wristResultEl) wristResultEl.textContent = `${rec.label} (${rec.note})`;
    if (activeMode === "wrist") latestCalculatedSizeLabel = rec.label;
  };

  const switchMode = (mode) => {
    activeMode = mode;
    modeTabs?.forEach((t) => t.classList.toggle("is-active", t.dataset.sizeMode === mode));
    if (panelFinger) panelFinger.hidden = mode !== "finger";
    if (panelDiameter) panelDiameter.hidden = mode !== "diameter";
    if (panelWrist) panelWrist.hidden = mode !== "wrist";

    if (mode === "finger" && fingerSlider) updateFinger(Number(fingerSlider.value));
    if (mode === "diameter" && diameterSlider) updateDiameter(Number(diameterSlider.value));
    if (mode === "wrist" && wristSlider) updateWrist(Number(wristSlider.value));
  };

  modeTabs?.forEach((tab) => {
    tab.addEventListener("click", () => switchMode(tab.dataset.sizeMode || "finger"));
  });

  fitPills?.forEach((pill) => {
    pill.addEventListener("click", () => {
      wristFitOffset = Number(pill.dataset.wristFit) || 1.5;
      fitPills.forEach((p) => p.classList.toggle("is-active", p === pill));
      if (wristSlider) updateWrist(Number(wristSlider.value));
    });
  });

  fingerSlider?.addEventListener("input", () => updateFinger(Number(fingerSlider.value)));
  diameterSlider?.addEventListener("input", () => updateDiameter(Number(diameterSlider.value)));
  wristSlider?.addEventListener("input", () => updateWrist(Number(wristSlider.value)));

  const close = () => {
    modal.hidden = true;
    document.body.style.overflow = "";
  };

  openBtn?.addEventListener("click", () => {
    returnToProductModal = null;
    if (applyWrap) applyWrap.hidden = true;
    switchMode("finger");
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  });

  applyBtn?.addEventListener("click", () => {
    const product = returnToProductModal;
    close();
    if (product && openPieceModalHandler) {
      openPieceModalHandler(product, latestCalculatedSizeLabel);
      showCartToast(`Talla recomendada (${latestCalculatedSizeLabel}) seleccionada`);
    }
    returnToProductModal = null;
  });

  closeBtn?.addEventListener("click", close);
  backdrop?.addEventListener("click", close);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.hidden) close();
  });
}

/**
 * Comparador lado a lado de Lista de Deseos / Favoritos.
 */
function renderCompareModal() {
  const grid = document.getElementById("compare-grid");
  const emptyEl = document.getElementById("compare-empty");
  const footerEl = document.getElementById("compare-footer");
  const waBtn = document.getElementById("compare-whatsapp-btn");

  if (!grid) return;

  const favorites = getWishlistProducts();

  if (favorites.length === 0) {
    grid.innerHTML = "";
    if (emptyEl) emptyEl.hidden = false;
    if (footerEl) footerEl.hidden = true;
    return;
  }

  if (emptyEl) emptyEl.hidden = true;
  if (footerEl) footerEl.hidden = false;

  grid.innerHTML = favorites
    .map(
      (item) => `
      <article class="compare-card">
        <div class="compare-card-head">
          <img src="${item.image}" alt="${item.name}" />
          <button type="button" class="compare-remove-btn" data-compare-remove="${item.id}" aria-label="Quitar de favoritos">&times;</button>
        </div>
        <span class="compare-cat">${item.categoryLabel} · ${item.subcategory}</span>
        <h4>${item.name}</h4>
        <strong class="compare-price">${formatPrice(item.price, catalogState.currency)}</strong>
        <dl class="compare-specs">
          <div>
            <dt>Material / Gemas</dt>
            <dd>${item.material}</dd>
          </div>
          <div>
            <dt>Metales disponibles</dt>
            <dd>${(item.metals || []).join(", ")}</dd>
          </div>
          <div>
            <dt>Tallas</dt>
            <dd>${(item.sizes || []).slice(0, 4).join(", ")}${(item.sizes || []).length > 4 ? "…" : ""}</dd>
          </div>
        </dl>
        <div class="compare-card-actions">
          <button type="button" class="btn btn-gold btn-sm" data-compare-add="${item.id}">+ Bolsa</button>
          <button type="button" class="btn btn-ghost-light btn-sm" data-compare-detail="${item.id}">Detalle</button>
        </div>
      </article>
    `
    )
    .join("");

  if (waBtn) {
    const summaryLines = favorites.map(
      (f, idx) => `${idx + 1}. ${f.name} (${f.material}) — ${formatPrice(f.price, catalogState.currency)}`
    );
    const msg = `Hola Áurea Joyería Bocagrande, estoy comparando estas piezas favoritas y quisiera asesoría:\n\n${summaryLines.join("\n")}`;
    waBtn.href = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(msg)}`;
  }
}

function initCompareModal() {
  const modal = document.getElementById("compare-modal");
  const openBtn = document.getElementById("open-compare-btn");
  const closeBtn = document.getElementById("compare-close");
  const backdrop = document.getElementById("compare-backdrop");
  const grid = document.getElementById("compare-grid");
  const bookBtn = document.getElementById("compare-book-btn");
  const clearBtn = document.getElementById("compare-clear-btn");

  if (!modal) return;

  const openCompare = () => {
    renderCompareModal();
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  };

  const closeCompare = () => {
    modal.hidden = true;
    document.body.style.overflow = "";
  };

  openBtn?.addEventListener("click", openCompare);
  closeBtn?.addEventListener("click", closeCompare);
  backdrop?.addEventListener("click", closeCompare);

  grid?.addEventListener("click", (event) => {
    const removeBtn = event.target.closest("[data-compare-remove]");
    if (removeBtn) {
      toggleWishlist(removeBtn.dataset.compareRemove);
      return;
    }

    const addBtn = event.target.closest("[data-compare-add]");
    if (addBtn) {
      const product = AUREA_PRODUCTS.find((p) => p.id === addBtn.dataset.compareAdd);
      if (product && typeof AureaCart !== "undefined") {
        AureaCart.addItem(product);
      }
      return;
    }

    const detailBtn = event.target.closest("[data-compare-detail]");
    if (detailBtn) {
      const product = AUREA_PRODUCTS.find((p) => p.id === detailBtn.dataset.compareDetail);
      if (product && openPieceModalHandler) {
        closeCompare();
        openPieceModalHandler(product);
      }
    }
  });

  bookBtn?.addEventListener("click", () => {
    const favorites = getWishlistProducts();
    closeCompare();

    const collectionSelect = document.getElementById("collection");
    const messageEl = document.getElementById("message");
    const contactSection = document.getElementById("contacto");

    if (collectionSelect && favorites[0]) {
      const catMap = {
        anillos: "Anillos y Sortijas",
        collares: "Collares, Cadenas y Dijes",
        aretes: "Aretes y Piercings",
        pulseras: "Pulseras y Conjuntos",
        relojes: "Relojería y Esmeraldas",
        especiales: "Caballero, Bebé, Inversión o Cuidado",
      };
      collectionSelect.value = catMap[favorites[0].category] || "Anillos y Sortijas";
    }

    if (messageEl && favorites.length > 0) {
      const names = favorites.map((f) => f.name).join(", ");
      const text = `Deseo agendar cita privada para ver y comparar estas piezas favoritas: ${names}.`;
      messageEl.value = text.slice(0, 440);
      messageEl.dispatchEvent(new Event("input"));
    }

    contactSection?.scrollIntoView({ behavior: "smooth" });
    setTimeout(() => document.getElementById("full-name")?.focus(), 450);
  });

  clearBtn?.addEventListener("click", () => {
    wishlistIds = [];
    saveWishlist();
    updateWishlistCounter();
    renderCatalog();
    renderCompareModal();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.hidden) closeCompare();
  });
}

function initBespokeCta() {
  const btn = document.getElementById("start-bespoke-btn");
  if (!btn) return;

  btn.addEventListener("click", () => {
    const collectionSelect = document.getElementById("collection");
    const messageEl = document.getElementById("message");
    const contactSection = document.getElementById("contacto");

    if (collectionSelect) {
      collectionSelect.value = "Diseño a Medida (Bespoke)";
    }
    if (messageEl && !messageEl.value.trim()) {
      messageEl.value = "Quisiera iniciar un diseño Bespoke a medida (boceto 3D y selección de gemas) con los maestros joyeros de Bocagrande.";
      messageEl.dispatchEvent(new Event("input"));
    }
    contactSection?.scrollIntoView({ behavior: "smooth" });
    setTimeout(() => document.getElementById("full-name")?.focus(), 450);
  });
}

function initScrollReveal() {
  const elements = document.querySelectorAll("[data-reveal]");
  if (!elements.length) return;

  if (!("IntersectionObserver" in window)) {
    elements.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
  );

  elements.forEach((el) => observer.observe(el));
}

function initLuxuryCounters() {
  const counters = document.querySelectorAll(".stat-value[data-count]");
  if (!counters.length) return;

  const animate = (el) => {
    const target = Number(el.dataset.count) || 0;
    const suffix = el.dataset.suffix || "";
    const duration = 1150;
    const start = performance.now();

    const frame = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);
      el.textContent = `${current.toLocaleString("en-US")}${suffix}`;
      if (progress < 1) requestAnimationFrame(frame);
    };

    requestAnimationFrame(frame);
  };

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animate(entry.target);
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.4 }
  );

  counters.forEach((counter) => observer.observe(counter));
}

function setFooterYear() {
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}
