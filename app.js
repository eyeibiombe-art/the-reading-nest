const books = [
  { id: 1, title: "The Creative Act", author: "Rick Rubin", category: "Creativity", price: 28000, rating: "4.9", isbn: "9780593652886", badge: "Bestseller", description: "A generous course of study on creativity, a way of being in the world that leaves us open to the beautiful connection between all things.", pages: 432, year: 2023 },
  { id: 2, title: "Braiding Sweetgrass", author: "Robin Wall Kimmerer", category: "Nature", price: 18000, rating: "4.9", isbn: "9781571313560", badge: "Reader favorite", description: "Drawing on her life as an Indigenous scientist, Kimmerer shows how other living beings offer us gifts and lessons, even if we've forgotten how to hear their voices.", pages: 408, year: 2013 },
  { id: 3, title: "The Midnight Library", author: "Matt Haig", category: "Fiction", price: 17000, rating: "4.7", isbn: "9780525559474", badge: "Staff pick", description: "Between life and death there is a library, and within that library, the shelves go on forever. Every book offers a chance to try another life you could have lived.", pages: 304, year: 2020 },
  { id: 4, title: "Crying in H Mart", author: "Michelle Zauner", category: "Memoir", price: 18000, rating: "4.8", isbn: "9780525657743", badge: "Bestseller", description: "A powerful memoir about growing up Korean American, losing her mother, and forging her own identity through food, family, and music.", pages: 256, year: 2021 },
  { id: 5, title: "A Gentleman in Moscow", author: "Amor Towles", category: "Fiction", price: 19000, rating: "4.8", isbn: "9780143110439", badge: "Beloved classic", description: "In 1922, Count Alexander Rostov is sentenced to house arrest in the Metropol, a grand hotel across from the Kremlin. His confined world becomes a story of rich, unexpected discovery.", pages: 512, year: 2016 },
  { id: 6, title: "The Book of Delights", author: "Ross Gay", category: "Poetry", price: 16000, rating: "4.7", isbn: "9781616207922", badge: "A little joy", description: "In these daily essays, Ross Gay explores the beauty of the ordinary and the small, profound delights tucked into everyday life.", pages: 288, year: 2019 },
  { id: 7, title: "Pachinko", author: "Min Jin Lee", category: "Fiction", price: 18000, rating: "4.8", isbn: "9781455563937", badge: "Book club pick", description: "A sweeping saga of four generations of a Korean family who, after a forbidden love, are exiled to Japan and caught in history's crosscurrents.", pages: 512, year: 2017 },
  { id: 8, title: "On Earth We're Briefly Gorgeous", author: "Ocean Vuong", category: "Poetry", price: 17000, rating: "4.6", isbn: "9780525562047", badge: "Award winner", description: "A letter from a son to a mother who cannot read, this luminous novel traces a family's history and the power of telling our stories.", pages: 256, year: 2019 },
  { id: 9, title: "The Art of Noticing", author: "Rob Walker", category: "Creativity", price: 22000, rating: "4.5", isbn: "9780525538333", badge: "", description: "A playful guide to reclaiming your attention and reconnecting with the world around you through simple, thoughtful exercises.", pages: 288, year: 2019 },
  { id: 10, title: "Gathering Moss", author: "Robin Wall Kimmerer", category: "Nature", price: 17000, rating: "4.8", isbn: "9780870714993", badge: "", description: "A natural and cultural history of mosses, a small wonder of the natural world, told through the lens of science and Indigenous knowledge.", pages: 168, year: 2003 },
  { id: 11, title: "Educated", author: "Tara Westover", category: "Memoir", price: 18000, rating: "4.8", isbn: "9780399590504", badge: "", description: "Born to survivalists in the mountains of Idaho, Tara Westover was seventeen the first time she set foot in a classroom. Her journey is a testament to the power of education.", pages: 352, year: 2018 },
  { id: 12, title: "Devotions", author: "Mary Oliver", category: "Poetry", price: 21000, rating: "4.9", isbn: "9780399563249", badge: "Poetry pick", description: "A sweeping collection of poems selected by the author herself, celebrating the natural world and the quiet attentiveness of a life well lived.", pages: 480, year: 2017 }
];
const categories = [
  { name: "Fiction", count: 124, image: "https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=700&q=85" },
  { name: "Nature", count: 68, image: "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=700&q=85" },
  { name: "Memoir", count: 52, image: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=700&q=85" },
  { name: "Poetry", count: 37, image: "https://images.unsplash.com/photo-1474932430478-367dbb6832c1?auto=format&fit=crop&w=700&q=85" }
];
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
const cover = (book) => `https://covers.openlibrary.org/b/isbn/${book.isbn}-L.jpg`;
const formatNaira = (amount) => `₦${Math.round(amount).toLocaleString("en-NG")}`;
const shippingThreshold = 60000;
const shippingFee = 5950;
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
const initialCart = () => {
  try { return JSON.parse(localStorage.getItem("reading-nest-cart") || "{}"); }
  catch { return {}; }
};
let cart = initialCart();
const loadSaved = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key) || "null") || fallback; }
  catch { return fallback; }
};
let wishlist = loadSaved("reading-nest-wishlist", []);
let customerProfile = loadSaved("reading-nest-customer", { name: "Avery Morgan", email: "avery@example.com" });
let customerAddresses = loadSaved("reading-nest-addresses", [
  { name: "Avery Morgan", label: "Home", address: "18 Maple Avenue", city: "Lagos", postal: "101001" }
]);
let customerReviews = loadSaved("reading-nest-reviews", []);
let route = document.body.dataset.page || "home";
let selectedBook = books[0];
let quantity = 1;
let shopCategory = "";
let shopSearch = "";
let sortOrder = "featured";
let toastTimer;
const root = document.getElementById("app");
const toast = (message) => {
  const el = document.getElementById("toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
};
const saveCart = () => localStorage.setItem("reading-nest-cart", JSON.stringify(cart));
const cartCount = () => Object.values(cart).reduce((total, count) => total + count, 0);
const cartSubtotal = () => Object.entries(cart).reduce((total, [id, count]) => total + (books.find(book => book.id === Number(id))?.price || 0) * count, 0);
const navigate = (next, options = {}) => {
  route = next;
  if (options.bookId) selectedBook = books.find(book => book.id === Number(options.bookId)) || books[0];
  if (options.category !== undefined) shopCategory = options.category;
  if (next === "browse" && options.category === undefined) shopCategory = "";
  window.history.pushState({ route, bookId: selectedBook.id }, "", `#${next}${next === "book" ? `/${selectedBook.id}` : ""}`);
  window.scrollTo(0, 0);
  render();
};
const header = () => `
  <div class="topline">A little something for your next chapter · Complimentary shipping over ${formatNaira(shippingThreshold)}</div>
  <header class="site-header">
    <div class="header-inner">
      <a class="brand" href="#home" data-route="home"><span class="brand-mark">${icon("book")}</span><span class="brand-name">The Reading Nest<small>Books for the curious</small></span></a>
      <nav class="main-nav" id="main-nav">
        <a href="#home" data-route="home" class="${route === "home" ? "active" : ""}">Home</a>
        <a href="#browse" data-route="browse" class="${route === "browse" || route === "book" ? "active" : ""}">Browse books</a>
        <a href="#categories" data-route="categories" class="${route === "categories" ? "active" : ""}">Categories</a>
        <a href="#about" data-route="about" class="${route === "about" ? "active" : ""}">Our story</a>
        <a href="#contact" data-route="contact" class="${route === "contact" ? "active" : ""}">Contact</a>
      </nav>
      <div class="header-actions">
        <button class="icon-button" aria-label="Search books" data-action="search-toggle">${icon("search")}</button>
        <button class="icon-button" aria-label="Your account" data-route="${localStorage.getItem("reading-nest-customer-session")==="active"?"customer-dashboard":"login"}">${icon("users")}</button>
        <button class="icon-button" aria-label="Shopping bag" data-route="cart">${icon("cart")}<span class="cart-count">${cartCount()}</span></button>
        <button class="icon-button mobile-menu" aria-label="Toggle navigation" data-action="menu">${icon("menu")}</button>
      </div>
    </div>
  </header>`;
const footer = () => `
  <footer class="site-footer"><div class="container">
    <div class="footer-grid">
      <div class="footer-brand"><a class="brand" href="#home" data-route="home"><span class="brand-mark">${icon("book")}</span><span class="brand-name">The Reading Nest<small>Books for the curious</small></span></a><p>A little bookshop for big feelings, curious minds, and slow Sunday mornings.</p></div>
      <div class="footer-col"><h4>Explore</h4><a href="#browse" data-route="browse">All books</a><a href="#categories" data-route="categories">Browse by category</a><a href="#browse" data-route="browse">Bestsellers</a></div>
      <div class="footer-col"><h4>Our world</h4><a href="#about" data-route="about">Our story</a><a href="#contact" data-route="contact">Get in touch</a><a href="#admin-login" data-route="admin-login">Bookshop admin</a></div>
      <div class="footer-col"><h4>Say hello</h4><a href="mailto:hello@thereadingnest.com">hello@thereadingnest.com</a><a>Portland, Oregon</a><a>Mon–Sat · 9am–6pm</a></div>
    </div>
    <div class="footer-bottom"><span>© 2026 The Reading Nest. Made for the love of reading.</span><span>Thoughtful books. Thoughtful living.</span></div>
  </div></footer>`;
const bookCard = (book) => `
  <article class="book-card">
    <div class="book-cover-wrap">
      <a href="#book/${book.id}" data-route="book" data-id="${book.id}"><img class="book-cover" src="${cover(book)}" alt="Cover of ${book.title}" loading="lazy" onerror="this.src='https://books.google.com/books/content?id=V5r6DwAAQBAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api';this.onerror=null"></a>
      ${book.badge ? `<span class="book-badge">${book.badge}</span>` : ""}
      <button class="wish-button" aria-label="Save ${book.title} to wishlist" data-action="wishlist">${icon("heart")}</button>
    </div>
    <div class="book-info">
      <span class="book-category">${book.category}</span>
      <a class="book-title" href="#book/${book.id}" data-route="book" data-id="${book.id}">${book.title}</a>
      <p class="book-author">${book.author}</p>
      <div class="book-meta"><span class="price">${formatNaira(book.price)}</span><span class="rating">★ ${book.rating}</span><button class="add-mini" data-action="add" data-id="${book.id}">Add to bag +</button></div>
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
      <div class="book-grid">${books.slice(0,4).map(bookCard).join("")}</div>
    </div></section>
    <section class="section categories-section"><div class="container">
      <div class="section-heading"><div><span class="eyebrow">Follow your curiosity</span><h2 class="section-title">A shelf for every you</h2></div><a class="text-link" href="#categories" data-route="categories">All categories <span>→</span></a></div>
      <div class="category-grid">${categories.map(category => `<a class="category-tile" href="#browse" data-route="browse" data-category="${category.name}"><img src="${category.image}" alt="Explore ${category.name.toLowerCase()} books" loading="lazy"><div class="category-label"><h3>${category.name}</h3><span>${category.count} lovely reads</span></div></a>`).join("")}</div>
    </div></section>
    <section class="section"><div class="container story-grid">
      <div class="story-photo"><img src="https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=1000&q=85" alt="A quiet reading corner with a cup of coffee and an open book" loading="lazy"><div class="story-caption">A slower kind of bookshop.</div></div>
      <div class="story-copy"><span class="eyebrow">A note from our booksellers</span><h2 class="section-title">More than a book.<br>A feeling you take home.</h2><p>We believe the right book finds you at just the right time. Our small team of readers chooses every title with care — for the questions it asks, the comfort it gives, and the worlds it opens.</p><a class="text-link" href="#about" data-route="about">Get to know us <span>→</span></a></div>
    </div></section>
    <section class="newsletter"><span class="eyebrow">Letters from the nest</span><h2>A good read in your inbox.</h2><p>New arrivals, bookseller notes, and the occasional reading nook. Never noise.</p><form class="newsletter-form" data-form="newsletter"><input type="email" placeholder="Your email address" required aria-label="Your email address"><button>Count me in</button></form></section>
  </main>`;
const browsePage = () => {
  let visible = books.filter(book => (!shopCategory || book.category === shopCategory) && (!shopSearch || `${book.title} ${book.author} ${book.category}`.toLowerCase().includes(shopSearch.toLowerCase())));
  if (sortOrder === "price-low") visible.sort((a,b) => a.price - b.price);
  if (sortOrder === "price-high") visible.sort((a,b) => b.price - a.price);
  if (sortOrder === "title") visible.sort((a,b) => a.title.localeCompare(b.title));
  return `<main><section class="page-intro"><div class="container"><span class="eyebrow">The good shelf</span><h1>${shopCategory ? `${shopCategory} books` : "Books to get lost in"}</h1><p>A carefully picked collection for curious minds and open afternoons.</p></div></section>
    <div class="container shop-layout">
      <aside class="filters"><div class="filter-group"><h3 class="filter-title">Categories</h3>${["All books", ...categories.map(item => item.name)].map(name => `<label class="filter-option"><input type="radio" name="category" value="${name === "All books" ? "" : name}" ${shopCategory === (name === "All books" ? "" : name) ? "checked" : ""} data-action="filter-category">${name}</label>`).join("")}</div>
      <div class="filter-group"><h3 class="filter-title">Our promise</h3><p style="max-width:180px;color:var(--muted);font-size:11px;line-height:1.7">Every book on this shelf has been read, recommended, or happily debated by our team.</p></div></aside>
      <div><div class="shop-toolbar"><p>${visible.length} handpicked ${visible.length === 1 ? "book" : "books"}</p><div class="toolbar-controls"><label class="search-box">${icon("search")}<input type="search" id="book-search" placeholder="Search title or author..." value="${shopSearch}"></label><select class="select" id="sort-books" aria-label="Sort books"><option value="featured" ${sortOrder==="featured"?"selected":""}>Featured</option><option value="price-low" ${sortOrder==="price-low"?"selected":""}>Price: low to high</option><option value="price-high" ${sortOrder==="price-high"?"selected":""}>Price: high to low</option><option value="title" ${sortOrder==="title"?"selected":""}>Title A–Z</option></select></div></div>
      ${visible.length ? `<div class="book-grid shop-grid">${visible.map(bookCard).join("")}</div>` : `<div class="empty-state"><h2>No books found just yet.</h2><p>Try a different title, author, or category.</p><button class="btn btn-outline" data-action="clear-search">Clear search</button></div>`}</div>
    </div></main>`;
};
const categoriesPage = () => `<main><section class="page-intro"><div class="container"><span class="eyebrow">Pick a path</span><h1>Something for every mood.</h1><p>Take the scenic route through our shelves.</p></div></section><section class="section"><div class="container"><div class="category-grid">${categories.map(category => `<a class="category-tile" href="#browse" data-route="browse" data-category="${category.name}"><img src="${category.image}" alt="${category.name} books" loading="lazy"><div class="category-label"><h3>${category.name}</h3><span>${category.count} books to explore</span></div></a>`).join("")}</div></div></section><section class="newsletter"><span class="eyebrow">Not sure where to start?</span><h2>Ask a bookseller.</h2><p>We'd love to help find the book you're looking for.</p><a class="btn" href="#contact" data-route="contact">Say hello ${icon("arrow")}</a></section></main>`;
const detailPage = () => `<main><div class="container detail-layout">
  <div class="detail-cover"><img src="${cover(selectedBook)}" alt="Cover of ${selectedBook.title}" onerror="this.src='https://books.google.com/books/content?id=V5r6DwAAQBAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api';this.onerror=null"></div>
  <div class="detail-copy"><div class="breadcrumbs"><a href="#home" data-route="home">Home</a> &nbsp; / &nbsp; <a href="#browse" data-route="browse">Books</a> &nbsp; / &nbsp; ${selectedBook.category}</div><span class="eyebrow">${selectedBook.category} · ${selectedBook.year}</span><h1>${selectedBook.title}</h1><p class="detail-author">by ${selectedBook.author}</p><div class="detail-rating">★★★★★ &nbsp; ${selectedBook.rating} <span style="color:var(--muted)"> · Loved by our readers</span></div><p class="detail-description">${selectedBook.description}</p><div class="detail-price">${formatNaira(selectedBook.price)}</div>
  <div class="detail-controls"><div class="quantity"><button aria-label="Decrease quantity" data-action="detail-qty" data-change="-1">−</button><span id="detail-quantity">${quantity}</span><button aria-label="Increase quantity" data-action="detail-qty" data-change="1">+</button></div><button class="btn" data-action="add-detail" data-id="${selectedBook.id}">Add to bag · ${formatNaira(selectedBook.price*quantity)}</button><button class="icon-button" aria-label="Add to wishlist" data-action="wishlist">${icon("heart")}</button></div>
  <div class="detail-specs"><div>Format<strong>Paperback</strong></div><div>Pages<strong>${selectedBook.pages}</strong></div><div>Published<strong>${selectedBook.year}</strong></div><div>Shipping<strong>Ships in 1–2 days</strong></div></div></div>
  </div><section class="section categories-section"><div class="container"><div class="section-heading"><div><span class="eyebrow">If this spoke to you</span><h2 class="section-title">A few more to love</h2></div><a class="text-link" href="#browse" data-route="browse">Browse all <span>→</span></a></div><div class="book-grid">${books.filter(book=>book.id!==selectedBook.id).slice(0,4).map(bookCard).join("")}</div></div></section></main>`;
const cartPage = () => {
  const items = Object.entries(cart).map(([id,count]) => ({ book: books.find(book=>book.id===Number(id)), count })).filter(item=>item.book);
  const subtotal = cartSubtotal();
  return `<main><section class="page-intro"><div class="container"><span class="eyebrow">Good choices</span><h1>Your reading bag</h1><p>${cartCount() ? "A little stack of something wonderful." : "Your next favorite is just around the corner."}</p></div></section><div class="container cart-layout">
    <div>${items.length ? `<div class="cart-items">${items.map(({book,count})=>`<div class="cart-row"><div class="cart-thumb"><img src="${cover(book)}" alt="${book.title}" onerror="this.src='https://books.google.com/books/content?id=V5r6DwAAQBAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api';this.onerror=null"></div><div><h3><a href="#book/${book.id}" data-route="book" data-id="${book.id}">${book.title}</a></h3><p>${book.author}</p><button class="remove-item" data-action="remove" data-id="${book.id}">Remove</button></div><div class="quantity"><button data-action="cart-qty" data-id="${book.id}" data-change="-1">−</button><span>${count}</span><button data-action="cart-qty" data-id="${book.id}" data-change="1">+</button></div><span class="price">${formatNaira(book.price*count)}</span></div>`).join("")}</div>` : `<div class="empty-state"><h2>It's a little quiet in here.</h2><p>Let's find a story to bring home.</p><a class="btn" href="#browse" data-route="browse">Browse the shelves ${icon("arrow")}</a></div>`}</div>
    <aside class="cart-summary"><h2>Order summary</h2><div class="summary-line"><span>Subtotal</span><span>${formatNaira(subtotal)}</span></div><div class="summary-line"><span>Shipping</span><span>${subtotal >= shippingThreshold || subtotal === 0 ? "Complimentary" : formatNaira(shippingFee)}</span></div><div class="summary-line summary-total"><span>Total</span><span>${formatNaira(subtotal + (subtotal >= shippingThreshold || subtotal === 0 ? 0 : shippingFee))}</span></div><a class="btn" href="#checkout" data-route="checkout" ${items.length ? "" : 'style="opacity:.5;pointer-events:none"'}>Continue to checkout ${icon("arrow")}</a><p class="secure-note">A lovely choice, packed with care.</p></aside>
  </div></main>`;
};
const checkoutPage = () => `<main><section class="page-intro"><div class="container"><span class="eyebrow">Almost there</span><h1>Make it yours.</h1><p>We'll take good care of your books.</p></div></section><div class="container checkout-layout">
  <form class="checkout-form" data-form="checkout"><h2>Delivery details</h2><div class="form-grid">
    <div class="field"><label>First name</label><input name="firstName" required autocomplete="given-name"></div><div class="field"><label>Last name</label><input name="lastName" required autocomplete="family-name"></div>
    <div class="field full"><label>Email address</label><input type="email" name="email" required autocomplete="email"></div><div class="field full"><label>Date of birth (18+)</label><input type="date" name="birthday" max="${adultBirthDateMax()}" required><small class="age-note">You must be at least 18 years old to place an order.</small></div><div class="field full"><label>Street address</label><input name="address" required autocomplete="street-address"></div>
    <div class="field"><label>City</label><input name="city" required autocomplete="address-level2"></div><div class="field"><label>ZIP / Postal code</label><input name="zip" required autocomplete="postal-code"></div>
    <div class="field full"><label>Payment method</label><select name="payment"><option>Credit or debit card</option><option>PayPal</option><option>Apple Pay</option></select></div>
    <div class="field full"><label>Card number</label><input inputmode="numeric" placeholder="4242 4242 4242 4242" required></div>
    <div class="field"><label>Expiry</label><input placeholder="MM / YY" required></div><div class="field"><label>Security code</label><input inputmode="numeric" placeholder="CVC" required></div>
    <div class="field full"><button class="btn" type="submit">Place your order · ${formatNaira(cartSubtotal()+(cartSubtotal()>=shippingThreshold||cartSubtotal()===0?0:shippingFee))}</button><span style="color:var(--muted);font-size:10px">Demo checkout — no payment will be processed.</span></div>
  </div></form>
  <aside class="checkout-summary"><h3>Your little stack</h3>${Object.entries(cart).map(([id,count])=>{const book=books.find(item=>item.id===Number(id));return book?`<div class="checkout-product"><span>${book.title} × ${count}</span><strong>${formatNaira(book.price*count)}</strong></div>`:""}).join("")}<div class="summary-line" style="border-top:1px solid #d9cbbb;padding-top:14px"><span>Subtotal</span><span>${formatNaira(cartSubtotal())}</span></div><div class="summary-line summary-total"><span>Total</span><span>${formatNaira(cartSubtotal()+(cartSubtotal()>=shippingThreshold||cartSubtotal()===0?0:shippingFee))}</span></div></aside>
  </div></main>`;
const authPage = (register = false) => `<main class="auth-wrap"><div class="auth-photo" style="background-image:url('https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=1200&q=85')"></div><div class="auth-panel"><form class="auth-form" data-form="auth"><span class="eyebrow">A cozy corner of your own</span><h1>${register ? "Join our little world." : "Welcome back."}</h1><p>${register ? "Make an account to save favorites, follow orders, and get bookish notes from us." : "Sign in for your saved books, order updates, and more good reads."}</p>${register?`<div class="field"><label>Your name</label><input name="name" required autocomplete="name"></div>`:""}<div class="field"><label>Date of birth (18+)</label><input type="date" name="birthday" max="${adultBirthDateMax()}" required autocomplete="bday"><small class="age-note">You must be at least 18 years old to ${register ? "create an account" : "sign in"}.</small></div><div class="field"><label>Email address</label><input type="email" name="email" required autocomplete="email"></div><div class="field"><label>Password</label><input type="password" name="password" required minlength="6" autocomplete="${register?"new-password":"current-password"}"></div>${register?`<label class="filter-option"><input type="checkbox" checked> Send me occasional bookish notes</label>`:"<a class='text-link' style='font-size:10px;margin:0 0 13px' href='#' data-action='forgot'>Forgot your password?</a>"}<button class="btn">${register?"Create my account":"Sign in"} ${icon("arrow")}</button><div class="auth-foot">${register?"Already have an account? <a href='#login' data-route='login'>Sign in</a>":"New around here? <a href='#register' data-route='register'>Create an account</a>"}</div><p class="auth-foot">Demo experience — no account details are stored.</p></form></div></main>`;
const adminLoginPage = () => `<main class="auth-wrap"><div class="auth-photo" style="background-image:url('https://images.pexels.com/photos/1370295/pexels-photo-1370295.jpeg?auto=compress&cs=tinysrgb&w=1200')"></div><div class="auth-panel"><form class="auth-form" data-form="admin-auth"><span class="eyebrow">The Reading Nest · Staff portal</span><h1>Welcome back, bookseller.</h1><p>Sign in to open your shop dashboard and manage your shelves.</p><div class="field"><label>Admin email</label><input type="email" name="email" required autocomplete="username" placeholder="you@thereadingnest.com"></div><div class="field"><label>Password</label><input type="password" name="password" required autocomplete="current-password"></div><button class="btn">Go to admin dashboard ${icon("arrow")}</button><div class="auth-foot"><a href="#home" data-route="home">← Back to the bookshop</a></div><p class="auth-foot">Demo portal — sign-in is not connected to an authentication service.</p></form></div></main>`;
const aboutPage = () => `<main><section class="page-intro"><div class="container"><span class="eyebrow">A little about us</span><h1>Small shop. Big love for books.</h1><p>Rooted in Portland, open to the whole wide world.</p></div></section><section class="story-page"><div class="container"><div class="about-hero"><div><span class="eyebrow">Since 2016 · Portland, Oregon</span><h2 class="section-title" style="margin-top:14px">We think books make a life feel larger.</h2><p>The Reading Nest began with a borrowed storefront, two very full bookshelves, and a belief that finding the right book can feel a little like being found yourself.</p><p>Today, we're still a small, independent bookshop. Our shelves are chosen by real readers, our parcels are wrapped by hand, and every recommendation comes with a story behind it.</p><a class="btn" href="#browse" data-route="browse">Meet the collection ${icon("arrow")}</a></div><img src="https://images.pexels.com/photos/3747468/pexels-photo-3747468.jpeg?auto=compress&cs=tinysrgb&w=1100" alt="A reader tucked into a quiet library nook"></div><div class="values-grid"><div class="value-card"><span>01</span><h3>Choose with care</h3><p>We choose books for how they stay with you — not just what's on the bestseller list.</p></div><div class="value-card"><span>02</span><h3>Make room for all</h3><p>Different voices, new perspectives, and stories that bring us a little closer together.</p></div><div class="value-card"><span>03</span><h3>Give back locally</h3><p>We support neighborhood literacy programs and independent makers in our community.</p></div></div></div></section><section class="newsletter"><span class="eyebrow">Come say hello</span><h2>There's always room at the nest.</h2><p>Questions, recommendations, or just a good book to talk about — we're here.</p><a class="btn" href="#contact" data-route="contact">Get in touch ${icon("arrow")}</a></section></main>`;
const contactPage = () => `<main><section class="page-intro"><div class="container"><span class="eyebrow">We're all ears</span><h1>Let's talk books.</h1><p>We're real readers and real humans, and we love a good note.</p></div></section><div class="container contact-layout"><div class="contact-info"><span class="eyebrow">Find your way to us</span><h2>Drop us a line.</h2><p>Looking for a recommendation, need a hand with an order, or have a story to share? We’ll get back to you within one business day.</p><div class="contact-card"><strong>EMAIL</strong><span>hello@thereadingnest.com</span></div><div class="contact-card"><strong>BOOKSHOP</strong><span>48 Alder Street, Portland, OR</span></div><div class="contact-card"><strong>OPENING HOURS</strong><span>Monday–Saturday, 9am–6pm</span></div></div><form class="contact-form" data-form="contact"><h2>Send a little note</h2><div class="form-grid"><div class="field"><label>Your name</label><input name="name" required></div><div class="field"><label>Email address</label><input name="email" type="email" required></div><div class="field full"><label>What's this about?</label><select><option>A book recommendation</option><option>An existing order</option><option>Something else</option></select></div><div class="field full"><label>Your message</label><textarea required placeholder="Tell us what's on your mind..."></textarea></div><div class="field full"><button class="btn">Send your message ${icon("arrow")}</button></div></div></form></div></main>`;
const customerSections = [
  ["customer-dashboard", "Dashboard"], ["customer-profile", "My profile"], ["customer-orders", "My orders"],
  ["customer-tracking", "Order tracking"], ["customer-wishlist", "My wishlist"], ["customer-reviews", "My reviews"],
  ["customer-addresses", "My addresses"], ["customer-notifications", "Notifications"], ["customer-settings", "Account settings"]
];
const customerPortal = () => {
  const activeSection = customerSections.find(([slug]) => slug === route);
  const sectionName = activeSection ? activeSection[1] : "Dashboard";
  const safeName = escapeHTML(customerProfile.name);
  const safeEmail = escapeHTML(customerProfile.email);
  const initials = escapeHTML(customerProfile.name.split(" ").map(part=>part[0]).join("").slice(0,2).toUpperCase());
  const safePhoto = typeof customerProfile.photo === "string" && /^data:image\/(?:jpeg|png|webp);base64,/i.test(customerProfile.photo) ? escapeHTML(customerProfile.photo) : "";
  const avatarContents = safePhoto ? `<img src="${safePhoto}" alt="Your profile photo">` : initials;
  const nav = customerSections.map(([slug, label]) => `<a class="${route===slug?"active":""}" href="#${slug}" data-route="${slug}">${label}</a>`).join("");
  const recommended = books.slice(0, 3).map(book => `<div class="customer-recommendation"><img src="${cover(book)}" alt="Cover of ${book.title}" onerror="this.src='https://books.google.com/books/content?id=V5r6DwAAQBAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api';this.onerror=null"><div><strong>${book.title}</strong><span>${book.author}</span><b>${formatNaira(book.price)}</b></div></div>`).join("");
  const dashboard = `<div class="customer-welcome"><div><span class="eyebrow">Your reading corner</span><h2>Welcome back, ${escapeHTML(customerProfile.name.split(" ")[0])}.</h2><p>Your next good read — and all your account details — right here.</p></div><a class="btn" href="#browse" data-route="browse">Find a new read ${icon("arrow")}</a></div>
    <div class="customer-stat-grid"><a class="customer-stat" href="#customer-orders" data-route="customer-orders"><span>Orders placed</span><strong>3</strong><small>See your order history →</small></a><a class="customer-stat" href="#customer-wishlist" data-route="customer-wishlist"><span>Saved for later</span><strong>${wishlist.length}</strong><small>Your book wishlist →</small></a><a class="customer-stat" href="#customer-reviews" data-route="customer-reviews"><span>Reviews shared</span><strong>${customerReviews.length}</strong><small>Your reader notes →</small></a></div>
    <div class="customer-columns"><section class="customer-panel"><div class="customer-panel-heading"><h3>Recent orders</h3><a href="#customer-orders" data-route="customer-orders">View all</a></div><div class="customer-order"><div><strong>#RN-2481</strong><span>2 books · Dec 02, 2026</span></div><span class="status">Delivered</span><a href="#customer-tracking" data-route="customer-tracking">Track</a></div><div class="customer-order"><div><strong>#RN-2472</strong><span>1 book · Nov 18, 2026</span></div><span class="status pending">In transit</span><a href="#customer-tracking" data-route="customer-tracking">Track</a></div></section><section class="customer-panel"><div class="customer-panel-heading"><h3>Picked for you</h3><a href="#browse" data-route="browse">Browse books</a></div>${recommended}</section></div>`;
  const content = {
    "customer-dashboard": dashboard,
    "customer-profile": `<h2 class="customer-page-title">My profile</h2><p class="customer-intro">Keep your personal details up to date.</p><form class="customer-form" data-form="customer-profile"><div class="profile-photo-editor"><span class="profile-photo-preview" id="profile-photo-preview">${avatarContents}</span><div class="profile-photo-controls"><strong>Profile photo</strong><small>Choose an image or take a photo. JPG, PNG, or WebP up to 10 MB.</small><div class="profile-photo-actions"><label class="btn btn-outline" for="profile-photo-upload">Upload photo</label><input class="profile-file-input" id="profile-photo-upload" type="file" accept="image/*" data-profile-photo><label class="btn btn-outline" for="profile-photo-camera">Take a photo</label><input class="profile-file-input" id="profile-photo-camera" type="file" accept="image/*" capture="user" data-profile-photo>${safePhoto ? '<button class="text-button" type="button" data-action="remove-profile-photo">Remove photo</button>' : ""}</div></div></div><div class="form-grid"><div class="field"><label>Full name</label><input name="name" value="${safeName}" required></div><div class="field"><label>Email address</label><input name="email" type="email" value="${safeEmail}" required></div><div class="field"><label>Phone number</label><input name="phone" value="${escapeHTML(customerProfile.phone || "")}" placeholder="+234"></div><div class="field"><label>Date of birth (18+)</label><input name="birthday" type="date" value="${escapeHTML(customerProfile.birthday || "")}" max="${adultBirthDateMax()}" required><small class="age-note">Your account must belong to someone 18 or older.</small></div><div class="field full"><button class="btn">Save profile</button></div></div></form>`,
    "customer-orders": `<h2 class="customer-page-title">My orders</h2><p class="customer-intro">A little history of the stories you've brought home.</p><div class="customer-panel customer-table-wrap"><table class="customer-table"><thead><tr><th>Order</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th><th></th></tr></thead><tbody><tr><td>#RN-2481</td><td>Dec 02, 2026</td><td>2 books</td><td>${formatNaira(46000)}</td><td><span class="status">Delivered</span></td><td><a href="#customer-tracking" data-route="customer-tracking">Details</a></td></tr><tr><td>#RN-2472</td><td>Nov 18, 2026</td><td>1 book</td><td>${formatNaira(18000)}</td><td><span class="status pending">In transit</span></td><td><a href="#customer-tracking" data-route="customer-tracking">Track order</a></td></tr><tr><td>#RN-2390</td><td>Oct 31, 2026</td><td>3 books</td><td>${formatNaira(56000)}</td><td><span class="status">Delivered</span></td><td><a href="#customer-tracking" data-route="customer-tracking">Details</a></td></tr></tbody></table></div>`,
    "customer-tracking": `<h2 class="customer-page-title">Order tracking</h2><p class="customer-intro">The latest on order <strong>#RN-2472</strong>.</p><section class="customer-panel tracking-panel"><div class="tracking-header"><div><span class="eyebrow">Estimated delivery</span><h3>Friday, December 06</h3><p>Standard delivery · Tracking ID RN-2472-LG</p></div><span class="status pending">On its way</span></div><div class="tracking-steps"><div class="tracking-step complete"><span>✓</span><strong>Order placed</strong><small>Nov 18 · 10:42am</small></div><div class="tracking-step complete"><span>✓</span><strong>Packed with care</strong><small>Nov 19 · 2:16pm</small></div><div class="tracking-step current"><span>3</span><strong>With the courier</strong><small>Nov 20 · Out for delivery soon</small></div><div class="tracking-step"><span>4</span><strong>At your door</strong><small>Estimated Dec 06</small></div></div><div class="tracking-book">${icon("package")} <span>Your book is on its way to your saved address in Lagos.</span></div></section>`,
    "customer-wishlist": `<div class="customer-page-heading"><div><h2 class="customer-page-title">My wishlist</h2><p class="customer-intro">Books you've tucked away for later.</p></div><a class="btn btn-outline" href="#browse" data-route="browse">Discover books</a></div>${wishlist.length ? `<div class="book-grid customer-wishlist-grid">${books.filter(book=>wishlist.includes(book.id)).map(bookCard).join("")}</div>` : `<div class="customer-panel customer-empty"><div class="customer-empty-mark">${icon("heart")}</div><h3>Your wishlist is waiting for its first book.</h3><p>Tap the heart on a book to save it here for later.</p><a class="btn" href="#browse" data-route="browse">Browse the shelves ${icon("arrow")}</a></div>`}`,
    "customer-reviews": `<h2 class="customer-page-title">My reviews</h2><p class="customer-intro">A few words can help another reader find their next favorite.</p><div class="customer-panel"><h3>Share a reader's note</h3><form class="customer-form" data-form="customer-review"><div class="form-grid"><div class="field"><label>Book</label><select name="bookId" required>${books.map(book=>`<option value="${book.id}">${book.title}</option>`).join("")}</select></div><div class="field"><label>Your rating</label><select name="rating"><option>5</option><option>4</option><option>3</option><option>2</option><option>1</option></select></div><div class="field full"><label>Your review</label><textarea name="review" required placeholder="What stayed with you?"></textarea></div><div class="field full"><button class="btn">Post review</button></div></div></form></div><div class="customer-review-list">${customerReviews.map(review=>`<article class="customer-panel"><span class="rating">${"★".repeat(Math.max(1,Math.min(5,Number(review.rating)||5)))}</span><h3>${escapeHTML(review.title)}</h3><p>${escapeHTML(review.text)}</p><small>Shared just now</small></article>`).join("")}</div>`,
    "customer-addresses": `<div class="customer-page-heading"><div><h2 class="customer-page-title">My addresses</h2><p class="customer-intro">Where should we send your next good read?</p></div></div><div class="customer-address-grid">${customerAddresses.map((address,index)=>`<article class="customer-panel customer-address"><span class="eyebrow">${escapeHTML(address.label || "Saved address")}${index===0?" · DEFAULT":""}</span><strong>${escapeHTML(address.name)}</strong><p>${escapeHTML(address.address)}<br>${escapeHTML(address.city)} ${escapeHTML(address.postal)}</p><button class="text-button" data-action="remove-address" data-index="${index}">Remove address</button></article>`).join("")}<form class="customer-panel customer-form" data-form="customer-address"><h3>Add an address</h3><div class="field"><label>Name</label><input name="name" required></div><div class="field"><label>Address</label><input name="address" required></div><div class="field"><label>City</label><input name="city" required></div><div class="field"><label>Postal code</label><input name="postal"></div><button class="btn">Save address</button></form></div>`,
    "customer-notifications": `<h2 class="customer-page-title">Notifications</h2><p class="customer-intro">The latest notes about your orders and reading life.</p><div class="customer-panel notification-list"><article><span class="notification-dot"></span><div><strong>Your order is on its way</strong><p>Order #RN-2472 has been handed to the courier.</p><small>Yesterday · Order update</small></div></article><article><span class="notification-dot"></span><div><strong>A little thank-you from us</strong><p>Your recent order helps support our independent bookshop.</p><small>Nov 19 · From the Nest</small></div></article><article><span class="notification-dot read"></span><div><strong>Welcome to your reading corner</strong><p>Your account is ready. Save a book to your wishlist anytime.</p><small>Nov 18 · Account</small></div></article></div>`,
    "customer-settings": `<h2 class="customer-page-title">Account settings</h2><p class="customer-intro">Choose how we keep in touch and keep your account secure.</p><form class="customer-panel customer-form" data-form="customer-settings"><label class="customer-setting"><span><strong>Order updates</strong><small>Important emails about purchases and delivery.</small></span><input type="checkbox" name="orders" checked></label><label class="customer-setting"><span><strong>Bookshop letters</strong><small>Occasional new arrivals and bookseller recommendations.</small></span><input type="checkbox" name="newsletter"></label><label class="customer-setting"><span><strong>Personalized picks</strong><small>Recommendations based on your saved books.</small></span><input type="checkbox" name="recommendations" checked></label><button class="btn">Save preferences</button><div class="customer-danger"><div><strong>Change password</strong><small>Password management is available when your account is connected.</small></div><button type="button" class="btn btn-outline" data-action="password-help">Password help</button></div></form>`
  };
  return `<main class="customer-shell"><aside class="customer-sidebar"><a class="brand" href="#home" data-route="home"><span class="brand-mark">${icon("book")}</span><span class="brand-name">The Reading Nest<small>Your reading corner</small></span></a><div class="customer-user"><span class="customer-avatar">${avatarContents}</span><div><strong>${safeName}</strong><small>${safeEmail}</small></div></div><p class="customer-nav-label">MY ACCOUNT</p><nav class="customer-nav">${nav}<button data-action="customer-logout">Log out</button></nav><a class="customer-back" href="#home" data-route="home">← &nbsp; Back to the bookshop</a></aside><section class="customer-main"><header class="customer-topbar"><div><span class="eyebrow">THE READING NEST</span><h1>${sectionName}</h1></div><a class="customer-view-store" href="#browse" data-route="browse">Continue shopping ${icon("arrow")}</a></header><div class="customer-content">${content[route] || dashboard}</div></section></main>`;
};
const adminSections = ["Dashboard","Books","Categories","Orders","Customers","Inventory","Reviews","Reports","Settings"];
const adminPage = () => {
  const sectionName = route === "admin" ? "Dashboard" : route.replace("admin-","").replace(/^\w/, c=>c.toUpperCase());
  const nav = adminSections.map(item=>{const slug=item==="Dashboard"?"admin":`admin-${item.toLowerCase()}`;return `<a class="${route===slug?"active":""}" href="#${slug}" data-route="${slug}">${icon(item==="Dashboard"?"grid":item==="Customers"?"users":item==="Reports"?"chart":item==="Settings"?"settings":"book")}${item}</a>`}).join("");
  const stats = `<div class="stat-grid"><div class="stat-card"><span>Total sales</span><strong>${formatNaira(12486000)}</strong><small>↗ 12.8% from last month</small></div><div class="stat-card"><span>Orders</span><strong>248</strong><small>↗ 8 new today</small></div><div class="stat-card"><span>Books in stock</span><strong>1,284</strong><small>Across 146 titles</small></div><div class="stat-card"><span>Customers</span><strong>1,920</strong><small>↗ 64 this month</small></div></div>`;
  const dashboard = `<div class="admin-welcome"><div><h2>Good morning, Alex.</h2><p>Here's what's happening at your bookshop today.</p></div><button class="btn" data-action="admin-export">Download report ↓</button></div>${stats}<div class="admin-panels"><section class="admin-panel"><h3>Recent orders</h3><table class="admin-table"><thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th></tr></thead><tbody><tr><td>#RN-2481</td><td>Jamie Rivera</td><td>Today</td><td>${formatNaira(42000)}</td><td><span class="status">Shipped</span></td></tr><tr><td>#RN-2480</td><td>Taylor Chen</td><td>Today</td><td>${formatNaira(28500)}</td><td><span class="status pending">Processing</span></td></tr><tr><td>#RN-2479</td><td>Sam Morgan</td><td>Yesterday</td><td>${formatNaira(61000)}</td><td><span class="status">Delivered</span></td></tr><tr><td>#RN-2478</td><td>Riley James</td><td>Yesterday</td><td>${formatNaira(19000)}</td><td><span class="status">Delivered</span></td></tr></tbody></table></section><section class="admin-panel"><h3>Sales this week</h3><div class="bar-chart">${[44,70,53,85,63,92,68].map((height,index)=>`<div class="bar-group"><div class="bar" style="height:${height}%"></div><div class="bar alt" style="height:${Math.max(20,height-20)}%"></div></div>`).join("")}</div><div class="chart-labels"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div></section></div>`;
  const adminRows = {
    "admin-books": ["Book","Author","Category","Price","Stock","Status"],
    "admin-categories": ["Category","Books","Featured","Last updated"],
    "admin-orders": ["Order","Customer","Date","Total","Status"],
    "admin-customers": ["Customer","Email","Orders","Total spent","Joined"],
    "admin-inventory": ["Book","SKU","In stock","Reorder at","Status"],
    "admin-reviews": ["Book","Reviewer","Rating","Review","Date"],
    "admin-reports": ["Report","Period","Generated","Action"],
    "admin-settings": ["Setting","Value","Description"]
  };
  let content = dashboard;
  if (route !== "admin") {
    const headings = adminRows[route] || adminRows["admin-books"];
    let rows = [];
    if(route==="admin-books"||route==="admin-inventory") rows=books.slice(0,7).map((book,index)=>route==="admin-books"?[book.title,book.author,book.category,formatNaira(book.price),index===1?8:24,"Active"]:[book.title,`RN-${1000+book.id}`,index===1?8:24,10,index===1?"Low stock":"In stock"]);
    else if(route==="admin-categories") rows=categories.map(item=>[item.name,item.count,"Yes","Oct 12, 2025"]);
    else if(route==="admin-orders") rows=[["#RN-2481","Jamie Rivera","Dec 04, 2025",formatNaira(42000),"Shipped"],["#RN-2480","Taylor Chen","Dec 04, 2025",formatNaira(28500),"Processing"],["#RN-2479","Sam Morgan","Dec 03, 2025",formatNaira(61000),"Delivered"]];
    else if(route==="admin-customers") rows=[["Jamie Rivera","jamie@email.com","8",formatNaira(214000),"Nov 12, 2025"],["Taylor Chen","taylor@email.com","3",formatNaira(86500),"Nov 28, 2025"],["Sam Morgan","sam@email.com","12",formatNaira(368000),"Oct 04, 2025"]];
    else if(route==="admin-reviews") rows=books.slice(0,4).map((book,index)=>[book.title,["J. Parker","M. Smith","A. Lee","R. Taylor"][index],`${book.rating} ★`,"A thoughtful, beautiful read.","Dec 02, 2025"]);
    else if(route==="admin-reports") rows=[["Monthly sales","November 2025","Dec 01, 2025","Download"],["Inventory summary","December 2025","Dec 01, 2025","Download"],["Customer insights","Q4 2025","Dec 01, 2025","Download"]];
    else if(route==="admin-settings") rows=[["Bookshop name","The Reading Nest","Shown across your store"],["Contact email","hello@thereadingnest.com","Customer support address"],["Free shipping threshold",formatNaira(shippingThreshold),"Orders above this amount ship free"]];
    content=`<h2 class="admin-page-title">${sectionName}</h2><div class="admin-toolbar"><label class="search-box">${icon("search")}<input placeholder="Search ${sectionName.toLowerCase()}..." data-admin-search></label><button class="btn" data-action="admin-add">+ Add ${route==="admin-books"?"book":route==="admin-categories"?"category":"new"}</button></div><div class="admin-data"><table class="admin-table"><thead><tr>${headings.map(head=>`<th>${head}</th>`).join("")}<th>Actions</th></tr></thead><tbody>${rows.map((row,index)=>`<tr data-admin-row>${row.map((cell,i)=>`<td>${(headings[i]==="Status")?`<span class="status ${cell==="Processing"||cell==="Low stock"?"pending":""}">${cell}</span>`:cell}</td>`).join("")}<td><div class="admin-actions"><button data-action="admin-edit">Edit</button><button data-action="admin-delete">Delete</button></div></td></tr>`).join("")}</tbody></table></div>`;
  }
  return `<main class="admin-shell"><aside class="admin-side"><a class="brand" href="#home" data-route="home"><span class="brand-mark">${icon("book")}</span><span class="brand-name">The Reading Nest<small>Shop admin</small></span></a><p class="admin-label">Workspace</p><nav class="admin-nav">${nav}</nav><a class="admin-back" href="#home" data-route="home">← &nbsp; Back to storefront</a></aside><div class="admin-main"><header class="admin-top"><h1>${sectionName}</h1><div class="admin-user"><span>Good morning, Alex</span><span class="admin-avatar">A</span></div></header><div class="admin-content">${content}</div></div></main>`;
};
function render() {
  const admin = route.startsWith("admin") && route !== "admin-login";
  if (admin) { root.innerHTML = adminPage(); bindEvents(); return; }
  if (route === "admin-login") { root.innerHTML = adminLoginPage(); bindEvents(); return; }
  if (route.startsWith("customer-")) { root.innerHTML = customerPortal(); bindEvents(); return; }
  const pages = { home: homePage, browse: browsePage, categories: categoriesPage, book: detailPage, cart: cartPage, checkout: checkoutPage, login: () => authPage(false), register: () => authPage(true), about: aboutPage, contact: contactPage };
  root.innerHTML = `${header()}${(pages[route] || homePage)()}${footer()}`;
  bindEvents();
}
function addToCart(id, count=1) {
  cart[id] = (cart[id] || 0) + count;
  saveCart();
  render();
  toast("Added to your reading bag.");
}
function saveCustomerPhoto(file) {
  if (!file.type.startsWith("image/")) {
    toast("Choose an image file to use as your profile photo.");
    return;
  }
  if (file.size > 10 * 1024 * 1024) {
    toast("That image is too large. Choose a photo under 10 MB.");
    return;
  }
  const reader = new FileReader();
  reader.onerror = () => toast("We couldn't read that photo. Try another image.");
  reader.onload = () => {
    const image = new Image();
    image.onerror = () => toast("We couldn't open that photo. Try another image.");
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
        toast("We couldn't save that photo. Try a smaller image.");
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
    else navigate(next,{category:element.dataset.category});
  }));
  root.querySelectorAll("[data-action]").forEach(element => element.addEventListener("click", event => {
    if(element.tagName==="A") event.preventDefault();
    const action=element.dataset.action;
    if(action==="add") addToCart(Number(element.dataset.id));
    if(action==="add-detail") addToCart(Number(element.dataset.id),quantity);
    if(action==="remove"){delete cart[element.dataset.id];saveCart();render();toast("Removed from your bag.");}
    if(action==="cart-qty"){const id=element.dataset.id;cart[id]=Math.max(0,(cart[id]||0)+Number(element.dataset.change));if(!cart[id])delete cart[id];saveCart();render();}
    if(action==="detail-qty"){quantity=Math.max(1,quantity+Number(element.dataset.change));render();}
    if(action==="wishlist"){
      const card=element.closest(".book-card");
      const id=Number(card?.querySelector('[data-action="add"]')?.dataset.id || card?.querySelector('[data-route="book"]')?.dataset.id || (route==="book"?selectedBook.id:0));
      if(id){
        wishlist=wishlist.includes(id)?wishlist.filter(item=>item!==id):[...wishlist,id];
        localStorage.setItem("reading-nest-wishlist",JSON.stringify(wishlist));
        render();
        toast(wishlist.includes(id)?"Added to your wishlist.":"Removed from your wishlist.");
      }
    }
    if(action==="menu") document.getElementById("main-nav")?.classList.toggle("open");
    if(action==="search-toggle"){navigate("browse");setTimeout(()=>document.getElementById("book-search")?.focus(),0);}
    if(action==="clear-search"){shopSearch="";render();}
    if(action==="forgot") toast("Password reset help is coming soon.");
    if(action==="admin-add") toast("The new item form is ready to connect to your store.");
    if(action==="admin-edit") toast("Edit mode is ready to connect to your store.");
    if(action==="admin-delete") toast("This demo keeps your sample data safe.");
    if(action==="admin-export") toast("Your report is ready to download.");
    if(action==="customer-logout"){localStorage.removeItem("reading-nest-customer-session");navigate("home");toast("You have been logged out.");}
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
        toast("We couldn't update your profile. Please try again.");
      }
    }
    if(action==="remove-address"){customerAddresses.splice(Number(element.dataset.index),1);localStorage.setItem("reading-nest-addresses",JSON.stringify(customerAddresses));render();toast("Address removed.");}
    if(action==="password-help") toast("Password management is available when your account is connected.");
  }));
  root.querySelectorAll('input[name="category"]').forEach(input=>input.addEventListener("change",()=>{shopCategory=input.value;render();}));
  const search=document.getElementById("book-search");
  if(search) search.addEventListener("input",()=>{shopSearch=search.value;const cursor=search.selectionStart;const view=window.scrollY;render();const next=document.getElementById("book-search");next?.focus();next?.setSelectionRange(cursor,cursor);window.scrollTo(0,view);});
  const sort=document.getElementById("sort-books");
  if(sort) sort.addEventListener("change",()=>{sortOrder=sort.value;render();});
  const adminSearch=root.querySelector("[data-admin-search]");
  if(adminSearch) adminSearch.addEventListener("input",()=>root.querySelectorAll("[data-admin-row]").forEach(row=>row.hidden=!row.textContent.toLowerCase().includes(adminSearch.value.toLowerCase())));
  root.querySelectorAll("[data-profile-photo]").forEach(input=>input.addEventListener("change",()=>{
    const file=input.files && input.files[0];
    input.value="";
    if(file) saveCustomerPhoto(file);
  }));
  root.querySelectorAll('input[name="birthday"]').forEach(input=>input.addEventListener("input",()=>{
    input.setCustomValidity(input.value && !isAtLeast18(input.value) ? "You must be at least 18 years old." : "");
  }));
  root.querySelectorAll("[data-form]").forEach(form=>form.addEventListener("submit",event=>{
    event.preventDefault();
    if(form.dataset.form==="newsletter") toast("You're on the list. Look out for a little note from us!");
    if(form.dataset.form==="contact") {form.reset();toast("Your note is on its way. We'll be in touch soon.");}
    if(form.dataset.form==="auth") {
      if(!validateAdultForm(form)) return;
      const formData=new FormData(form);
      if(route==="register"&&formData.get("name")) customerProfile.name=String(formData.get("name"));
      customerProfile.birthday=String(formData.get("birthday"));
      if(formData.get("email")) customerProfile.email=String(formData.get("email"));
      localStorage.setItem("reading-nest-customer",JSON.stringify(customerProfile));
      localStorage.setItem("reading-nest-customer-session","active");
      navigate("customer-dashboard");
      toast("Welcome to your reading corner.");
    }
    if(form.dataset.form==="customer-profile"){
      if(!validateAdultForm(form)) return;
      const formData=new FormData(form);
      customerProfile={...customerProfile,name:String(formData.get("name")),email:String(formData.get("email")),phone:String(formData.get("phone")||""),birthday:String(formData.get("birthday"))};
      localStorage.setItem("reading-nest-customer",JSON.stringify(customerProfile));
      render();
      toast("Your profile has been updated.");
    }
    if(form.dataset.form==="customer-review"){
      const formData=new FormData(form);
      const book=books.find(item=>item.id===Number(formData.get("bookId")));
      customerReviews.unshift({title:book?.title||"Book review",rating:formData.get("rating"),text:String(formData.get("review"))});
      localStorage.setItem("reading-nest-reviews",JSON.stringify(customerReviews));
      render();
      toast("Thanks for sharing your reader's note.");
    }
    if(form.dataset.form==="customer-address"){
      const formData=new FormData(form);
      customerAddresses.push({name:String(formData.get("name")),address:String(formData.get("address")),city:String(formData.get("city")),postal:String(formData.get("postal")||""),label:"Saved address"});
      localStorage.setItem("reading-nest-addresses",JSON.stringify(customerAddresses));
      render();
      toast("Your address has been saved.");
    }
    if(form.dataset.form==="customer-settings"){localStorage.setItem("reading-nest-preferences",JSON.stringify(Object.fromEntries(new FormData(form).entries())));toast("Your preferences have been saved.");}
    if(form.dataset.form==="admin-auth") {navigate("admin");toast("Signed in to the demo admin dashboard.");}
    if(form.dataset.form==="checkout") {
      if(!validateAdultForm(form)) return;
      cart={};saveCart();navigate("home");toast("Your order is in. Thanks for shopping small!");
    }
  }));
}
window.addEventListener("popstate",()=>{
  const hash=window.location.hash.replace("#","");
  const [next,id]=hash.split("/");
  route=next||"home";
  if(route==="book"&&id)selectedBook=books.find(book=>book.id===Number(id))||books[0];
  render();
});
window.addEventListener("hashchange",()=>{
  if(window.location.hash==="#admin") {route="admin";render();}
});
const firstHash=window.location.hash.replace("#","");
if(firstHash){
  const [first,id]=firstHash.split("/");
  route=first;
  if(first==="book"&&id)selectedBook=books.find(book=>book.id===Number(id))||books[0];
}
render();
