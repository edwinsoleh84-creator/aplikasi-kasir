const SEED_PRODUCTS = [
  {
    id: "m1",
    name: "Es Cendol Durian",
    category: "Minuman",
    price: 15000,
    stock: 24,
    threshold: 5,
    available: true,
    emoji: "🥤",
    color: "#efe3d1",
  },
  {
    id: "m2",
    name: "Es Cendol Original",
    category: "Minuman",
    price: 10000,
    stock: 28,
    threshold: 5,
    available: true,
    emoji: "🍵",
    color: "#dce9d9",
  },
  {
    id: "m3",
    name: "Pisang Goreng Original",
    category: "Camilan",
    price: 15000,
    stock: 20,
    threshold: 5,
    available: true,
    emoji: "🍌",
    color: "#f5e6bf",
  },
  {
    id: "m4",
    name: "Pisang Goreng Coklat Susu",
    category: "Camilan",
    price: 18000,
    stock: 18,
    threshold: 5,
    available: true,
    emoji: "🍫",
    color: "#eedbd0",
  },
  {
    id: "m5",
    name: "Pisang Goreng Keju Susu",
    category: "Camilan",
    price: 18000,
    stock: 18,
    threshold: 5,
    available: true,
    emoji: "🧀",
    color: "#f2e8c9",
  },
  {
    id: "m6",
    name: "Pisang Goreng Coklat Keju Susu",
    category: "Camilan",
    price: 20000,
    stock: 14,
    threshold: 5,
    available: true,
    emoji: "🍌",
    color: "#eadcc8",
  },
  {
    id: "m7",
    name: "Pempek Kapal Selam",
    category: "Makanan",
    price: 12000,
    stock: 16,
    threshold: 5,
    available: true,
    emoji: "🍲",
    color: "#f0d9c9",
  },
  {
    id: "m8",
    name: "Kroket Kentang Agam Keju",
    category: "Camilan",
    price: 10000,
    stock: 20,
    threshold: 5,
    available: true,
    emoji: "🥔",
    color: "#e9e3ca",
  },
  {
    id: "m9",
    name: "Ice Cream",
    category: "Es krim",
    price: 10000,
    stock: 20,
    threshold: 5,
    available: true,
    emoji: "🍦",
    color: "#f1dce0",
  },
  {
    id: "m10",
    name: "Risoles Rogut",
    category: "Camilan",
    price: 10000,
    stock: 20,
    threshold: 5,
    available: true,
    emoji: "🥟",
    color: "#f0e0cb",
  },
  {
    id: "m11",
    name: "Tahu Isi Sayur",
    category: "Camilan",
    price: 10000,
    stock: 20,
    threshold: 5,
    available: true,
    emoji: "🧆",
    color: "#e4e6d3",
  },
];
const DEFAULT_CATEGORIES = ["Minuman", "Camilan", "Makanan", "Es krim"];
const KEYS = {
  products: "geetapan_products_v1",
  orders: "geetapan_orders_v1",
  settings: "geetapan_settings_v1",
  categories: "geetapan_categories_v1",
};
const read = (key, fallback) => {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
};
let products = read(KEYS.products, SEED_PRODUCTS);
let orders = read(KEYS.orders, []);
let settings = read(KEYS.settings, { serviceRate: 0 });
let customCategories = read(KEYS.categories, []);
if (!Array.isArray(customCategories)) customCategories = [];
customCategories = customCategories.filter(
  (category) => typeof category === "string" && category.trim(),
);
let cart = [];
let activeCategory = "Semua";
let orderType = "Dine-in";
let paymentMethod = "Tunai";
let kitchenFilter = "Aktif";
let reportDates = { from: "", to: "" };
let activePrintOrderId = null;
let menuEditorDrafts = [];
let menuEditorStates = new Map();
let selectedEditorProductId = null;
let editorRenderSequence = 0;
let editorDragState = null;
let menuImageDialogProductId = null;
let menuImageDialogState = null;
let menuImageDialogDrag = null;
let menuImageDialogRenderSequence = 0;
const editorImageCache = new Map();
let toastTimer;
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const money = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Math.max(0, Number(value) || 0));
const save = () => {
  localStorage.setItem(KEYS.products, JSON.stringify(products));
  localStorage.setItem(KEYS.orders, JSON.stringify(orders));
  localStorage.setItem(KEYS.settings, JSON.stringify(settings));
};
const saveCategories = () =>
  localStorage.setItem(KEYS.categories, JSON.stringify(customCategories));
const dateKey = (date = new Date()) => {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
};
const today = () => dateKey();
const formatTime = (date) =>
  new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
const formatDate = (date) =>
  new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
const escapeHtml = (text) =>
  String(text).replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );
const orderTypeLabel = (order) =>
  order.type === "Online"
    ? `Online - ${order.channel || "Kanal belum dipilih"}`
    : order.type;
const onlineReference = (order) =>
  order.onlineReference || order.onlineNumber || order.customerName || "";
