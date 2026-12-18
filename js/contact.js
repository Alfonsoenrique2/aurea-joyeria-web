/* ==========================================================================
   Áurea Joyería — Validación y envío en frontend del formulario de contacto
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initConciergeCopy();
  initLuxuryContactForm();
});

const MAX_MSG_LEN = 450;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function initConciergeCopy() {
  const copyBtn = document.getElementById("copy-email-btn");
  if (!copyBtn) return;

  copyBtn.addEventListener("click", async () => {
    const email = "alfonsoenrique2007@icloud.com";
    try {
      await navigator.clipboard.writeText(email);
      copyBtn.textContent = "¡Copiado!";
    } catch {
      copyBtn.textContent = email;
    }

    setTimeout(() => {
      copyBtn.textContent = "Copiar";
    }, 2000);
  });
}

function initLuxuryContactForm() {
  const form = document.getElementById("contact-form");
  const confirmationBox = document.getElementById("form-confirmation");
  const confirmationText = document.getElementById("confirmation-text");
  const referenceCodeEl = document.getElementById("reference-code");
  const resetBtn = document.getElementById("reset-form-btn");
  const submitBtn = document.getElementById("submit-btn");

  const fullNameInput = document.getElementById("full-name");
  const emailInput = document.getElementById("email");
  const phoneInput = document.getElementById("phone");
  const collectionSelect = document.getElementById("collection");
  const messageInput = document.getElementById("message");
  const privacyCheckbox = document.getElementById("privacy");
  const charCounter = document.getElementById("char-counter");

  if (!form || !confirmationBox) return;

  const setError = (inputEl, errorId, msg) => {
    const errorEl = document.getElementById(errorId);
    const groupEl = inputEl.closest(".form-group");
    if (errorEl) errorEl.textContent = msg;
    if (groupEl) groupEl.classList.toggle("has-error", Boolean(msg));
    return !msg;
  };

  const validateName = () => {
    if (fullNameInput.value.trim().length < 3) {
      return setError(fullNameInput, "error-full-name", "Por favor ingresa tu nombre completo (mínimo 3 caracteres).");
    }
    return setError(fullNameInput, "error-full-name", "");
  };

  const validateEmail = () => {
    if (!EMAIL_REGEX.test(emailInput.value.trim())) {
      return setError(emailInput, "error-email", "Ingresa un correo electrónico válido.");
    }
    return setError(emailInput, "error-email", "");
  };

  const validateCollection = () => {
    if (!collectionSelect.value) {
      return setError(collectionSelect, "error-collection", "Selecciona una colección o servicio de interés.");
    }
    return setError(collectionSelect, "error-collection", "");
  };

  const validateMessage = () => {
    const val = messageInput.value.trim();
    if (val.length < 12) {
      return setError(messageInput, "error-message", "Comparte un breve detalle de tu consulta (mínimo 12 caracteres).");
    }
    if (val.length > MAX_MSG_LEN) {
      return setError(messageInput, "error-message", `El mensaje no debe exceder ${MAX_MSG_LEN} caracteres.`);
    }
    return setError(messageInput, "error-message", "");
  };

  const validatePrivacy = () => {
    if (!privacyCheckbox.checked) {
      return setError(privacyCheckbox, "error-privacy", "Debes aceptar la autorización de contacto.");
    }
    return setError(privacyCheckbox, "error-privacy", "");
  };

  messageInput.addEventListener("input", () => {
    const len = messageInput.value.length;
    if (charCounter) {
      charCounter.textContent = `${len} / ${MAX_MSG_LEN}`;
      charCounter.style.color = len > MAX_MSG_LEN ? "#C83E3E" : "";
    }
    if (messageInput.closest(".form-group")?.classList.contains("has-error")) {
      validateMessage();
    }
  });

  fullNameInput.addEventListener("blur", validateName);
  emailInput.addEventListener("blur", validateEmail);
  collectionSelect.addEventListener("change", validateCollection);
  privacyCheckbox.addEventListener("change", validatePrivacy);

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const valid = [
      validateName(),
      validateEmail(),
      validateCollection(),
      validateMessage(),
      validatePrivacy(),
    ].every(Boolean);

    if (!valid) {
      const firstInvalid = form.querySelector(".has-error input, .has-error select, .has-error textarea");
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    submitBtn.disabled = true;
    submitBtn.classList.add("is-loading");
    const btnLabel = submitBtn.querySelector(".btn-label");
    if (btnLabel) btnLabel.textContent = "Registrando solicitud...";

    const inquiry = {
      ref: `AUR-${Math.floor(100000 + Math.random() * 900000)}`,
      fullName: fullNameInput.value.trim(),
      email: emailInput.value.trim(),
      phone: phoneInput.value.trim() || "No especificado",
      collection: collectionSelect.value,
      message: messageInput.value.trim(),
      timestamp: new Date().toISOString(),
    };

    setTimeout(() => {
      try {
        const list = JSON.parse(localStorage.getItem("aurea_inquiries") || "[]");
        list.push(inquiry);
        localStorage.setItem("aurea_inquiries", JSON.stringify(list));
      } catch {
        // Continuar si el navegador restringe localStorage
      }

      if (confirmationText) {
        confirmationText.textContent = `Estimado/a ${inquiry.fullName}, nuestro concierge ha registrado tu interés en "${inquiry.collection}" y te responderá a ${inquiry.email}.`;
      }
      if (referenceCodeEl) {
        referenceCodeEl.textContent = inquiry.ref;
      }

      form.hidden = true;
      confirmationBox.hidden = false;

      submitBtn.disabled = false;
      submitBtn.classList.remove("is-loading");
      if (btnLabel) btnLabel.textContent = "Enviar solicitud privada";
    }, 650);
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      form.reset();
      if (charCounter) charCounter.textContent = `0 / ${MAX_MSG_LEN}`;
      form.querySelectorAll(".has-error").forEach((el) => el.classList.remove("has-error"));
      form.querySelectorAll(".field-error").forEach((el) => {
        el.textContent = "";
      });
      confirmationBox.hidden = true;
      form.hidden = false;
      fullNameInput.focus();
    });
  }
}
