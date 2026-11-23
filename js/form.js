const STORAGE_KEY = "ngopi-kuy-preferensi-kontak";

const form = document.querySelector("#form-kontak");
const preview = document.querySelector("#preview-form");
const formFeedback = document.querySelector("#form-feedback");
const preferensiStatus = document.querySelector("#preferensi-status");
const tombolHapus = document.querySelector("#hapus-preferensi");

const fields = ["nama", "email", "telepon", "paket", "pesan", "setuju"].map((id) =>
  document.querySelector(`#${id}`)
);
const topikInputs = document.querySelectorAll('input[name="topik"]');
const topikGroup = document.querySelector("#topik-group");
const topikError = document.querySelector("#topik-error");
const defaultPreview = preview ? preview.textContent : "";

function getFieldError(field) {
  const validity = field.validity;

  if (
    validity.valueMissing ||
    (field.required && field.type !== "checkbox" && field.value.trim() === "")
  ) {
    if (field.id === "setuju") return "Konfirmasi persetujuan wajib dicentang.";
    if (field.id === "paket") return "Pilih paket yang diminati.";
    return "Bagian ini wajib diisi.";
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

function tampilkanPreview() {
  const data = new FormData(form);
  preview.textContent = [
    `Nama: ${data.get("nama")}`,
    `Email: ${data.get("email")}`,
    `Telepon: ${data.get("telepon") || "-"}`,
    `Waktu Kontak: ${data.get("waktu") || "Tidak ada preferensi"}`,
    `Paket: ${data.get("paket")}`,
    `Topik: ${data.get("topik")}`,
    `Pesan: ${data.get("pesan")}`,
    `Persetujuan: ${data.has("setuju") ? "Disetujui" : "Belum disetujui"}`,
  ].join("\n");

  formFeedback.textContent = "Form valid. Preview berhasil dibuat.";
  formFeedback.classList.add("success");
}

function simpanPreferensi() {
  const data = new FormData(form);
  const preferensi = {
    paket: data.get("paket"),
    topik: data.get("topik"),
    waktu: data.get("waktu"),
    updatedAt: new Date().toISOString(),
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(preferensi));
  if (preferensiStatus) {
    preferensiStatus.textContent = `Preferensi tersimpan: paket ${preferensi.paket}, topik ${preferensi.topik}.`;
  }
}

function muatPreferensi() {
  try {
    const tersimpan = localStorage.getItem(STORAGE_KEY);
    if (!tersimpan) return;

    const preferensi = JSON.parse(tersimpan);
    if (!preferensi || typeof preferensi !== "object") {
      throw new Error("Format preferensi tidak valid.");
    }

    const paketEl = document.querySelector("#paket");
    if (paketEl) paketEl.value = preferensi.paket ?? "";

    const topik = Array.from(topikInputs).find((input) => input.value === preferensi.topik);
    if (topik) topik.checked = true;

    const waktu = Array.from(document.querySelectorAll('input[name="waktu"]')).find(
      (input) => input.value === (preferensi.waktu ?? "")
    );
    if (waktu) waktu.checked = true;

    if (preferensiStatus && (preferensi.paket || preferensi.topik)) {
      preferensiStatus.textContent = `Preferensi dimuat: paket ${preferensi.paket || "-"}, topik ${preferensi.topik || "-"}.`;
    }
  } catch (error) {
    console.warn("Preferensi tidak valid.", error);
    localStorage.removeItem(STORAGE_KEY);
  }
}

if (form) {
  console.log(fields);

  fields.forEach((field) => {
    if (!field) return;
    const eventType = field.tagName === "SELECT" || field.type === "checkbox" ? "change" : "blur";
    field.addEventListener(eventType, () => validasiField(field));
    field.addEventListener("input", () => {
      if (field.getAttribute("aria-invalid") === "true") validasiField(field);
    });
  });

  topikInputs.forEach((input) => {
    input.addEventListener("change", validasiTopik);
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const semuaValid = fields.map(validasiField).every(Boolean);
    const topikValid = validasiTopik();

    if (!semuaValid || !topikValid || !form.checkValidity()) {
      formFeedback.textContent = "Periksa kembali bagian yang ditandai.";
      formFeedback.classList.remove("success");
      if (preview) preview.textContent = defaultPreview;
      form.reportValidity();
      form.querySelector(":invalid")?.focus();
      return;
    }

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

  muatPreferensi();
}