function notify(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}
function setView(name) {
  const activeViewId =
    name === "productEditor" ? "view-product-editor" : `view-${name}`;
  $$(".view").forEach((view) =>
    view.classList.toggle("active", view.id === activeViewId),
  );
  const activeNavigation = name === "productEditor" ? "products" : name;
  $$(".nav-link").forEach((link) =>
    link.classList.toggle("active", link.dataset.view === activeNavigation),
  );
  const titles = {
    pos: ["GEETAPAN NA / KASIR", "Kasir"],
    kitchen: ["GEETAPAN NA / OPERASIONAL", "Antrean dapur"],
    products: ["GEETAPAN NA / INVENTARIS", "Menu & stok"],
    productEditor: ["GEETAPAN NA / EDITOR MENU", "Edit Menu & Gambar"],
    reports: ["GEETAPAN NA / PEMILIK", "Laporan"],
  };
  $("#pageEyebrow").textContent = titles[name][0];
  $("#pageTitle").textContent = titles[name][1];
  if (name === "kitchen") renderKitchen();
  if (name === "products") renderProducts();
  if (name === "reports") renderReports();
}
function categoryNames() {
  return [
    ...new Set([
      ...DEFAULT_CATEGORIES,
      ...products.map((product) => product.category),
      ...customCategories,
    ]),
  ].filter((category) => typeof category === "string" && category.trim());
}
function categories() {
  return ["Semua", ...categoryNames()];
}
function renderCategorySelects() {
  const names = categoryNames();
  const options = names
    .map(
      (category) =>
        `<option value="${escapeHtml(category)}">${escapeHtml(category)}</option>`,
    )
    .join("");
  [
    "#productCategoryInput",
    "#menuImageCategory",
    "#editorCategoryInput",
  ].forEach((selector) => {
    const select = $(selector);
    const currentValue = select.value;
    select.innerHTML = options;
    if (names.includes(currentValue)) select.value = currentValue;
  });
}
function renderCategories() {
  $("#categoryTabs").innerHTML = categories()
    .map(
      (category) =>
        `<button class="category-tab ${category === activeCategory ? "active" : ""}" data-category="${escapeHtml(category)}">${escapeHtml(category)}</button>`,
    )
    .join("");
  renderCategorySelects();
}
function openMenuImageDialog(productId) {
  const product = products.find((entry) => entry.id === productId);
  if (!product) return notify("Menu yang dipilih tidak ditemukan.");
  menuImageDialogProductId = product.id;
  menuImageDialogState = {
    source: product.image || "",
    zoom: 1,
    offsetX: 0,
    offsetY: 0,
    brightness: 100,
    contrast: 100,
    rotation: 0,
  };
  $("#menuImageName").value = product.name || "";
  $("#menuImageCategory").value = product.category || "Camilan";
  $("#menuImagePrice").value = product.price ?? 0;
  $("#menuImageDescription").value = product.description || "";
  $("#menuImageSubtitle").textContent = `Perbarui gambar produk untuk ${product.name}`;
  $("#menuImageZoom").value = 100;
  $("#menuImageZoomValue").value = "100%";
  $("#menuImageError").textContent = "";
  $("#menuImageFile").value = "";
  renderMenuImageDialogPreview(product);
  $("#menuImageDialog").showModal();
}
async function renderMenuImageDialogPreview(product) {
  if (!menuImageDialogState || !product) return;
  const renderId = ++menuImageDialogRenderSequence;
  const canvas = $("#menuImageCanvasModal");
  const fallback = $("#menuImageFallback");
  const hasImage = Boolean(menuImageDialogState.source);
  fallback.style.background = product.color || "#eee8dc";
  fallback.innerHTML = hasImage
    ? ""
    : productIllustration(product.id, "food-illustration");
  fallback.classList.toggle("hidden", hasImage);
  $("#removeMenuImage").classList.toggle("hidden", !hasImage);
  try {
    if (hasImage) {
      const loadedImage = await loadEditorImage(menuImageDialogState.source);
      if (renderId !== menuImageDialogRenderSequence) return;
      await drawEditorImage(canvas, product, menuImageDialogState, loadedImage);
    } else {
      const context = canvas.getContext("2d");
      context.clearRect(0, 0, canvas.width, canvas.height);
    }
    if (renderId === menuImageDialogRenderSequence)
      $("#menuImageError").textContent = "";
  } catch (error) {
    if (renderId !== menuImageDialogRenderSequence) return;
    $("#menuImageError").textContent = error.message;
  }
}
function setMenuImageDialogFile(file) {
  if (!file) return;
  const error = $("#menuImageError");
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    error.textContent = "Format tidak didukung. Pilih JPG, PNG, atau WEBP.";
    return;
  }
  if (file.size > 5 * 1024 * 1024) {
    error.textContent = "Ukuran gambar melebihi batas maksimal 5 MB.";
    return;
  }
  const product = products.find((entry) => entry.id === menuImageDialogProductId);
  if (!product || !menuImageDialogState) return;
  const reader = new FileReader();
  reader.onload = () => {
    menuImageDialogState.source = String(reader.result);
    resetEditorImageState(menuImageDialogState);
    $("#menuImageZoom").value = 100;
    $("#menuImageZoomValue").value = "100%";
    renderMenuImageDialogPreview(product);
  };
  reader.onerror = () => {
    error.textContent = "File gambar tidak dapat dibaca. Coba pilih file lain.";
  };
  reader.readAsDataURL(file);
}
async function saveMenuImageDialog(event) {
  event.preventDefault();
  const product = products.find((entry) => entry.id === menuImageDialogProductId);
  if (!product || !menuImageDialogState) return;
  const name = $("#menuImageName").value.trim();
  const price = Number($("#menuImagePrice").value);
  if (!name || !Number.isFinite(price) || price < 0) {
    $("#menuImageError").textContent = "Isi nama menu dan harga yang valid.";
    return;
  }
  const submitButton = $("#menuImageForm button[type=submit]");
  submitButton.disabled = true;
  const originalProduct = { ...product };
  try {
    let image = "";
    if (menuImageDialogState.source) {
      const exportCanvas = document.createElement("canvas");
      exportCanvas.width = 640;
      exportCanvas.height = 390;
      await drawEditorImage(exportCanvas, product, menuImageDialogState);
      image = exportCanvas.toDataURL("image/jpeg", 0.8);
    }
    Object.assign(product, {
      name,
      category: $("#menuImageCategory").value,
      price: Math.max(0, price),
      description: $("#menuImageDescription").value.trim(),
      image,
    });
    try {
      save();
    } catch (error) {
      Object.assign(product, originalProduct);
      throw error;
    }
    cart.filter((item) => item.id === product.id).forEach((item) => {
      item.name = product.name;
      item.price = product.price;
    });
    $("#menuImageDialog").close();
    renderCatalog();
    renderProducts();
    renderCart();
    notify("Perubahan menu dan gambar berhasil disimpan.");
  } catch (error) {
    $("#menuImageError").textContent =
      error.name === "QuotaExceededError"
        ? "Penyimpanan browser penuh. Hapus beberapa gambar atau data lama lalu coba lagi."
        : `Perubahan tidak tersimpan: ${error.message}`;
  } finally {
    submitButton.disabled = false;
  }
}
const FOOD_ARTWORK = {
  m1: `<ellipse cx="58" cy="79" rx="25" ry="5" fill="#a99172" opacity=".22"/><path d="M38 27h39l-4 49q-16 8-31 0z" fill="url(#glass)" stroke="#fff" stroke-width="2"/><path d="M41 46h33l-3 26q-14 6-27 0z" fill="url(#cendol)"/><path d="M43 59q14-5 29 0M42 66q15-5 28 0" fill="none" stroke="#6b432d" stroke-width="3" stroke-linecap="round"/><path d="M46 45v18m8-20v20m8-18v18m7-18v18" stroke="#e4f0b5" stroke-width="3" stroke-linecap="round"/><path d="m51 27-4-17m14 17 1-19m8 19 6-14" stroke="#9c6640" stroke-width="3" stroke-linecap="round"/><path d="M31 50c2-11 15-16 25-9-6 5-7 12-4 17-9 3-17 0-21-8z" fill="#f2c84e" stroke="#bd8d28" stroke-width="2"/><path d="m39 49 10-3m-9 8 10-3" stroke="#fff1ae" stroke-width="2" stroke-linecap="round"/><circle cx="49" cy="38" r="3" fill="#fff" opacity=".8"/>`,
  m2: `<ellipse cx="60" cy="79" rx="24" ry="5" fill="#a99172" opacity=".22"/><path d="M38 28h42l-5 48q-16 8-32 0z" fill="url(#glass)" stroke="#fff" stroke-width="2"/><path d="M41 45h36l-3 28q-15 6-30 0z" fill="url(#milk)"/><path d="M44 58q15-5 31 0M43 66q16-5 30 0" fill="none" stroke="#775039" stroke-width="3" stroke-linecap="round"/><path d="M46 46v17m8-18v19m8-18v18m8-18v17" stroke="#67904d" stroke-width="3" stroke-linecap="round"/><path d="m49 28-3-16m13 16 1-18m9 18 6-14" stroke="#a06e45" stroke-width="3" stroke-linecap="round"/><circle cx="49" cy="38" r="3" fill="#fff" opacity=".9"/><circle cx="62" cy="37" r="3" fill="#fff" opacity=".9"/><circle cx="72" cy="39" r="2" fill="#fff" opacity=".9"/><circle cx="51" cy="68" r="2.5" fill="#e5efb5"/><circle cx="67" cy="63" r="2.5" fill="#e5efb5"/>`,
  m3: `<ellipse cx="60" cy="78" rx="46" ry="7" fill="#a99172" opacity=".2"/><ellipse cx="60" cy="68" rx="46" ry="13" fill="url(#plate)" stroke="#fff" stroke-width="2"/><ellipse cx="60" cy="66" rx="36" ry="8" fill="#fffaf0"/><path d="M23 60c3-10 15-17 26-13 5-12 20-14 29-5 12-2 21 6 18 16-7 12-59 14-73 2z" fill="url(#gold)" stroke="#b77528" stroke-width="2"/><path d="M34 55q11-8 21-6m3 5q11-8 24-5" fill="none" stroke="#ffe29a" stroke-width="3" stroke-linecap="round"/><path d="M38 65q11 4 23 2m4 0 13-2" stroke="#cc852c" stroke-width="2" stroke-linecap="round"/><g fill="#b8762e"><circle cx="33" cy="58" r="1"/><circle cx="47" cy="51" r="1"/><circle cx="67" cy="55" r="1"/><circle cx="83" cy="58" r="1"/></g><path d="M83 42q6-5 11 0" fill="none" stroke="#668b50" stroke-width="2" stroke-linecap="round"/>`,
  m4: `<ellipse cx="60" cy="78" rx="46" ry="7" fill="#a99172" opacity=".2"/><ellipse cx="60" cy="68" rx="46" ry="13" fill="url(#plate)" stroke="#fff" stroke-width="2"/><ellipse cx="60" cy="66" rx="36" ry="8" fill="#fffaf0"/><path d="M22 61c4-11 15-17 27-13 7-13 23-13 30-4 12-1 20 7 16 17-8 11-59 13-73 0z" fill="url(#gold)" stroke="#b77528" stroke-width="2"/><path d="M37 51q12-8 22-5m3 7q9-7 21-4" fill="none" stroke="#46271f" stroke-width="4" stroke-linecap="round"/><path d="M41 59q14-8 27-4m-5 8q9-5 18-3" fill="none" stroke="#794332" stroke-width="2" stroke-linecap="round"/><g fill="#4a2b22"><circle cx="45" cy="59" r="1.5"/><circle cx="55" cy="55" r="1.5"/><circle cx="72" cy="60" r="1.5"/><circle cx="84" cy="54" r="1.5"/></g>`,
  m5: `<ellipse cx="60" cy="78" rx="46" ry="7" fill="#a99172" opacity=".2"/><ellipse cx="60" cy="68" rx="46" ry="13" fill="url(#plate)" stroke="#fff" stroke-width="2"/><ellipse cx="60" cy="66" rx="36" ry="8" fill="#fffaf0"/><path d="M22 61c4-11 15-17 27-13 7-13 23-13 30-4 12-1 20 7 16 17-8 11-59 13-73 0z" fill="url(#gold)" stroke="#b77528" stroke-width="2"/><path d="M34 51q13-9 25-5m-18 14q15-10 30-5m-4 9q10-6 19-3" fill="none" stroke="#ffe98c" stroke-width="3.5" stroke-linecap="round"/><path d="m47 47 3-5m10 5 4-6m10 7 4-5" stroke="#fff9d6" stroke-width="2" stroke-linecap="round"/><circle cx="39" cy="58" r="1" fill="#bc7929"/><circle cx="81" cy="59" r="1" fill="#bc7929"/>`,
  m6: `<ellipse cx="60" cy="78" rx="46" ry="7" fill="#a99172" opacity=".2"/><ellipse cx="60" cy="68" rx="46" ry="13" fill="url(#plate)" stroke="#fff" stroke-width="2"/><ellipse cx="60" cy="66" rx="36" ry="8" fill="#fffaf0"/><path d="M22 61c4-11 15-17 27-13 7-13 23-13 30-4 12-1 20 7 16 17-8 11-59 13-73 0z" fill="url(#gold)" stroke="#b77528" stroke-width="2"/><path d="M37 51q11-8 22-5m6 5q10-7 20-4" fill="none" stroke="#482820" stroke-width="4" stroke-linecap="round"/><path d="M34 61q14-8 26-6m-3 9q14-7 28-4" fill="none" stroke="#ffe98c" stroke-width="3" stroke-linecap="round"/><path d="M44 55q6-3 12-2m10 10q8-4 14-3" fill="none" stroke="#794332" stroke-width="2" stroke-linecap="round"/><g fill="#4a2b22"><circle cx="47" cy="61" r="1.5"/><circle cx="70" cy="53" r="1.5"/><circle cx="83" cy="61" r="1.5"/></g>`,
  m7: `<ellipse cx="60" cy="78" rx="46" ry="7" fill="#a99172" opacity=".2"/><ellipse cx="60" cy="68" rx="46" ry="13" fill="url(#plate)" stroke="#fff" stroke-width="2"/><ellipse cx="60" cy="66" rx="36" ry="8" fill="#f5e8ce"/><path d="M26 61c1-18 14-30 32-29 17 1 30 13 29 30-13 10-49 11-61-1z" fill="url(#gold)" stroke="#9b642d" stroke-width="2"/><path d="M40 55c4-10 18-13 26-5 4 6-1 12-11 13-8 1-14-2-15-8z" fill="#fff2cf" stroke="#a77c49" stroke-width="1.5"/><circle cx="54" cy="55" r="6" fill="#f5c644"/><path d="M82 45c6-7 11-6 14 0-4 2-5 6-4 9-6 2-10-2-10-9z" fill="#76a16a"/><circle cx="87" cy="60" r="4" fill="#a8ba70"/><path d="M31 49q-4 4-3 9m62-20 3-5" fill="none" stroke="#e7b66c" stroke-width="2" stroke-linecap="round"/>`,
  m8: `<ellipse cx="60" cy="78" rx="46" ry="7" fill="#a99172" opacity=".2"/><ellipse cx="60" cy="68" rx="46" ry="13" fill="url(#plate)" stroke="#fff" stroke-width="2"/><ellipse cx="60" cy="66" rx="36" ry="8" fill="#fffaf0"/><path d="M25 62c-2-11 6-22 17-23 7-8 20-7 26 0 13-2 22 8 18 20-7 10-49 12-61 3z" fill="url(#gold)" stroke="#a76826" stroke-width="2"/><path d="M33 53c7-8 17-11 27-8m-19 17q16-7 31-2" fill="none" stroke="#f8d78e" stroke-width="3" stroke-linecap="round"/><path d="M51 52c7-4 14 1 13 7-1 5-8 7-12 3-4-3-4-7-1-10z" fill="url(#cheese)"/><path d="m61 59 12 12m-8-13 11 9" stroke="#fff3c8" stroke-width="3" stroke-linecap="round"/><g fill="#b8752a"><circle cx="38" cy="60" r="1"/><circle cx="71" cy="53" r="1"/><circle cx="79" cy="62" r="1"/></g>`,
  m9: `<ellipse cx="60" cy="79" rx="27" ry="5" fill="#a99172" opacity=".2"/><path d="m38 52 22 29 22-29z" fill="url(#cone)" stroke="#ae7845" stroke-width="2"/><path d="m44 57 32 0M49 64l22 0m-16-17 9 25m-1-25-10 25" stroke="#c28c54" stroke-width="1.5" opacity=".8"/><path d="M38 50c-6-8 1-17 11-16 1-12 16-16 24-8 10-2 17 7 13 15 8 5 4 15-4 18-11 7-34 5-43-1-5-2-6-5-1-8z" fill="url(#berry)" stroke="#be7778" stroke-width="1.5"/><path d="M48 43c1-7 9-11 15-6 4-7 15-5 16 3-1 7-22 10-31 3z" fill="url(#cream)"/><path d="M77 26q5-7 10-10m-5 14 10-6" fill="none" stroke="#8c6941" stroke-width="2" stroke-linecap="round"/><circle cx="52" cy="36" r="2" fill="#fff" opacity=".8"/>`,
  m10: `<ellipse cx="60" cy="78" rx="46" ry="7" fill="#a99172" opacity=".2"/><ellipse cx="60" cy="68" rx="46" ry="13" fill="url(#plate)" stroke="#fff" stroke-width="2"/><ellipse cx="60" cy="66" rx="36" ry="8" fill="#fffaf0"/><g transform="rotate(-20 59 52)"><rect x="34" y="38" width="48" height="22" rx="11" fill="url(#gold)" stroke="#a76826" stroke-width="2"/><path d="M38 42q20-6 39 0m-36 13q17 5 32 0" fill="none" stroke="#f5d18a" stroke-width="2" stroke-linecap="round"/><path d="M54 39q6 10 0 20" fill="none" stroke="#be8036" stroke-width="2"/></g><path d="M44 47q4-3 8-2m21 10q4-2 7-1" fill="none" stroke="#ffe3a2" stroke-width="2" stroke-linecap="round"/><circle cx="29" cy="63" r="2" fill="#84a36c"/><circle cx="33" cy="59" r="1.5" fill="#e37154"/>`,
  m11: `<ellipse cx="60" cy="78" rx="46" ry="7" fill="#a99172" opacity=".2"/><ellipse cx="60" cy="68" rx="46" ry="13" fill="url(#plate)" stroke="#fff" stroke-width="2"/><ellipse cx="60" cy="66" rx="36" ry="8" fill="#fffaf0"/><path d="m30 61 19-31q3-5 7 0l19 31q2 5-4 7-17 5-36 0-7-2-5-7z" fill="url(#gold)" stroke="#a76826" stroke-width="2"/><path d="m38 58 13-20q2-3 4 0l11 20q-14 6-28 0z" fill="#f2d89a"/><path d="M41 53q6-5 11-3m-5 9q7-4 14-2" fill="none" stroke="#71904e" stroke-width="3" stroke-linecap="round"/><circle cx="59" cy="51" r="2" fill="#e67553"/><circle cx="52" cy="57" r="1.7" fill="#78a254"/><path d="m74 40 4-5m4 9 5-4" stroke="#71904e" stroke-width="2" stroke-linecap="round"/>`,
};
let illustrationSequence = 0;
function productIllustration(productId, className = "food-illustration") {
  const drawing =
    FOOD_ARTWORK[productId] ||
    `<ellipse cx="60" cy="72" rx="40" ry="8" fill="#d5c6a9"/><path d="M22 62c8-25 65-32 77-3-9 18-64 21-77 3z" fill="#d99a43" stroke="#a76826" stroke-width="3"/><path d="M39 59c13-9 29-10 43-2" fill="none" stroke="#f4d184" stroke-width="4" stroke-linecap="round"/>`;
  const prefix = `food-art-${++illustrationSequence}`;
  const artwork = drawing.replace(
    /url\(#([^)]+)\)/g,
    (_, id) => `url(#${prefix}-${id})`,
  );
  const gradient = (id, x1, y1, x2, y2, stops) =>
    `<linearGradient id="${prefix}-${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops}</linearGradient>`;
  const defs = [
    gradient("plate", "0", "0", "0", "1", '<stop stop-color="#fff"/><stop offset="1" stop-color="#e9dfcf"/>'),
    gradient("gold", "0", "0", ".8", "1", '<stop stop-color="#ffd879"/><stop offset=".55" stop-color="#e9a23c"/><stop offset="1" stop-color="#c57828"/>'),
    gradient("glass", "0", "0", "1", ".2", '<stop stop-color="#fff" stop-opacity=".75"/><stop offset=".5" stop-color="#eaf4e1" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity=".9"/>'),
    gradient("cendol", "0", "0", "0", "1", '<stop stop-color="#bfd687"/><stop offset=".6" stop-color="#91b660"/><stop offset="1" stop-color="#6c4934"/>'),
    gradient("milk", "0", "0", "0", "1", '<stop stop-color="#e4edbb"/><stop offset=".55" stop-color="#b5cc7d"/><stop offset="1" stop-color="#704832"/>'),
    gradient("cheese", "0", "0", "1", "1", '<stop stop-color="#fff3a7"/><stop offset="1" stop-color="#e8b83f"/>'),
    gradient("cone", "0", "0", "1", "1", '<stop stop-color="#edc078"/><stop offset="1" stop-color="#b97b3d"/>'),
    gradient("berry", "0", "0", "1", "1", '<stop stop-color="#ffd2cb"/><stop offset="1" stop-color="#e98f96"/>'),
    gradient("cream", "0", "0", "0", "1", '<stop stop-color="#fff7df"/><stop offset="1" stop-color="#f2dca6"/>'),
  ].join("");
  return `<svg class="${className}" viewBox="0 0 120 90" role="img" aria-hidden="true"><defs>${defs}</defs>${artwork}</svg>`;
}
function renderCatalog() {
  renderCategories();
  const search = $("#productSearch").value.trim().toLowerCase();
  const shown = products.filter(
    (product) =>
      product.available &&
      (activeCategory === "Semua" || product.category === activeCategory) &&
      product.name.toLowerCase().includes(search),
  );
  $("#catalogCount").textContent = `${shown.length} menu tersedia`;
  $("#productGrid").innerHTML = shown.length
    ? shown
        .map(
          (product) => {
            const fallback = `<span class="product-photo-fallback"${product.image ? " hidden" : ""}>${productIllustration(product.id)}</span>`;
            const image = product.image
              ? `<img class="product-photo" src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}">${fallback}`
              : fallback;
            const status =
              product.stock <= 0
                ? "HABIS"
                : product.madeToOrder === false
                  ? "TERSEDIA"
                  : "DIBUAT SAAT PESAN";
            return `
              <article class="product-card">
                <button class="product-card-select" data-product="${escapeHtml(product.id)}" ${product.stock <= 0 ? "disabled" : ""} aria-label="Tambah ${escapeHtml(product.name)}">
                  <span class="product-art" style="background:${product.color || "#eee8dc"}">${image}</span>
                  <span class="product-info">
                    <span class="product-tag">${status}</span>
                    <span class="product-name">${escapeHtml(product.name)}</span>
                    <span class="product-bottom">
                      <span class="product-price">${money(product.price)}</span>
                      <span class="add-mark">+</span>
                    </span>
                  </span>
                </button>
                <button type="button" class="product-image-edit" data-open-image-editor="${escapeHtml(product.id)}" aria-label="Edit gambar ${escapeHtml(product.name)}" title="Edit gambar menu">✎</button>
              </article>`;
          },
        )
        .join("")
    : '<div class="no-results">Menu tidak ditemukan.</div>';
}
function totals() {
  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const discount = Math.min(
    subtotal,
    Math.max(0, Number($("#discountInput").value) || 0),
  );
  const serviceRate = Math.max(
    0,
    Math.min(100, Number($("#serviceRate").value) || 0),
  );
  const service = Math.round(((subtotal - discount) * serviceRate) / 100);
  return { subtotal, discount, service, total: subtotal - discount + service };
}
function renderCart() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  $("#cartItemCount").textContent = `${count} item`;
  $("#cartItems").innerHTML = cart.length
    ? cart
        .map(
          (item) =>
            `<div class="cart-line"><div class="cart-line-name">${escapeHtml(item.name)}</div><div class="cart-line-price">${money(item.price * item.quantity)}</div><div class="cart-line-note">${item.note ? `Catatan: ${escapeHtml(item.note)}` : "Tanpa catatan"} <button class="note-edit" data-note="${item.id}">ubah</button></div><div class="quantity-control"><button data-qty="${item.id}" data-delta="-1" aria-label="Kurangi">−</button><span>${item.quantity}</span><button data-qty="${item.id}" data-delta="1" aria-label="Tambah">+</button></div></div>`,
        )
        .join("")
    : '<div class="empty-cart"><span>＋</span><strong>Keranjang masih kosong</strong><small>Pilih menu untuk mulai transaksi</small></div>';
  const calc = totals();
  renderQrisPanel(calc.total);
  $("#subtotalValue").textContent = money(calc.subtotal);
  $("#serviceValue").textContent = money(calc.service);
  $("#discountValue").textContent = `− ${money(calc.discount)}`;
  $("#totalValue").textContent = money(calc.total);
  $("#checkoutTotal").textContent = `${money(calc.total)}  →`;
  $("#checkoutButton").disabled =
    !cart.length ||
    (paymentMethod === "Tunai" &&
      Number($("#cashInput").value || 0) < calc.total);
  const change = Math.max(0, Number($("#cashInput").value || 0) - calc.total);
  $("#changeValue").textContent = money(change);
}
function renderQrisPanel(amount = totals().total) {
  const image = settings.qrisImage || "";
  $("#qrisPanel").classList.toggle("hidden", paymentMethod !== "QRIS");
  $("#qrisAmount").textContent = money(amount);
  $("#qrisImagePreview").src = image;
  $("#qrisImagePreview").classList.toggle("hidden", !image);
  $("#qrisEmpty").classList.toggle("hidden", Boolean(image));
  $("#removeQrisButton").classList.toggle("hidden", !image);
}
function syncOnlinePayment() {
  const channel = $("#channelSelect").value;
  const usesPlatformPayment = orderType === "Online" && channel !== "WhatsApp";
  $("#platformPaymentButton").classList.toggle("hidden", !usesPlatformPayment);
  $("#paymentMethods").classList.toggle("has-platform", usesPlatformPayment);
  if (usesPlatformPayment) {
    paymentMethod = "Platform Online";
  } else if (!usesPlatformPayment && paymentMethod === "Platform Online") {
    paymentMethod = "Tunai";
  }
  $$("#paymentMethods button").forEach((button) =>
    button.classList.toggle(
      "selected",
      button.dataset.payment === paymentMethod,
    ),
  );
  $("#cashRow").classList.toggle("hidden", paymentMethod !== "Tunai");
}
function addToCart(id) {
  const product = products.find((entry) => entry.id === id);
  if (!product || !product.available || product.stock < 1) return;
  const existing = cart.find((entry) => entry.id === id);
  if (existing) {
    if (existing.quantity >= product.stock)
      return notify("Jumlah melebihi stok tersedia.");
    existing.quantity += 1;
  } else
    cart.push({
      id,
      name: product.name,
      price: product.price,
      quantity: 1,
      note: "",
    });
  renderCart();
}
function renderKitchen() {
  const active = orders.filter((order) => order.status !== "Selesai");
  $("#activeOrderCount").textContent = active.length;
  $("#kitchenCount").textContent = active.length;
  const rows = kitchenFilter === "Aktif" ? active : [...orders].reverse();
  $("#kitchenBoard").innerHTML = rows.length
    ? rows
        .map((order) => {
          const next = {
            Menunggu: "Mulai proses",
            Diproses: "Tandai siap",
            Siap: "Selesaikan",
            Selesai: "Cetak tiket",
          }[order.status];
          const nextStatus = {
            Menunggu: "Diproses",
            Diproses: "Siap",
            Siap: "Selesai",
          }[order.status];
          const second =
            order.status === "Menunggu"
              ? "Cetak tiket"
              : order.status === "Selesai"
                ? ""
                : "Cetak tiket";
          return `<article class="kitchen-card"><div class="ticket-top"><div><div class="ticket-id">${escapeHtml(order.number)}</div><div class="ticket-time">${formatTime(order.createdAt)} · ${formatDate(order.createdAt)}</div></div><span class="ticket-status status-${order.status}">${order.status === "Diproses" ? "Sedang diproses" : order.status === "Siap" ? "Siap disajikan" : order.status}</span></div><div class="ticket-meta">${escapeHtml(orderTypeLabel(order))}${order.table ? ` · Meja ${escapeHtml(order.table)}` : ""}${onlineReference(order) ? ` · ${escapeHtml(onlineReference(order))}` : ""}</div><div class="ticket-items">${order.items.map((item) => `<div class="ticket-item"><div><strong>${item.quantity}× ${escapeHtml(item.name)}</strong>${item.note ? `<small>${escapeHtml(item.note)}</small>` : ""}</div><span>${money(item.price * item.quantity)}</span></div>`).join("")}</div><div class="ticket-actions">${nextStatus ? `<button class="primary-button" data-status="${order.id}" data-next="${nextStatus}">${next}</button>` : `<button class="secondary-button" data-print="${order.id}">${next}</button>`}${second && order.status !== "Selesai" ? `<button class="secondary-button" data-print="${order.id}">${second}</button>` : ""}</div></article>`;
        })
        .join("")
    : '<div class="empty-state">Belum ada pesanan di antrean. Pesanan yang dibayar akan tampil di sini.</div>';
}
function renderProducts() {
  const low = products.filter((product) => product.stock <= product.threshold);
  $("#stockBanner").classList.toggle("visible", low.length > 0);
  $("#stockBanner").textContent = low.length
    ? `Perhatian: ${low.length} menu memiliki stok menipis (${low.map((product) => `${product.name}: ${product.stock}`).join(", ")}).`
    : "";
  $("#productsTable").innerHTML = products
    .map(
      (product) =>
        `<tr><td><div class="table-product"><span class="mini-art" style="background:${product.color || "#eee8dc"}">${product.image ? `<img class="mini-photo" src="${escapeHtml(product.image)}" alt="">` : productIllustration(product.id, "mini-illustration")}</span><strong>${escapeHtml(product.name)}</strong></div></td><td>${escapeHtml(product.category)}</td><td>${money(product.price)}</td><td class="${product.stock <= product.threshold ? "stock-low" : ""}">${product.stock} pcs</td><td><label title="Ubah ketersediaan"><input class="toggle" type="checkbox" data-available="${product.id}" ${product.available ? "checked" : ""}></label></td><td><div class="table-actions"><button class="edit-menu-button" data-open-image-editor="${escapeHtml(product.id)}">Edit Gambar</button><button class="edit-menu-button" data-open-menu-editor="${escapeHtml(product.id)}">Edit Menu &amp; Gambar</button><button class="delete-product" data-delete="${escapeHtml(product.id)}">Hapus</button></div></td></tr>`,
    )
    .join("");
}
function makeEditorDraft(product) {
  return {
    ...product,
    available: product.available !== false,
    madeToOrder: product.madeToOrder !== false,
    threshold: Number(product.threshold) || 0,
  };
}
function getEditorProduct() {
  return menuEditorDrafts.find(
    (product) => product.id === selectedEditorProductId,
  );
}
function getEditorImageState(product) {
  if (!menuEditorStates.has(product.id)) {
    menuEditorStates.set(product.id, {
      source: product.image || "",
      zoom: 1,
      offsetX: 0,
      offsetY: 0,
      brightness: 100,
      contrast: 100,
      rotation: 0,
    });
  }
  return menuEditorStates.get(product.id);
}
function openMenuEditor(productId = null) {
  menuEditorDrafts = products.map(makeEditorDraft);
  menuEditorStates = new Map();
  if (productId) {
    const exists = menuEditorDrafts.some((product) => product.id === productId);
    if (!exists) return notify("Menu yang dipilih tidak ditemukan.");
  } else {
    const id = `m-${Date.now()}`;
    menuEditorDrafts.push({
      id,
      name: "",
      category: "Camilan",
      price: 0,
      stock: 20,
      threshold: 5,
      available: true,
      madeToOrder: true,
      emoji: "🍽️",
      color: "#eee8dc",
      image: "",
    });
    productId = id;
  }
  selectedEditorProductId = productId || menuEditorDrafts[0]?.id || null;
  renderEditorQuickGallery();
  selectEditorProduct(selectedEditorProductId);
  setView("productEditor");
}
function renderEditorQuickGallery() {
  $("#editorQuickGallery").innerHTML = menuEditorDrafts
    .map((product) => {
      const state = getEditorImageState(product);
      const thumbnail = state.source
        ? `<img src="${escapeHtml(state.source)}" alt="">`
        : productIllustration(product.id, "mini-illustration");
      return `<button type="button" class="editor-gallery-item ${product.id === selectedEditorProductId ? "selected" : ""}" data-editor-product="${escapeHtml(product.id)}"><span class="editor-gallery-thumb" style="background:${product.color || "#eee8dc"}">${thumbnail}</span><span class="editor-gallery-copy"><strong>${escapeHtml(product.name || "Menu baru")}</strong><small>${money(product.price || 0)}</small></span></button>`;
    })
    .join("");
}
function selectEditorProduct(productId) {
  const product = menuEditorDrafts.find((entry) => entry.id === productId);
  if (!product) return;
  selectedEditorProductId = productId;
  const state = getEditorImageState(product);
  $("#editorPageTitle").textContent =
    product.name ||
    (products.some((entry) => entry.id === product.id)
      ? "Edit Menu & Gambar"
      : "Tambah Menu Baru");
  $("#editorProductHeading").textContent = product.name || "Menu baru";
  $("#editorNameInput").value = product.name;
  $("#editorPriceInput").value = product.price;
  $("#editorCategoryInput").value = product.category;
  $("#editorStockInput").value = product.stock;
  $("#editorThresholdInput").value = product.threshold;
  $("#editorAvailableInput").checked = product.available;
  $("#editorMadeToOrderInput").checked = product.madeToOrder;
  $("#editorAvailabilityLabel").textContent = product.available
    ? "Tersedia untuk dipesan"
    : "Ditandai habis / tidak tersedia";
  $("#editorZoomRange").value = Math.round(state.zoom * 100);
  $("#editorXRange").value = state.offsetX;
  $("#editorYRange").value = state.offsetY;
  $("#editorBrightnessRange").value = state.brightness;
  $("#editorContrastRange").value = state.contrast;
  updateEditorRangeLabels(state);
  renderEditorQuickGallery();
  renderMenuEditorPreview();
}
function updateEditorRangeLabels(state) {
  $("#editorZoomValue").value = `${Math.round(state.zoom * 100)}%`;
  $("#editorXValue").value = `${state.offsetX}%`;
  $("#editorYValue").value = `${state.offsetY}%`;
  $("#editorBrightnessValue").value = `${state.brightness}%`;
  $("#editorContrastValue").value = `${state.contrast}%`;
}
function updateEditorDraftFromForm() {
  const product = getEditorProduct();
  if (!product) return;
  product.name = $("#editorNameInput").value.trim();
  product.price = Math.max(0, Number($("#editorPriceInput").value) || 0);
  product.category = $("#editorCategoryInput").value;
  product.stock = Math.max(0, Number($("#editorStockInput").value) || 0);
  product.threshold = Math.max(
    0,
    Number($("#editorThresholdInput").value) || 0,
  );
  product.available = $("#editorAvailableInput").checked;
  product.madeToOrder = $("#editorMadeToOrderInput").checked;
  $("#editorProductHeading").textContent = product.name || "Menu baru";
  $("#editorPageTitle").textContent = product.name || "Menu baru";
  $("#editorAvailabilityLabel").textContent = product.available
    ? "Tersedia untuk dipesan"
    : "Ditandai habis / tidak tersedia";
  renderEditorQuickGallery();
  renderMenuEditorPreview();
}
function setEditorMessage(message, isError = false) {
  const output = $("#editorCanvasMessage");
  output.textContent = message;
  output.classList.toggle("error", isError);
}
function loadEditorImage(source) {
  if (editorImageCache.has(source)) return editorImageCache.get(source);
  const promise = new Promise((resolve, reject) => {
    const image = new Image();
    if (/^https?:\/\//i.test(source)) image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Gambar tidak dapat dimuat."));
    image.src = source;
  });
  editorImageCache.set(source, promise);
  promise.catch(() => editorImageCache.delete(source));
  return promise;
}
async function drawEditorImage(canvas, product, state, loadedImage = null) {
  canvas.width = canvas.width;
  const context = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;
  context.clearRect(0, 0, width, height);
  context.fillStyle = product.color || "#eee8dc";
  context.fillRect(0, 0, width, height);
  if (!state.source) {
    context.fillStyle = "#31533e";
    context.textAlign = "center";
    context.font = "600 18px sans-serif";
    context.fillText("Ilustrasi bawaan menu", width / 2, height / 2 - 5);
    context.fillStyle = "#637369";
    context.font = "13px sans-serif";
    context.fillText(
      "akan digunakan pada kartu kasir",
      width / 2,
      height / 2 + 20,
    );
    return false;
  }
  const image = loadedImage || (await loadEditorImage(state.source));
  const radians = ((state.rotation % 360) * Math.PI) / 180;
  const quarterTurn = Math.abs(state.rotation % 180) === 90;
  const rotatedWidth = quarterTurn ? image.naturalHeight : image.naturalWidth;
  const rotatedHeight = quarterTurn ? image.naturalWidth : image.naturalHeight;
  const scale =
    Math.max(width / rotatedWidth, height / rotatedHeight) * state.zoom;
  context.save();
  context.filter = `brightness(${state.brightness}%) contrast(${state.contrast}%)`;
  context.translate(
    width / 2 + (state.offsetX / 100) * width,
    height / 2 + (state.offsetY / 100) * height,
  );
  context.rotate(radians);
  context.drawImage(
    image,
    (-image.naturalWidth * scale) / 2,
    (-image.naturalHeight * scale) / 2,
    image.naturalWidth * scale,
    image.naturalHeight * scale,
  );
  context.restore();
  context.filter = "none";
  return true;
}
async function renderMenuEditorPreview() {
  const product = getEditorProduct();
  if (!product) return;
  const state = getEditorImageState(product);
  const renderId = ++editorRenderSequence;
  const canvas = $("#menuImageCanvas");
  try {
    const loadedImage = state.source
      ? await loadEditorImage(state.source)
      : null;
    if (renderId !== editorRenderSequence) return;
    const hasImage = await drawEditorImage(canvas, product, state, loadedImage);
    $("#editorPreviewArt").style.background = product.color || "#eee8dc";
    const tag =
      product.stock <= 0
        ? "HABIS"
        : product.madeToOrder
          ? "DIBUAT SAAT PESAN"
          : "TERSEDIA";
    const artwork = hasImage
      ? `<img src="${canvas.toDataURL("image/jpeg", 0.84)}" alt="Pratinjau ${escapeHtml(product.name || "menu")}">`
      : productIllustration(product.id);
    $("#editorPreviewArt").innerHTML =
      `<span class="product-tag">${tag}</span>${artwork}`;
    setEditorMessage(
      hasImage
        ? "Perubahan crop dan warna diperbarui langsung pada pratinjau."
        : "Kartu Kasir akan menggunakan ilustrasi bawaan untuk menu ini.",
    );
  } catch (error) {
    if (renderId !== editorRenderSequence) return;
    $("#editorPreviewArt").style.background = product.color || "#eee8dc";
    $("#editorPreviewArt").innerHTML = productIllustration(product.id);
    setEditorMessage(
      `${error.message} Untuk mengedit URL eksternal, server gambar harus mengizinkan CORS; atau unggah file foto langsung.`,
      true,
    );
  }
  $("#editorPreviewName").textContent = product.name || "Nama menu";
  $("#editorPreviewPrice").textContent = money(product.price);
  $("#editorPreviewCategory").textContent = product.category;
  $("#editorPreviewStatus").textContent =
    product.available && product.stock > 0 ? "Tersedia" : "Habis / nonaktif";
}
function resetEditorImageState(state) {
  state.zoom = 1;
  state.offsetX = 0;
  state.offsetY = 0;
  state.brightness = 100;
  state.contrast = 100;
  state.rotation = 0;
}
async function saveMenuEditor() {
  updateEditorDraftFromForm();
  if (!menuEditorDrafts.length) return;
  const invalidProduct = menuEditorDrafts.find(
    (product) => !product.name.trim() || !Number.isFinite(product.price),
  );
  if (invalidProduct) {
    selectEditorProduct(invalidProduct.id);
    $("#editorNameInput").focus();
    return notify("Setiap menu harus memiliki nama dan harga yang valid.");
  }
  const saveButtons = [$("#editorSaveTop"), $("#editorSaveBottom")];
  saveButtons.forEach((button) => {
    button.disabled = true;
    button.dataset.originalText = button.textContent;
    button.textContent = "Menyimpan…";
  });
  const originalProducts = products;
  try {
    const exportCanvas = document.createElement("canvas");
    exportCanvas.width = 640;
    exportCanvas.height = 390;
    const savedProducts = [];
    for (const draft of menuEditorDrafts) {
      const state = getEditorImageState(draft);
      let image = "";
      if (state.source) {
        await drawEditorImage(exportCanvas, draft, state);
        image = exportCanvas.toDataURL("image/jpeg", 0.8);
      }
      savedProducts.push({
        id: draft.id,
        name: draft.name.trim(),
        category: draft.category,
        price: Math.max(0, Number(draft.price) || 0),
        description: draft.description || "",
        stock: Math.max(0, Number(draft.stock) || 0),
        threshold: Math.max(0, Number(draft.threshold) || 0),
        available: Boolean(draft.available),
        madeToOrder: Boolean(draft.madeToOrder),
        emoji: draft.emoji || "🍽️",
        color: draft.color || "#eee8dc",
        image,
      });
    }
    products = savedProducts;
    try {
      save();
    } catch (error) {
      products = originalProducts;
      try {
        localStorage.setItem(KEYS.products, JSON.stringify(originalProducts));
      } catch {
        // Keep the in-memory product state intact if storage is unavailable.
      }
      throw error;
    }
    renderCatalog();
    renderProducts();
    menuEditorDrafts = [];
    menuEditorStates.clear();
    selectedEditorProductId = null;
    setView("products");
    notify("Semua perubahan menu diterapkan ke Kasir.");
  } catch (error) {
    const message =
      error.name === "QuotaExceededError"
        ? "Penyimpanan browser penuh. Hapus foto yang tidak dipakai atau unggah gambar lebih kecil."
        : `Perubahan belum tersimpan: ${error.message}`;
    setEditorMessage(message, true);
    notify(message);
  } finally {
    saveButtons.forEach((button) => {
      button.disabled = false;
      button.textContent = button.dataset.originalText;
      delete button.dataset.originalText;
    });
  }
}
function filteredOrders() {
  return orders.filter((order) => {
    const key = dateKey(new Date(order.createdAt));
    return (
      (!reportDates.from || key >= reportDates.from) &&
      (!reportDates.to || key <= reportDates.to)
    );
  });
}
function renderReports() {
  const rows = filteredOrders();
  const gross = rows.reduce((sum, order) => sum + order.total, 0);
  const tx = rows.length;
  const itemCount = rows.reduce(
    (sum, order) =>
      sum + order.items.reduce((inner, item) => inner + item.quantity, 0),
    0,
  );
  const average = tx ? Math.round(gross / tx) : 0;
  $("#metricGrid").innerHTML =
    `<article class="metric-card"><div class="metric-label">Omzet bersih</div><div class="metric-value">${money(gross)}</div><div class="metric-note">${reportDates.from || reportDates.to ? "Sesuai filter tanggal" : "Hari ini"}</div></article><article class="metric-card"><div class="metric-label">Transaksi</div><div class="metric-value">${tx}</div><div class="metric-note">Pesanan tercatat</div></article><article class="metric-card"><div class="metric-label">Item terjual</div><div class="metric-value">${itemCount}</div><div class="metric-note">Total kuantitas menu</div></article><article class="metric-card"><div class="metric-label">Rata-rata transaksi</div><div class="metric-value">${money(average)}</div><div class="metric-note">Nilai per pesanan</div></article>`;
  const bestseller = {};
  rows.forEach((order) =>
    order.items.forEach((item) => {
      bestseller[item.name] = (bestseller[item.name] || 0) + item.quantity;
    }),
  );
  const sorted = Object.entries(bestseller)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);
  const max = sorted[0]?.[1] || 1;
  $("#bestSellers").innerHTML = sorted.length
    ? sorted
        .map(
          ([name, count], index) =>
            `<div class="seller-row"><span class="seller-rank">${index + 1}</span><div><div class="seller-name">${escapeHtml(name)}</div><div class="seller-bar"><i style="width:${Math.round((count / max) * 100)}%"></i></div></div><span class="seller-count">${count} terjual</span></div>`,
        )
        .join("")
    : '<div class="muted">Belum ada transaksi pada periode ini.</div>';
  const buckets = {};
  const paymentBuckets = {};
  rows.forEach((order) => {
    const key = order.channel ? orderTypeLabel(order) : "Offline";
    buckets[key] = (buckets[key] || 0) + order.total;
    paymentBuckets[order.payment] =
      (paymentBuckets[order.payment] || 0) + order.total;
  });
  const renderBreakdown = (title, totals) => {
    const breakdown = Object.entries(totals).sort((a, b) => b[1] - a[1]);
    const maxAmount = breakdown[0]?.[1] || 1;
    return `<section class="breakdown-group"><div class="breakdown-group-title">${title}</div>${breakdown.length ? breakdown.map(([name, amount]) => `<div class="breakdown-line"><div class="breakdown-heading"><span>${escapeHtml(name)}</span><strong>${money(amount)}</strong></div><div class="breakdown-track"><span style="width:${Math.round((amount / maxAmount) * 100)}%"></span></div></div>`).join("") : '<div class="muted">Belum ada transaksi pada periode ini.</div>'}</section>`;
  };
  $("#channelBreakdown").innerHTML =
    renderBreakdown("METODE PEMBAYARAN", paymentBuckets) +
    renderBreakdown("KANAL PESANAN", buckets);
  $("#historyCount").textContent = `${rows.length} transaksi`;
  $("#historyTable").innerHTML =
    [...rows]
      .reverse()
      .map(
        (order) =>
          `<tr><td><strong>${escapeHtml(order.number)}</strong><br><span class="muted">${formatDate(order.createdAt)} · ${formatTime(order.createdAt)}</span></td><td>${escapeHtml(orderTypeLabel(order))}${onlineReference(order) ? `<br><span class="muted">${escapeHtml(onlineReference(order))}</span>` : ""}</td><td>${order.items.reduce((sum, item) => sum + item.quantity, 0)} item</td><td>${escapeHtml(order.payment)}</td><td><strong>${money(order.total)}</strong></td><td><div class="table-actions"><button data-print="${order.id}">Struk</button></div></td></tr>`,
      )
      .join("") ||
    '<tr><td colspan="6" class="muted">Belum ada transaksi.</td></tr>';
}
function ticketHtml(order, kitchen = false) {
  const details = `<div class="muted">${new Date(order.createdAt).toLocaleString("id-ID")}<br>${escapeHtml(order.type)}${order.table ? ` · Meja ${escapeHtml(order.table)}` : ""}${order.channel ? ` · ${escapeHtml(order.channel)}` : ""}${order.onlineNumber ? ` · No. ${escapeHtml(order.onlineNumber)}` : ""}</div>`;
  return `<!doctype html><html lang="id"><meta charset="utf-8"><title>${kitchen ? "Tiket dapur" : "Struk"} ${order.number}</title><style>*{box-sizing:border-box}body{font:12px 'Courier New',monospace;width:300px;margin:18px auto;color:#111}.center{text-align:center}.brand{font:bold 20px Georgia;margin-bottom:3px}.muted{font-size:10px;line-height:1.5}.rule{border-top:1px dashed #555;margin:9px 0}.row{display:flex;justify-content:space-between;gap:6px;margin:7px 0}.note{font-size:10px;color:#555;margin:3px 0 5px 18px}.total{font-weight:bold;font-size:14px}.footer{margin-top:14px;font-size:10px}.no-print{margin:12px auto;display:block;padding:7px 12px}@media print{body{margin:0 auto}.no-print{display:none}}</style><body><div class="center"><div class="brand">GEETAPAN NA</div><div class="muted">RASA RUMAH, HANGAT<br>WA 087786443002</div></div><div class="rule"></div><div><b>${order.number}${kitchen ? " · TIKET DAPUR" : ""}</b></div>${details}<div class="rule"></div>${order.items.map((item) => `<div class="row"><span>${item.quantity}x ${escapeHtml(item.name)}</span>${kitchen ? "" : `<span>${money(item.price * item.quantity)}</span>`}</div>${item.note ? `<div class="note">Catatan: ${escapeHtml(item.note)}</div>` : ""}`).join("")}${kitchen ? "" : `<div class="rule"></div><div class="row"><span>Subtotal</span><span>${money(order.subtotal)}</span></div>${order.service ? `<div class="row"><span>Biaya layanan</span><span>${money(order.service)}</span></div>` : ""}${order.discount ? `<div class="row"><span>Diskon</span><span>− ${money(order.discount)}</span></div>` : ""}<div class="row total"><span>TOTAL</span><span>${money(order.total)}</span></div><div class="row"><span>${escapeHtml(order.payment)}</span><span>${money(order.cashReceived || order.total)}</span></div>${order.payment === "Tunai" ? `<div class="row"><span>Kembalian</span><span>${money(Math.max(0, order.cashReceived - order.total))}</span></div>` : ""}`}<div class="rule"></div><div class="center footer">${kitchen ? "Dibuat saat dipesan · Terima kasih" : "Terima kasih sudah mampir!"}<br>Semoga harimu menyenangkan</div><button class="no-print" onclick="window.print()">Cetak</button><script>window.onload=()=>window.print()<\/script></body></html>`;
}
function renderPrintPreview(order, mode) {
  const kitchen = mode === "kitchen";
  const details = [
    new Date(order.createdAt).toLocaleString("id-ID"),
    orderTypeLabel(order),
    order.table ? `Meja ${order.table}` : "",
    onlineReference(order) ? `No./Pemesan: ${onlineReference(order)}` : "",
  ]
    .filter(Boolean)
    .map(escapeHtml)
    .join(" · ");
  const items = order.items
    .map(
      (item) =>
        `<div class="print-line"><span><span class="print-item-name">${item.quantity}× ${escapeHtml(item.name)}</span>${item.note ? `<span class="print-note">Catatan: ${escapeHtml(item.note)}</span>` : ""}</span>${kitchen ? "" : `<span>${money(item.price * item.quantity)}</span>`}</div>`,
    )
    .join("");
  const receiptTotals = kitchen
    ? ""
    : `<div class="print-rule"></div><div class="print-line"><span>Subtotal</span><strong>${money(order.subtotal)}</strong></div>${order.service ? `<div class="print-line"><span>Biaya layanan</span><strong>${money(order.service)}</strong></div>` : ""}${order.discount ? `<div class="print-line"><span>Diskon</span><strong>− ${money(order.discount)}</strong></div>` : ""}<div class="print-line print-total"><span>TOTAL</span><strong>${money(order.total)}</strong></div><div class="print-line"><span>${escapeHtml(order.payment)}</span><span>${money(order.cashReceived)}</span></div>${order.payment === "Tunai" ? `<div class="print-line"><span>Kembalian</span><strong>${money(Math.max(0, order.cashReceived - order.total))}</strong></div>` : ""}`;
  $("#printPreview").innerHTML =
    `<div class="print-center"><div class="print-brand">GEETAPAN NA</div><div class="print-muted">RASA RUMAH, HANGAT<br>WA 087786443002</div></div><div class="print-rule"></div><strong>${escapeHtml(order.number)}${kitchen ? " · TIKET DAPUR" : ""}</strong><div class="print-muted">${details}</div><div class="print-rule"></div>${items}${receiptTotals}<div class="print-rule"></div><div class="print-center print-muted">${kitchen ? "Dibuat saat dipesan" : "Terima kasih sudah mampir!"}</div>`;
}
function printOrder(id, kitchen = false) {
  const order = orders.find((entry) => entry.id === id);
  if (!order) return;
  activePrintOrderId = order.id;
  const initialMode = kitchen ? "kitchen" : "receipt";
  $("#printOrderLabel").textContent =
    `${order.number} · ${formatDate(order.createdAt)} ${formatTime(order.createdAt)}`;
  $$("#printModeTabs button").forEach((button) =>
    button.classList.toggle(
      "selected",
      button.dataset.printMode === initialMode,
    ),
  );
  renderPrintPreview(order, initialMode);
  $("#printDialog").showModal();
}
function submitOrder() {
  const calc = totals();
  const cashReceived = Number($("#cashInput").value) || 0;
  if (!cart.length) return;
  if (paymentMethod === "Tunai" && cashReceived < calc.total)
    return notify("Uang diterima belum mencukupi.");
  for (const item of cart) {
    const product = products.find((entry) => entry.id === item.id);
    if (!product || product.stock < item.quantity)
      return notify(`Stok ${item.name} tidak mencukupi.`);
  }
  const now = new Date();
  const reference =
    orderType === "Online" ? $("#onlineReference").value.trim() : "";
  const isWhatsAppOrder =
    orderType === "Online" && $("#channelSelect").value === "WhatsApp";
  const order = {
    id: crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random()}`,
    number: `GN-${today().replaceAll("-", "").slice(2)}-${String(orders.length + 1).padStart(3, "0")}`,
    createdAt: now.toISOString(),
    type: orderType,
    table: orderType === "Dine-in" ? $("#tableNumber").value.trim() : "",
    channel: orderType === "Online" ? $("#channelSelect").value : "",
    onlineReference: reference,
    onlineNumber: orderType === "Online" && !isWhatsAppOrder ? reference : "",
    customerName: isWhatsAppOrder ? reference : "",
    items: cart.map((item) => ({ ...item })),
    subtotal: calc.subtotal,
    discount: calc.discount,
    service: calc.service,
    total: calc.total,
    payment: paymentMethod,
    cashReceived: paymentMethod === "Tunai" ? cashReceived : calc.total,
    status: "Menunggu",
  };
  orders.push(order);
  order.items.forEach((item) => {
    const product = products.find((entry) => entry.id === item.id);
    product.stock -= item.quantity;
  });
  save();
  cart = [];
  $("#discountInput").value = 0;
  $("#cashInput").value = "";
  $("#tableNumber").value = "";
  $("#onlineReference").value = "";
  renderCatalog();
  renderCart();
  renderKitchenCount();
  renderReports();
  setView("kitchen");
  notify(`Pesanan ${order.number} tersimpan.`);
  printOrder(order.id);
}
function renderKitchenCount() {
  const count = orders.filter((order) => order.status !== "Selesai").length;
  $("#kitchenCount").textContent = count;
  $("#activeOrderCount").textContent = count;
}
async function imageFileToDataUrl(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 640 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.78);
}
function openProductDialog(product = null) {
  $("#productForm").reset();
  $("#editProductId").value = product?.id || "";
  $("#dialogTitle").textContent = product ? "Edit menu" : "Tambah menu";
  $("#productNameInput").value = product?.name || "";
  $("#productCategoryInput").value = product?.category || "Camilan";
  $("#productPriceInput").value = product?.price ?? "";
  $("#productStockInput").value = product?.stock ?? 20;
  $("#productThresholdInput").value = product?.threshold ?? 5;
  $("#productAvailableInput").checked = product?.available ?? true;
  $("#productImagePreview").src = product?.image || "";
  $("#productImagePreview").classList.toggle("hidden", !product?.image);
  $("#productDialog").showModal();
}
function exportFile(type) {
  const data = filteredOrders();
  let content, mime, filename;
  if (type === "json") {
    content = JSON.stringify(data, null, 2);
    mime = "application/json";
    filename = `geetapan-transaksi-${today()}.json`;
  } else {
    const columns = [
      "number",
      "createdAt",
      "type",
      "table",
      "channel",
      "onlineNumber",
      "customerName",
      "payment",
      "subtotal",
      "discount",
      "service",
      "total",
      "status",
      "items",
    ];
    const csv = [
      columns.join(","),
      ...data.map((order) =>
        columns
          .map(
            (column) =>
              `"${String(column === "items" ? order.items.map((item) => `${item.name} x${item.quantity}`).join("; ") : (order[column] ?? "")).replaceAll('"', '""')}"`,
          )
          .join(","),
      ),
    ];
    content = "\ufeff" + csv.join("\r\n");
    mime = "text/csv;charset=utf-8";
    filename = `geetapan-transaksi-${today()}.csv`;
  }
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
function init() {
  const now = new Date();
  $("#dateNow").textContent = new Intl.DateTimeFormat("id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(now);
  $("#todayLabel").textContent = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "short",
  }).format(now);
  $("#serviceRate").value = settings.serviceRate || 0;
  $("#reportFrom").value = today();
  $("#reportTo").value = today();
  $("#productGrid").addEventListener(
    "error",
    (event) => {
      const image = event.target;
      if (
        !(image instanceof HTMLImageElement) ||
        !image.matches(".product-photo")
      )
        return;
      image.hidden = true;
      const fallback = image.nextElementSibling;
      if (fallback) fallback.hidden = false;
    },
    true,
  );
  renderCatalog();
  renderCart();
  renderKitchenCount();
  bindMenuEditorCanvas();
}

