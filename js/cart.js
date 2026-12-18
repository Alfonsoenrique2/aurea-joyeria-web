/* ==========================================================================
   Áurea Joyería — Carrito de compras con soporte COP / USD y WhatsApp
   ========================================================================== */

const CART_STORAGE_KEY = "aurea_shopping_cart_v2";
const WHATSAPP_NUMBER = "573125752149";

const AureaCart = (() => {
  let items = loadCart();

  function loadCart() {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignorar si localStorage no está disponible
    }
  }

  function getActiveCurrency() {
    return typeof getCurrentCurrency === "function" ? getCurrentCurrency() : "COP";
  }

  function addItem(product, options = {}) {
    const metal = options.metal || product.metals?.[0] || product.material;
    const size = options.size || product.sizes?.[0] || "Estándar";
    const engraving = (options.engraving || "").trim();
    const key = `${product.id}__${metal}__${size}__${engraving}`;

    const existing = items.find((item) => item.key === key);
    if (existing) {
      existing.quantity += 1;
    } else {
      items.push({
        key,
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        metal,
        size,
        engraving,
        quantity: 1,
      });
    }

    saveCart();
    renderCart();
    showCartToast(`"${product.name}" añadido a tu bolsa`);
  }

  function updateQuantity(key, delta) {
    const target = items.find((item) => item.key === key);
    if (!target) return;

    target.quantity += delta;
    if (target.quantity <= 0) {
      items = items.filter((item) => item.key !== key);
    }

    saveCart();
    renderCart();
  }

  function removeItem(key) {
    items = items.filter((item) => item.key !== key);
    saveCart();
    renderCart();
  }

  function clearCart() {
    items = [];
    saveCart();
    renderCart();
  }

  function getTotals() {
    return items.reduce(
      (acc, item) => {
        acc.count += item.quantity;
        acc.subtotal += item.price * item.quantity;
        return acc;
      },
      { count: 0, subtotal: 0 }
    );
  }

  function buildWhatsAppUrl() {
    const currency = getActiveCurrency();
    const { subtotal } = getTotals();
    const lines = items.map((item, idx) => {
      const eng = item.engraving ? ` | Grabado: "${item.engraving}"` : "";
      return `${idx + 1}. ${item.name} (x${item.quantity}) - ${item.metal}, ${item.size}${eng} [${formatPrice(item.price * item.quantity, currency)}]`;
    });

    const msg = `Hola Áurea Joyería Bocagrande, deseo consultar / reservar esta selección:\n\n${lines.join("\n")}\n\nSubtotal estimado: ${formatPrice(subtotal, currency)}`;
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
  }

  function openDrawer() {
    const drawer = document.getElementById("cart-drawer");
    const backdrop = document.getElementById("cart-backdrop");
    if (!drawer || !backdrop) return;
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    backdrop.classList.add("is-visible");
    document.body.style.overflow = "hidden";
  }

  function closeDrawer() {
    const drawer = document.getElementById("cart-drawer");
    const backdrop = document.getElementById("cart-backdrop");
    if (!drawer || !backdrop) return;
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    backdrop.classList.remove("is-visible");
    document.body.style.overflow = "";
  }

  function renderCart() {
    const countBadge = document.getElementById("cart-count");
    const listEl = document.getElementById("cart-items-list");
    const emptyEl = document.getElementById("cart-empty");
    const footerEl = document.getElementById("cart-footer");
    const subtotalEl = document.getElementById("cart-subtotal");
    const orderSuccessEl = document.getElementById("cart-order-success");
    const whatsappBtn = document.getElementById("cart-whatsapp-btn");
    const floatWhatsappBtn = document.getElementById("whatsapp-float");

    const currency = getActiveCurrency();
    const { count, subtotal } = getTotals();

    if (countBadge) {
      countBadge.textContent = String(count);
      countBadge.classList.toggle("is-empty", count === 0);
    }

    if (floatWhatsappBtn) {
      floatWhatsappBtn.href =
        items.length > 0
          ? buildWhatsAppUrl()
          : `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hola Áurea Joyería Bocagrande, quisiera recibir asesoría privada.")}`;
    }

    if (!listEl || !emptyEl || !footerEl) return;

    if (items.length === 0) {
      listEl.innerHTML = "";
      emptyEl.hidden = false;
      footerEl.hidden = true;
      return;
    }

    if (orderSuccessEl && !orderSuccessEl.hidden) {
      orderSuccessEl.hidden = true;
    }

    emptyEl.hidden = true;
    footerEl.hidden = false;

    listEl.innerHTML = items
      .map(
        (item) => `
        <li class="cart-item" data-cart-key="${escapeHtml(item.key)}">
          <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" class="cart-item-img" />
          <div class="cart-item-info">
            <div class="cart-item-head">
              <h4>${escapeHtml(item.name)}</h4>
              <button type="button" class="cart-remove-btn" data-remove-key="${escapeHtml(item.key)}" aria-label="Eliminar pieza">&times;</button>
            </div>
            <p class="cart-item-meta">${escapeHtml(item.metal)} · ${escapeHtml(item.size)}</p>
            ${
              item.engraving
                ? `<p class="cart-item-engraving">Grabado: “${escapeHtml(item.engraving)}”</p>`
                : ""
            }
            <div class="cart-item-bottom">
              <div class="qty-control" aria-label="Cantidad">
                <button type="button" class="qty-btn" data-qty-delta="-1" data-qty-key="${escapeHtml(item.key)}" aria-label="Disminuir cantidad">−</button>
                <span>${item.quantity}</span>
                <button type="button" class="qty-btn" data-qty-delta="1" data-qty-key="${escapeHtml(item.key)}" aria-label="Aumentar cantidad">+</button>
              </div>
              <strong class="cart-item-price">${formatPrice(item.price * item.quantity, currency)}</strong>
            </div>
          </div>
        </li>
      `
      )
      .join("");

    if (subtotalEl) {
      subtotalEl.textContent = formatPrice(subtotal, currency);
    }

    if (whatsappBtn) {
      whatsappBtn.href = buildWhatsAppUrl();
    }
  }

  function init() {
    const toggleBtn = document.getElementById("cart-toggle");
    const closeBtn = document.getElementById("cart-close");
    const backdrop = document.getElementById("cart-backdrop");
    const listEl = document.getElementById("cart-items-list");
    const exploreBtn = document.getElementById("cart-explore-btn");
    const checkoutBtn = document.getElementById("cart-checkout-btn");
    const clearBtn = document.getElementById("cart-clear-btn");
    const orderSuccessEl = document.getElementById("cart-order-success");
    const orderCodeEl = document.getElementById("cart-order-code");
    const orderSummaryEl = document.getElementById("cart-order-summary");

    if (toggleBtn) toggleBtn.addEventListener("click", openDrawer);
    if (closeBtn) closeBtn.addEventListener("click", closeDrawer);
    if (backdrop) backdrop.addEventListener("click", closeDrawer);
    if (exploreBtn) exploreBtn.addEventListener("click", closeDrawer);

    if (clearBtn) {
      clearBtn.addEventListener("click", () => clearCart());
    }

    if (listEl) {
      listEl.addEventListener("click", (event) => {
        const removeBtn = event.target.closest("[data-remove-key]");
        if (removeBtn) {
          removeItem(removeBtn.dataset.removeKey);
          return;
        }

        const qtyBtn = event.target.closest("[data-qty-key]");
        if (qtyBtn) {
          updateQuantity(qtyBtn.dataset.qtyKey, Number(qtyBtn.dataset.qtyDelta));
        }
      });
    }

    if (checkoutBtn) {
      checkoutBtn.addEventListener("click", () => {
        const { count, subtotal } = getTotals();
        if (count === 0) return;

        const currency = getActiveCurrency();
        const code = `AUR-PED-${Math.floor(100000 + Math.random() * 900000)}`;
        if (orderCodeEl) orderCodeEl.textContent = code;
        if (orderSummaryEl) {
          orderSummaryEl.textContent = `Has reservado ${count} ${count === 1 ? "pieza" : "piezas"} por ${formatPrice(subtotal, currency)} con envío blindado asegurado. Un asesor de nuestra boutique en Bocagrande te contactará para coordinar pago y entrega.`;
        }

        clearCart();
        const emptyEl = document.getElementById("cart-empty");
        if (emptyEl) emptyEl.hidden = true;
        if (orderSuccessEl) orderSuccessEl.hidden = false;
      });
    }

    document.addEventListener("keydown", (event) => {
      const drawer = document.getElementById("cart-drawer");
      if (event.key === "Escape" && drawer?.classList.contains("is-open")) {
        closeDrawer();
      }
    });

    renderCart();
  }

  return {
    init,
    addItem,
    openDrawer,
    closeDrawer,
    renderCart,
    getTotals,
  };
})();

let toastTimeoutId = null;

function showCartToast(message) {
  const toast = document.getElementById("cart-toast");
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("is-visible");

  clearTimeout(toastTimeoutId);
  toastTimeoutId = setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2600);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

document.addEventListener("DOMContentLoaded", () => {
  AureaCart.init();
});
