let books = [];
let categories = [];
const categoryImageBySlug = {
  creativity: "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=700&q=85",
  fiction: "https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=700&q=85",
  memoir: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=700&q=85",
  nature: "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=700&q=85",
  poetry: "https://images.unsplash.com/photo-1474932430478-367dbb6832c1?auto=format&fit=crop&w=700&q=85"
};
const categoryImageFallbacks = Object.values(categoryImageBySlug);
const icon = (name) => {
  const paths = {
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z"/><path d="M4 5.5v14A2.5 2.5 0 0 1 6.5 17H20"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8z"/>',
    cart: '<path d="M3 3h2l2.4 12.1a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 8H6"/><circle cx="10" cy="21" r="1"/><circle cx="18" cy="21" r="1"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    leaf: '<path d="M20 4c-7 0-13 3-13 10a6 6 0 0 0 6 6c7 0 10-6 10-13V4z"/><path d="M4 21c3-5 6-8 12-11"/>',
    package: '<path d="m12 3 9 5-9 5-9-5 9-5z"/><path d="M3 8v9l9 5 9-5V8M12 13v9"/>',
    truck: '<path d="M3 6h12v12H3zM15 10h4l3 3v5h-7z"/><circle cx="7.5" cy="19" r="1.5"/><circle cx="18.5" cy="19" r="1.5"/>',
    star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9z"/>',
    home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-6v-7h-4v7H4a1 1 0 0 1-1-1z"/>',
    grid: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    chart: '<path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-5 5"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.7-1.4-2.4L5.3 15a8 8 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.7-1L9 7.4h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.7 1.4 2.4-1.4 1.1a8 8 0 0 1-.1 2z"/>'
  };
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.book}</svg>`;
};
const cover = (book) => book.cover_image_url
  || (book.isbn ? `https://covers.openlibrary.org/b/isbn/${encodeURIComponent(book.isbn)}-L.jpg` : "https://books.google.com/books/content?id=V5r6DwAAQBAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api");
const formatNaira = (amount) => `₦${Math.round(amount).toLocaleString("en-NG")}`;
const ratingStars = (rating) => {
  const value = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
  return `${"★".repeat(value)}${"☆".repeat(5 - value)}`;
};
const reviewDate = (value) => value ? String(value).slice(0, 10) : "";
const portalDate = (value) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value || ""));
  if (!match) return "Date unavailable";
  const [, year, month, day] = match;
  return new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)))
    .toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
};
const statusLabel = (value) => String(value || "unknown").replace(/_/g, " ").replace(/^\w/, letter => letter.toUpperCase());
let shippingThreshold = 60000;
let shippingFee = 5950;
let storeName = "The Reading Nest";
let supportEmail = "hello@thereadingnest.com";
const adultBirthDateMax = () => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setFullYear(date.getFullYear() - 18);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};
const isAtLeast18 = (value) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || "");
  if (!match) return false;
  const [, yearText, monthText, dayText] = match;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const birthDate = new Date(year, month - 1, day);
  if (birthDate.getFullYear() !== year || birthDate.getMonth() !== month - 1 || birthDate.getDate() !== day) return false;
  const today = new Date();
  let age = today.getFullYear() - year;
  if (today.getMonth() + 1 < month || (today.getMonth() + 1 === month && today.getDate() < day)) age--;
  return age >= 18;
};
const escapeHTML = (value) => String(value ?? "").replace(/[&<>"']/g, character => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[character]));
const API_BASE_URL = "http://localhost:3000/api";
const ADMIN_TOKEN_KEY = "reading-nest-admin-access-token";
async function fetchCatalogResource(path) {
  const response = await fetch(`${API_BASE_URL}${path}`);
  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.message || `Catalogue request failed (${response.status}).`);
  }
  return data;
}
async function fetchApiResource(path, options = {}) {
  const headers = {};
  if (options.body !== undefined) headers["Content-Type"] = "application/json";
  if (options.authenticated) {
    const token = localStorage.getItem(options.tokenKey || "reading-nest-access-token");
    if (!token) throw new Error(options.authMessage || "Please sign in to manage your reviews.");
    headers.Authorization = `Bearer ${token}`;
  }
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method || "GET",
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body)
  });
  const data = await response.json();
  if (!response.ok || !data.success) {
    const error = new Error(data.message || `Request failed (${response.status}).`);
    error.status = response.status;
    throw error;
  }
  return data;
}
function fetchAdminApiResource(path, options = {}) {
  return fetchApiResource(path, {
    ...options,
    authenticated: true,
    tokenKey: ADMIN_TOKEN_KEY,
    authMessage: "Please sign in as an administrator."
  });
}
let bookReviews = [];
let bookReviewsLoading = false;
let bookReviewsError = "";
let customerReviewsLoaded = false;
let customerReviewsLoading = false;
let customerReviewsError = "";
let reviewLoginBookId = null;
async function loadBookReviews(bookId) {
  bookReviewsLoading = true;
  bookReviewsError = "";
  bookReviews = [];
  if (route === "book" && selectedBook?.id === bookId) render();
  try {
    const data = await fetchApiResource(`/books/${bookId}/reviews`);
    const book = books.find(item => item.id === bookId);
    if (book) {
      book.rating = data.summary.averageRating;
      book.ratingCount = data.summary.ratingCount;
      if (selectedBook?.id === bookId) selectedBook = book;
    }
    if (selectedBook?.id === bookId) bookReviews = data.reviews;
  } catch (error) {
    if (selectedBook?.id === bookId) bookReviewsError = error.message || "Reviews could not be loaded.";
    console.error("Unable to load book reviews:", error);
  } finally {
    if (selectedBook?.id === bookId) {
      bookReviewsLoading = false;
      render();
    }
  }
}
async function loadCustomerReviews() {
  if (!localStorage.getItem("reading-nest-access-token")) {
    customerReviews = [];
    customerReviewsLoaded = false;
    customerReviewsError = "";
    customerReviewsLoading = false;
    return;
  }
  customerReviewsLoading = true;
  customerReviewsError = "";
  if (route.startsWith("customer-") || route === "book") render();
  try {
    const data = await fetchApiResource("/reviews", { authenticated: true });
    customerReviews = data.reviews;
    customerReviewsLoaded = true;
  } catch (error) {
    customerReviewsLoaded = false;
    customerReviewsError = error.message || "Your reviews could not be loaded.";
    console.error("Unable to load customer reviews:", error);
  } finally {
    customerReviewsLoading = false;
    if (route.startsWith("customer-") || route === "book") render();
  }
}
async function loadStoreSettings() {
  try {
    const data = await fetchCatalogResource("/settings");
    const settings = data.settings;
    storeName = settings.storeName;
    supportEmail = settings.supportEmail;
    shippingThreshold = Number(settings.freeShippingThreshold);
    shippingFee = Number(settings.shippingFee);
    render();
  } catch (error) {
    console.error("Unable to load public store settings:", error);
  }
}
function saveCustomerProfile(profile) {
  customerProfile = {
    ...customerProfile,
    name: profile.name,
    email: profile.email,
    phone: profile.phone || ""
  };
  localStorage.setItem("reading-nest-customer", JSON.stringify(customerProfile));
}
async function loadPortalResource(key, path, apply) {
  portalLoading[key] = true;
  portalErrors[key] = "";
  if (route.startsWith("customer-")) render();
  try {
    const data = await fetchApiResource(path, { authenticated: true });
    apply(data);
  } catch (error) {
    portalErrors[key] = error.message || "This account information could not be loaded.";
    console.error(`Unable to load customer ${key}:`, error);
  } finally {
    portalLoading[key] = false;
    if (route.startsWith("customer-")) render();
  }
}
function loadCustomerDashboard() {
  return loadPortalResource("dashboard", "/customers/dashboard", data => {
    customerDashboard = data.dashboard;
    saveCustomerProfile(data.dashboard.customer);
  });
}
function loadCustomerProfile() {
  return loadPortalResource("profile", "/customers/profile", data => {
    saveCustomerProfile(data.profile);
  });
}
function loadCustomerOrderHistory() {
  const query = new URLSearchParams({
    page: String(customerOrderPage),
    perPage: "10"
  });
  if (customerOrderStatus) query.set("status", customerOrderStatus);
  return loadPortalResource("orders", `/orders/history?${query}`, data => {
    customerOrders = data.history.orders;
    customerOrdersPagination = data.history.pagination;
  });
}
async function loadCustomerOrderTracking() {
  if (!selectedOrderId) {
    await loadPortalResource("orders", "/orders/history?page=1&perPage=10", data => {
      customerOrders = data.history.orders;
      customerOrdersPagination = data.history.pagination;
    });
    selectedOrderId = customerOrders[0]?.order_id || null;
  }
  if (!selectedOrderId) {
    orderTracking = null;
    portalLoading.tracking = false;
    portalErrors.tracking = "";
    render();
    return;
  }
  await loadPortalResource("tracking", `/orders/${selectedOrderId}/tracking`, data => {
    orderTracking = data.tracking;
  });
}
function loadCustomerWishlist() {
  return loadPortalResource("wishlist", "/wishlist", data => {
    wishlist = data.wishlist.books.map(book => Number(book.id));
    localStorage.setItem("reading-nest-wishlist", JSON.stringify(wishlist));
  });
}
function loadCustomerAddresses() {
  return loadPortalResource("addresses", "/addresses", data => {
    customerAddresses = data.addresses;
  });
}
function loadCustomerNotifications() {
  return loadPortalResource("notifications", "/customers/notifications", data => {
    customerNotifications = data.notifications;
  });
}
function loadCustomerPreferences() {
  return loadPortalResource("preferences", "/customers/preferences", data => {
    customerPreferences = data.preferences;
  });
}
async function loadCustomerCart() {
  customerCartLoading = true;
  customerCartError = "";
  if (route === "cart" || route === "checkout") render();
  try {
    const data = await fetchApiResource("/cart", { authenticated: true });
    customerCart = data.cart;
  } catch (error) {
    customerCartError = error.message || "Your cart could not be loaded.";
    customerCart = null;
    console.error("Unable to load customer cart:", error);
  } finally {
    customerCartLoading = false;
    if (route === "cart" || route === "checkout") render();
  }
}
function loadCustomerPortalSection(section) {
  if (!localStorage.getItem("reading-nest-access-token")) {
    pendingCustomerRoute = section;
    navigate("login");
    toastInfo("Please sign in to open your customer portal.");
    return;
  }
  if (section === "customer-dashboard") loadCustomerDashboard();
  if (section === "customer-profile") loadCustomerProfile();
  if (section === "customer-orders") loadCustomerOrderHistory();
  if (section === "customer-tracking") loadCustomerOrderTracking();
  if (section === "customer-wishlist") loadCustomerWishlist();
  if (section === "customer-reviews") loadCustomerReviews();
  if (section === "customer-addresses") loadCustomerAddresses();
  if (section === "customer-notifications") loadCustomerNotifications();
  if (section === "customer-settings") loadCustomerPreferences();
}
async function loadCatalog() {
  catalogLoading = true;
  catalogError = "";
  render();
  try {
    const [bookData, categoryData] = await Promise.all([
      fetchCatalogResource("/books"),
      fetchCatalogResource("/categories")
    ]);
    books = bookData.books.filter(book => Boolean(book.is_active)).map(book => ({
      id: Number(book.book_id),
      categoryId: Number(book.category_id),
      title: book.title,
      author: book.author,
      category: book.category_name,
      price: Number(book.price),
      rating: Number(book.average_rating) || 0,
      ratingCount: Number(book.rating_count) || 0,
      isbn: book.isbn || "",
      badge: "",
      description: book.description || "A thoughtful read from our shelves.",
      pages: book.page_count || "",
      year: book.publication_date ? String(book.publication_date).slice(0, 4) : "",
      cover_image_url: book.cover_image_url || "",
      stock_quantity: Number(book.stock_quantity) || 0
    }));
    categories = categoryData.categories.filter(category => Boolean(category.is_active)).map((category, index) => ({
      id: Number(category.category_id),
      name: category.name,
      slug: category.slug,
      count: Number(category.book_count) || 0,
      image: categoryImageBySlug[category.slug] || categoryImageFallbacks[index % categoryImageFallbacks.length]
    }));
    if (route === "book") {
      selectedBook = pendingBookId
        ? books.find(book => book.id === pendingBookId) || null
        : books[0] || null;
    }
  } catch (error) {
    catalogError = error.message || "The catalogue could not be loaded.";
    console.error("Unable to load the book catalogue:", error);
  } finally {
    catalogLoading = false;
    render();
    if (route === "book" && selectedBook) {
      loadBookReviews(selectedBook.id);
      if (localStorage.getItem("reading-nest-access-token") && !customerReviewsLoaded) {
        loadCustomerReviews();
      }
    }
  }
}
const initialCart = () => {
  try { return JSON.parse(localStorage.getItem("reading-nest-cart") || "{}"); }
  catch { return {}; }
};
let cart = initialCart();
let customerCart = null;
let customerCartLoading = false;
let customerCartError = "";
const loadSaved = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key) || "null") || fallback; }
  catch { return fallback; }
};
let wishlist = loadSaved("reading-nest-wishlist", []);
let customerProfile = loadSaved("reading-nest-customer", { name: "Avery Morgan", email: "avery@example.com" });
let customerAddresses = [];
let customerReviews = [];
let customerDashboard = null;
let customerOrders = [];
let customerOrdersPagination = null;
let customerOrderPage = 1;
let customerOrderStatus = "";
let selectedOrderId = null;
let orderTracking = null;
let customerNotifications = [];
let customerPreferences = {
  orderUpdates: true,
  bookshopLetters: false,
  personalizedPicks: true
};
let customerAddressDraft = null;
let portalLoading = {};
let portalErrors = {};
let pendingCustomerRoute = null;
let adminIdentity = null;
let adminSessionVerified = false;
let adminSessionChecking = false;
let pendingAdminRoute = null;
let adminDashboardData = null;
let adminDashboardLoading = false;
let adminDashboardError = "";
let adminDashboardRequestId = 0;
let adminOrders = [];
let adminOrdersPagination = null;
let adminOrdersPage = 1;
let adminOrdersStatus = "";
let adminOrdersSearch = "";
let adminOrdersLoading = false;
let adminOrdersError = "";
let adminOrdersRequestId = 0;
let adminOrderDetail = null;
let adminOrderDetailLoadingId = null;
let adminOrderDetailError = "";
let adminOrderDetailRequestId = 0;
let adminOrderUpdatingId = null;
let adminCustomers = [];
let adminCustomersPagination = null;
let adminCustomersPage = 1;
let adminCustomersSearch = "";
let adminCustomersLoading = false;
let adminCustomersError = "";
let adminCustomersRequestId = 0;
let adminCustomerDetail = null;
let adminCustomerDetailLoadingId = null;
let adminCustomerDetailError = "";
let adminCustomerDetailRequestId = 0;
let adminReviews = [];
let adminReviewsPagination = null;
let adminReviewsPage = 1;
let adminReviewsStatus = "pending";
let adminReviewsSearch = "";
let adminReviewsLoading = false;
let adminReviewsError = "";
let adminReviewsRequestId = 0;
let adminReviewUpdatingId = null;
let adminReviewDeletingId = null;
let adminCategories = [];
let adminCategoriesLoading = false;
let adminCategoriesError = "";
let adminCategoriesRequestId = 0;
let adminCategoryDraft = null;
let adminCategoryFormSaving = false;
let adminCategoryDeletingId = null;
let adminSettings = null;
let adminSettingsLoading = false;
let adminSettingsSaving = false;
let adminSettingsError = "";
let adminReportLoadingType = "";
let adminBooks = [];
let adminBookCategories = [];
let adminBooksLoading = false;
let adminBooksError = "";
let adminBooksRequestId = 0;
let adminBookDraft = null;
let adminBookFormSaving = false;
let adminStockSavingId = null;
let adminBookDeletingId = null;
let route = document.body.dataset.page || "home";
let lastRouteLocation = window.location.href;
let paymentResultStatus = "";
let selectedBook = null;
let pendingBookId = null;
let catalogLoading = true;
let catalogError = "";
let quantity = 1;
let shopCategory = "";
let shopSearch = "";
let sortOrder = "featured";
let toastTimer;
const root = document.getElementById("app");
const toast = (message, type = "success") => {
  const el = document.getElementById("toast");
  el.textContent = message;
  el.dataset.type = type;
  el.setAttribute("role", type === "error" ? "alert" : "status");
  el.setAttribute("aria-live", type === "error" ? "assertive" : "polite");
  el.setAttribute("aria-atomic", "true");
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
};
const toastError = (message) => toast(message, "error");
const toastInfo = (message) => toast(message, "info");
const toastWarning = (message) => toast(message, "warning");
const catalogStatusMarkup = (emptyTitle, emptyMessage) => {
  if (catalogLoading) {
    return `<div class="empty-state catalog-status" role="status"><h2>Loading the shelves…</h2><p>Fetching the latest books from The Reading Nest.</p></div>`;
  }
  if (catalogError) {
    return `<div class="empty-state catalog-status" role="alert"><h2>We couldn't load the catalogue.</h2><p>${escapeHTML(catalogError)}</p><button class="btn btn-outline" data-action="catalog-retry">Try again</button></div>`;
  }
  return `<div class="empty-state catalog-status"><h2>${escapeHTML(emptyTitle)}</h2><p>${escapeHTML(emptyMessage)}</p></div>`;
};
const portalFeedback = (key) => portalLoading[key]
  ? `<div class="customer-panel" role="status">Loading your ${escapeHTML(key)}…</div>`
  : portalErrors[key]
    ? `<div class="customer-panel customer-empty" role="alert"><p>${escapeHTML(portalErrors[key])}</p><button class="btn btn-outline" data-action="portal-retry" data-resource="${escapeHTML(key)}">Try again</button></div>`
    : "";
const saveCart = () => localStorage.setItem("reading-nest-cart", JSON.stringify(cart));
const cartCount = () => localStorage.getItem("reading-nest-access-token")
  ? Number(customerCart?.totals?.itemCount) || 0
  : Object.values(cart).reduce((total, count) => total + count, 0);
const cartSubtotal = () => localStorage.getItem("reading-nest-access-token")
  ? Number(customerCart?.totals?.subtotal) || 0
  : Object.entries(cart).reduce((total, [id, count]) => total + (books.find(book => book.id === Number(id))?.price || 0) * count, 0);
