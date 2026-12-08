(() => {
  const NEWSLETTER_KEY = "ngopi-kuy-newsletter";
  const form = document.querySelector("#form-newsletter");
  const emailInput = document.querySelector("#newsletter-email");
  const emailError = document.querySelector("#newsletter-email-error");
  const feedback = document.querySelector("#newsletter-feedback");
  const resetBtn = document.querySelector("#newsletter-reset");

  if (!form || !emailInput) return;

  function validasiNewsletter() {
    emailInput.setCustomValidity("");
    let pesan = "";
    if (emailInput.validity.valueMissing || emailInput.value.trim() === "") {
      pesan = "Email newsletter wajib diisi.";
    } else if (emailInput.validity.typeMismatch) {
      pesan = "Format email belum sesuai.";
    }

    emailInput.setCustomValidity(pesan);
    emailInput.setAttribute("aria-invalid", pesan ? "true" : "false");
    if (emailError) emailError.textContent = pesan;
    return pesan === "";
  }

  function muatNewsletter() {
    try {
      const data = localStorage.getItem(NEWSLETTER_KEY);
      if (!data) return;
      const parsed = JSON.parse(data);
      if (parsed && parsed.subscribed && feedback) {
        feedback.textContent = "Status langganan newsletter aktif di browser.";
        feedback.classList.add("success");
      }
    } catch (error) {
      console.warn("Data newsletter tidak valid.", error);
      localStorage.removeItem(NEWSLETTER_KEY);
    }
  }

  emailInput.addEventListener("blur", () => {
    if (emailInput.value.trim() !== "" || emailInput.getAttribute("aria-invalid") === "true") {
      validasiNewsletter();
    }
  });
  emailInput.addEventListener("input", () => {
    if (emailInput.getAttribute("aria-invalid") === "true") validasiNewsletter();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!validasiNewsletter() || !form.checkValidity()) {
      feedback.textContent = "Periksa kembali email newsletter.";
      feedback.classList.remove("success");
      emailInput.focus();
      return;
    }

    try {
      localStorage.setItem(
        NEWSLETTER_KEY,
        JSON.stringify({ subscribed: true, updatedAt: new Date().toISOString() })
      );
    } catch (error) {
      console.warn("Gagal menyimpan status newsletter.", error);
    }
    feedback.textContent = "Simulasi langganan newsletter berhasil dicatat di browser.";
    feedback.classList.add("success");
    form.reset();
    emailInput.setAttribute("aria-invalid", "false");
    if (emailError) emailError.textContent = "";
  });

  resetBtn?.addEventListener("click", () => {
    localStorage.removeItem(NEWSLETTER_KEY);
    form.reset();
    emailInput.setCustomValidity("");
    emailInput.setAttribute("aria-invalid", "false");
    if (emailError) emailError.textContent = "";
    feedback.textContent = "Status newsletter lokal dihapus.";
    feedback.classList.remove("success");
  });

  muatNewsletter();
})();
