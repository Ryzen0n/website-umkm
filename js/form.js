const STORAGE_KEY = "ngopi-kuy-preferensi-kontak";

const form = document.querySelector("#form-kontak");
const preview = document.querySelector("#preview-form");
const formFeedback = document.querySelector("#form-feedback");
const preferensiStatus = document.querySelector("#preferensi-status");
const tombolHapus = document.querySelector("#hapus-preferensi");
const produkNotice = document.querySelector("#produk-context-notice");
const errorSummary = document.querySelector("#form-error-summary");
const errorList = document.querySelector("#form-error-list");

const fieldIds = ["nama", "email", "telepon", "paket", "jumlah", "layanan", "pesan", "setuju"];
const fields = fieldIds.map((id) => document.querySelector(`#${id}`));
const topikInputs = document.querySelectorAll('input[name="topik"]');
const topikGroup = document.querySelector("#topik-group");
const topikError = document.querySelector("#topik-error");
const defaultPreview = preview ? preview.textContent : "";

const fieldLabels = {
  nama: "Nama lengkap",
  email: "Email",
  telepon: "Nomor WhatsApp",
  paket: "Produk atau paket",
  jumlah: "Jumlah",
  layanan: "Metode layanan",
  topik: "Topik pertanyaan",
  pesan: "Pesan atau catatan",
  setuju: "Persetujuan simulasi",
};

function getFieldError(field) {
  const validity = field.validity;

  if (
    validity.valueMissing ||
    (field.required && field.type !== "checkbox" && field.value.trim() === "")
  ) {
    if (field.id === "setuju") return "Konfirmasi persetujuan simulasi wajib dicentang.";
    if (field.id === "paket") return "Pilih produk atau paket yang diminati.";
    if (field.id === "layanan") return "Pilih metode layanan.";
    return "Bagian ini wajib diisi.";
  }
  if (validity.badInput) return "Masukkan angka yang valid.";
  if (validity.rangeUnderflow || validity.rangeOverflow) {
    return `Jumlah harus antara ${field.min} sampai ${field.max}.`;
  }
  if (validity.typeMismatch) return "Format email belum sesuai.";
  if (validity.tooShort || (field.minLength > 0 && field.value.trim().length < field.minLength)) {
    return `Isi minimal ${field.minLength} karakter.`;
  }
  if (validity.patternMismatch) return "Format nomor belum sesuai (contoh: 081234567890).";

  return "";
}

function tampilkanError(field, pesan) {
  const error = document.querySelector(`#${field.id}-error`);
  field.setCustomValidity(pesan);
  field.setAttribute("aria-invalid", pesan ? "true" : "false");

  if (error) {
    error.textContent = pesan;
  }
}

function validasiField(field) {
  if (!field) return true;
  field.setCustomValidity("");
  const pesan = getFieldError(field);
  tampilkanError(field, pesan);
  return pesan === "";
}

function validasiTopik() {
  const daftar = Array.from(topikInputs);
  daftar.forEach((input) => input.setCustomValidity(""));

  const terpilih = daftar.some((input) => input.checked);
  const pesan = terpilih ? "" : "Pilih topik pertanyaan.";

  if (!terpilih && daftar[0]) {
    daftar[0].setCustomValidity(pesan);
  }
  if (topikGroup) {
    topikGroup.setAttribute("aria-invalid", pesan ? "true" : "false");
  }
  if (topikError) {
    topikError.textContent = pesan;
  }

  return terpilih;
}

function sembunyikanErrorSummary() {
  if (!errorSummary || !errorList) return;
  errorSummary.setAttribute("hidden", "");
  errorList.replaceChildren();
}

function tampilkanErrorSummary(daftarError) {
  if (!errorSummary || !errorList) return;
  errorList.replaceChildren();

  daftarError.forEach(({ id, label, pesan, target }) => {
    const li = document.createElement("li");
    const link = document.createElement("a");
    link.href = `#${id}`;
    link.textContent = `${label}: ${pesan}`;
    link.addEventListener("click", (event) => {
      event.preventDefault();
      target?.focus();
    });
    li.append(link);
    errorList.append(li);
  });

  errorSummary.removeAttribute("hidden");
  errorSummary.focus();
}

function getSelectedLabel(selectId, value) {
  const selectEl = document.querySelector(`#${selectId}`);
  if (!selectEl) return value;
  const option = Array.from(selectEl.options).find((opt) => opt.value === value);
  return option ? option.textContent : value;
}

function tampilkanPreview() {
  const data = new FormData(form);
  const produkLabel = getSelectedLabel("paket", String(data.get("paket") || ""));
  const layananLabel = getSelectedLabel("layanan", String(data.get("layanan") || ""));

  preview.textContent = [
    "[SIMULASI LOKAL - TIDAK DIKIRIM KE SERVER]",
    `Nama: ${data.get("nama")}`,
    `Email: ${data.get("email")}`,
    `Telepon: ${data.get("telepon") || "-"}`,
    `Waktu Kontak: ${data.get("waktu") || "Tidak ada preferensi"}`,
    `Produk / Paket: ${produkLabel}`,
    `Jumlah: ${data.get("jumlah")}`,
    `Metode Layanan: ${layananLabel}`,
    `Topik: ${data.get("topik")}`,
    `Pesan: ${data.get("pesan")}`,
    `Persetujuan: ${data.has("setuju") ? "Disetujui" : "Belum disetujui"}`,
  ].join("\n");

  formFeedback.textContent = "Form valid. Preview simulasi berhasil dibuat di browser.";
  formFeedback.classList.add("success");
}