function bindMenuEditorCanvas() {
  const canvas = $("#menuImageCanvas");
  canvas.addEventListener("pointerdown", (event) => {
    const product = getEditorProduct();
    if (!product || !getEditorImageState(product).source) return;
    editorDragState = {
      pointerId: event.pointerId,
      lastX: event.clientX,
      lastY: event.clientY,
    };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!editorDragState || editorDragState.pointerId !== event.pointerId)
      return;
    const product = getEditorProduct();
    if (!product) return;
    const state = getEditorImageState(product);
    const bounds = canvas.getBoundingClientRect();
    state.offsetX = Math.max(
      -100,
      Math.min(
        100,
        state.offsetX +
          ((event.clientX - editorDragState.lastX) / bounds.width) * 100,
      ),
    );
    state.offsetY = Math.max(
      -100,
      Math.min(
        100,
        state.offsetY +
          ((event.clientY - editorDragState.lastY) / bounds.height) * 100,
      ),
    );
    editorDragState.lastX = event.clientX;
    editorDragState.lastY = event.clientY;
    $("#editorXRange").value = Math.round(state.offsetX);
    $("#editorYRange").value = Math.round(state.offsetY);
    updateEditorRangeLabels(state);
    renderMenuEditorPreview();
  });
  const endDrag = (event) => {
    if (editorDragState?.pointerId === event.pointerId) editorDragState = null;
  };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);
}