const navigate = (next, options = {}) => {
  if (next.startsWith("admin") && next !== "admin-login") {
    if (!localStorage.getItem(ADMIN_TOKEN_KEY)) {
      pendingAdminRoute = next;
      navigate("admin-login");
      toastInfo("Please sign in as an administrator.");
      return;
    }
    if (!adminSessionVerified) {
      pendingAdminRoute = next;
      if (route !== "admin-login") navigate("admin-login");
      if (!adminSessionChecking) verifyAdminSession();
      return;
    }
  }
  if (next === "checkout" && !localStorage.getItem("reading-nest-access-token")) {
    pendingCustomerRoute = "checkout";
    navigate("login");
    toastInfo("Please sign in before checkout.");
    return;
  }
  route = next;
  if (next === "customer-tracking") {
    selectedOrderId = options.orderId ? Number(options.orderId) : null;
    orderTracking = null;
  }
  if (next === "book") {
    pendingBookId = options.bookId ? Number(options.bookId) : null;
    selectedBook = pendingBookId
      ? books.find(book => book.id === pendingBookId) || null
      : books[0] || null;
  } else {
    pendingBookId = null;
  }
  if (options.category !== undefined) shopCategory = options.category;
  if (next === "browse" && options.category === undefined) shopCategory = "";
  const bookId = selectedBook?.id || pendingBookId;
  const routeId = next === "book" ? bookId : next === "customer-tracking" ? selectedOrderId : null;
  window.history.pushState({ route, bookId, orderId: selectedOrderId }, "", `#${next}${routeId ? `/${routeId}` : ""}`);
  lastRouteLocation = window.location.href;
  window.scrollTo(0, 0);
  render();
  if (next === "admin") loadAdminDashboard();
  if (next === "admin-orders") loadAdminOrders(1);
  if (next === "admin-customers") loadAdminCustomers(1);
  if (next === "admin-reviews") loadAdminReviews(1);
  if (next === "admin-categories") loadAdminCategories();
  if (next === "admin-settings") loadAdminSettings();
  if (next === "admin-books" || next === "admin-inventory") loadAdminBookData();
  if (next === "book" && selectedBook) {
    loadBookReviews(selectedBook.id);
    if (localStorage.getItem("reading-nest-access-token") && !customerReviewsLoaded) {
      loadCustomerReviews();
    }
  } else if (next.startsWith("customer-")) {
    loadCustomerPortalSection(next);
  } else if ((next === "cart" || next === "checkout") && localStorage.getItem("reading-nest-access-token")) {
    loadCustomerCart();
  }
};
async function verifyAdminSession() {
  if (adminSessionChecking || !localStorage.getItem(ADMIN_TOKEN_KEY)) return;
  adminSessionChecking = true;
  try {
    const data = await fetchAdminApiResource("/admin/auth/me");
    adminIdentity = data.admin;
    adminSessionVerified = true;
    const destination = pendingAdminRoute || "admin";
    pendingAdminRoute = null;
    navigate(destination);
  } catch (error) {
    console.error("Unable to verify administrator session:", error);
    if (error.status === 401) localStorage.removeItem(ADMIN_TOKEN_KEY);
    adminIdentity = null;
    adminSessionVerified = false;
    toastError(error.message || "Please sign in again as an administrator.");
  } finally {
    adminSessionChecking = false;
  }
}
function resetAdminDashboard() {
  adminDashboardRequestId++;
  adminDashboardData = null;
  adminDashboardLoading = false;
  adminDashboardError = "";
}
function resetAdminOrders() {
  adminOrdersRequestId++;
  adminOrderDetailRequestId++;
  adminOrders = [];
  adminOrdersPagination = null;
  adminOrdersPage = 1;
  adminOrdersStatus = "";
  adminOrdersSearch = "";
  adminOrdersLoading = false;
  adminOrdersError = "";
  adminOrderDetail = null;
  adminOrderDetailLoadingId = null;
  adminOrderDetailError = "";
  adminOrderUpdatingId = null;
}
async function loadAdminOrders(page = 1, options = {}) {
  if (!adminSessionVerified) return;
  if (Object.prototype.hasOwnProperty.call(options, "status")) adminOrdersStatus = options.status;
  if (Object.prototype.hasOwnProperty.call(options, "search")) adminOrdersSearch = options.search;
  adminOrdersPage = page;
  const token = localStorage.getItem(ADMIN_TOKEN_KEY);
  if (!token) return;

  const requestId = ++adminOrdersRequestId;
  adminOrdersLoading = true;
  adminOrdersError = "";
  if (route === "admin-orders") render();

  const query = new URLSearchParams({ page: String(page), perPage: "20" });
  if (adminOrdersStatus) query.set("status", adminOrdersStatus);
  if (adminOrdersSearch) query.set("q", adminOrdersSearch);
  try {
    const data = await fetchAdminApiResource(`/admin/orders?${query}`);
    if (requestId !== adminOrdersRequestId || localStorage.getItem(ADMIN_TOKEN_KEY) !== token) return;
    const lastPage = Math.max(1, Number(data.pagination.totalPages)||0);
    if (page > lastPage) {
      await loadAdminOrders(lastPage);
      return;
    }
    adminOrders = data.orders;
    adminOrdersPagination = data.pagination;
  } catch (error) {
    if (requestId !== adminOrdersRequestId || localStorage.getItem(ADMIN_TOKEN_KEY) !== token) return;
    if (error.status === 401) {
      handleAdminSessionExpired(error);
      return;
    }
    adminOrdersError = error.message || "Orders could not be loaded.";
    console.error("Unable to load administrator orders:", error);
  } finally {
    if (requestId === adminOrdersRequestId) {
      adminOrdersLoading = false;
      if (route === "admin-orders") render();
    }
  }
}
async function loadAdminOrderDetail(orderId) {
  const id = String(orderId);
  const token = localStorage.getItem(ADMIN_TOKEN_KEY);
  if (!adminSessionVerified || !token) return;

  const requestId = ++adminOrderDetailRequestId;
  adminOrderDetail = null;
  adminOrderDetailLoadingId = id;
  adminOrderDetailError = "";
  if (route === "admin-orders") render();

  try {
    const data = await fetchAdminApiResource(`/admin/orders/${id}`);
    if (requestId !== adminOrderDetailRequestId || localStorage.getItem(ADMIN_TOKEN_KEY) !== token) return;
    adminOrderDetail = data.order;
  } catch (error) {
    if (requestId !== adminOrderDetailRequestId || localStorage.getItem(ADMIN_TOKEN_KEY) !== token) return;
    if (error.status === 401) {
      handleAdminSessionExpired(error);
      return;
    }
    adminOrderDetailError = error.message || "Order details could not be loaded.";
    console.error("Unable to load administrator order details:", error);
  } finally {
    if (requestId === adminOrderDetailRequestId) {
      adminOrderDetailLoadingId = null;
      if (route === "admin-orders") render();
    }
  }
}
function resetAdminCustomers() {
  adminCustomersRequestId++;
  adminCustomerDetailRequestId++;
  adminCustomers = [];
  adminCustomersPagination = null;
  adminCustomersPage = 1;
  adminCustomersSearch = "";
  adminCustomersLoading = false;
  adminCustomersError = "";
  adminCustomerDetail = null;
  adminCustomerDetailLoadingId = null;
  adminCustomerDetailError = "";
}
async function loadAdminCustomers(page = 1, options = {}) {
  if (!adminSessionVerified) return;
  if (Object.prototype.hasOwnProperty.call(options, "search")) adminCustomersSearch = options.search;
  adminCustomersPage = page;
  const token = localStorage.getItem(ADMIN_TOKEN_KEY);
  if (!token) return;

  const requestId = ++adminCustomersRequestId;
  adminCustomersLoading = true;
  adminCustomersError = "";
  if (route === "admin-customers") render();

  const query = new URLSearchParams({ page: String(page), perPage: "20" });
  if (adminCustomersSearch) query.set("q", adminCustomersSearch);
  try {
    const data = await fetchAdminApiResource(`/admin/customers?${query}`);
    if (requestId !== adminCustomersRequestId || localStorage.getItem(ADMIN_TOKEN_KEY) !== token) return;
    const lastPage = Math.max(1, Number(data.pagination.totalPages)||0);
    if (page > lastPage) {
      await loadAdminCustomers(lastPage);
      return;
    }
    adminCustomers = data.customers;
    adminCustomersPagination = data.pagination;
  } catch (error) {
    if (requestId !== adminCustomersRequestId || localStorage.getItem(ADMIN_TOKEN_KEY) !== token) return;
    if (error.status === 401) {
      handleAdminSessionExpired(error);
      return;
    }
    adminCustomersError = error.message || "Customers could not be loaded.";
    console.error("Unable to load administrator customers:", error);
  } finally {
    if (requestId === adminCustomersRequestId) {
      adminCustomersLoading = false;
      if (route === "admin-customers") render();
    }
  }
}
function resetAdminReviews() {
  adminReviewsRequestId++;
  adminReviews = [];
  adminReviewsPagination = null;
  adminReviewsPage = 1;
  adminReviewsStatus = "pending";
  adminReviewsSearch = "";
  adminReviewsLoading = false;
  adminReviewsError = "";
  adminReviewUpdatingId = null;
  adminReviewDeletingId = null;
}
async function loadAdminReviews(page = 1, options = {}) {
  if (!adminSessionVerified) return;
  if (Object.prototype.hasOwnProperty.call(options, "status")) adminReviewsStatus = options.status;
  if (Object.prototype.hasOwnProperty.call(options, "search")) adminReviewsSearch = options.search;
  adminReviewsPage = page;
  const token = localStorage.getItem(ADMIN_TOKEN_KEY);
  if (!token) return;

  const requestId = ++adminReviewsRequestId;
  adminReviewsLoading = true;
  adminReviewsError = "";
  if (route === "admin-reviews") render();

  const query = new URLSearchParams({ page: String(page), perPage: "20", status: adminReviewsStatus });
  if (adminReviewsSearch) query.set("q", adminReviewsSearch);
  try {
    const data = await fetchAdminApiResource(`/admin/reviews?${query}`);
    if (requestId !== adminReviewsRequestId || localStorage.getItem(ADMIN_TOKEN_KEY) !== token) return;
    const lastPage = Math.max(1, Number(data.pagination.totalPages) || 0);
    if (page > lastPage) {
      await loadAdminReviews(lastPage);
      return;
    }
    adminReviews = data.reviews;
    adminReviewsPagination = data.pagination;
  } catch (error) {
    if (requestId !== adminReviewsRequestId || localStorage.getItem(ADMIN_TOKEN_KEY) !== token) return;
    if (error.status === 401) {
      handleAdminSessionExpired(error);
      return;
    }
    adminReviewsError = error.message || "Reviews could not be loaded.";
    console.error("Unable to load administrator reviews:", error);
  } finally {
    if (requestId === adminReviewsRequestId) {
      adminReviewsLoading = false;
      if (route === "admin-reviews") render();
    }
  }
}
async function loadAdminCustomerDetail(customerId) {
  const id = String(customerId);
  const token = localStorage.getItem(ADMIN_TOKEN_KEY);
  if (!adminSessionVerified || !token) return;

  const requestId = ++adminCustomerDetailRequestId;
  adminCustomerDetail = null;
  adminCustomerDetailLoadingId = id;
  adminCustomerDetailError = "";
  if (route === "admin-customers") render();

  try {
    const data = await fetchAdminApiResource(`/admin/customers/${id}`);
    if (requestId !== adminCustomerDetailRequestId || localStorage.getItem(ADMIN_TOKEN_KEY) !== token) return;
    adminCustomerDetail = data.customer;
  } catch (error) {
    if (requestId !== adminCustomerDetailRequestId || localStorage.getItem(ADMIN_TOKEN_KEY) !== token) return;
    if (error.status === 401) {
      handleAdminSessionExpired(error);
      return;
    }
    adminCustomerDetailError = error.message || "Customer details could not be loaded.";
    console.error("Unable to load administrator customer details:", error);
  } finally {
    if (requestId === adminCustomerDetailRequestId) {
      adminCustomerDetailLoadingId = null;
      if (route === "admin-customers") render();
    }
  }
}
async function loadAdminDashboard() {
  if (adminDashboardLoading || !adminSessionVerified) return;
  const token = localStorage.getItem(ADMIN_TOKEN_KEY);
  if (!token) return;

  const requestId = ++adminDashboardRequestId;
  adminDashboardLoading = true;
  adminDashboardError = "";
  if (route === "admin") render();

  try {
    const data = await fetchAdminApiResource("/admin/dashboard");
    if (requestId !== adminDashboardRequestId || localStorage.getItem(ADMIN_TOKEN_KEY) !== token) return;
    adminDashboardData = data.dashboard;
  } catch (error) {
    if (requestId !== adminDashboardRequestId || localStorage.getItem(ADMIN_TOKEN_KEY) !== token) return;
    if (error.status === 401) {
      handleAdminSessionExpired(error);
      return;
    }
    adminDashboardError = error.message || "Dashboard data could not be loaded.";
    console.error("Unable to load administrator dashboard:", error);
  } finally {
    if (requestId === adminDashboardRequestId) {
      adminDashboardLoading = false;
      if (route === "admin") render();
    }
  }
}
function resetAdminBookData() {
  adminBooksRequestId++;
  adminBooks = [];
  adminBookCategories = [];
  adminBooksLoading = false;
  adminBooksError = "";
  adminBookDraft = null;
  adminBookFormSaving = false;
  adminStockSavingId = null;
  adminBookDeletingId = null;
}
function resetAdminCategories() {
  adminCategoriesRequestId++;
  adminCategories = [];
  adminCategoriesLoading = false;
  adminCategoriesError = "";
  adminCategoryDraft = null;
  adminCategoryFormSaving = false;
  adminCategoryDeletingId = null;
}
async function loadAdminSettings() {
  if (!adminSessionVerified || adminSettingsLoading) return;
  const token = localStorage.getItem(ADMIN_TOKEN_KEY);
  if (!token) return;
  adminSettingsLoading = true;
  adminSettingsError = "";
  if (route === "admin-settings") render();
  try {
    const data = await fetchAdminApiResource("/admin/settings");
    if (localStorage.getItem(ADMIN_TOKEN_KEY) !== token) return;
    adminSettings = data.settings;
  } catch (error) {
    if (localStorage.getItem(ADMIN_TOKEN_KEY) !== token) return;
    if (error.status === 401) {
      handleAdminSessionExpired(error);
      return;
    }
    adminSettingsError = error.message || "Store settings could not be loaded.";
    console.error("Unable to load administrator settings:", error);
  } finally {
    adminSettingsLoading = false;
    if (route === "admin-settings") render();
  }
}
function downloadReportCsv(report) {
  const csvCell = value => {
    let text = String(value ?? "");
    if (/^[=+\-@]/.test(text)) text = `'${text}`;
    return `"${text.replace(/"/g, '""')}"`;
  };
  const content = [
    report.columns.map(csvCell).join(","),
    ...report.rows.map(row => row.map(csvCell).join(","))
  ].join("\r\n");
  const blob = new Blob([`\uFEFF${content}`], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `reading-nest-${report.type}-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
async function loadAdminCategories(force = false) {
  if ((adminCategoriesLoading && !force) || !adminSessionVerified) return;
  const token = localStorage.getItem(ADMIN_TOKEN_KEY);
  if (!token) return;

  const requestId = ++adminCategoriesRequestId;
  adminCategoriesLoading = true;
  adminCategoriesError = "";
  if (route === "admin-categories") render();

  try {
    const data = await fetchAdminApiResource("/categories");
    if (requestId !== adminCategoriesRequestId || localStorage.getItem(ADMIN_TOKEN_KEY) !== token) return;
    adminCategories = data.categories;
    adminBookCategories = data.categories;
  } catch (error) {
    if (requestId !== adminCategoriesRequestId || localStorage.getItem(ADMIN_TOKEN_KEY) !== token) return;
    if (error.status === 401) {
      handleAdminSessionExpired(error);
      return;
    }
    adminCategoriesError = error.message || "Categories could not be loaded.";
    console.error("Unable to load administrator categories:", error);
  } finally {
    if (requestId === adminCategoriesRequestId) {
      adminCategoriesLoading = false;
      if (route === "admin-categories") render();
    }
  }
}
function handleAdminSessionExpired(error) {
  if (error?.status !== 401) return false;
  const destination = route.startsWith("admin") && route !== "admin-login" ? route : "admin";
  localStorage.removeItem(ADMIN_TOKEN_KEY);
  adminIdentity = null;
  adminSessionVerified = false;
  pendingAdminRoute = destination;
  resetAdminDashboard();
  resetAdminOrders();
  resetAdminCustomers();
  resetAdminReviews();
  resetAdminCategories();
  resetAdminBookData();
  navigate("admin-login");
  toastError("Your administrator session expired. Please sign in again.");
  return true;
}
async function loadAdminBookData(force = false) {
  if ((adminBooksLoading && !force) || !adminSessionVerified) return;
  const token = localStorage.getItem(ADMIN_TOKEN_KEY);
  if (!token) return;

  const requestId = ++adminBooksRequestId;
  adminBooksLoading = true;
  adminBooksError = "";
  if (route === "admin-books" || route === "admin-inventory") render();

  try {
    const [bookData, categoryData] = await Promise.all([
      fetchCatalogResource("/books"),
      fetchCatalogResource("/categories")
    ]);
    if (requestId !== adminBooksRequestId || localStorage.getItem(ADMIN_TOKEN_KEY) !== token) return;
    adminBooks = bookData.books;
    adminBookCategories = categoryData.categories;
  } catch (error) {
    if (requestId !== adminBooksRequestId || localStorage.getItem(ADMIN_TOKEN_KEY) !== token) return;
    adminBooksError = error.message || "The book catalogue could not be loaded.";
    console.error("Unable to load books for administration:", error);
  } finally {
    if (requestId === adminBooksRequestId) {
      adminBooksLoading = false;
      if (route === "admin-books" || route === "admin-inventory") render();
    }
  }
}
function syncAdminBookDraft(form) {
  if (!adminBookDraft) return;
  const formData = new FormData(form);
  adminBookDraft = {
    ...adminBookDraft,
    title: String(formData.get("title") || ""),
    author: String(formData.get("author") || ""),
    category_id: String(formData.get("category_id") || ""),
    sku: String(formData.get("sku") || ""),
    isbn: String(formData.get("isbn") || ""),
    price: String(formData.get("price") || ""),
    stock_quantity: String(formData.get("stock_quantity") || ""),
    publisher: String(formData.get("publisher") || ""),
    publication_date: String(formData.get("publication_date") || ""),
    page_count: String(formData.get("page_count") || ""),
    cover_image_url: String(formData.get("cover_image_url") || ""),
    description: String(formData.get("description") || ""),
    is_active: formData.has("is_active")
  };
}
function syncAdminCategoryDraft(form) {
  if (!adminCategoryDraft) return;
  const formData = new FormData(form);
  adminCategoryDraft = {
    ...adminCategoryDraft,
    name: String(formData.get("name") || ""),
    slug: String(formData.get("slug") || ""),
    description: String(formData.get("description") || ""),
    is_active: formData.has("is_active")
  };
}
const header = () => `
  <div class="topline">A little something for your next chapter · Complimentary shipping over ${formatNaira(shippingThreshold)}</div>
  <header class="site-header">
    <div class="header-inner">
      <a class="brand" href="#home" data-route="home"><span class="brand-mark">${icon("book")}</span><span class="brand-name">${escapeHTML(storeName)}<small>Books for the curious</small></span></a>
      <nav class="main-nav" id="main-nav">
        <a href="#home" data-route="home" class="${route === "home" ? "active" : ""}">Home</a>
        <a href="#browse" data-route="browse" class="${route === "browse" || route === "book" ? "active" : ""}">Browse books</a>
        <a href="#categories" data-route="categories" class="${route === "categories" ? "active" : ""}">Categories</a>
        <a href="#about" data-route="about" class="${route === "about" ? "active" : ""}">Our story</a>
        <a href="#contact" data-route="contact" class="${route === "contact" ? "active" : ""}">Contact</a>
      </nav>
      <div class="header-actions">
        <button class="icon-button" aria-label="Search books" data-action="search-toggle">${icon("search")}</button>
        <button class="icon-button" aria-label="Your account" data-route="${localStorage.getItem("reading-nest-access-token")?"customer-dashboard":"login"}">${icon("users")}</button>
        <button class="icon-button" aria-label="Shopping bag" data-route="cart">${icon("cart")}<span class="cart-count">${cartCount()}</span></button>
        <button class="icon-button mobile-menu" aria-label="Toggle navigation" data-action="menu">${icon("menu")}</button>
      </div>
    </div>
  </header>`;
const footer = () => `
  <footer class="site-footer"><div class="container">
    <div class="footer-grid">
      <div class="footer-brand"><a class="brand" href="#home" data-route="home"><span class="brand-mark">${icon("book")}</span><span class="brand-name">${escapeHTML(storeName)}<small>Books for the curious</small></span></a><p>A little bookshop for big feelings, curious minds, and slow Sunday mornings.</p></div>
      <div class="footer-col"><h4>Explore</h4><a href="#browse" data-route="browse">All books</a><a href="#categories" data-route="categories">Browse by category</a><a href="#browse" data-route="browse">Bestsellers</a></div>
      <div class="footer-col"><h4>Our world</h4><a href="#about" data-route="about">Our story</a><a href="#contact" data-route="contact">Get in touch</a><a href="#admin-login" data-route="admin-login">Bookshop admin</a></div>
      <div class="footer-col"><h4>Say hello</h4><a href="mailto:${escapeHTML(supportEmail)}">${escapeHTML(supportEmail)}</a><a>Portland, Oregon</a><a>Mon–Sat · 9am–6pm</a></div>
    </div>
    <div class="footer-bottom"><span>© 2026 ${escapeHTML(storeName)}. Made for the love of reading.</span><span>Thoughtful books. Thoughtful living.</span></div>
  </div></footer>`;
const bookCard = (book) => `
  <article class="book-card">
    <div class="book-cover-wrap">
      <a href="#book/${book.id}" data-route="book" data-id="${book.id}"><img class="book-cover" src="${escapeHTML(cover(book))}" alt="Cover of ${escapeHTML(book.title)}" loading="lazy" onerror="this.src='https://books.google.com/books/content?id=V5r6DwAAQBAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api';this.onerror=null"></a>
      ${book.badge ? `<span class="book-badge">${escapeHTML(book.badge)}</span>` : ""}
      <button class="wish-button" aria-label="Save ${escapeHTML(book.title)} to wishlist" data-action="wishlist">${icon("heart")}</button>
    </div>
    <div class="book-info">
      <span class="book-category">${escapeHTML(book.category)}</span>
      <a class="book-title" href="#book/${book.id}" data-route="book" data-id="${book.id}">${escapeHTML(book.title)}</a>
      <p class="book-author">${escapeHTML(book.author)}</p>
      <div class="book-meta"><span class="price">${formatNaira(book.price)}</span>${book.ratingCount ? `<span class="rating" aria-label="${book.rating} out of 5 from ${book.ratingCount} reviews">★ ${escapeHTML(Number(book.rating).toFixed(1))}</span>` : ""}<button class="add-mini" data-action="add" data-id="${book.id}">Add to bag +</button></div>
    </div>
  </article>`;
const homePage = () => `
  <main>
    <section class="hero">
      <img class="hero-image" src="https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=2000&q=88" alt="Warm, sunlit shelves in an independent bookshop" />
      <div class="hero-content"><span class="eyebrow">A bookshop for the beautifully curious</span><h1>Find a little<br>room to wonder.</h1><p>Stories, ideas, and small discoveries for wherever life takes you. Your next favorite is waiting here.</p><a class="btn" href="#browse" data-route="browse">Find your next read ${icon("arrow")}</a><div class="hero-note"><span></span> Carefully chosen. Happily delivered.</div></div>
    </section>
    <div class="container benefits">
      <div class="benefit">${icon("package")} A thoughtfully curated collection</div><div class="benefit">${icon("truck")} Free shipping over ${formatNaira(shippingThreshold)}</div><div class="benefit">${icon("leaf")} Independent & community-minded</div><div class="benefit">${icon("heart")} Wrapped with a little love</div>
    </div>
    <section class="section"><div class="container">
      <div class="section-heading"><div><span class="eyebrow">Worth lingering over</span><h2 class="section-title">A few of our favorites</h2></div><a class="text-link" href="#browse" data-route="browse">Explore all books <span>→</span></a></div>
      <div class="book-grid">${books.length ? books.slice(0,4).map(bookCard).join("") : catalogStatusMarkup("The shelves are ready for new books.", "Our catalogue is empty right now. Check back soon.")}</div>
    </div></section>
    <section class="section categories-section"><div class="container">
      <div class="section-heading"><div><span class="eyebrow">Follow your curiosity</span><h2 class="section-title">A shelf for every you</h2></div><a class="text-link" href="#categories" data-route="categories">All categories <span>→</span></a></div>
      <div class="category-grid">${categories.length ? categories.map(category => `<a class="category-tile" href="#browse" data-route="browse" data-category="${escapeHTML(category.name)}"><img src="${escapeHTML(category.image)}" alt="Explore ${escapeHTML(category.name.toLowerCase())} books" loading="lazy"><div class="category-label"><h3>${escapeHTML(category.name)}</h3><span>${category.count} lovely reads</span></div></a>`).join("") : catalogStatusMarkup("No categories yet.", "New categories will appear here as soon as they are added.")}</div>
    </div></section>
    <section class="section"><div class="container story-grid">
      <div class="story-photo"><img src="https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=1000&q=85" alt="A quiet reading corner with a cup of coffee and an open book" loading="lazy"><div class="story-caption">A slower kind of bookshop.</div></div>
      <div class="story-copy"><span class="eyebrow">A note from our booksellers</span><h2 class="section-title">More than a book.<br>A feeling you take home.</h2><p>We believe the right book finds you at just the right time. Our small team of readers chooses every title with care — for the questions it asks, the comfort it gives, and the worlds it opens.</p><a class="text-link" href="#about" data-route="about">Get to know us <span>→</span></a></div>
    </div></section>
    <section class="newsletter"><span class="eyebrow">Letters from the nest</span><h2>A good read in your inbox.</h2><p>New arrivals, bookseller notes, and the occasional reading nook. Never noise.</p><form class="newsletter-form" data-form="newsletter"><input type="email" name="email" maxlength="254" placeholder="Your email address" required aria-label="Your email address"><button type="submit">Count me in</button></form></section>
  </main>`;
const browsePage = () => {
  let visible = books.filter(book => (!shopCategory || book.category === shopCategory) && (!shopSearch || `${book.title} ${book.author} ${book.category}`.toLowerCase().includes(shopSearch.toLowerCase())));
  if (sortOrder === "price-low") visible.sort((a,b) => a.price - b.price);
  if (sortOrder === "price-high") visible.sort((a,b) => b.price - a.price);
  if (sortOrder === "title") visible.sort((a,b) => a.title.localeCompare(b.title));
  return `<main><section class="page-intro"><div class="container"><span class="eyebrow">The good shelf</span><h1>${shopCategory ? `${escapeHTML(shopCategory)} books` : "Books to get lost in"}</h1><p>A carefully picked collection for curious minds and open afternoons.</p></div></section>
    <div class="container shop-layout">
      <aside class="filters"><div class="filter-group"><h3 class="filter-title">Categories</h3>${["All books", ...categories.map(item => item.name)].map(name => `<label class="filter-option"><input type="radio" name="category" value="${name === "All books" ? "" : escapeHTML(name)}" ${shopCategory === (name === "All books" ? "" : name) ? "checked" : ""} data-action="filter-category">${escapeHTML(name)}</label>`).join("")}</div>
      <div class="filter-group"><h3 class="filter-title">Our promise</h3><p style="max-width:180px;color:var(--muted);font-size:11px;line-height:1.7">Every book on this shelf has been read, recommended, or happily debated by our team.</p></div></aside>
      <div><div class="shop-toolbar"><p>${visible.length} handpicked ${visible.length === 1 ? "book" : "books"}</p><div class="toolbar-controls"><label class="search-box">${icon("search")}<input type="search" id="book-search" placeholder="Search title or author..." value="${escapeHTML(shopSearch)}"></label><select class="select" id="sort-books" aria-label="Sort books"><option value="featured" ${sortOrder==="featured"?"selected":""}>Featured</option><option value="price-low" ${sortOrder==="price-low"?"selected":""}>Price: low to high</option><option value="price-high" ${sortOrder==="price-high"?"selected":""}>Price: high to low</option><option value="title" ${sortOrder==="title"?"selected":""}>Title A–Z</option></select></div></div>
      ${visible.length ? `<div class="book-grid shop-grid">${visible.map(bookCard).join("")}</div>` : catalogLoading || catalogError || books.length === 0 ? catalogStatusMarkup("The shelves are empty.", "Our catalogue is being updated.") : `<div class="empty-state"><h2>No books found just yet.</h2><p>Try a different title, author, or category.</p><button class="btn btn-outline" data-action="clear-search">Clear search</button></div>`}</div>
    </div></main>`;
};
const categoriesPage = () => `<main><section class="page-intro"><div class="container"><span class="eyebrow">Pick a path</span><h1>Something for every mood.</h1><p>Take the scenic route through our shelves.</p></div></section><section class="section"><div class="container"><div class="category-grid">${categories.length ? categories.map(category => `<a class="category-tile" href="#browse" data-route="browse" data-category="${escapeHTML(category.name)}"><img src="${escapeHTML(category.image)}" alt="${escapeHTML(category.name)} books" loading="lazy"><div class="category-label"><h3>${escapeHTML(category.name)}</h3><span>${category.count} books to explore</span></div></a>`).join("") : catalogStatusMarkup("No categories yet.", "New categories will appear here as soon as they are added.")}</div></div></section><section class="newsletter"><span class="eyebrow">Not sure where to start?</span><h2>Ask a bookseller.</h2><p>We'd love to help find the book you're looking for.</p><a class="btn" href="#contact" data-route="contact">Say hello ${icon("arrow")}</a></section></main>`;
const detailPage = () => {
  if (!selectedBook) {
    return `<main><section class="section"><div class="container">${catalogStatusMarkup("Book not found.", "This book may have been removed from the catalogue.")}<a class="btn" href="#browse" data-route="browse">Browse books</a></div></section></main>`;
  }
  const category = escapeHTML(selectedBook.category);
  const year = escapeHTML(selectedBook.year || "Not listed");
  const averageRating = Number(selectedBook.rating) || 0;
  const ratingCount = Number(selectedBook.ratingCount) || 0;
  const token = localStorage.getItem("reading-nest-access-token");
  const ownReview = token
    ? customerReviews.find(review => Number(review.book_id) === selectedBook.id)
    : null;
  const reviewEditor = !token
    ? `<div class="review-signin"><p>Sign in to rate this book and share a few words with other readers.</p><button class="btn btn-outline" data-action="review-login">Sign in to review</button></div>`
    : !customerReviewsLoaded
      ? `<p class="review-loading">${customerReviewsError ? escapeHTML(customerReviewsError) : "Checking your reviews…"}</p>`
      : `<form class="review-form" data-form="book-review" ${ownReview ? `data-review-id="${ownReview.review_id}"` : ""}>
          <div class="field"><label for="review-rating">Your rating</label><select id="review-rating" name="rating" required>${[5, 4, 3, 2, 1].map(rating => `<option value="${rating}" ${Number(ownReview?.rating || 5) === rating ? "selected" : ""}>${rating} ${rating === 1 ? "star" : "stars"}</option>`).join("")}</select></div>
          <div class="field"><label for="review-title">Review title <span>(optional)</span></label><input id="review-title" name="title" maxlength="180" value="${escapeHTML(ownReview?.title || "")}" placeholder="Sum up your thoughts"></div>
          <div class="field"><label for="review-text">Your review</label><textarea id="review-text" name="reviewText" maxlength="5000" required placeholder="What did you think of this book?">${escapeHTML(ownReview?.review_text || "")}</textarea></div>
          <button class="btn" type="submit">${ownReview ? "Update your review" : "Publish your review"}</button>
          ${ownReview ? `<button class="text-button review-delete" type="button" data-action="delete-review" data-review-id="${ownReview.review_id}">Delete your review</button>` : ""}
        </form>`;
  const reviewsMarkup = bookReviewsLoading
    ? `<p class="review-loading">Gathering reader notes…</p>`
    : bookReviewsError
      ? `<p class="review-loading">${escapeHTML(bookReviewsError)}</p>`
      : bookReviews.length
        ? `<div class="public-review-list">${bookReviews.map(review => `<article class="public-review"><div class="public-review-heading"><div><strong>${escapeHTML(review.reviewer_name)}</strong><span class="review-stars" aria-label="${review.rating} out of 5 stars">${ratingStars(review.rating)}</span></div><time>${escapeHTML(reviewDate(review.created_at))}</time></div>${review.title ? `<h3>${escapeHTML(review.title)}</h3>` : ""}<p>${escapeHTML(review.review_text)}</p></article>`).join("")}</div>`
        : `<div class="review-empty"><h3>No reader notes yet</h3><p>Be the first to share what you thought of this book.</p></div>`;
  return `<main><div class="container detail-layout">
  <div class="detail-cover"><img src="${escapeHTML(cover(selectedBook))}" alt="Cover of ${escapeHTML(selectedBook.title)}" onerror="this.src='https://books.google.com/books/content?id=V5r6DwAAQBAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api';this.onerror=null"></div>
  <div class="detail-copy"><div class="breadcrumbs"><a href="#home" data-route="home">Home</a> &nbsp; / &nbsp; <a href="#browse" data-route="browse">Books</a> &nbsp; / &nbsp; ${category}</div><span class="eyebrow">${category}${selectedBook.year ? ` · ${year}` : ""}</span><h1>${escapeHTML(selectedBook.title)}</h1><p class="detail-author">by ${escapeHTML(selectedBook.author)}</p><div class="detail-rating"><span class="review-stars" aria-label="${averageRating ? `${averageRating} out of 5 stars` : "No ratings yet"}">${averageRating ? ratingStars(averageRating) : "☆☆☆☆☆"}</span><strong>${averageRating ? averageRating.toFixed(1) : "Not rated yet"}</strong><a href="#book-reviews">${ratingCount} ${ratingCount === 1 ? "review" : "reviews"}</a></div><p class="detail-description">${escapeHTML(selectedBook.description)}</p><div class="detail-price">${formatNaira(selectedBook.price)}</div>
  <div class="detail-controls"><div class="quantity"><button aria-label="Decrease quantity" data-action="detail-qty" data-change="-1">−</button><span id="detail-quantity">${quantity}</span><button aria-label="Increase quantity" data-change="1" data-action="detail-qty">+</button></div><button class="btn" data-action="add-detail" data-id="${selectedBook.id}">Add to bag · ${formatNaira(selectedBook.price*quantity)}</button><button class="icon-button" aria-label="Add to wishlist" data-action="wishlist">${icon("heart")}</button></div>
  <div class="detail-specs"><div>Format<strong>Paperback</strong></div><div>Pages<strong>${escapeHTML(selectedBook.pages || "Not listed")}</strong></div><div>Published<strong>${year}</strong></div><div>Shipping<strong>Ships in 1–2 days</strong></div></div></div>
  </div><section class="book-reviews" id="book-reviews"><div class="container"><div class="section-heading"><div><span class="eyebrow">Notes from the nest</span><h2 class="section-title">Reader reviews</h2></div><div class="review-summary"><strong>${averageRating ? averageRating.toFixed(1) : "—"}</strong><span class="review-stars">${averageRating ? ratingStars(averageRating) : "☆☆☆☆☆"}</span><small>${ratingCount} ${ratingCount === 1 ? "rating" : "ratings"}</small></div></div><div class="book-reviews-layout"><section class="review-composer"><span class="eyebrow">${ownReview ? "Your reader's note" : "Have you read it?"}</span><h3>${ownReview ? "Your thoughts, your way." : "Share your thoughts."}</h3>${reviewEditor}</section><div class="public-reviews">${reviewsMarkup}</div></div></div></section><section class="section categories-section"><div class="container"><div class="section-heading"><div><span class="eyebrow">If this spoke to you</span><h2 class="section-title">A few more to love</h2></div><a class="text-link" href="#browse" data-route="browse">Browse all <span>→</span></a></div><div class="book-grid">${books.filter(book=>book.id!==selectedBook.id).slice(0,4).map(bookCard).join("")}</div></div></section></main>`;
};
const cartPage = () => {
  const signedIn = Boolean(localStorage.getItem("reading-nest-access-token"));
  const items = signedIn
    ? (customerCart?.items || []).map(item => ({
      book: {
        id: Number(item.bookId),
        title: item.title,
        author: item.author,
        price: Number(item.unitPrice),
        isbn: item.isbn,
        cover_image_url: item.coverImageUrl
      },
      count: Number(item.quantity)
    }))
    : Object.entries(cart).map(([id,count]) => ({ book: books.find(book=>book.id===Number(id)), count })).filter(item=>item.book);
  const subtotal = cartSubtotal();
  const shipping = signedIn
    ? Number(customerCart?.totals?.shipping) || 0
    : subtotal >= shippingThreshold || subtotal === 0 ? 0 : shippingFee;
  const cartMessage = signedIn && (customerCartLoading || (!customerCart && !customerCartError))
    ? `<div class="empty-state"><p>Loading your saved cart…</p></div>`
    : signedIn && customerCartError
      ? `<div class="empty-state" role="alert"><p>${escapeHTML(customerCartError)}</p><button class="btn btn-outline" data-action="cart-retry">Try again</button></div>`
      : items.length
        ? `<div class="cart-items">${items.map(({book,count})=>`<div class="cart-row"><div class="cart-thumb"><img src="${escapeHTML(cover(book))}" alt="${escapeHTML(book.title)}" onerror="this.src='https://books.google.com/books/content?id=V5r6DwAAQBAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api';this.onerror=null"></div><div><h3><a href="#book/${book.id}" data-route="book" data-id="${book.id}">${escapeHTML(book.title)}</a></h3><p>${escapeHTML(book.author)}</p><button class="remove-item" data-action="remove" data-id="${book.id}">Remove</button></div><div class="quantity"><button data-action="cart-qty" data-id="${book.id}" data-change="-1">−</button><span>${count}</span><button data-action="cart-qty" data-id="${book.id}" data-change="1">+</button></div><span class="price">${formatNaira(book.price*count)}</span></div>`).join("")}</div>`
        : `<div class="empty-state"><h2>It's a little quiet in here.</h2><p>Let's find a story to bring home.</p><a class="btn" href="#browse" data-route="browse">Browse the shelves ${icon("arrow")}</a></div>`;
  return `<main><section class="page-intro"><div class="container"><span class="eyebrow">Good choices</span><h1>Your reading bag</h1><p>${cartCount() ? "A little stack of something wonderful." : "Your next favorite is just around the corner."}</p></div></section><div class="container cart-layout">
    <div>${cartMessage}</div>
    <aside class="cart-summary"><h2>Order summary</h2><div class="summary-line"><span>Subtotal</span><span>${formatNaira(subtotal)}</span></div><div class="summary-line"><span>Shipping</span><span>${shipping===0?"Complimentary":formatNaira(shipping)}</span></div><div class="summary-line summary-total"><span>Total</span><span>${formatNaira(subtotal+shipping)}</span></div><a class="btn" href="#checkout" data-route="checkout" ${items.length ? "" : 'style="opacity:.5;pointer-events:none"'}>Continue to checkout ${icon("arrow")}</a><p class="secure-note">A lovely choice, packed with care.</p></aside>
  </div></main>`;
};
const checkoutPage = () => {
  const items = (customerCart?.items || []).map(item => ({
    book: { title: item.title, price: Number(item.unitPrice) },
    count: Number(item.quantity)
  }));
  const subtotal = cartSubtotal();
  const shipping = Number(customerCart?.totals?.shipping) || 0;
  const disabled = customerCartLoading || !items.length || Boolean(customerCartError);
  return `<main><section class="page-intro"><div class="container"><span class="eyebrow">Almost there</span><h1>Make it yours.</h1><p>We'll take good care of your books.</p></div></section><div class="container checkout-layout">
  <form class="checkout-form" data-form="checkout"><h2>Delivery details</h2><div class="form-grid">
    <div class="field full"><label for="checkout-recipient">Recipient name</label><input id="checkout-recipient" name="recipientName" value="${escapeHTML(customerProfile.name||"")}" required autocomplete="name" maxlength="201"></div>
    <div class="field"><label for="checkout-phone">Phone number</label><input id="checkout-phone" name="phone" value="${escapeHTML(customerProfile.phone||"")}" required autocomplete="tel" maxlength="30"></div>
    <div class="field"><label for="checkout-country">Country</label><input id="checkout-country" name="country" value="Nigeria" required autocomplete="country-name" maxlength="100"></div>
    <div class="field full"><label for="checkout-address1">Address line 1</label><input id="checkout-address1" name="addressLine1" required autocomplete="address-line1" maxlength="255"></div>
    <div class="field full"><label for="checkout-address2">Address line 2 (optional)</label><input id="checkout-address2" name="addressLine2" autocomplete="address-line2" maxlength="255"></div>
    <div class="field"><label for="checkout-city">City</label><input id="checkout-city" name="city" required autocomplete="address-level2" maxlength="100"></div>
    <div class="field"><label for="checkout-region">State / region</label><input id="checkout-region" name="stateOrRegion" autocomplete="address-level1" maxlength="100"></div>
    <div class="field"><label for="checkout-postal">Postal code</label><input id="checkout-postal" name="postalCode" autocomplete="postal-code" maxlength="20"></div>
    <div class="field full"><button class="btn" type="submit" ${disabled?"disabled":""}>Pay securely · ${formatNaira(subtotal+shipping)}</button><span style="color:var(--muted);font-size:10px">You’ll continue to Paystack’s secure test checkout. Your order is confirmed after payment verification.</span>${customerCartLoading?'<span class="checkout-cart-message">Loading your saved cart…</span>':customerCartError?`<span class="checkout-cart-message" role="alert">${escapeHTML(customerCartError)} <button class="text-button" type="button" data-action="cart-retry">Try again</button></span>`:!items.length?'<span class="checkout-cart-message">Your cart is empty.</span>':""}</div>
  </div></form>
  <aside class="checkout-summary"><h3>Your little stack</h3>${items.map(({book,count})=>`<div class="checkout-product"><span>${escapeHTML(book.title)} × ${count}</span><strong>${formatNaira(book.price*count)}</strong></div>`).join("")}<div class="summary-line" style="border-top:1px solid #d9cbbb;padding-top:14px"><span>Subtotal</span><span>${formatNaira(subtotal)}</span></div><div class="summary-line"><span>Shipping</span><span>${shipping===0?"Complimentary":formatNaira(shipping)}</span></div><div class="summary-line summary-total"><span>Total</span><span>${formatNaira(subtotal+shipping)}</span></div></aside>
  </div></main>`;
};
const paymentResultPage = () => {
  const paid = paymentResultStatus === "success";
  return `<main class="empty-state"><span class="eyebrow">${paid?"Payment confirmed":"Payment not completed"}</span><h1>${paid?"Your books are being prepared.":"Your order is still awaiting payment."}</h1><p>${paid?"Paystack verified your test payment. You can follow the order from your account.":"No successful payment was confirmed. You can retry payment for this order, or return to the bookshop."}</p><div class="tracking-actions">${paid&&selectedOrderId?`<a class="btn" href="#customer-tracking/${selectedOrderId}" data-route="customer-tracking" data-order-id="${selectedOrderId}">Track your order ${icon("arrow")}</a>`:!paid&&selectedOrderId?`<button class="btn" type="button" data-action="retry-order-payment" data-id="${selectedOrderId}">Retry payment</button>`:`<a class="btn" href="#browse" data-route="browse">Back to the bookshop ${icon("arrow")}</a>`}${!paid?`<a class="btn btn-outline" href="#browse" data-route="browse">Continue browsing</a>`:""}</div></main>`;
};
const authPage = (register = false) => `<main class="auth-wrap"><div class="auth-photo" style="background-image:url('https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=1200&q=85')"></div><div class="auth-panel"><form class="auth-form" data-form="auth"><span class="eyebrow">A cozy corner of your own</span><h1>${register ? "Join our little world." : "Welcome back."}</h1><p>${register ? "Make an account to save favorites, follow orders, and get bookish notes from us." : "Sign in for your saved books, order updates, and more good reads."}</p>${register?`<div class="field"><label>Your name</label><input name="name" required autocomplete="name"></div>`:""}<div class="field"><label>Date of birth (18+)</label><input type="date" name="birthday" max="${adultBirthDateMax()}" required autocomplete="bday"><small class="age-note">You must be at least 18 years old to ${register ? "create an account" : "sign in"}.</small></div><div class="field"><label>Email address</label><input type="email" name="email" required autocomplete="email"></div><div class="field"><label>Password</label><input type="password" name="password" required minlength="${register ? 8 : 1}" autocomplete="${register?"new-password":"current-password"}"></div>${register?`<label class="filter-option"><input type="checkbox" name="bookshopLetters" checked> Send me occasional bookish notes</label>`:`<a class="text-link" style="font-size:10px;margin:0 0 13px" href="mailto:${escapeHTML(supportEmail)}?subject=Password%20help">Need help signing in? Contact support</a>`}<button class="btn">${register?"Create my account":"Sign in"} ${icon("arrow")}</button><div class="auth-foot">${register?"Already have an account? <a href='#login' data-route='login'>Sign in</a>":"New around here? <a href='#register' data-route='register'>Create an account</a>"}</div><p class="auth-foot">Your account is stored securely with ${escapeHTML(storeName)}.</p></form></div></main>`;
const adminLoginPage = () => `<main class="auth-wrap"><div class="auth-photo" style="background-image:url('https://images.pexels.com/photos/1370295/pexels-photo-1370295.jpeg?auto=compress&cs=tinysrgb&w=1200')"></div><div class="auth-panel"><form class="auth-form" data-form="admin-auth"><span class="eyebrow">The Reading Nest · Staff portal</span><h1>Welcome back, bookseller.</h1><p>Sign in with your administrator account to open the shop dashboard.</p><div class="field"><label for="admin-email">Admin email</label><input id="admin-email" type="email" name="email" required autocomplete="username" placeholder="you@thereadingnest.com"></div><div class="field"><label for="admin-password">Password</label><input id="admin-password" type="password" name="password" required autocomplete="current-password"></div><button class="btn">Sign in to admin ${icon("arrow")}</button><div class="auth-foot"><a href="#home" data-route="home">← Back to the bookshop</a></div><p class="auth-foot">Administrator accounts are created privately by the shop owner.</p></form></div></main>`;
const aboutPage = () => `<main><section class="page-intro"><div class="container"><span class="eyebrow">A little about us</span><h1>Small shop. Big love for books.</h1><p>Rooted in Portland, open to the whole wide world.</p></div></section><section class="story-page"><div class="container"><div class="about-hero"><div><span class="eyebrow">Since 2016 · Portland, Oregon</span><h2 class="section-title" style="margin-top:14px">We think books make a life feel larger.</h2><p>The Reading Nest began with a borrowed storefront, two very full bookshelves, and a belief that finding the right book can feel a little like being found yourself.</p><p>Today, we're still a small, independent bookshop. Our shelves are chosen by real readers, our parcels are wrapped by hand, and every recommendation comes with a story behind it.</p><a class="btn" href="#browse" data-route="browse">Meet the collection ${icon("arrow")}</a></div><img src="https://images.pexels.com/photos/3747468/pexels-photo-3747468.jpeg?auto=compress&cs=tinysrgb&w=1100" alt="A reader tucked into a quiet library nook"></div><div class="values-grid"><div class="value-card"><span>01</span><h3>Choose with care</h3><p>We choose books for how they stay with you — not just what's on the bestseller list.</p></div><div class="value-card"><span>02</span><h3>Make room for all</h3><p>Different voices, new perspectives, and stories that bring us a little closer together.</p></div><div class="value-card"><span>03</span><h3>Give back locally</h3><p>We support neighborhood literacy programs and independent makers in our community.</p></div></div></div></section><section class="newsletter"><span class="eyebrow">Come say hello</span><h2>There's always room at the nest.</h2><p>Questions, recommendations, or just a good book to talk about — we're here.</p><a class="btn" href="#contact" data-route="contact">Get in touch ${icon("arrow")}</a></section></main>`;
const contactPage = () => `<main><section class="page-intro"><div class="container"><span class="eyebrow">We're all ears</span><h1>Let's talk books.</h1><p>We're real readers and real humans, and we love a good note.</p></div></section><div class="container contact-layout"><div class="contact-info"><span class="eyebrow">Find your way to us</span><h2>Drop us a line.</h2><p>Looking for a recommendation, need a hand with an order, or have a story to share? Send us a note and we’ll save it with the shop records. Automatic email replies aren’t configured in this demo.</p><div class="contact-card"><strong>EMAIL</strong><a href="mailto:${escapeHTML(supportEmail)}">${escapeHTML(supportEmail)}</a></div><div class="contact-card"><strong>BOOKSHOP</strong><span>48 Alder Street, Portland, OR</span></div><div class="contact-card"><strong>OPENING HOURS</strong><span>Monday–Saturday, 9am–6pm</span></div></div><form class="contact-form" data-form="contact"><h2>Send a little note</h2><div class="form-grid"><div class="field"><label for="contact-name">Your name</label><input id="contact-name" name="name" maxlength="150" required autocomplete="name"></div><div class="field"><label for="contact-email">Email address</label><input id="contact-email" name="email" type="email" maxlength="254" required autocomplete="email"></div><div class="field full"><label for="contact-topic">What's this about?</label><select id="contact-topic" name="topic" required><option>A book recommendation</option><option>An existing order</option><option>Something else</option></select></div><div class="field full"><label for="contact-message">Your message</label><textarea id="contact-message" name="message" maxlength="5000" required placeholder="Tell us what's on your mind..."></textarea></div><div class="field full"><button class="btn" type="submit">Send your message ${icon("arrow")}</button></div></div></form></div></main>`;
const customerReviewsPage = (token) => {
  const content = !token
    ? `<div class="customer-panel customer-empty"><h3>Sign in to manage your reviews.</h3><a class="btn" href="#login" data-route="login">Sign in</a></div>`
    : customerReviewsLoading
      ? `<div class="customer-panel">Loading your reviews…</div>`
      : customerReviewsError
        ? `<div class="customer-panel customer-empty"><p>${escapeHTML(customerReviewsError)}</p><button class="btn btn-outline" data-action="reload-reviews">Try again</button></div>`
        : customerReviews.length
          ? `<div class="customer-review-list">${customerReviews.map(review => `<article class="customer-panel customer-review-card"><div class="public-review-heading"><div><span class="review-stars" aria-label="${review.rating} out of 5 stars">${ratingStars(review.rating)}</span><span class="review-state ${review.is_approved ? "published" : "pending"}">${review.is_approved ? "Published" : "Pending"}</span></div><time>${escapeHTML(reviewDate(review.updated_at))}</time></div><h3>${escapeHTML(review.title || review.book_title)}</h3><p class="review-book-byline">${escapeHTML(review.book_title)} · ${escapeHTML(review.author)}</p><p>${escapeHTML(review.review_text)}</p><div class="review-actions"><button class="text-button" data-action="edit-customer-review" data-book-id="${review.book_id}">Edit</button><button class="text-button" data-action="delete-review" data-review-id="${review.review_id}">Delete</button></div></article>`).join("")}</div>`
          : `<div class="customer-panel customer-empty"><h3>You haven't shared a review yet.</h3><p>Visit a book page to leave your rating and reader's note.</p><a class="btn" href="#browse" data-route="browse">Find a book to review ${icon("arrow")}</a></div>`;
  return `<div class="customer-page-heading"><div><h2 class="customer-page-title">My reviews</h2><p class="customer-intro">A few words can help another reader find their next favorite.</p></div><a class="btn btn-outline" href="#browse" data-route="browse">Browse books</a></div>${content}`;
};
const customerSections = [
  ["customer-dashboard", "Dashboard"], ["customer-profile", "My profile"], ["customer-orders", "My orders"],
  ["customer-tracking", "Order tracking"], ["customer-wishlist", "My wishlist"], ["customer-reviews", "My reviews"],
  ["customer-addresses", "My addresses"], ["customer-notifications", "Notifications"], ["customer-settings", "Account settings"]
];
const customerPortal = () => {
  const token = localStorage.getItem("reading-nest-access-token");
  const activeSection = customerSections.find(([slug]) => slug === route);
  const sectionName = activeSection ? activeSection[1] : "Dashboard";
  const safeName = escapeHTML(customerProfile.name);
  const safeEmail = escapeHTML(customerProfile.email);
  const initials = escapeHTML(customerProfile.name.split(" ").map(part=>part[0]).join("").slice(0,2).toUpperCase());
  const safePhoto = typeof customerProfile.photo === "string" && /^data:image\/(?:jpeg|png|webp);base64,/i.test(customerProfile.photo) ? escapeHTML(customerProfile.photo) : "";
  const avatarContents = safePhoto ? `<img src="${safePhoto}" alt="Your profile photo">` : initials;
  const nav = customerSections.map(([slug, label]) => `<a class="${route===slug?"active":""}" href="#${slug}" data-route="${slug}">${label}</a>`).join("");
  const recommended = books.slice(0, 3).map(book => `<div class="customer-recommendation"><img src="${escapeHTML(cover(book))}" alt="Cover of ${escapeHTML(book.title)}" onerror="this.src='https://books.google.com/books/content?id=V5r6DwAAQBAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api';this.onerror=null"><div><strong>${escapeHTML(book.title)}</strong><span>${escapeHTML(book.author)}</span><b>${formatNaira(book.price)}</b></div></div>`).join("");
  const recentOrders = customerDashboard?.recentOrders || [];
  const stats = customerDashboard?.stats || {};
  const dashboard = `<div class="customer-welcome"><div><span class="eyebrow">Your reading corner</span><h2>Welcome back, ${escapeHTML(customerProfile.name.split(" ")[0])}.</h2><p>Your next good read — and all your account details — right here.</p></div><a class="btn" href="#browse" data-route="browse">Find a new read ${icon("arrow")}</a></div>
    <div class="customer-stat-grid"><a class="customer-stat" href="#customer-orders" data-route="customer-orders"><span>Orders placed</span><strong>${Number(stats.orderCount)||0}</strong><small>See your order history →</small></a><a class="customer-stat" href="#customer-wishlist" data-route="customer-wishlist"><span>Saved for later</span><strong>${Number(stats.wishlistCount)||0}</strong><small>Your book wishlist →</small></a><a class="customer-stat" href="#customer-reviews" data-route="customer-reviews"><span>Reviews shared</span><strong>${Number(stats.reviewCount)||0}</strong><small>Your reader notes →</small></a></div>
    <div class="customer-columns"><section class="customer-panel"><div class="customer-panel-heading"><h3>Recent orders</h3><a href="#customer-orders" data-route="customer-orders">View all</a></div>${recentOrders.length?recentOrders.map(order=>`<div class="customer-order"><div><strong>${escapeHTML(order.order_number)}</strong><span>${Number(order.item_count)||0} items · ${portalDate(order.placed_at)}</span></div><span class="status ${order.order_status==="pending"||order.order_status==="processing"?"pending":""}">${escapeHTML(statusLabel(order.order_status))}</span><button class="text-button" data-route="customer-tracking" data-order-id="${order.order_id}">Track</button></div>`).join(""):`<p class="customer-intro">Your recent orders will appear here.</p>`}</section><section class="customer-panel"><div class="customer-panel-heading"><h3>Picked for you</h3><a href="#browse" data-route="browse">Browse books</a></div>${recommended}</section></div>`;
  const orderRows = customerOrders.map(order=>`<tr><td><strong>${escapeHTML(order.order_number)}</strong></td><td>${portalDate(order.placed_at)}</td><td>${Number(order.item_count)||0}</td><td>${formatNaira(Number(order.total_amount))}</td><td><span class="status ${order.order_status==="pending"||order.order_status==="processing"?"pending":""}">${escapeHTML(statusLabel(order.order_status))}</span></td><td class="order-actions"><button class="text-button" data-route="customer-tracking" data-order-id="${order.order_id}">Track</button>${order.order_status==="pending"?`<button class="text-button" data-action="cancel-order" data-order-id="${order.order_id}">Cancel</button>`:""}</td></tr>`).join("");
  const orderHistory = `<div class="customer-page-heading"><div><h2 class="customer-page-title">My orders</h2><p class="customer-intro">Your order history and current status.</p></div><label class="order-filter">Status <select id="customer-order-status"><option value="">All orders</option>${["pending","processing","shipped","delivered","cancelled"].map(status=>`<option value="${status}" ${customerOrderStatus===status?"selected":""}>${statusLabel(status)}</option>`).join("")}</select></label></div><div class="customer-panel customer-table-wrap"><table class="customer-table"><thead><tr><th>Order</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th><th>Actions</th></tr></thead><tbody>${orderRows||`<tr><td colspan="6">No orders found.</td></tr>`}</tbody></table></div>${customerOrdersPagination?.totalPages>1?`<div class="portal-pagination"><button class="btn btn-outline" data-action="order-page" data-change="-1" ${customerOrderPage<=1?"disabled":""}>Previous</button><span>Page ${customerOrdersPagination.page} of ${customerOrdersPagination.totalPages}</span><button class="btn btn-outline" data-action="order-page" data-change="1" ${customerOrderPage>=customerOrdersPagination.totalPages?"disabled":""}>Next</button></div>`:""}`;
  const timeline = orderTracking?.timeline || [];
  const tracking = orderTracking
    ? `<section class="customer-panel tracking-panel"><div class="tracking-header"><div><span class="eyebrow">Order ${escapeHTML(orderTracking.orderNumber)}</span><h3>${escapeHTML(orderTracking.statusLabel)}</h3><p>Last updated ${portalDate(orderTracking.lastUpdatedAt)}</p></div><span class="status ${orderTracking.status==="pending"||orderTracking.status==="processing"?"pending":""}">${escapeHTML(orderTracking.statusLabel)}</span></div><div class="tracking-steps">${timeline.map((step,index)=>`<div class="tracking-step ${step.complete?"complete":""}"><span>${step.complete?"✓":index+1}</span><strong>${escapeHTML(step.label)}</strong><small>${portalDate(step.occurredAt)}</small></div>`).join("")}</div><div class="tracking-book">${icon("package")}<span>${escapeHTML(orderTracking.delivery?.recipientName||"")} · ${escapeHTML(orderTracking.delivery?.addressLine1||"")}, ${escapeHTML(orderTracking.delivery?.city||"")}, ${escapeHTML(orderTracking.delivery?.country||"")}</span></div><p class="tracking-disclaimer">Order status only; live carrier tracking is not available.</p><div class="tracking-actions"><a class="btn btn-outline" href="#customer-orders" data-route="customer-orders">Back to orders</a>${orderTracking.status==="pending"?`<button class="btn btn-outline" data-action="cancel-order" data-order-id="${orderTracking.orderId}">Cancel order</button>`:""}</div></section>`
    : `<div class="customer-panel customer-empty"><h3>No orders to track yet.</h3><p>Order status and delivery information will appear here after checkout.</p><a class="btn" href="#browse" data-route="browse">Browse books</a></div>`;
  const addressFields = [
    ["label","Label",customerAddressDraft?.label||""],
    ["recipientName","Recipient name",customerAddressDraft?.recipient_name||""],
    ["phone","Phone",customerAddressDraft?.phone||""],
    ["addressLine1","Address line 1",customerAddressDraft?.address_line1||""],
    ["addressLine2","Address line 2",customerAddressDraft?.address_line2||""],
    ["city","City",customerAddressDraft?.city||""],
    ["stateOrRegion","State / region",customerAddressDraft?.state_or_region||""],
    ["postalCode","Postal code",customerAddressDraft?.postal_code||""],
    ["country","Country",customerAddressDraft?.country||""]
  ];
  const addressMarkup = customerAddresses.map(address=>`<article class="customer-panel customer-address"><span class="eyebrow">${escapeHTML(address.label||"Saved address")}${address.is_default_shipping?" · DEFAULT SHIPPING":""}${address.is_default_billing?" · DEFAULT BILLING":""}</span><strong>${escapeHTML(address.recipient_name)}</strong><p>${escapeHTML(address.phone)}<br>${escapeHTML(address.address_line1)}${address.address_line2?`<br>${escapeHTML(address.address_line2)}`:""}<br>${escapeHTML(address.city)}${address.state_or_region?`, ${escapeHTML(address.state_or_region)}`:""} ${escapeHTML(address.postal_code||"")}<br>${escapeHTML(address.country)}</p><div class="address-actions"><button class="text-button" data-action="edit-address" data-address-id="${address.address_id}">Edit</button><button class="text-button" data-action="default-address" data-address-id="${address.address_id}">Set default</button><button class="text-button" data-action="remove-address" data-address-id="${address.address_id}">Delete</button></div></article>`).join("");
  const addressForm = `<form class="customer-panel customer-form address-form" data-form="customer-address" ${customerAddressDraft?`data-address-id="${customerAddressDraft.address_id}"`:""}><h3>${customerAddressDraft?"Edit address":"Add an address"}</h3><div class="form-grid">${addressFields.map(([name,label,value])=>`<div class="field ${name==="addressLine1"||name==="addressLine2"?"full":""}"><label for="address-${name}">${label}</label><input id="address-${name}" name="${name}" value="${escapeHTML(value)}" ${["recipientName","phone","addressLine1","city","country"].includes(name)?"required":""} maxlength="${name==="label"?80:name==="recipientName"?201:name==="phone"?30:name.startsWith("address")?255:name==="postalCode"?20:100}"></div>`).join("")}<label class="filter-option"><input type="checkbox" name="isDefaultShipping" ${customerAddressDraft?.is_default_shipping||(!customerAddressDraft&&!customerAddresses.some(address=>address.is_default_shipping))?"checked":""}> Default shipping address</label><label class="filter-option"><input type="checkbox" name="isDefaultBilling" ${customerAddressDraft?.is_default_billing||(!customerAddressDraft&&!customerAddresses.some(address=>address.is_default_billing))?"checked":""}> Default billing address</label></div><div class="address-form-actions"><button class="btn" type="submit">${customerAddressDraft?"Save changes":"Save address"}</button>${customerAddressDraft?`<button class="btn btn-outline" type="button" data-action="cancel-address-edit">Cancel</button>`:""}</div></form>`;
  const notifications = customerNotifications.map(item=>`<article><span class="notification-dot"></span><div><strong>${escapeHTML(item.title)}</strong><p>${escapeHTML(item.message)}</p><small>${portalDate(item.occurred_at)} · ${item.type==="order"?"Order update":"Review activity"}</small></div></article>`).join("");
  const content = {
    "customer-dashboard": portalFeedback("dashboard") || dashboard,
    "customer-profile": portalFeedback("profile") || `<h2 class="customer-page-title">My profile</h2><p class="customer-intro">Keep your personal details up to date. Profile photos are stored only in this browser.</p><form class="customer-form" data-form="customer-profile"><div class="profile-photo-editor"><span class="profile-photo-preview" id="profile-photo-preview">${avatarContents}</span><div class="profile-photo-controls"><strong>Profile photo</strong><small>Choose an image or take a photo. JPG, PNG, or WebP up to 10 MB.</small><div class="profile-photo-actions"><label class="btn btn-outline" for="profile-photo-upload">Upload photo</label><input class="profile-file-input" id="profile-photo-upload" type="file" accept="image/*" data-profile-photo><label class="btn btn-outline" for="profile-photo-camera">Take a photo</label><input class="profile-file-input" id="profile-photo-camera" type="file" accept="image/*" capture="user" data-profile-photo>${safePhoto ? '<button class="text-button" type="button" data-action="remove-profile-photo">Remove photo</button>' : ""}</div></div></div><div class="form-grid"><div class="field"><label>Full name</label><input name="name" value="${safeName}" required></div><div class="field"><label>Email address</label><input name="email" type="email" value="${safeEmail}" required></div><div class="field full"><label>Phone number</label><input name="phone" value="${escapeHTML(customerProfile.phone || "")}" placeholder="+234"></div><div class="field full"><button class="btn">Save profile</button></div></div></form>`,
    "customer-orders": portalFeedback("orders") || orderHistory,
    "customer-tracking": portalFeedback("tracking") || `<h2 class="customer-page-title">Order tracking</h2><p class="customer-intro">Status updates from your order history.</p>${tracking}`,
    "customer-wishlist": portalFeedback("wishlist") || `<div class="customer-page-heading"><div><h2 class="customer-page-title">My wishlist</h2><p class="customer-intro">Books you've tucked away for later.</p></div><a class="btn btn-outline" href="#browse" data-route="browse">Discover books</a></div>${wishlist.length ? `<div class="book-grid customer-wishlist-grid">${books.filter(book=>wishlist.includes(book.id)).map(bookCard).join("")}</div>` : `<div class="customer-panel customer-empty"><div class="customer-empty-mark">${icon("heart")}</div><h3>Your wishlist is waiting for its first book.</h3><p>Tap the heart on a book to save it here for later.</p><a class="btn" href="#browse" data-route="browse">Browse the shelves ${icon("arrow")}</a></div>`}`,
    "customer-reviews": customerReviewsPage(token),
    "customer-addresses": portalFeedback("addresses") || `<div class="customer-page-heading"><div><h2 class="customer-page-title">My addresses</h2><p class="customer-intro">Manage delivery addresses saved to your account.</p></div></div><div class="customer-address-grid">${addressMarkup}${addressForm}</div>`,
    "customer-notifications": portalFeedback("notifications") || `<h2 class="customer-page-title">Updates</h2><p class="customer-intro">Recent activity from your orders and reviews.</p><div class="customer-panel notification-list">${notifications||`<p class="customer-intro">You don't have any updates yet.</p>`}<p class="tracking-disclaimer">These updates reflect account activity; email and live delivery alerts are not enabled.</p></div>`,
    "customer-settings": portalFeedback("settings") || `<h2 class="customer-page-title">Account settings</h2><p class="customer-intro">Manage saved preferences and account security.</p><form class="customer-panel customer-form" data-form="customer-settings"><label class="customer-setting"><span><strong>Order updates</strong><small>Preference for order-related updates.</small></span><input type="checkbox" name="orderUpdates" ${customerPreferences.orderUpdates?"checked":""}></label><label class="customer-setting"><span><strong>Bookshop letters</strong><small>Occasional new arrivals and bookseller recommendations.</small></span><input type="checkbox" name="bookshopLetters" ${customerPreferences.bookshopLetters?"checked":""}></label><label class="customer-setting"><span><strong>Personalized picks</strong><small>Recommendations based on your saved books.</small></span><input type="checkbox" name="personalizedPicks" ${customerPreferences.personalizedPicks?"checked":""}></label><button class="btn">Save preferences</button></form><form class="customer-panel customer-form password-form" data-form="customer-password"><h3>Change password</h3><div class="field"><label for="current-password">Current password</label><input id="current-password" name="currentPassword" type="password" autocomplete="current-password" required></div><div class="field"><label for="new-password">New password</label><input id="new-password" name="newPassword" type="password" autocomplete="new-password" minlength="8" required></div><div class="field"><label for="confirm-password">Confirm new password</label><input id="confirm-password" name="confirmPassword" type="password" autocomplete="new-password" minlength="8" required></div><button class="btn">Update password</button></form>`
  };
  return `<main class="customer-shell"><aside class="customer-sidebar"><a class="brand" href="#home" data-route="home"><span class="brand-mark">${icon("book")}</span><span class="brand-name">The Reading Nest<small>Your reading corner</small></span></a><div class="customer-user"><span class="customer-avatar">${avatarContents}</span><div><strong>${safeName}</strong><small>${safeEmail}</small></div></div><p class="customer-nav-label">MY ACCOUNT</p><nav class="customer-nav">${nav}<button data-action="customer-logout">Log out</button></nav><a class="customer-back" href="#home" data-route="home">← &nbsp; Back to the bookshop</a></aside><section class="customer-main"><header class="customer-topbar"><div><span class="eyebrow">THE READING NEST</span><h1>${sectionName}</h1></div><a class="customer-view-store" href="#browse" data-route="browse">Continue shopping ${icon("arrow")}</a></header><div class="customer-content">${content[route] || dashboard}</div></section></main>`;
};
const adminSections = ["Dashboard","Books","Categories","Orders","Customers","Inventory","Reviews","Reports","Settings"];
const adminBookEditorMarkup = () => {
  if (!adminBookDraft) return "";
  const book = adminBookDraft;
  const selectedCategoryId = String(book.category_id || "");
  const isActive = book.is_active === true || Number(book.is_active) === 1;
  const categoryOptions = adminBookCategories.map(category =>
    `<option value="${category.category_id}" ${String(category.category_id)===selectedCategoryId?"selected":""}>${escapeHTML(category.name)}</option>`
  ).join("");
  return `<form class="admin-book-editor admin-panel" data-form="admin-book" data-book-id="${escapeHTML(book.book_id||"")}">
    <div class="admin-book-editor-heading"><div><span class="eyebrow">${book.book_id?"Book details":"New listing"}</span><h2>${book.book_id?"Edit book":"Add a book"}</h2></div><button class="text-button" type="button" data-action="admin-book-cancel">Cancel</button></div>
    ${adminBookFormSaving?'<p class="form-submit-status" role="status" aria-live="polite">Saving this book…</p>':""}
    ${adminBookCategories.length?"":'<p class="admin-book-category-note">Add a category before creating a book.</p>'}
    <div class="admin-book-fields">
      <div class="field"><label for="admin-book-title">Title</label><input id="admin-book-title" name="title" value="${escapeHTML(book.title||"")}" maxlength="255" required></div>
      <div class="field"><label for="admin-book-author">Author</label><input id="admin-book-author" name="author" value="${escapeHTML(book.author||"")}" maxlength="255" required></div>
      <div class="field"><label for="admin-book-category">Category</label><select id="admin-book-category" name="category_id" required><option value="" ${selectedCategoryId?"":"selected"} disabled>Select category</option>${categoryOptions}</select></div>
      <div class="field"><label for="admin-book-sku">SKU</label><input id="admin-book-sku" name="sku" value="${escapeHTML(book.sku||"")}" maxlength="64" required></div>
      <div class="field"><label for="admin-book-isbn">ISBN (optional)</label><input id="admin-book-isbn" name="isbn" value="${escapeHTML(book.isbn||"")}" maxlength="17"></div>
      <div class="field"><label for="admin-book-price">Price (NGN)</label><input id="admin-book-price" name="price" type="number" min="0" max="9999999999.99" step="0.01" value="${escapeHTML(book.price??"")}" required></div>
      <div class="field"><label for="admin-book-stock">Stock quantity</label><input id="admin-book-stock" name="stock_quantity" type="number" min="0" max="2147483647" step="1" value="${escapeHTML(book.stock_quantity??0)}" required></div>
      <div class="field"><label for="admin-book-publisher">Publisher (optional)</label><input id="admin-book-publisher" name="publisher" value="${escapeHTML(book.publisher||"")}" maxlength="180"></div>
      <div class="field"><label for="admin-book-published">Publication date (optional)</label><input id="admin-book-published" name="publication_date" type="date" value="${escapeHTML(book.publication_date||"")}"></div>
      <div class="field"><label for="admin-book-pages">Page count (optional)</label><input id="admin-book-pages" name="page_count" type="number" min="1" max="65535" step="1" value="${escapeHTML(book.page_count??"")}"></div>
      <div class="field full"><label for="admin-book-cover">Cover image URL (optional)</label><input id="admin-book-cover" name="cover_image_url" type="url" maxlength="2048" value="${escapeHTML(book.cover_image_url||"")}"></div>
      <div class="field full"><label for="admin-book-description">Description</label><textarea id="admin-book-description" name="description" rows="4" maxlength="65535">${escapeHTML(book.description||"")}</textarea></div>
      <label class="filter-option"><input type="checkbox" name="is_active" ${isActive?"checked":""}> Available in the storefront</label>
      <input type="hidden" name="currency" value="NGN">
    </div>
    <div class="admin-book-editor-actions"><button class="btn" type="submit" ${adminBookFormSaving||!adminBookCategories.length?"disabled":""}>${adminBookFormSaving?"Saving…":book.book_id?"Save changes":"Add book"}</button></div>
  </form>`;
};
const adminCategoryEditorMarkup = () => {
  if (!adminCategoryDraft) return "";
  const category = adminCategoryDraft;
  const isActive = category.is_active === true || Number(category.is_active) === 1;
  return `<form class="admin-book-editor admin-panel" data-form="admin-category" data-category-id="${escapeHTML(category.category_id||"")}">
    <div class="admin-book-editor-heading"><div><span class="eyebrow">${category.category_id?"Category details":"New category"}</span><h2>${category.category_id?"Edit category":"Add a category"}</h2></div><button class="text-button" type="button" data-action="admin-category-cancel">Cancel</button></div>
    ${adminCategoryFormSaving?'<p class="form-submit-status" role="status" aria-live="polite">Saving this category…</p>':""}
    <div class="admin-book-fields">
      <div class="field"><label for="admin-category-name">Name</label><input id="admin-category-name" name="name" value="${escapeHTML(category.name||"")}" maxlength="120" required></div>
      <div class="field"><label for="admin-category-slug">Slug <span>(optional; generated from name if blank)</span></label><input id="admin-category-slug" name="slug" value="${escapeHTML(category.slug||"")}" maxlength="140" placeholder="e.g. literary-fiction"></div>
      <div class="field full"><label for="admin-category-description">Description</label><textarea id="admin-category-description" name="description" rows="3" maxlength="65535">${escapeHTML(category.description||"")}</textarea></div>
      <label class="filter-option"><input type="checkbox" name="is_active" ${isActive?"checked":""}> Available in the storefront</label>
    </div>
    <div class="admin-book-editor-actions"><button class="btn" type="submit" ${adminCategoryFormSaving?"disabled":""}>${adminCategoryFormSaving?"Saving…":category.category_id?"Save changes":"Add category"}</button></div>
  </form>`;
};
const adminOrderDetailMarkup = () => {
  if (adminOrderDetailLoadingId) {
    return `<section class="admin-panel admin-order-detail" role="status">Loading order details…</section>`;
  }
  if (adminOrderDetailError) {
    return `<div class="admin-panel admin-dashboard-alert" role="alert">${escapeHTML(adminOrderDetailError)}</div>`;
  }
  if (!adminOrderDetail) return "";

  const order = adminOrderDetail;
  const address = [
    order.delivery.addressLine1,
    order.delivery.addressLine2,
    order.delivery.city,
    order.delivery.stateOrRegion,
    order.delivery.postalCode,
    order.delivery.country
  ].filter(Boolean).join(", ");
  const items = order.items.map(item => `<tr><td>${escapeHTML(item.title)}</td><td>${escapeHTML(item.author||"")}</td><td>${item.quantity}</td><td>${formatNaira(item.unitPrice)}</td><td>${formatNaira(item.lineTotal)}</td></tr>`).join("");
  return `<section class="admin-panel admin-order-detail">
    <div class="admin-order-detail-heading"><div><span class="eyebrow">${escapeHTML(order.orderNumber)}</span><h2>Order details</h2></div><button class="text-button" type="button" data-action="admin-order-detail-close">Close</button></div>
    <div class="admin-order-detail-grid">
      <div><h3>Customer</h3><p>${escapeHTML(order.customer.name)}<br>${escapeHTML(order.customer.email)}<br>${escapeHTML(order.delivery.phone||"")}</p></div>
      <div><h3>Delivery address</h3><p>${escapeHTML(order.delivery.recipientName)}<br>${escapeHTML(address)}</p></div>
      <div><h3>Order summary</h3><p>${portalDate(order.placedAt)}<br>${escapeHTML(statusLabel(order.paymentStatus))} payment<br>Subtotal ${formatNaira(order.subtotal)}<br>Delivery ${formatNaira(order.shippingFee)}<br><strong>Total ${formatNaira(order.totalAmount)}</strong></p></div>
    </div>
    <div class="admin-dashboard-table-wrap"><table class="admin-table"><thead><tr><th>Book</th><th>Author</th><th>Qty</th><th>Unit price</th><th>Line total</th></tr></thead><tbody>${items||'<tr><td colspan="5">No items recorded.</td></tr>'}</tbody></table></div>
  </section>`;
};
const adminCustomerDetailMarkup = () => {
  if (adminCustomerDetailLoadingId) {
    return `<section class="admin-panel admin-customer-detail" role="status">Loading customer details…</section>`;
  }
  if (adminCustomerDetailError) {
    return `<div class="admin-panel admin-dashboard-alert" role="alert">${escapeHTML(adminCustomerDetailError)}</div>`;
  }
  if (!adminCustomerDetail) return "";

  const customer = adminCustomerDetail;
  const addresses = customer.addresses.map(address => {
    const lines = [
      address.addressLine1,
      address.addressLine2,
      address.city,
      address.stateOrRegion,
      address.postalCode,
      address.country
    ].filter(Boolean);
    const labels = [
      address.isDefaultShipping?"Default delivery":"",
      address.isDefaultBilling?"Default billing":""
    ].filter(Boolean).join(" · ");
    return `<article class="admin-customer-address"><h4>${escapeHTML(address.label||"Saved address")}</h4>${labels?`<span class="admin-customer-address-label">${escapeHTML(labels)}</span>`:""}<p>${escapeHTML(address.recipientName)}<br>${escapeHTML(address.phone)}<br>${escapeHTML(lines.join(", "))}</p></article>`;
  }).join("");
  const orders = customer.recentOrders.map(order => `<tr><td>${escapeHTML(order.orderNumber)}</td><td>${portalDate(order.placedAt)}</td><td><span class="status ${order.status==="pending"||order.status==="processing"?"pending":""}">${escapeHTML(statusLabel(order.status))}</span></td><td><span class="status ${order.paymentStatus==="pending"?"pending":""}">${escapeHTML(statusLabel(order.paymentStatus))}</span></td><td>${formatNaira(order.totalAmount)}</td></tr>`).join("");
  return `<section class="admin-panel admin-customer-detail">
    <div class="admin-customer-detail-heading"><div><span class="eyebrow">Customer #${customer.customerId}</span><h2>${escapeHTML(customer.name)}</h2><p>${escapeHTML(customer.email)}</p></div><button class="text-button" type="button" data-action="admin-customer-detail-close">Close</button></div>
    <div class="admin-customer-summary-grid">
      <div><span>Joined</span><strong>${portalDate(customer.joinedAt)}</strong></div>
      <div><span>Phone</span><strong>${escapeHTML(customer.phone||"Not provided")}</strong></div>
      <div><span>Orders</span><strong>${customer.orderCount.toLocaleString("en-NG")}</strong></div>
      <div><span>Paid spend</span><strong>${formatNaira(customer.paidTotal)}</strong></div>
      <div><span>Reviews</span><strong>${customer.reviewCount.toLocaleString("en-NG")}</strong></div>
      <div><span>Latest order</span><strong>${customer.lastOrderAt?portalDate(customer.lastOrderAt):"No orders yet"}</strong></div>
    </div>
    <div class="admin-customer-detail-section"><h3>Saved addresses</h3><div class="admin-customer-addresses">${addresses||'<p class="admin-customer-muted">No saved addresses.</p>'}</div></div>
    <div class="admin-customer-detail-section"><h3>Recent orders</h3><div class="admin-dashboard-table-wrap"><table class="admin-table"><thead><tr><th>Order</th><th>Placed</th><th>Status</th><th>Payment</th><th>Total</th></tr></thead><tbody>${orders||'<tr><td colspan="5">No orders yet.</td></tr>'}</tbody></table></div></div>
  </section>`;
};
const adminPage = () => {
  const adminName = adminIdentity?.name || "Administrator";
  const sectionName = route === "admin" ? "Dashboard" : route.replace("admin-","").replace(/^\w/, c=>c.toUpperCase());
  const nav = adminSections.map(item=>{const slug=item==="Dashboard"?"admin":`admin-${item.toLowerCase()}`;return `<a class="${route===slug?"active":""}" href="#${slug}" data-route="${slug}">${icon(item==="Dashboard"?"grid":item==="Customers"?"users":item==="Reports"?"chart":item==="Settings"?"settings":"book")}${item}</a>`}).join("");
  const metrics = adminDashboardData?.metrics;
  const stats = metrics ? `<div class="stat-grid"><div class="stat-card"><span>Total customers</span><strong>${metrics.totalCustomers.toLocaleString("en-NG")}</strong><small>Registered accounts</small></div><div class="stat-card"><span>Total books</span><strong>${metrics.totalBooks.toLocaleString("en-NG")}</strong><small>Titles in the catalogue</small></div><div class="stat-card"><span>Total orders</span><strong>${metrics.totalOrders.toLocaleString("en-NG")}</strong><small>All order statuses</small></div><div class="stat-card"><span>Paid sales</span><strong>${formatNaira(metrics.totalSales)}</strong><small class="pending-note">${formatNaira(metrics.pendingSales)} awaiting payment</small></div></div>` : "";
  const dashboardError = adminDashboardError&&adminDashboardData
    ? `<div class="admin-panel admin-dashboard-alert" role="alert">${escapeHTML(adminDashboardError)} <button class="text-button" type="button" data-action="admin-dashboard-retry">Try again</button></div>`
    : "";
  const dashboardStatus = !adminDashboardData
    ? `<div class="admin-panel admin-dashboard-state" role="${adminDashboardError?"alert":"status"}">${adminDashboardError?escapeHTML(adminDashboardError):"Loading dashboard information from your store…"}${adminDashboardError?` <button class="text-button" type="button" data-action="admin-dashboard-retry">Try again</button>`:""}</div>`
    : "";
  const chartDateKeys = new Map((adminDashboardData?.salesByDay||[]).map(day=>[day.date,day]));
  const weekdayNames = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  const chartDays = Array.from({length:7},(_,index)=>{
    const date=new Date();
    date.setHours(0,0,0,0);
    date.setDate(date.getDate()-6+index);
    const dateKey=`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;
    const amounts=chartDateKeys.get(dateKey)||{};
    return {label:weekdayNames[date.getDay()],paidSales:Number(amounts.paidSales)||0,pendingSales:Number(amounts.pendingSales)||0};
  });
  const maxDailySales=Math.max(0,...chartDays.flatMap(day=>[day.paidSales,day.pendingSales]));
  const barHeight=amount=>maxDailySales?`${Math.max(4,amount/maxDailySales*100)}%`:"0%";
  const recentOrders=(adminDashboardData?.recentOrders||[]).map(order=>{
    const pending=order.status==="pending"||order.status==="processing";
    return `<tr><td>${escapeHTML(order.orderNumber)}</td><td>${escapeHTML(order.customerName)}</td><td>${portalDate(order.placedDate)}</td><td>${formatNaira(order.totalAmount)}</td><td><span class="status ${pending?"pending":""}">${escapeHTML(statusLabel(order.status))}</span></td></tr>`;
  }).join("");
  const dashboardPanels=adminDashboardData?`<div class="admin-panels"><section class="admin-panel"><h3>Recent orders</h3><div class="admin-dashboard-table-wrap"><table class="admin-table"><thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th></tr></thead><tbody>${recentOrders||'<tr><td colspan="5">No orders yet.</td></tr>'}</tbody></table></div></section><section class="admin-panel"><h3>Sales over the last 7 days</h3><div class="chart-legend"><span><i class="legend-paid"></i>Paid sales</span><span><i class="legend-pending"></i>Pending payments</span></div><div class="bar-chart">${chartDays.map(day=>`<div class="bar-group" aria-label="${day.label}: paid ${formatNaira(day.paidSales)}, pending ${formatNaira(day.pendingSales)}"><div class="bar ${day.paidSales?"":"zero"}" style="height:${barHeight(day.paidSales)}" title="Paid: ${formatNaira(day.paidSales)}"></div><div class="bar alt ${day.pendingSales?"":"zero"}" style="height:${barHeight(day.pendingSales)}" title="Pending: ${formatNaira(day.pendingSales)}"></div></div>`).join("")}</div><div class="chart-labels">${chartDays.map(day=>`<span>${day.label}</span>`).join("")}</div><p class="chart-note">Sales totals include paid, non-cancelled orders. Pending order values are shown separately.</p></section></div>`:"";
  const dashboard = `<div class="admin-welcome"><div><h2>Good morning, ${escapeHTML(adminName)}.</h2><p>Here's what's happening at your bookshop today.</p></div><button class="btn" type="button" data-action="admin-dashboard-refresh" ${adminDashboardLoading?"disabled":""}>${adminDashboardLoading?"Refreshing…":"Refresh dashboard"}</button></div>${dashboardError}${dashboardStatus}${stats}${dashboardPanels}`;
  let content = dashboard;
  if(route==="admin-books"||route==="admin-inventory"){
    const inventory=route==="admin-inventory";
    const headings=inventory?["Book","SKU","Stock on hand","Status","Update stock"]:["Book","SKU","Category","Price","Stock","Status","Actions"];
    const rows=adminBooks.map(book=>{
      const id=String(book.book_id);
      const stock=Number(book.stock_quantity)||0;
      const isActive=book.is_active===true||Number(book.is_active)===1;
      if(inventory){
        return `<tr data-admin-row><td>${escapeHTML(book.title)}</td><td>${escapeHTML(book.sku)}</td><td>${stock.toLocaleString("en-NG")}</td><td><span class="status ${stock===0?"pending":""}">${stock===0?"Out of stock":"In stock"}</span></td><td><div class="admin-stock-control"><input type="number" min="0" max="2147483647" step="1" value="${stock}" aria-label="Stock quantity for ${escapeHTML(book.title)}" data-stock-value="${id}"><button class="text-button" type="button" data-action="admin-stock-save" data-id="${id}" ${adminStockSavingId===id?"disabled":""}>${adminStockSavingId===id?"Saving…":"Save"}</button></div></td></tr>`;
      }
      const categoryName=book.category_name||adminBookCategories.find(category=>Number(category.category_id)===Number(book.category_id))?.name||"Uncategorized";
      return `<tr data-admin-row><td>${escapeHTML(book.title)}</td><td>${escapeHTML(book.sku)}</td><td>${escapeHTML(categoryName)}</td><td>${formatNaira(Number(book.price))}</td><td>${stock.toLocaleString("en-NG")}</td><td><span class="status ${isActive?"":"pending"}">${isActive?"Active":"Archived"}</span></td><td><div class="admin-actions"><button type="button" data-action="admin-book-edit" data-id="${id}">Edit</button><button type="button" data-action="admin-book-delete" data-id="${id}" ${adminBookDeletingId===id?"disabled":""}>${adminBookDeletingId===id?"Deleting…":"Delete"}</button></div></td></tr>`;
    }).join("");
    const emptyRow=adminBooksLoading&&!adminBooks.length
      ? `<tr><td colspan="${headings.length}">Loading books…</td></tr>`
      : adminBooksError&&!adminBooks.length
        ? `<tr><td colspan="${headings.length}">Books could not be loaded.</td></tr>`
        : `<tr><td colspan="${headings.length}">${inventory?"No books need stock management yet.":"No books found. Add your first book."}</td></tr>`;
    const errorBanner=adminBooksError?`<div class="admin-panel admin-dashboard-alert" role="alert">${escapeHTML(adminBooksError)} <button class="text-button" type="button" data-action="admin-books-refresh">Try again</button></div>`:"";
    content=`<h2 class="admin-page-title">${inventory?"Inventory":"Manage books"}</h2><div class="admin-toolbar"><label class="search-box">${icon("search")}<input placeholder="Search ${inventory?"inventory":"books"}..." data-admin-search></label><div class="admin-toolbar-actions"><button class="btn btn-outline" type="button" data-action="admin-books-refresh" ${adminBooksLoading?"disabled":""}>Refresh</button><button class="btn" type="button" data-action="admin-add">+ Add book</button></div></div>${adminBookEditorMarkup()}${errorBanner}<div class="admin-data"><table class="admin-table"><thead><tr>${headings.map(head=>`<th>${head}</th>`).join("")}</tr></thead><tbody>${rows||emptyRow}</tbody></table></div>`;
  } else if (route === "admin-orders") {
    const nextStatuses = {
      pending: ["processing", "Approve & process"],
      processing: ["shipped", "Mark shipped"],
      shipped: ["delivered", "Mark delivered"]
    };
    const orderRows = adminOrders.map(order => {
      const id = String(order.orderId);
      const next = nextStatuses[order.status];
      const pending = order.status === "pending" || order.status === "processing";
      const paymentPending = order.paymentStatus === "pending";
      return `<tr data-admin-row>
        <td>${escapeHTML(order.orderNumber)}</td>
        <td><span>${escapeHTML(order.customerName)}</span><small class="admin-order-email">${escapeHTML(order.customerEmail)}</small></td>
        <td>${portalDate(order.placedAt)}</td>
        <td>${order.itemCount}</td>
        <td>${formatNaira(order.totalAmount)}</td>
        <td><span class="status ${paymentPending?"pending":""}">${escapeHTML(statusLabel(order.paymentStatus))}</span></td>
        <td><span class="status ${pending?"pending":""}">${escapeHTML(statusLabel(order.status))}</span></td>
        <td><div class="admin-actions admin-order-actions">
          <button type="button" data-action="admin-order-details" data-id="${id}">Details</button>
          ${next?`<button type="button" data-action="admin-order-status" data-id="${id}" data-status="${next[0]}" ${adminOrderUpdatingId===id?"disabled":""}>${adminOrderUpdatingId===id?"Updating…":next[1]}</button>`:""}
        </div></td>
      </tr>`;
    }).join("");
    const totalPages = Math.max(1, Number(adminOrdersPagination?.totalPages)||1);
    const currentPage = Number(adminOrdersPagination?.page)||adminOrdersPage;
    const emptyMessage = adminOrdersLoading&&!adminOrders.length
      ? "Loading orders…"
      : adminOrdersError&&!adminOrders.length
        ? "Orders could not be loaded."
        : "No orders match these filters.";
    const errorBanner = adminOrdersError
      ? `<div class="admin-panel admin-dashboard-alert" role="alert">${escapeHTML(adminOrdersError)} <button class="text-button" type="button" data-action="admin-orders-refresh">Try again</button></div>`
      : "";
    content = `<h2 class="admin-page-title">Manage orders</h2>
      <div class="admin-toolbar admin-orders-toolbar">
        <div class="admin-orders-search"><label class="search-box">${icon("search")}<input type="search" maxlength="100" placeholder="Search order, customer or email…" value="${escapeHTML(adminOrdersSearch)}" data-admin-order-search></label><button class="btn btn-outline" type="button" data-action="admin-orders-search">Search</button></div>
        <div class="admin-orders-controls">
          <label class="admin-order-filter-label" for="admin-order-status">Status</label>
          <select id="admin-order-status" data-admin-order-status-filter>
            <option value="" ${adminOrdersStatus?"":"selected"}>All statuses</option>
            ${["pending","processing","shipped","delivered","cancelled"].map(status=>`<option value="${status}" ${adminOrdersStatus===status?"selected":""}>${statusLabel(status)}</option>`).join("")}
          </select>
          <button class="btn btn-outline" type="button" data-action="admin-orders-refresh" ${adminOrdersLoading?"disabled":""}>${adminOrdersLoading?"Refreshing…":"Refresh"}</button>
        </div>
      </div>
      ${errorBanner}${adminOrderDetailMarkup()}
      <div class="admin-data"><table class="admin-table admin-orders-table">
        <thead><tr><th>Order</th><th>Customer</th><th>Placed</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>${orderRows||`<tr><td colspan="8" class="admin-orders-empty">${escapeHTML(emptyMessage)}</td></tr>`}</tbody>
      </table></div>
      <div class="admin-pagination"><span>${adminOrdersPagination?`${adminOrdersPagination.total} orders · Page ${currentPage} of ${totalPages}`:adminOrdersLoading?"Loading…":"No results"}</span><div><button class="btn btn-outline" type="button" data-action="admin-orders-page" data-change="-1" ${currentPage<=1||adminOrdersLoading?"disabled":""}>Previous</button><button class="btn btn-outline" type="button" data-action="admin-orders-page" data-change="1" ${currentPage>=totalPages||adminOrdersLoading?"disabled":""}>Next</button></div></div>`;
  } else if (route === "admin-customers") {
    const customerRows = adminCustomers.map(customer => `<tr data-admin-row>
      <td><span>${escapeHTML(customer.name)}</span><small class="admin-order-email">${escapeHTML(customer.email)}</small></td>
      <td>${escapeHTML(customer.phone||"—")}</td>
      <td>${customer.orderCount.toLocaleString("en-NG")}</td>
      <td>${formatNaira(customer.paidTotal)}</td>
      <td>${portalDate(customer.joinedAt)}</td>
      <td><button class="admin-customer-view" type="button" data-action="admin-customer-details" data-id="${customer.customerId}">View profile</button></td>
    </tr>`).join("");
    const totalPages = Math.max(1, Number(adminCustomersPagination?.totalPages)||1);
    const currentPage = Number(adminCustomersPagination?.page)||adminCustomersPage;
    const emptyMessage = adminCustomersLoading&&!adminCustomers.length
      ? "Loading customers…"
      : adminCustomersError&&!adminCustomers.length
        ? "Customers could not be loaded."
        : "No customers match your search.";
    const errorBanner = adminCustomersError
      ? `<div class="admin-panel admin-dashboard-alert" role="alert">${escapeHTML(adminCustomersError)} <button class="text-button" type="button" data-action="admin-customers-refresh">Try again</button></div>`
      : "";
    content = `<h2 class="admin-page-title">Manage customers</h2>
      <div class="admin-toolbar admin-customers-toolbar">
        <div class="admin-customers-search"><label class="search-box">${icon("search")}<input type="search" maxlength="100" placeholder="Search name, email or phone…" value="${escapeHTML(adminCustomersSearch)}" data-admin-customer-search></label><button class="btn btn-outline" type="button" data-action="admin-customers-search">Search</button></div>
        <button class="btn btn-outline" type="button" data-action="admin-customers-refresh" ${adminCustomersLoading?"disabled":""}>${adminCustomersLoading?"Refreshing…":"Refresh"}</button>
      </div>
      ${errorBanner}${adminCustomerDetailMarkup()}
      <div class="admin-data"><table class="admin-table admin-customers-table">
        <thead><tr><th>Customer</th><th>Phone</th><th>Orders</th><th>Paid spend</th><th>Joined</th><th>Actions</th></tr></thead>
        <tbody>${customerRows||`<tr><td colspan="6" class="admin-orders-empty">${escapeHTML(emptyMessage)}</td></tr>`}</tbody>
      </table></div>
      <div class="admin-pagination"><span>${adminCustomersPagination?`${adminCustomersPagination.total} customers · Page ${currentPage} of ${totalPages}`:adminCustomersLoading?"Loading…":"No results"}</span><div><button class="btn btn-outline" type="button" data-action="admin-customers-page" data-change="-1" ${currentPage<=1||adminCustomersLoading?"disabled":""}>Previous</button><button class="btn btn-outline" type="button" data-action="admin-customers-page" data-change="1" ${currentPage>=totalPages||adminCustomersLoading?"disabled":""}>Next</button></div></div>`;
  } else if (route === "admin-categories") {
    const categoryRows = adminCategories.map(category => {
      const id = String(category.category_id);
      const isActive = category.is_active === true || Number(category.is_active) === 1;
      return `<tr data-admin-row>
        <td>${escapeHTML(category.name)}</td>
        <td>${escapeHTML(category.slug)}</td>
        <td>${Number(category.book_count||0).toLocaleString("en-NG")}</td>
        <td><span class="status ${isActive?"":"pending"}">${isActive?"Active":"Archived"}</span></td>
        <td><div class="admin-actions">
          <button type="button" data-action="admin-category-edit" data-id="${id}">Edit</button>
          <button type="button" data-action="admin-category-delete" data-id="${id}" ${adminCategoryDeletingId===id?"disabled":""}>${adminCategoryDeletingId===id?"Deleting…":"Delete"}</button>
        </div></td>
      </tr>`;
    }).join("");
    const emptyRow = adminCategoriesLoading && !adminCategories.length
      ? "Loading categories…"
      : adminCategoriesError && !adminCategories.length
        ? "Categories could not be loaded."
        : "No categories found. Add your first category.";
    const errorBanner = adminCategoriesError
      ? `<div class="admin-panel admin-dashboard-alert" role="alert">${escapeHTML(adminCategoriesError)} <button class="text-button" type="button" data-action="admin-categories-refresh">Try again</button></div>`
      : "";
    content = `<h2 class="admin-page-title">Manage categories</h2>
      <div class="admin-toolbar"><label class="search-box">${icon("search")}<input type="search" placeholder="Search categories…" data-admin-search></label><div class="admin-toolbar-actions"><button class="btn btn-outline" type="button" data-action="admin-categories-refresh" ${adminCategoriesLoading?"disabled":""}>${adminCategoriesLoading?"Refreshing…":"Refresh"}</button><button class="btn" type="button" data-action="admin-add">+ Add category</button></div></div>
      ${adminCategoryEditorMarkup()}${errorBanner}
      <div class="admin-data"><table class="admin-table admin-categories-table"><thead><tr><th>Category</th><th>Slug</th><th>Books</th><th>Status</th><th>Actions</th></tr></thead><tbody>${categoryRows||`<tr><td colspan="5">${escapeHTML(emptyRow)}</td></tr>`}</tbody></table></div>`;
  } else if (route === "admin-reviews") {
    const reviewRows = adminReviews.map(review => {
      const id = String(review.reviewId);
      const status = review.isApproved ? "approved" : "pending";
      const nextStatus = review.isApproved ? "pending" : "approved";
      const busy = adminReviewUpdatingId === id || adminReviewDeletingId === id;
      return `<tr>
        <td>${escapeHTML(review.bookTitle)}</td>
        <td><span>${escapeHTML(review.reviewerName)}</span><small class="admin-order-email">${escapeHTML(review.reviewerEmail)}</small></td>
        <td><span class="review-stars" aria-label="${review.rating} out of 5 stars">${ratingStars(review.rating)}</span></td>
        <td class="admin-review-copy">${review.title?`<strong>${escapeHTML(review.title)}</strong>`:""}<p>${escapeHTML(review.reviewText)}</p></td>
        <td><span class="status ${review.isApproved?"":"pending"}">${review.isApproved?"Published":"Pending"}</span></td>
        <td>${portalDate(review.createdAt)}</td>
        <td><div class="admin-actions admin-review-actions">
          <button type="button" data-action="admin-review-status" data-id="${id}" data-status="${nextStatus}" ${busy?"disabled":""}>${adminReviewUpdatingId===id?"Saving…":review.isApproved?"Unpublish":"Approve"}</button>
          <button type="button" data-action="admin-review-delete" data-id="${id}" ${busy?"disabled":""}>${adminReviewDeletingId===id?"Deleting…":"Delete"}</button>
        </div></td>
      </tr>`;
    }).join("");
    const totalPages = Math.max(1, Number(adminReviewsPagination?.totalPages) || 1);
    const currentPage = Number(adminReviewsPagination?.page) || adminReviewsPage;
    const emptyMessage = adminReviewsLoading && !adminReviews.length
      ? "Loading reviews…"
      : adminReviewsError && !adminReviews.length
        ? "Reviews could not be loaded."
        : "No reviews match these filters.";
    const errorBanner = adminReviewsError
      ? `<div class="admin-panel admin-dashboard-alert" role="alert">${escapeHTML(adminReviewsError)} <button class="text-button" type="button" data-action="admin-reviews-refresh">Try again</button></div>`
      : "";
    content = `<h2 class="admin-page-title">Review moderation</h2>
      <div class="admin-toolbar admin-orders-toolbar">
        <div class="admin-orders-search"><label class="search-box">${icon("search")}<input type="search" maxlength="100" placeholder="Search book, reviewer or review…" value="${escapeHTML(adminReviewsSearch)}" data-admin-review-search></label><button class="btn btn-outline" type="button" data-action="admin-reviews-search">Search</button></div>
        <div class="admin-orders-controls">
          <label class="admin-order-filter-label" for="admin-review-status">Status</label>
          <select id="admin-review-status" data-admin-review-status-filter>
            ${[["pending","Pending"],["approved","Published"],["all","All reviews"]].map(([value,label])=>`<option value="${value}" ${adminReviewsStatus===value?"selected":""}>${label}</option>`).join("")}
          </select>
          <button class="btn btn-outline" type="button" data-action="admin-reviews-refresh" ${adminReviewsLoading?"disabled":""}>${adminReviewsLoading?"Refreshing…":"Refresh"}</button>
        </div>
      </div>
      ${errorBanner}
      <div class="admin-data"><table class="admin-table admin-reviews-table">
        <thead><tr><th>Book</th><th>Reviewer</th><th>Rating</th><th>Review</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
        <tbody>${reviewRows||`<tr><td colspan="7" class="admin-orders-empty">${escapeHTML(emptyMessage)}</td></tr>`}</tbody>
      </table></div>
      <div class="admin-pagination"><span>${adminReviewsPagination?`${adminReviewsPagination.total} reviews · Page ${currentPage} of ${totalPages}`:adminReviewsLoading?"Loading…":"No results"}</span><div><button class="btn btn-outline" type="button" data-action="admin-reviews-page" data-change="-1" ${currentPage<=1||adminReviewsLoading?"disabled":""}>Previous</button><button class="btn btn-outline" type="button" data-action="admin-reviews-page" data-change="1" ${currentPage>=totalPages||adminReviewsLoading?"disabled":""}>Next</button></div></div>`;
  } else if (route === "admin-reports") {
    const reports = [
      ["sales","Sales report","Paid and pending totals by day for the last 30 days."],
      ["inventory","Inventory report","Current stock, SKU, and availability for every book."],
      ["customers","Customer report","Customer accounts, order counts, and paid spend."]
    ];
    content = `<h2 class="admin-page-title">Download reports</h2><p class="customer-intro">Each report is generated from current store data and downloads as a CSV file.</p><div class="admin-report-grid">${reports.map(([type,title,description])=>`<section class="admin-panel admin-report-card"><h3>${title}</h3><p>${description}</p><button class="btn btn-outline" type="button" data-action="admin-report-download" data-report-type="${type}" ${adminReportLoadingType?"disabled":""}>${adminReportLoadingType===type?"Generating…":"Download CSV"}</button></section>`).join("")}</div>`;
  } else if (route === "admin-settings") {
    const settings = adminSettings || {
      storeName,
      supportEmail,
      freeShippingThreshold: shippingThreshold,
      shippingFee
    };
    const errorBanner = adminSettingsError
      ? `<div class="admin-panel admin-dashboard-alert" role="alert">${escapeHTML(adminSettingsError)} <button class="text-button" type="button" data-action="admin-settings-refresh">Try again</button></div>`
      : "";
    content = `<h2 class="admin-page-title">Store settings</h2>${errorBanner}${adminSettingsLoading&&!adminSettings?'<div class="admin-panel" role="status">Loading store settings…</div>':`<form class="admin-panel admin-settings-form" data-form="admin-settings">
      <div class="field"><label for="setting-store-name">Bookshop name</label><input id="setting-store-name" name="storeName" maxlength="120" required value="${escapeHTML(settings.storeName)}"></div>
      <div class="field"><label for="setting-support-email">Customer support email</label><input id="setting-support-email" name="supportEmail" type="email" maxlength="254" required value="${escapeHTML(settings.supportEmail)}"></div>
      <div class="field"><label for="setting-shipping-threshold">Free shipping threshold (NGN)</label><input id="setting-shipping-threshold" name="freeShippingThreshold" type="number" min="0" max="1000000000" step="1" required value="${Number(settings.freeShippingThreshold)}"></div>
      <div class="field"><label for="setting-shipping-fee">Shipping fee below threshold (NGN)</label><input id="setting-shipping-fee" name="shippingFee" type="number" min="0" max="1000000000" step="1" required value="${Number(settings.shippingFee)}"></div>
      ${adminSettingsSaving?'<p class="form-submit-status" role="status" aria-live="polite">Saving store settings…</p>':""}
      <div class="admin-book-editor-actions"><button class="btn" type="submit" ${adminSettingsSaving||adminSettingsLoading?"disabled":""}>${adminSettingsSaving?"Saving…":"Save settings"}</button><button class="btn btn-outline" type="button" data-action="admin-settings-refresh" ${adminSettingsLoading?"disabled":""}>Refresh</button></div>
    </form>`}`;
  } else if (route !== "admin") {
    content = `<h2 class="admin-page-title">${escapeHTML(sectionName)}</h2><div class="admin-panel" role="status">This section is unavailable. Choose a section from the admin menu.</div>`;
  }
  const adminInitial = escapeHTML(adminName.trim().charAt(0).toUpperCase() || "A");
  return `<main class="admin-shell"><aside class="admin-side"><a class="brand" href="#home" data-route="home"><span class="brand-mark">${icon("book")}</span><span class="brand-name">${escapeHTML(storeName)}<small>Shop admin</small></span></a><p class="admin-label">Workspace</p><nav class="admin-nav">${nav}</nav><a class="admin-back" href="#home" data-route="home">← &nbsp; Back to storefront</a></aside><div class="admin-main"><header class="admin-top"><h1>${sectionName}</h1><div class="admin-user"><span>${escapeHTML(adminName)}</span><span class="admin-avatar">${adminInitial}</span><button class="text-button" type="button" data-action="admin-logout">Sign out</button></div></header><div class="admin-content">${content}</div></div></main>`;
};
function render() {
  const admin = route.startsWith("admin") && route !== "admin-login";
  if (admin) { root.innerHTML = adminPage(); bindEvents(); return; }
  if (route === "admin-login") { root.innerHTML = adminLoginPage(); bindEvents(); return; }
  if (route.startsWith("customer-")) { root.innerHTML = customerPortal(); bindEvents(); return; }
  const pages = { home: homePage, browse: browsePage, categories: categoriesPage, book: detailPage, cart: cartPage, checkout: checkoutPage, "payment-result": paymentResultPage, login: () => authPage(false), register: () => authPage(true), about: aboutPage, contact: contactPage };
  root.innerHTML = `${header()}${(pages[route] || homePage)()}${footer()}`;
  bindEvents();
}
async function addToCart(id, count=1) {
  if(localStorage.getItem("reading-nest-access-token")){
    try {
      const data=await fetchApiResource("/cart/items",{
        method:"POST",
        authenticated:true,
        body:{bookId:id,quantity:count}
      });
      customerCart=data.cart;
      render();
      toast("Added to your reading bag.");
    } catch(error) {
      console.error("Unable to add book to customer cart:",error);
      toastError(error.message||"This book could not be added to your bag.");
    }
    return;
  }
  cart[id] = (cart[id] || 0) + count;
  saveCart();
  render();
  toast("Added to your reading bag.");
}
async function moveGuestCartToAccount() {
  const unsynced = {};
  for(const [id,quantity] of Object.entries(cart)){
    try {
      const data=await fetchApiResource("/cart/items",{
        method:"POST",
        authenticated:true,
        body:{bookId:Number(id),quantity}
      });
      customerCart=data.cart;
    } catch(error) {
      unsynced[id]=quantity;
      console.error(`Unable to move guest cart item ${id} to customer account:`,error);
    }
  }
  cart=unsynced;
  saveCart();
  return Object.keys(unsynced).length>0;
}
function saveCustomerPhoto(file) {
  if (!file.type.startsWith("image/")) {
    toastError("Choose an image file to use as your profile photo.");
    return;
  }
  if (file.size > 10 * 1024 * 1024) {
    toastError("That image is too large. Choose a photo under 10 MB.");
    return;
  }
  const reader = new FileReader();
  reader.onerror = () => toastError("We couldn't read that photo. Try another image.");
  reader.onload = () => {
    const image = new Image();
    image.onerror = () => toastError("We couldn't open that photo. Try another image.");
    image.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        const size = 256;
        const cropSize = Math.min(image.naturalWidth, image.naturalHeight);
        const cropX = (image.naturalWidth - cropSize) / 2;
        const cropY = (image.naturalHeight - cropSize) / 2;
        canvas.width = size;
        canvas.height = size;
        canvas.getContext("2d").drawImage(image, cropX, cropY, cropSize, cropSize, 0, 0, size, size);
        const updatedProfile = { ...customerProfile, photo: canvas.toDataURL("image/jpeg", 0.82) };
        localStorage.setItem("reading-nest-customer", JSON.stringify(updatedProfile));
        customerProfile = updatedProfile;
        render();
        toast("Your profile photo has been updated.");
      } catch (error) {
        console.error("Unable to save the customer profile photo.", error);
        toastError("We couldn't save that photo. Try a smaller image.");
      }
    };
    image.src = String(reader.result);
  };
  reader.readAsDataURL(file);
}
function validateAdultForm(form) {
  const birthday = form.elements.birthday;
  if (!birthday) return true;
  if (!isAtLeast18(birthday.value)) {
    birthday.setCustomValidity("You must be at least 18 years old.");
    birthday.reportValidity();
    return false;
  }
  birthday.setCustomValidity("");
  return true;
}
function bindEvents() {
  root.querySelectorAll("[data-route]").forEach(element => element.addEventListener("click", event => {
    event.preventDefault();
    const next = element.dataset.route;
    if (next === "book") { quantity = 1; navigate(next,{bookId:element.dataset.id}); }
    else navigate(next,{category:element.dataset.category,orderId:element.dataset.orderId});
  }));
  root.querySelectorAll("[data-action]").forEach(element => element.addEventListener("click", async event => {
    if(element.tagName==="A") event.preventDefault();
    const action=element.dataset.action;
    if(action==="admin-logout"){
      let message="You have been signed out.";
      try {
        await fetchAdminApiResource("/admin/auth/logout",{method:"POST"});
      } catch(error) {
        console.error("Unable to revoke administrator session:",error);
        message="Signed out on this device. The server session could not be revoked and will expire automatically.";
      }
      localStorage.removeItem(ADMIN_TOKEN_KEY);
      adminIdentity=null;
      adminSessionVerified=false;
      pendingAdminRoute=null;
      resetAdminDashboard();
      resetAdminOrders();
      resetAdminCustomers();
      resetAdminReviews();
      resetAdminCategories();
      resetAdminBookData();
      navigate("admin-login");
      toast(message, message.startsWith("Signed out on this device") ? "warning" : "success");
    }
    if(action==="add") addToCart(Number(element.dataset.id));
    if(action==="add-detail") addToCart(Number(element.dataset.id),quantity);
    if(action==="remove"){
      const id=Number(element.dataset.id);
      if(localStorage.getItem("reading-nest-access-token")){
        try {
          const data=await fetchApiResource(`/cart/items/${id}`,{method:"DELETE",authenticated:true});
          customerCart=data.cart;
          render();
          toast("Removed from your bag.");
        } catch(error) {
          console.error("Unable to remove item from customer cart:",error);
          toastError(error.message||"This item could not be removed.");
        }
      } else {
        delete cart[id];saveCart();render();toast("Removed from your bag.");
      }
    }
    if(action==="cart-qty"){
      const id=Number(element.dataset.id);
      const change=Number(element.dataset.change);
      if(localStorage.getItem("reading-nest-access-token")){
        const current=customerCart?.items?.find(item=>Number(item.bookId)===id)?.quantity||0;
        const nextQuantity=current+change;
        try {
          const data=nextQuantity<=0
            ? await fetchApiResource(`/cart/items/${id}`,{method:"DELETE",authenticated:true})
            : await fetchApiResource(`/cart/items/${id}`,{method:"PATCH",authenticated:true,body:{quantity:nextQuantity}});
          customerCart=data.cart;
          render();
        } catch(error) {
          console.error("Unable to update customer cart quantity:",error);
          toastError(error.message||"Your cart quantity could not be updated.");
        }
      } else {
        cart[id]=Math.max(0,(cart[id]||0)+change);
        if(!cart[id])delete cart[id];
        saveCart();render();
      }
    }
    if(action==="detail-qty"){quantity=Math.max(1,quantity+Number(element.dataset.change));render();}
    if(action==="wishlist"){
      const card=element.closest(".book-card");
      const id=Number(card?.querySelector('[data-action="add"]')?.dataset.id || card?.querySelector('[data-route="book"]')?.dataset.id || (route==="book"?selectedBook.id:0));
      if(id){
        const removing=wishlist.includes(id);
        try {
          if(localStorage.getItem("reading-nest-access-token")){
            const data=await fetchApiResource(removing?`/wishlist/items/${id}`:"/wishlist/items",{
              method:removing?"DELETE":"POST",
              authenticated:true,
              body:removing?undefined:{bookId:id}
            });
            wishlist=data.wishlist.books.map(book=>Number(book.id));
          } else {
            wishlist=removing?wishlist.filter(item=>item!==id):[...wishlist,id];
          }
          localStorage.setItem("reading-nest-wishlist",JSON.stringify(wishlist));
          render();
          toast(removing?"Removed from your wishlist.":"Added to your wishlist.");
        } catch(error) {
          console.error("Unable to update customer wishlist:",error);
          toastError(error.message||"Your wishlist could not be updated.");
        }
      }
    }
    if(action==="menu") document.getElementById("main-nav")?.classList.toggle("open");
    if(action==="search-toggle"){navigate("browse");setTimeout(()=>document.getElementById("book-search")?.focus(),0);}
    if(action==="clear-search"){shopSearch="";render();}
    if(action==="catalog-retry") loadCatalog();
    if(action==="portal-retry") loadCustomerPortalSection(route);
    if(action==="cart-retry") loadCustomerCart();
    if(action==="order-page"){
      customerOrderPage=Math.max(1,customerOrderPage+Number(element.dataset.change));
      loadCustomerOrderHistory();
    }
    if(action==="cancel-order"){
      const orderId=element.dataset.orderId;
      if(orderId&&window.confirm("Cancel this pending order?")){
        try {
          await fetchApiResource(`/orders/${orderId}/status`,{method:"PATCH",authenticated:true,body:{status:"cancelled"}});
          orderTracking=null;
          await loadCustomerOrderHistory();
          await loadCustomerDashboard();
          if(route==="customer-tracking")await loadCustomerOrderTracking();
          toast("Your order has been cancelled.");
        } catch(error) {
          console.error("Unable to cancel customer order:",error);
          toastError(error.message||"This order could not be cancelled.");
        }
      }
    }
    if(action==="edit-address"){
      customerAddressDraft=customerAddresses.find(address=>String(address.address_id)===element.dataset.addressId)||null;
      render();
    }
    if(action==="cancel-address-edit"){customerAddressDraft=null;render();}
    if(action==="default-address"){
      try {
        await fetchApiResource(`/addresses/${element.dataset.addressId}`,{method:"PATCH",authenticated:true,body:{isDefaultShipping:true,isDefaultBilling:true}});
        customerAddressDraft=null;
        await loadCustomerAddresses();
        toast("Default address updated.");
      } catch(error) {
        console.error("Unable to set default customer address:",error);
        toastError(error.message||"Default address could not be updated.");
      }
    }
    if(action==="remove-address"){
      if(window.confirm("Delete this saved address?")){
        try {
          await fetchApiResource(`/addresses/${element.dataset.addressId}`,{method:"DELETE",authenticated:true});
          customerAddressDraft=null;
          await loadCustomerAddresses();
          toast("Address removed.");
        } catch(error) {
          console.error("Unable to remove customer address:",error);
          toastError(error.message||"Address could not be removed.");
        }
      }
    }
    if(action==="admin-dashboard-refresh"||action==="admin-dashboard-retry") loadAdminDashboard();
    if(action==="admin-books-refresh") loadAdminBookData(true);
    if(action==="admin-categories-refresh") loadAdminCategories(true);
    if(action==="admin-settings-refresh") loadAdminSettings();
    if(action==="admin-orders-refresh") loadAdminOrders(adminOrdersPage);
    if(action==="admin-orders-search"){
      const input=root.querySelector("[data-admin-order-search]");
      loadAdminOrders(1,{search:String(input?.value||"").trim()});
    }
    if(action==="admin-orders-page")loadAdminOrders(adminOrdersPage+Number(element.dataset.change));
    if(action==="admin-order-details")loadAdminOrderDetail(element.dataset.id);
    if(action==="admin-order-detail-close"){
      adminOrderDetailRequestId++;
      adminOrderDetail=null;
      adminOrderDetailLoadingId=null;
      adminOrderDetailError="";
      render();
    }
    if(action==="admin-order-status"){
      const id=String(element.dataset.id||"");
      const nextStatus=String(element.dataset.status||"");
      const order=adminOrders.find(item=>String(item.orderId)===id);
      if(order&&nextStatus&&!adminOrderUpdatingId&&window.confirm(`Move order ${order.orderNumber} to ${statusLabel(nextStatus)}?`)){
        adminOrderUpdatingId=id;
        render();
        try {
          const data=await fetchAdminApiResource(`/admin/orders/${id}/status`,{
            method:"PATCH",
            body:{status:nextStatus}
          });
          if(String(adminOrderDetail?.orderId||"")===id||adminOrderDetailLoadingId===id){
            adminOrderDetailRequestId++;
            adminOrderDetailLoadingId=null;
            adminOrderDetailError="";
            adminOrderDetail=data.order;
          }
          await loadAdminOrders(adminOrdersPage);
          toast(`Order ${order.orderNumber} is now ${statusLabel(data.order.status)}.`);
        } catch(error) {
          console.error("Unable to update administrator order status:",error);
          if(!handleAdminSessionExpired(error))toastError(error.message||"Order status could not be updated.");
        } finally {
          adminOrderUpdatingId=null;
          if(route==="admin-orders")render();
        }
      }
    }
    if(action==="admin-customers-refresh")loadAdminCustomers(adminCustomersPage);
    if(action==="admin-customers-search"){
      const input=root.querySelector("[data-admin-customer-search]");
      loadAdminCustomers(1,{search:String(input?.value||"").trim()});
    }
    if(action==="admin-customers-page")loadAdminCustomers(adminCustomersPage+Number(element.dataset.change));
    if(action==="admin-customer-details")loadAdminCustomerDetail(element.dataset.id);
    if(action==="admin-customer-detail-close"){
      adminCustomerDetailRequestId++;
      adminCustomerDetail=null;
      adminCustomerDetailLoadingId=null;
      adminCustomerDetailError="";
      render();
    }
    if(action==="admin-reviews-refresh")loadAdminReviews(adminReviewsPage);
    if(action==="admin-reviews-search"){
      const input=root.querySelector("[data-admin-review-search]");
      loadAdminReviews(1,{search:String(input?.value||"").trim()});
    }
    if(action==="admin-reviews-page")loadAdminReviews(adminReviewsPage+Number(element.dataset.change));
    if(action==="admin-report-download"){
      const type=String(element.dataset.reportType||"");
      if(["sales","inventory","customers"].includes(type)&&!adminReportLoadingType){
        adminReportLoadingType=type;
        render();
        try {
          const query=new URLSearchParams({type});
          const data=await fetchAdminApiResource(`/admin/reports?${query}`);
          downloadReportCsv(data.report);
          toast("Report downloaded.");
        } catch(error) {
          console.error("Unable to download administrator report:",error);
          if(!handleAdminSessionExpired(error))toastError(error.message||"Report could not be generated.");
        } finally {
          adminReportLoadingType="";
          if(route==="admin-reports")render();
        }
      }
    }
    if(action==="admin-review-status"){
      const id=String(element.dataset.id||"");
      const status=String(element.dataset.status||"");
      const review=adminReviews.find(item=>String(item.reviewId)===id);
      if(review&&["approved","pending"].includes(status)&&!adminReviewUpdatingId&&!adminReviewDeletingId){
        adminReviewUpdatingId=id;
        render();
        try {
          const data=await fetchAdminApiResource(`/admin/reviews/${id}/status`,{
            method:"PATCH",
            body:{status}
          });
          await loadAdminReviews(adminReviewsPage);
          toast(data.message||"Review status updated.");
        } catch(error) {
          console.error("Unable to moderate administrator review:",error);
          if(!handleAdminSessionExpired(error))toastError(error.message||"Review status could not be updated.");
        } finally {
          adminReviewUpdatingId=null;
          if(route==="admin-reviews")render();
        }
      }
    }
    if(action==="admin-review-delete"){
      const id=String(element.dataset.id||"");
      const review=adminReviews.find(item=>String(item.reviewId)===id);
      if(review&&!adminReviewUpdatingId&&!adminReviewDeletingId&&window.confirm(`Permanently delete this review of "${review.bookTitle}"? This cannot be undone.`)){
        adminReviewDeletingId=id;
        render();
        try {
          const data=await fetchAdminApiResource(`/admin/reviews/${id}`,{method:"DELETE"});
          await loadAdminReviews(adminReviewsPage);
          toast(data.message||"Review deleted.");
        } catch(error) {
          console.error("Unable to delete administrator review:",error);
          if(!handleAdminSessionExpired(error))toastError(error.message||"Review could not be deleted.");
        } finally {
          adminReviewDeletingId=null;
          if(route==="admin-reviews")render();
        }
      }
    }
    if(action==="retry-order-payment"){
      const orderId=String(element.dataset.id||"");
      if(orderId){
        element.disabled=true;
        element.textContent="Opening secure checkout…";
        try {
          const data=await fetchApiResource(`/orders/${orderId}/payment`,{
            method:"POST",
            authenticated:true
          });
          if(!data.payment?.authorizationUrl)throw new Error("Paystack did not provide a checkout link.");
          window.location.assign(data.payment.authorizationUrl);
        } catch(error) {
          console.error("Unable to restart customer payment:",error);
          toastError(error.message||"Payment could not be restarted.");
          if(element.isConnected){
            element.disabled=false;
            element.textContent="Retry payment";
          }
        }
      }
    }
    if(action==="admin-add"){
      if(route==="admin-books"||route==="admin-inventory"){
        const category=adminBookCategories.find(item=>Boolean(item.is_active))||adminBookCategories[0];
        adminBookDraft={
          title:"",
          author:"",
          category_id:category?category.category_id:"",
          sku:"",
          isbn:"",
          price:"",
          stock_quantity:0,
          publisher:"",
          publication_date:"",
          page_count:"",
          cover_image_url:"",
          description:"",
          is_active:true
        };
        render();
      } else if(route==="admin-categories"){
        adminCategoryDraft={name:"",slug:"",description:"",is_active:true};
        render();
      }
    }
    if(action==="admin-category-cancel"){adminCategoryDraft=null;render();}
    if(action==="admin-category-edit"){
      const category=adminCategories.find(item=>String(item.category_id)===element.dataset.id);
      if(category){adminCategoryDraft={...category};render();}
    }
    if(action==="admin-category-delete"){
      const category=adminCategories.find(item=>String(item.category_id)===element.dataset.id);
      if(category&&window.confirm(`Delete the "${category.name}" category? Categories containing books cannot be deleted.`)){
        const id=String(category.category_id);
        adminCategoryDeletingId=id;
        render();
        try {
          const data=await fetchAdminApiResource(`/categories/${id}`,{method:"DELETE"});
          if(String(adminCategoryDraft?.category_id||"")===id)adminCategoryDraft=null;
          await Promise.all([loadAdminCategories(true),loadCatalog()]);
          toast(data.message||"Category deleted.");
        } catch(error) {
          console.error("Unable to delete administrator category:",error);
          if(!handleAdminSessionExpired(error))toastError(error.message||"Category could not be deleted.");
        } finally {
          adminCategoryDeletingId=null;
          if(route==="admin-categories")render();
        }
      }
    }
    if(action==="admin-book-cancel"){adminBookDraft=null;render();}
    if(action==="admin-book-edit"){
      const book=adminBooks.find(item=>String(item.book_id)===element.dataset.id);
      if(book){adminBookDraft={...book};render();}
    }
    if(action==="admin-book-delete"){
      const book=adminBooks.find(item=>String(item.book_id)===element.dataset.id);
      if(book&&window.confirm(`Delete "${book.title}" from the catalogue?`)){
        const id=String(book.book_id);
        adminBookDeletingId=id;
        render();
        let archived=false;
        try {
          try {
            await fetchAdminApiResource(`/books/${id}`,{method:"DELETE"});
          } catch(error) {
            if(error.status!==409||!window.confirm("This book is linked to orders or reviews. Archive it from the storefront instead?"))throw error;
            await fetchAdminApiResource(`/books/${id}`,{method:"PATCH",body:{is_active:false}});
            archived=true;
          }
          if(String(adminBookDraft?.book_id||"")===id)adminBookDraft=null;
          await Promise.all([loadAdminBookData(true),loadCatalog()]);
          toast(archived?"Book archived from the storefront.":"Book deleted.");
        } catch(error) {
          console.error("Unable to delete administrator book:",error);
          if(!handleAdminSessionExpired(error))toastError(error.message||"This book could not be deleted.");
        } finally {
          adminBookDeletingId=null;
          if(route==="admin-books"||route==="admin-inventory")render();
        }
      }
    }
    if(action==="admin-stock-save"){
      const id=String(element.dataset.id||"");
      const input=element.closest("tr")?.querySelector(`[data-stock-value="${id}"]`);
      if(!input)return;
      const stockQuantity=input.valueAsNumber;
      if(!Number.isSafeInteger(stockQuantity)||stockQuantity<0||stockQuantity>2147483647){
        input.setCustomValidity("Enter a non-negative whole-number stock quantity.");
        input.reportValidity();
        return;
      }
      input.setCustomValidity("");
      adminStockSavingId=id;
      render();
      try {
        await fetchAdminApiResource(`/books/${id}`,{method:"PATCH",body:{stock_quantity:stockQuantity}});
        await Promise.all([loadAdminBookData(true),loadCatalog()]);
        toast("Book stock updated.");
      } catch(error) {
        console.error("Unable to update administrator book stock:",error);
        if(!handleAdminSessionExpired(error))toastError(error.message||"Stock could not be updated.");
      } finally {
        adminStockSavingId=null;
        if(route==="admin-books"||route==="admin-inventory")render();
      }
    }
    if(action==="customer-logout"){
      const token=localStorage.getItem("reading-nest-access-token");
      let logoutMessage="You have been logged out.";
      try {
        if(token) await fetchApiResource("/customers/logout",{method:"POST",authenticated:true});
      } catch(error) {
        console.error("Unable to revoke the customer session:",error);
        logoutMessage="Signed out on this device, but the server session could not be revoked.";
      } finally {
        localStorage.removeItem("reading-nest-access-token");
        localStorage.removeItem("reading-nest-customer-session");
        localStorage.removeItem("reading-nest-customer");
        localStorage.removeItem("reading-nest-wishlist");
        customerProfile={name:"",email:""};
        customerDashboard=null;
        customerOrders=[];
        customerOrdersPagination=null;
        customerAddresses=[];
        customerAddressDraft=null;
        customerNotifications=[];
        customerPreferences={orderUpdates:true,bookshopLetters:false,personalizedPicks:true};
        customerCart=null;
        wishlist=[];
        selectedOrderId=null;
        orderTracking=null;
        portalLoading={};
        portalErrors={};
        customerReviews=[];
        customerReviewsLoaded=false;
        navigate("home");
        toast(logoutMessage, logoutMessage.startsWith("Signed out on this device") ? "warning" : "success");
      }
    }
    if(action==="review-login"){reviewLoginBookId=selectedBook?.id||null;navigate("login");}
    if(action==="edit-customer-review")navigate("book",{bookId:Number(element.dataset.bookId)});
    if(action==="reload-reviews")loadCustomerReviews();
    if(action==="delete-review"){
      const reviewId=element.dataset.reviewId;
      if(reviewId&&window.confirm("Delete this review? This cannot be undone.")){
        try {
          await fetchApiResource(`/reviews/${reviewId}`,{method:"DELETE",authenticated:true});
          await loadCustomerReviews();
          if(route==="book"&&selectedBook)await loadBookReviews(selectedBook.id);
          toast("Your review has been deleted.");
        } catch(error) {
          console.error("Unable to delete customer review:",error);
          toastError(error.message||"Your review could not be deleted.");
        }
      }
    }
    if(action==="remove-profile-photo"){
      const updatedProfile={...customerProfile};
      delete updatedProfile.photo;
      try {
        localStorage.setItem("reading-nest-customer",JSON.stringify(updatedProfile));
        customerProfile=updatedProfile;
        render();
        toast("Your profile photo has been removed.");
      } catch(error) {
        console.error("Unable to remove the customer profile photo.",error);
        toastError("We couldn't update your profile. Please try again.");
      }
    }
  }));
  root.querySelectorAll('input[name="category"]').forEach(input=>input.addEventListener("change",()=>{shopCategory=input.value;render();}));
  const search=document.getElementById("book-search");
  if(search) search.addEventListener("input",()=>{shopSearch=search.value;const cursor=search.selectionStart;const view=window.scrollY;render();const next=document.getElementById("book-search");next?.focus();next?.setSelectionRange(cursor,cursor);window.scrollTo(0,view);});
  const sort=document.getElementById("sort-books");
  if(sort) sort.addEventListener("change",()=>{sortOrder=sort.value;render();});
  const orderStatus=document.getElementById("customer-order-status");
  if(orderStatus) orderStatus.addEventListener("change",()=>{
    customerOrderStatus=orderStatus.value;
    customerOrderPage=1;
    loadCustomerOrderHistory();
  });
  const adminSearch=root.querySelector("[data-admin-search]");
  if(adminSearch) adminSearch.addEventListener("input",()=>root.querySelectorAll("[data-admin-row]").forEach(row=>row.hidden=!row.textContent.toLowerCase().includes(adminSearch.value.toLowerCase())));
  const adminOrderSearch=root.querySelector("[data-admin-order-search]");
  if(adminOrderSearch)adminOrderSearch.addEventListener("keydown",event=>{
    if(event.key==="Enter"){
      event.preventDefault();
      loadAdminOrders(1,{search:adminOrderSearch.value.trim()});
    }
  });
  const adminOrderStatusFilter=root.querySelector("[data-admin-order-status-filter]");
  if(adminOrderStatusFilter)adminOrderStatusFilter.addEventListener("change",()=>loadAdminOrders(1,{status:adminOrderStatusFilter.value}));
  const adminCustomerSearch=root.querySelector("[data-admin-customer-search]");
  if(adminCustomerSearch)adminCustomerSearch.addEventListener("keydown",event=>{
    if(event.key==="Enter"){
      event.preventDefault();
      loadAdminCustomers(1,{search:adminCustomerSearch.value.trim()});
    }
  });
  const adminReviewSearch=root.querySelector("[data-admin-review-search]");
  if(adminReviewSearch)adminReviewSearch.addEventListener("keydown",event=>{
    if(event.key==="Enter"){
      event.preventDefault();
      loadAdminReviews(1,{search:adminReviewSearch.value.trim()});
    }
  });
  const adminReviewStatusFilter=root.querySelector("[data-admin-review-status-filter]");
  if(adminReviewStatusFilter)adminReviewStatusFilter.addEventListener("change",()=>loadAdminReviews(1,{status:adminReviewStatusFilter.value}));
  const adminBookForm=root.querySelector('[data-form="admin-book"]');
  if(adminBookForm){
    adminBookForm.addEventListener("input",()=>syncAdminBookDraft(adminBookForm));
    adminBookForm.addEventListener("change",()=>syncAdminBookDraft(adminBookForm));
  }
  const adminCategoryForm=root.querySelector('[data-form="admin-category"]');
  if(adminCategoryForm){
    adminCategoryForm.addEventListener("input",()=>syncAdminCategoryDraft(adminCategoryForm));
    adminCategoryForm.addEventListener("change",()=>syncAdminCategoryDraft(adminCategoryForm));
  }
  root.querySelectorAll("[data-profile-photo]").forEach(input=>input.addEventListener("change",()=>{
    const file=input.files && input.files[0];
    input.value="";
    if(file) saveCustomerPhoto(file);
  }));
  root.querySelectorAll('input[name="birthday"]').forEach(input=>input.addEventListener("input",()=>{
    input.setCustomValidity(input.value && !isAtLeast18(input.value) ? "You must be at least 18 years old." : "");
  }));
  root.querySelectorAll("[data-form]").forEach(form=>form.addEventListener("submit",async event=>{
    event.preventDefault();
    const submitButton=form.querySelector('button[type="submit"],button:not([type]),input[type="submit"]');
    const submitWasDisabled=Boolean(submitButton?.disabled);
    const formStatus=document.createElement("p");
    const loadingMessages={
      newsletter:"Adding you to the list…",
      contact:"Sending your message…",
      auth:route==="register"?"Creating your account…":"Signing you in…",
      "customer-profile":"Saving your profile…",
      "book-review":"Submitting your review…",
      "customer-address":"Saving your address…",
      "customer-settings":"Saving your preferences…",
      "customer-password":"Updating your password…",
      "admin-book":"Saving this book…",
      "admin-category":"Saving this category…",
      "admin-settings":"Saving store settings…",
      "admin-auth":"Signing in to the dashboard…",
      checkout:"Preparing secure checkout…"
    };
    formStatus.className="form-submit-status";
    formStatus.setAttribute("role","status");
    formStatus.setAttribute("aria-live","polite");
    formStatus.textContent=loadingMessages[form.dataset.form]||"Saving your changes…";
    form.setAttribute("aria-busy","true");
    form.append(formStatus);
    if(submitButton){
      submitButton.disabled=true;
      submitButton.setAttribute("aria-busy","true");
    }
    try {
    if(form.dataset.form==="newsletter"){
      const formData=new FormData(form);
      const button=submitButton;
      if(button){button.disabled=true;button.textContent="Saving…";}
      try {
        const data=await fetchApiResource("/site/newsletter",{
          method:"POST",
          body:{email:String(formData.get("email")||"")}
        });
        form.reset();
        toast(data.message||"You're subscribed to Letters from the Nest.");
      } catch(error) {
        console.error("Unable to subscribe to the newsletter:",error);
        toastError(error.message||"Your subscription could not be saved.");
      } finally {
        if(button){button.disabled=false;button.textContent="Count me in";}
      }
    }
    if(form.dataset.form==="contact"){
      const formData=new FormData(form);
      const button=submitButton;
      if(button){button.disabled=true;button.textContent="Sending…";}
      try {
        const data=await fetchApiResource("/site/contact",{
          method:"POST",
          body:{
            name:String(formData.get("name")||""),
            email:String(formData.get("email")||""),
            topic:String(formData.get("topic")||""),
            message:String(formData.get("message")||"")
          }
        });
        form.reset();
        toast(data.message||"Your message has been received.");
      } catch(error) {
        console.error("Unable to send contact message:",error);
        toastError(error.message||"Your message could not be sent.");
      } finally {
        if(button){button.disabled=false;button.innerHTML=`Send your message ${icon("arrow")}`;}
      }
    }
    if(form.dataset.form==="auth") {
      if(!validateAdultForm(form)) return;
      const formData=new FormData(form);
      const email=String(formData.get("email"));
      const password=String(formData.get("password"));
      const name=String(formData.get("name")||"");
      try {
        if(route==="register") {
          await fetchApiResource("/customers/register",{
            method:"POST",
            body:{name,email,password}
          });
        }
        const data=await fetchApiResource("/customers/login",{
          method:"POST",
          body:{email,password}
        });
        customerProfile={
          name:data.customer.name,
          email:data.customer.email,
          birthday:String(formData.get("birthday")||customerProfile.birthday||"")
        };
        localStorage.setItem("reading-nest-customer",JSON.stringify(customerProfile));
        localStorage.setItem("reading-nest-access-token",data.accessToken);
        localStorage.setItem("reading-nest-customer-session","active");
        const hasUnmovedCartItems=await moveGuestCartToAccount();
        let newsletterError=false;
        if(route==="register"&&formData.has("bookshopLetters")){
          try {
            await fetchApiResource("/site/newsletter",{
              method:"POST",
              body:{email:data.customer.email}
            });
          } catch(error) {
            newsletterError=true;
            console.error("Customer registered, but newsletter signup failed:",error);
          }
        }
        customerReviews=[];
        customerReviewsLoaded=false;
        const returnBookId=reviewLoginBookId;
        reviewLoginBookId=null;
        const returnRoute=pendingCustomerRoute;
        pendingCustomerRoute=null;
        navigate(returnBookId?"book":returnRoute||"customer-dashboard",returnBookId?{bookId:returnBookId}:{});
        toast("Welcome to your reading corner.");
        if(newsletterError)toastWarning("Your account is ready, but your newsletter subscription could not be saved.");
        if(hasUnmovedCartItems)toastWarning("Some guest cart items couldn't be saved. They remain on this device.");
      } catch(error) {
        console.error("Unable to sign in customer:",error);
        toastError(error.message||"Unable to sign in. Please try again.");
      }
    }
    if(form.dataset.form==="customer-profile"){
      const formData=new FormData(form);
      try {
        const data=await fetchApiResource("/customers/profile",{
          method:"PATCH",
          authenticated:true,
          body:{
            name:String(formData.get("name")),
            email:String(formData.get("email")),
            phone:String(formData.get("phone")||"")
          }
        });
        saveCustomerProfile(data.profile);
        localStorage.setItem("reading-nest-customer",JSON.stringify(customerProfile));
        render();
        toast("Your profile has been updated.");
      } catch(error) {
        console.error("Unable to update customer profile:",error);
        toastError(error.message||"Your profile could not be updated.");
      }
    }
    if(form.dataset.form==="book-review"){
      const formData=new FormData(form);
      const reviewId=form.dataset.reviewId;
      const body={
        rating:Number(formData.get("rating")),
        title:String(formData.get("title")||""),
        reviewText:String(formData.get("reviewText")||"")
      };
      if(!reviewId)body.bookId=selectedBook.id;
      try {
        const data=await fetchApiResource(reviewId?`/reviews/${reviewId}`:"/reviews",{
          method:reviewId?"PATCH":"POST",
          authenticated:true,
          body
        });
        await Promise.all([
          loadCustomerReviews(),
          loadBookReviews(selectedBook.id)
        ]);
        toast(data.message||(reviewId?"Your review has been updated and submitted for moderation.":"Your review has been submitted for moderation."));
      } catch(error) {
        console.error("Unable to save customer review:",error);
        toastError(error.message||"Your review could not be saved.");
      }
    }
    if(form.dataset.form==="customer-address"){
      const formData=new FormData(form);
      const body={
        label:String(formData.get("label")||""),
        recipientName:String(formData.get("recipientName")||""),
        phone:String(formData.get("phone")||""),
        addressLine1:String(formData.get("addressLine1")||""),
        addressLine2:String(formData.get("addressLine2")||""),
        city:String(formData.get("city")||""),
        stateOrRegion:String(formData.get("stateOrRegion")||""),
        postalCode:String(formData.get("postalCode")||""),
        country:String(formData.get("country")||""),
        isDefaultShipping:formData.has("isDefaultShipping"),
        isDefaultBilling:formData.has("isDefaultBilling")
      };
      try {
        await fetchApiResource(form.dataset.addressId?`/addresses/${form.dataset.addressId}`:"/addresses",{
          method:form.dataset.addressId?"PATCH":"POST",
          authenticated:true,
          body
        });
        customerAddressDraft=null;
        await loadCustomerAddresses();
        toast(form.dataset.addressId?"Address updated.":"Your address has been saved.");
      } catch(error) {
        console.error("Unable to save customer address:",error);
        toastError(error.message||"Your address could not be saved.");
      }
    }
    if(form.dataset.form==="customer-settings"){
      const formData=new FormData(form);
      const preferences={
        orderUpdates:formData.has("orderUpdates"),
        bookshopLetters:formData.has("bookshopLetters"),
        personalizedPicks:formData.has("personalizedPicks")
      };
      try {
        const data=await fetchApiResource("/customers/preferences",{method:"PUT",authenticated:true,body:preferences});
        customerPreferences=data.preferences;
        render();
        toast("Your preferences have been saved.");
      } catch(error) {
        console.error("Unable to save customer preferences:",error);
        toastError(error.message||"Your preferences could not be saved.");
      }
    }
    if(form.dataset.form==="customer-password"){
      const formData=new FormData(form);
      const currentPassword=String(formData.get("currentPassword")||"");
      const newPassword=String(formData.get("newPassword")||"");
      const confirmPassword=String(formData.get("confirmPassword")||"");
      if(newPassword!==confirmPassword){
        toastError("Your new passwords do not match.");
        form.elements.confirmPassword.focus();
        return;
      }
      try {
        await fetchApiResource("/customers/change-password",{
          method:"POST",
          authenticated:true,
          body:{currentPassword,newPassword}
        });
        form.reset();
        toast("Your password has been changed.");
      } catch(error) {
        console.error("Unable to change customer password:",error);
        toastError(error.message||"Your password could not be changed.");
      }
    }
    if(form.dataset.form==="admin-book"){
      syncAdminBookDraft(form);
      const formData=new FormData(form);
      const bookId=String(form.dataset.bookId||"");
      const body={
        category_id:Number(formData.get("category_id")),
        sku:String(formData.get("sku")||""),
        isbn:String(formData.get("isbn")||""),
        title:String(formData.get("title")||""),
        author:String(formData.get("author")||""),
        description:String(formData.get("description")||""),
        publisher:String(formData.get("publisher")||""),
        publication_date:String(formData.get("publication_date")||"")||null,
        page_count:String(formData.get("page_count")||"")?Number(formData.get("page_count")):null,
        price:Number(formData.get("price")),
        currency:String(formData.get("currency")||"NGN"),
        stock_quantity:Number(formData.get("stock_quantity")),
        cover_image_url:String(formData.get("cover_image_url")||""),
        is_active:formData.has("is_active")
      };
      adminBookFormSaving=true;
      const submitButton=form.querySelector('button[type="submit"]');
      if(submitButton){submitButton.disabled=true;submitButton.textContent="Saving…";}
      try {
        await fetchAdminApiResource(bookId?`/books/${bookId}`:"/books",{
          method:bookId?"PUT":"POST",
          body
        });
        adminBookDraft=null;
        await Promise.all([loadAdminBookData(true),loadCatalog()]);
        toast(bookId?"Book details saved.":"Book added to the catalogue.");
      } catch(error) {
        console.error("Unable to save administrator book:",error);
        if(!handleAdminSessionExpired(error))toastError(error.message||"This book could not be saved.");
      } finally {
        adminBookFormSaving=false;
        if(form.isConnected&&submitButton){
          submitButton.disabled=!adminBookCategories.length;
          submitButton.textContent=bookId?"Save changes":"Add book";
        }
      }
    }
    if(form.dataset.form==="admin-category"){
      syncAdminCategoryDraft(form);
      const formData=new FormData(form);
      const categoryId=String(form.dataset.categoryId||"");
      const body={
        name:String(formData.get("name")||""),
        description:String(formData.get("description")||""),
        is_active:formData.has("is_active")
      };
      const slug=String(formData.get("slug")||"").trim();
      if(slug)body.slug=slug;
      adminCategoryFormSaving=true;
      render();
      try {
        const data=await fetchAdminApiResource(categoryId?`/categories/${categoryId}`:"/categories",{
          method:categoryId?"PATCH":"POST",
          body
        });
        adminCategoryDraft=null;
        await Promise.all([loadAdminCategories(true),loadCatalog()]);
        toast(data.message|| (categoryId?"Category updated.":"Category created."));
      } catch(error) {
        console.error("Unable to save administrator category:",error);
        if(!handleAdminSessionExpired(error))toastError(error.message||"This category could not be saved.");
      } finally {
        adminCategoryFormSaving=false;
        if(route==="admin-categories")render();
      }
    }
    if(form.dataset.form==="admin-settings"){
      const formData=new FormData(form);
      const settings={
        storeName:String(formData.get("storeName")||"").trim(),
        supportEmail:String(formData.get("supportEmail")||"").trim(),
        freeShippingThreshold:Number(formData.get("freeShippingThreshold")),
        shippingFee:Number(formData.get("shippingFee"))
      };
      if(
        !Number.isSafeInteger(settings.freeShippingThreshold)
        || !Number.isSafeInteger(settings.shippingFee)
        || settings.freeShippingThreshold<0
        || settings.shippingFee<0
      ){
        toastError("Enter whole Naira amounts for the shipping settings.");
        return;
      }
      adminSettingsSaving=true;
      render();
      try {
        const data=await fetchAdminApiResource("/admin/settings",{
          method:"PATCH",
          body:settings
        });
        adminSettings=data.settings;
        await loadStoreSettings();
        toast(data.message||"Store settings saved.");
      } catch(error) {
        console.error("Unable to save administrator settings:",error);
        if(!handleAdminSessionExpired(error))toastError(error.message||"Store settings could not be saved.");
      } finally {
        adminSettingsSaving=false;
        if(route==="admin-settings")render();
      }
    }
    if(form.dataset.form==="admin-auth") {
      const formData=new FormData(form);
      try {
        const data=await fetchApiResource("/admin/auth/login",{
          method:"POST",
          body:{
            email:String(formData.get("email")||""),
            password:String(formData.get("password")||"")
          }
        });
        localStorage.setItem(ADMIN_TOKEN_KEY,data.accessToken);
        adminIdentity=data.admin;
        adminSessionVerified=true;
        resetAdminDashboard();
        resetAdminOrders();
        resetAdminCustomers();
        resetAdminReviews();
        resetAdminCategories();
        resetAdminBookData();
        const destination=pendingAdminRoute||"admin";
        pendingAdminRoute=null;
        navigate(destination);
        toast("Welcome to the shop dashboard.");
      } catch(error) {
        console.error("Unable to sign in administrator:",error);
        toastError(error.message||"Unable to sign in. Please check your credentials and try again.");
      }
    }
    if(form.dataset.form==="checkout") {
      const formData=new FormData(form);
      const delivery={
        recipientName:String(formData.get("recipientName")||""),
        phone:String(formData.get("phone")||""),
        addressLine1:String(formData.get("addressLine1")||""),
        addressLine2:String(formData.get("addressLine2")||""),
        city:String(formData.get("city")||""),
        stateOrRegion:String(formData.get("stateOrRegion")||""),
        postalCode:String(formData.get("postalCode")||""),
        country:String(formData.get("country")||"")
      };
      try {
        const data=await fetchApiResource("/orders",{
          method:"POST",
          authenticated:true,
          body:delivery
        });
        if(!data.payment?.authorizationUrl)throw new Error("Paystack did not provide a checkout link.");
        window.location.assign(data.payment.authorizationUrl);
      } catch(error) {
        console.error("Unable to place customer order:",error);
        toastError(error.message||"Your order could not be placed.");
      }
    }
    } finally {
      form.removeAttribute("aria-busy");
      formStatus.remove();
      if(submitButton?.isConnected){
        submitButton.removeAttribute("aria-busy");
        submitButton.disabled=submitWasDisabled;
      }
    }
  }));
}
const syncRouteFromLocation=()=>{
  if(window.location.href===lastRouteLocation)return;
  lastRouteLocation=window.location.href;
  const hash=window.location.hash.replace("#","");
  const [next,id,orderId]=hash.split("/");
  if(next==="checkout"&&!localStorage.getItem("reading-nest-access-token")){
    pendingCustomerRoute="checkout";
    navigate("login");
    toastInfo("Please sign in before checkout.");
    return;
  }
  if(next.startsWith("admin")&&next!=="admin-login"){
    if(!localStorage.getItem(ADMIN_TOKEN_KEY)){
      pendingAdminRoute=next;
      navigate("admin-login");
      toastInfo("Please sign in as an administrator.");
      return;
    }
    if(!adminSessionVerified){
      pendingAdminRoute=next;
      navigate("admin-login");
      if(!adminSessionChecking)verifyAdminSession();
      return;
    }
  }
  route=next||"home";
  paymentResultStatus=route==="payment-result"&&["success","failed"].includes(id)?id:"";
  pendingBookId=route==="book"&&id?Number(id):null;
  selectedOrderId=route==="customer-tracking"&&id?Number(id):route==="payment-result"&&Number.isSafeInteger(Number(orderId))?Number(orderId):null;
  if(route==="book")selectedBook=pendingBookId?books.find(book=>book.id===pendingBookId)||null:books[0]||null;
  render();
  if(route==="book"&&selectedBook){
    loadBookReviews(selectedBook.id);
    if(localStorage.getItem("reading-nest-access-token"))loadCustomerReviews();
  }
  if(route==="admin")loadAdminDashboard();
  if(route==="admin-orders")loadAdminOrders(1);
  if(route==="admin-customers")loadAdminCustomers(1);
  if(route==="admin-reviews")loadAdminReviews(1);
  if(route==="admin-categories")loadAdminCategories();
  if(route==="admin-settings")loadAdminSettings();
  if(route==="admin-books"||route==="admin-inventory")loadAdminBookData();
  if(route.startsWith("customer-"))loadCustomerPortalSection(route);
  if((route==="cart"||route==="checkout")&&localStorage.getItem("reading-nest-access-token"))loadCustomerCart();
};
window.addEventListener("popstate",syncRouteFromLocation);
window.addEventListener("hashchange",syncRouteFromLocation);
const firstHash=window.location.hash.replace("#","");
let startupAdminRoute=null;
if(firstHash){
  const [first,id,orderId]=firstHash.split("/");
  route=first;
  paymentResultStatus=first==="payment-result"&&["success","failed"].includes(id)?id:"";
  if(first==="book"&&id)pendingBookId=Number(id);
  if(first==="customer-tracking"&&id)selectedOrderId=Number(id);
  if(first==="payment-result"&&Number.isSafeInteger(Number(orderId)))selectedOrderId=Number(orderId);
}
if(route==="checkout"&&!localStorage.getItem("reading-nest-access-token")){
  pendingCustomerRoute="checkout";
  route="login";
  window.history.replaceState({route},"","#login");
  lastRouteLocation=window.location.href;
}
if(route.startsWith("admin")&&route!=="admin-login"){
  startupAdminRoute=route;
  pendingAdminRoute=route;
  route="admin-login";
  window.history.replaceState({route},"","#admin-login");
  lastRouteLocation=window.location.href;
}
render();
if(startupAdminRoute&&localStorage.getItem(ADMIN_TOKEN_KEY))verifyAdminSession();
if(route.startsWith("customer-"))loadCustomerPortalSection(route);
if((route==="cart"||route==="checkout")&&localStorage.getItem("reading-nest-access-token"))loadCustomerCart();
loadCatalog();
loadStoreSettings();