function simpanPreferensi() {
  const data = new FormData(form);
  const preferensi = {
    paket: data.get("paket"),
    layanan: data.get("layanan"),
    topik: data.get("topik"),
    waktu: data.get("waktu"),
    updatedAt: new Date().toISOString(),
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(preferensi));
    if (preferensiStatus) {
      const labelPaket = getSelectedLabel("paket", String(preferensi.paket || ""));
      preferensiStatus.textContent = `Preferensi tersimpan: ${labelPaket}, topik ${preferensi.topik}.`;
    }
  } catch (error) {
    console.warn("Gagal menyimpan preferensi ke localStorage.", error);
  }
}

function muatPreferensi(skipPaket = false) {
  try {
    const tersimpan = localStorage.getItem(STORAGE_KEY);
    if (!tersimpan) return;

    const preferensi = JSON.parse(tersimpan);
    if (!preferensi || typeof preferensi !== "object") {
      throw new Error("Format preferensi tidak valid.");
    }

    const paketEl = document.querySelector("#paket");
    if (!skipPaket && paketEl && typeof preferensi.paket === "string") {
      const hasOption = Array.from(paketEl.options).some((opt) => opt.value === preferensi.paket);
      if (hasOption) paketEl.value = preferensi.paket;
    }

    const layananEl = document.querySelector("#layanan");
    if (layananEl && typeof preferensi.layanan === "string") {
      const hasOption = Array.from(layananEl.options).some((opt) => opt.value === preferensi.layanan);
      if (hasOption) layananEl.value = preferensi.layanan;
    }

    if (!skipPaket) {
      const topik = Array.from(topikInputs).find((input) => input.value === preferensi.topik);
      if (topik) topik.checked = true;
    }

    const waktu = Array.from(document.querySelectorAll('input[name="waktu"]')).find(
      (input) => input.value === (preferensi.waktu ?? "")
    );
    if (waktu) waktu.checked = true;

    if (preferensiStatus && (preferensi.paket || preferensi.topik)) {
      const labelPaket = preferensi.paket
        ? getSelectedLabel("paket", String(preferensi.paket))
        : "-";
      preferensiStatus.textContent = `Preferensi dimuat: ${labelPaket}, topik ${preferensi.topik || "-"}.`;
    }
  } catch (error) {
    console.warn("Preferensi tidak valid.", error);
    localStorage.removeItem(STORAGE_KEY);
  }
}

function terapkanProdukDariUrl() {
  const params = new URLSearchParams(window.location.search);
  const produkId = params.get("produk");
  if (!produkId) return false;

  const paketEl = document.querySelector("#paket");
  if (!paketEl) return false;

  const matchingOption = Array.from(paketEl.options).find((opt) => opt.value === produkId);
  if (!matchingOption) return false;

  paketEl.value = produkId;
  tampilkanError(paketEl, "");

  const topikPesanan = Array.from(topikInputs).find((input) => input.value === "pesanan");
  if (topikPesanan) {
    topikPesanan.checked = true;
    validasiTopik();
  }

  if (produkNotice) {
    produkNotice.textContent = `Produk dipilih dari katalog: ${matchingOption.textContent}. Silakan lengkapi detail simulasi Anda.`;
    produkNotice.removeAttribute("hidden");
  }

  return true;
}

if (form) {
  fields.forEach((field) => {
    if (!field) return;
    const eventType = field.tagName === "SELECT" || field.type === "checkbox" ? "change" : "blur";
    field.addEventListener(eventType, () => {
      if (
        eventType === "change" ||
        field.value.trim() !== "" ||
        field.getAttribute("aria-invalid") === "true"
      ) {
        validasiField(field);
      }
    });
    field.addEventListener("input", () => {
      if (field.getAttribute("aria-invalid") === "true") validasiField(field);
    });
  });

  topikInputs.forEach((input) => {
    input.addEventListener("change", validasiTopik);
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const daftarError = [];
    fields.forEach((field) => {
      if (!field) return;
      if (!validasiField(field)) {
        daftarError.push({
          id: field.id,
          label: fieldLabels[field.id] || field.id,
          pesan: getFieldError(field),
          target: field,
        });
      }
    });

    const topikValid = validasiTopik();
    if (!topikValid) {
      daftarError.push({
        id: "topik-group",
        label: fieldLabels.topik,
        pesan: "Pilih topik pertanyaan.",
        target: topikInputs[0] || topikGroup,
      });
    }

    if (daftarError.length > 0 || !form.checkValidity()) {
      formFeedback.textContent = "Periksa kembali bagian yang ditandai.";
      formFeedback.classList.remove("success");
      if (preview) preview.textContent = defaultPreview;
      tampilkanErrorSummary(daftarError);
      return;
    }

    sembunyikanErrorSummary();
    simpanPreferensi();
    tampilkanPreview();
  });

  tombolHapus?.addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    const paketEl = document.querySelector("#paket");
    if (paketEl) {
      paketEl.value = "";
      tampilkanError(paketEl, "");
    }
    const layananEl = document.querySelector("#layanan");
    if (layananEl) {
      layananEl.selectedIndex = 0;
      tampilkanError(layananEl, "");
    }
    topikInputs.forEach((input) => {
      input.checked = false;
      input.setCustomValidity("");
    });
    if (topikGroup) topikGroup.setAttribute("aria-invalid", "false");
    if (topikError) topikError.textContent = "";

    const waktuDefault = document.querySelector('input[name="waktu"][value=""]');
    if (waktuDefault) waktuDefault.checked = true;

    if (preferensiStatus) {
      preferensiStatus.textContent = "Belum ada preferensi tersimpan.";
    }
    formFeedback.textContent = "Preferensi tersimpan berhasil dihapus.";
    formFeedback.classList.remove("success");
  });

  const adaProdukUrl = terapkanProdukDariUrl();
  muatPreferensi(adaProdukUrl);
}