document.addEventListener("click", (event) => {
  const target = event.target.closest("button");
  if (!target) return;
  if (target.dataset.view) return setView(target.dataset.view);
  if (target.dataset.openMenuEditor) {
    openMenuEditor(target.dataset.openMenuEditor);
    return;
  }
  if (target.dataset.editorProduct) {
    selectEditorProduct(target.dataset.editorProduct);
    return;
  }
  if (target.dataset.category) {
    activeCategory = target.dataset.category;
    return renderCatalog();
  }
  if (target.dataset.product) return addToCart(target.dataset.product);
  if (target.dataset.qty) {
    const item = cart.find((entry) => entry.id === target.dataset.qty);
    if (!item) return;
    item.quantity += Number(target.dataset.delta);
    if (item.quantity <= 0) cart = cart.filter((entry) => entry.id !== item.id);
    renderCart();
  }
  if (target.dataset.note) {
    const item = cart.find((entry) => entry.id === target.dataset.note);
    const note = prompt("Catatan khusus untuk menu ini:", item?.note || "");
    if (note !== null && item) {
      item.note = note.trim();
      renderCart();
    }
  }
  if (target.dataset.payment) {
    paymentMethod = target.dataset.payment;
    $$("#paymentMethods button").forEach((button) =>
      button.classList.toggle("selected", button === target),
    );
    $("#cashRow").classList.toggle("hidden", paymentMethod !== "Tunai");
    renderCart();
  }
  if (target.id === "removeQrisButton") {
    settings.qrisImage = "";
    save();
    renderQrisPanel();
    notify("Gambar QRIS dihapus dari perangkat ini.");
  }
  if (target.dataset.cash) {
    $("#cashInput").value =
      target.dataset.cash === "exact"
        ? String(totals().total)
        : target.dataset.cash;
    $("#cashInput").dispatchEvent(new Event("input", { bubbles: true }));
  }
  if (target.dataset.type) {
    orderType = target.dataset.type;
    $$("#orderType button").forEach((button) =>
      button.classList.toggle("selected", button === target),
    );
    $("#tableRow").classList.toggle("hidden", orderType !== "Dine-in");
    $("#channelRow").classList.toggle("hidden", orderType !== "Online");
    $("#onlineOrderRow").classList.toggle("hidden", orderType !== "Online");
    syncOnlinePayment();
    renderCart();
  }
  if (target.id === "clearCart") {
    cart = [];
    renderCart();
  }
  if (target.id === "checkoutButton") submitOrder();
  if (target.dataset.filter) {
    kitchenFilter = target.dataset.filter;
    $$("#kitchenFilters button").forEach((button) =>
      button.classList.toggle("selected", button === target),
    );
    renderKitchen();
  }
  if (target.dataset.status) {
    const order = orders.find((entry) => entry.id === target.dataset.status);
    if (order) {
      order.status = target.dataset.next;
      save();
      renderKitchen();
      renderKitchenCount();
      if (order.status === "Selesai") renderProducts();
    }
  }
  if (target.dataset.print)
    printOrder(
      target.dataset.print,
      target.dataset.kitchen === "true" ||
        target.closest("#view-kitchen") !== null,
    );
  if (target.dataset.printMode) {
    const order = orders.find((entry) => entry.id === activePrintOrderId);
    if (order) {
      $$("#printModeTabs button").forEach((button) =>
        button.classList.toggle("selected", button === target),
      );
      renderPrintPreview(order, target.dataset.printMode);
    }
  }
  if (target.id === "printButton") window.print();
  if (target.id === "closePrintDialog" || target.id === "closePrintFooter")
    $("#printDialog").close();
  if (target.dataset.openImageEditor) {
    openMenuImageDialog(target.dataset.openImageEditor);
    return;
  }
  if (target.id === "closeMenuImageDialog" || target.id === "cancelMenuImageDialog")
    $("#menuImageDialog").close();
  if (target.id === "removeMenuImage" && menuImageDialogState) {
    menuImageDialogState.source = "";
    resetEditorImageState(menuImageDialogState);
    $("#menuImageZoom").value = 100;
    $("#menuImageZoomValue").value = "100%";
    const product = products.find((entry) => entry.id === menuImageDialogProductId);
    renderMenuImageDialogPreview(product);
  }
  if (target.id === "menuImageZoomIn" || target.id === "menuImageZoomOut") {
    const slider = $("#menuImageZoom");
    const change = target.id === "menuImageZoomIn" ? 20 : -20;
    slider.value = Math.max(100, Math.min(300, Number(slider.value) + change));
    slider.dispatchEvent(new Event("input", { bubbles: true }));
  }
  if (target.id === "menuImageReset" && menuImageDialogState) {
    resetEditorImageState(menuImageDialogState);
    $("#menuImageZoom").value = 100;
    $("#menuImageZoomValue").value = "100%";
    const product = products.find((entry) => entry.id === menuImageDialogProductId);
    renderMenuImageDialogPreview(product);
  }
  if (target.id === "menuImageRotate" && menuImageDialogState) {
    menuImageDialogState.rotation = (menuImageDialogState.rotation + 90) % 360;
    const product = products.find((entry) => entry.id === menuImageDialogProductId);
    renderMenuImageDialogPreview(product);
  }
  if (target.id === "addProductButton") openMenuEditor();
  if (target.id === "editorBackButton") {
    menuEditorDrafts = [];
    menuEditorStates.clear();
    selectedEditorProductId = null;
    setView("products");
    renderProducts();
  }
  if (target.id === "editorSaveTop" || target.id === "editorSaveBottom")
    saveMenuEditor();
  if (target.id === "editorImageUrlButton") {
    const value = prompt("Tempel URL gambar https://");
    if (value !== null) {
      try {
        const url = new URL(value.trim());
        if (!["http:", "https:"].includes(url.protocol)) throw new Error();
        const product = getEditorProduct();
        if (product) {
          const state = getEditorImageState(product);
          state.source = url.href;
          resetEditorImageState(state);
          renderEditorQuickGallery();
          renderMenuEditorPreview();
        }
      } catch {
        notify("Masukkan URL gambar yang valid dengan http:// atau https://.");
      }
    }
  }
  if (target.id === "editorRemoveImageButton") {
    const product = getEditorProduct();
    if (product) {
      const state = getEditorImageState(product);
      state.source = "";
      resetEditorImageState(state);
      renderEditorQuickGallery();
      renderMenuEditorPreview();
    }
  }
  if (target.id === "editorResetImageButton") {
    const product = getEditorProduct();
    if (product) {
      resetEditorImageState(getEditorImageState(product));
      const state = getEditorImageState(product);
      $("#editorZoomRange").value = 100;
      $("#editorXRange").value = 0;
      $("#editorYRange").value = 0;
      $("#editorBrightnessRange").value = 100;
      $("#editorContrastRange").value = 100;
      updateEditorRangeLabels(state);
      renderMenuEditorPreview();
    }
  }
  if (target.id === "editorRotateLeft" || target.id === "editorRotateRight") {
    const product = getEditorProduct();
    if (product) {
      const state = getEditorImageState(product);
      state.rotation =
        (state.rotation + (target.id === "editorRotateRight" ? 90 : 270)) % 360;
      renderMenuEditorPreview();
    }
  }
  if (target.dataset.edit)
    openProductDialog(
      products.find((product) => product.id === target.dataset.edit),
    );
  if (target.dataset.delete) {
    const product = products.find(
      (entry) => entry.id === target.dataset.delete,
    );
    if (product && confirm(`Hapus menu “${product.name}”?`)) {
      products = products.filter((entry) => entry.id !== product.id);
      cart = cart.filter((entry) => entry.id !== product.id);
      save();
      renderProducts();
      renderCatalog();
      renderCart();
      notify("Menu dihapus.");
    }
  }
  if (target.id === "closeDialog" || target.id === "cancelDialog")
    $("#productDialog").close();
  if (target.id === "applyReport") {
    reportDates = { from: $("#reportFrom").value, to: $("#reportTo").value };
    renderReports();
  }
  if (target.id === "exportCsv") exportFile("csv");
  if (target.id === "exportJson") exportFile("json");
  if (target.id === "backupButton") {
    const data = JSON.stringify(
      {
        products,
        orders,
        settings,
        categories: customCategories,
        exportedAt: new Date().toISOString(),
      },
      null,
      2,
    );
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([data], { type: "application/json" }),
    );
    link.download = `geetapan-backup-${today()}.json`;
    link.click();
    URL.revokeObjectURL(link.href);
  }
});
document.addEventListener("input", (event) => {
  if (event.target.id === "menuImageZoom" && menuImageDialogState) {
    menuImageDialogState.zoom = Number(event.target.value) / 100;
    $("#menuImageZoomValue").value = `${event.target.value}%`;
    const product = products.find((entry) => entry.id === menuImageDialogProductId);
    renderMenuImageDialogPreview(product);
  }
  if (
    [
      "editorNameInput",
      "editorPriceInput",
      "editorCategoryInput",
      "editorStockInput",
      "editorThresholdInput",
      "editorAvailableInput",
      "editorMadeToOrderInput",
    ].includes(event.target.id)
  ) {
    updateEditorDraftFromForm();
  }
  const editorSliderProperties = {
    editorZoomRange: ["zoom", (value) => value / 100],
    editorXRange: ["offsetX", Number],
    editorYRange: ["offsetY", Number],
    editorBrightnessRange: ["brightness", Number],
    editorContrastRange: ["contrast", Number],
  };
  const slider = editorSliderProperties[event.target.id];
  if (slider) {
    const product = getEditorProduct();
    if (product) {
      const state = getEditorImageState(product);
      state[slider[0]] = slider[1](event.target.value);
      updateEditorRangeLabels(state);
      renderMenuEditorPreview();
    }
  }
  if (event.target.id === "productSearch") renderCatalog();
  if (["discountInput", "cashInput", "serviceRate"].includes(event.target.id)) {
    if (event.target.id === "serviceRate") {
      settings.serviceRate = Number(event.target.value) || 0;
      save();
    }
    renderCart();
  }
});
document.addEventListener("change", (event) => {
  if (event.target.id === "menuImageFile") {
    setMenuImageDialogFile(event.target.files?.[0]);
    event.target.value = "";
  }
  if (event.target.id === "editorImageInput") {
    const file = event.target.files?.[0];
    const product = getEditorProduct();
    if (file && product) {
      const reader = new FileReader();
      reader.onload = () => {
        const state = getEditorImageState(product);
        state.source = String(reader.result);
        resetEditorImageState(state);
        $("#editorZoomRange").value = 100;
        $("#editorXRange").value = 0;
        $("#editorYRange").value = 0;
        $("#editorBrightnessRange").value = 100;
        $("#editorContrastRange").value = 100;
        updateEditorRangeLabels(state);
        renderEditorQuickGallery();
        renderMenuEditorPreview();
      };
      reader.onerror = () =>
        setEditorMessage("File foto tidak dapat dibaca.", true);
      reader.readAsDataURL(file);
    }
    event.target.value = "";
  }
  if (event.target.id === "channelSelect") {
    syncOnlinePayment();
    renderCart();
  }
  if (event.target.id === "qrisImageInput") {
    const file = event.target.files?.[0];
    if (file) {
      imageFileToDataUrl(file)
        .then((image) => {
          settings.qrisImage = image;
          save();
          renderQrisPanel();
          notify("QRIS resmi tersimpan dan siap ditampilkan.");
        })
        .catch(() =>
          notify("Gambar QRIS tidak dapat dibaca. Pilih JPG, PNG, atau WebP."),
        );
    }
  }
  if (event.target.id === "productImageInput") {
    const file = event.target.files?.[0];
    const preview = $("#productImagePreview");
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        preview.src = String(reader.result);
        preview.classList.remove("hidden");
      };
      reader.readAsDataURL(file);
    }
  }
  const id = event.target.dataset.available;
  if (id) {
    const product = products.find((entry) => entry.id === id);
    if (product) {
      product.available = event.target.checked;
      save();
      renderProducts();
      renderCatalog();
    }
  }
});
$("#addCategoryButton").addEventListener("click", () => {
  const form = $("#categoryForm");
  const willOpen = form.hidden;
  form.hidden = !willOpen;
  $("#addCategoryButton").setAttribute("aria-expanded", String(willOpen));
  $("#categoryFormFeedback").textContent = "";
  if (willOpen) $("#categoryName").focus();
});
$("#cancelCategoryButton").addEventListener("click", () => {
  $("#categoryForm").hidden = true;
  $("#addCategoryButton").setAttribute("aria-expanded", "false");
  $("#categoryForm").reset();
  $("#categoryFormFeedback").textContent = "";
});
$("#categoryName").addEventListener("input", () => {
  $("#categoryFormFeedback").textContent = "";
});
$("#categoryForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const name = $("#categoryName").value.trim();
  const feedback = $("#categoryFormFeedback");
  const normalizedName = name.normalize("NFKC").toLocaleLowerCase("id-ID");
  if (!name) {
    feedback.textContent = "Nama kategori wajib diisi.";
    notify(feedback.textContent);
    $("#categoryName").focus();
    return;
  }
  const duplicate = categoryNames().some(
    (category) =>
      category.normalize("NFKC").toLocaleLowerCase("id-ID") ===
      normalizedName,
  );
  if (duplicate) {
    feedback.textContent = `Kategori "${name}" sudah tersedia.`;
    notify(feedback.textContent);
    $("#categoryName").focus();
    return;
  }
  customCategories.push(name);
  try {
    saveCategories();
  } catch (error) {
    customCategories.pop();
    feedback.textContent =
      error.name === "QuotaExceededError"
        ? "Penyimpanan browser penuh. Kategori tidak dapat disimpan."
        : `Kategori gagal disimpan: ${error.message}`;
    notify(feedback.textContent);
    return;
  }
  $("#categoryForm").hidden = true;
  $("#addCategoryButton").setAttribute("aria-expanded", "false");
  $("#categoryForm").reset();
  feedback.textContent = "";
  renderCatalog();
  notify(`Kategori "${name}" berhasil ditambahkan.`);
});
$("#productForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const id = $("#editProductId").value;
  const existing = products.find((product) => product.id === id);
  const selectedImage = $("#productImageInput").files?.[0];
  let image = existing?.image || "";
  if (selectedImage) {
    try {
      image = await imageFileToDataUrl(selectedImage);
    } catch {
      return notify("Foto tidak dapat dibaca. Pilih JPG, PNG, atau WebP.");
    }
  }
  const product = {
    id: id || `m-${Date.now()}`,
    name: $("#productNameInput").value.trim(),
    category: $("#productCategoryInput").value,
    price: Math.max(0, Number($("#productPriceInput").value)),
    stock: Math.max(0, Number($("#productStockInput").value)),
    threshold: Math.max(0, Number($("#productThresholdInput").value)),
    available: $("#productAvailableInput").checked,
    description: existing?.description || "",
    emoji: existing?.emoji || "🍽️",
    color: existing?.color || "#eee8dc",
    image,
  };
  if (existing) Object.assign(existing, product);
  else products.push(product);
  save();
  $("#productDialog").close();
  renderProducts();
  renderCatalog();
  notify(existing ? "Perubahan menu disimpan." : "Menu baru ditambahkan.");
});
$("#menuImageForm").addEventListener("submit", saveMenuImageDialog);
$("#menuImageDropzone").addEventListener("dragover", (event) => {
  event.preventDefault();
  $("#menuImageDropzone").classList.add("dragging");
});
$("#menuImageDropzone").addEventListener("dragleave", (event) => {
  if (!event.currentTarget.contains(event.relatedTarget))
    $("#menuImageDropzone").classList.remove("dragging");
});
$("#menuImageDropzone").addEventListener("drop", (event) => {
  event.preventDefault();
  $("#menuImageDropzone").classList.remove("dragging");
  setMenuImageDialogFile(event.dataTransfer.files?.[0]);
});
$("#menuImageCanvasModal").addEventListener("pointerdown", (event) => {
  if (!menuImageDialogState?.source) return;
  menuImageDialogDrag = {
    pointerId: event.pointerId,
    lastX: event.clientX,
    lastY: event.clientY,
  };
  event.currentTarget.setPointerCapture(event.pointerId);
});
$("#menuImageCanvasModal").addEventListener("pointermove", (event) => {
  if (!menuImageDialogDrag || menuImageDialogDrag.pointerId !== event.pointerId)
    return;
  const bounds = event.currentTarget.getBoundingClientRect();
  menuImageDialogState.offsetX = Math.max(
    -100,
    Math.min(
      100,
      menuImageDialogState.offsetX +
        ((event.clientX - menuImageDialogDrag.lastX) / bounds.width) * 100,
    ),
  );
  menuImageDialogState.offsetY = Math.max(
    -100,
    Math.min(
      100,
      menuImageDialogState.offsetY +
        ((event.clientY - menuImageDialogDrag.lastY) / bounds.height) * 100,
    ),
  );
  menuImageDialogDrag.lastX = event.clientX;
  menuImageDialogDrag.lastY = event.clientY;
  renderMenuImageDialogPreview(
    products.find((entry) => entry.id === menuImageDialogProductId),
  );
});
$("#menuImageCanvasModal").addEventListener("pointerup", () => {
  menuImageDialogDrag = null;
});
$("#menuImageCanvasModal").addEventListener("pointercancel", () => {
  menuImageDialogDrag = null;
});
$("#productSearch").addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    event.target.value = "";
    renderCatalog();
  }
});
document.addEventListener("keydown", (event) => {
  if (
    event.key === "/" &&
    !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)
  ) {
    event.preventDefault();
    $("#productSearch").focus();
  }
  if (event.altKey && ["1", "2", "3", "4"].includes(event.key))
    setView(["pos", "kitchen", "products", "reports"][Number(event.key) - 1]);
});
init();
