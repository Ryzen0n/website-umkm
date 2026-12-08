const promoButton = document.querySelector("#promoButton");
const promoPanel = document.querySelector("#promo-panel");

if (promoButton && promoPanel) {
  promoButton.addEventListener("click", () => {
    const isHidden = promoPanel.hasAttribute("hidden");
    if (isHidden) {
      promoPanel.removeAttribute("hidden");
      promoButton.textContent = "Tutup info promo";
      promoButton.classList.add("is-promo");
      promoButton.setAttribute("aria-expanded", "true");
    } else {
      promoPanel.setAttribute("hidden", "");
      promoButton.textContent = "Lihat promo minggu ini";
      promoButton.classList.remove("is-promo");
      promoButton.setAttribute("aria-expanded", "false");
    }
  });
}

const toggle = document.querySelector(".nav-toggle");
const menu = document.querySelector("#menu-utama");

if (toggle && menu) {
  toggle.addEventListener("click", () => {
    const open = menu.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Tutup menu navigasi" : "Buka menu navigasi");
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.classList.contains("is-open")) {
      menu.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Buka menu navigasi");
      toggle.focus();
    }
  });
}
