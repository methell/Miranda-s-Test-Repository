/* ==================================================================
   Shop Hub
   ------------------------------------------------------------------
   One search box -> runs that search across every store you've linked.
   Everything is saved in your own browser (localStorage). No accounts,
   no servers, nothing leaves your device.
================================================================== */

const KEY_STORES = "shopHub.stores";
const KEY_SAVED  = "shopHub.saved";
const KEY_RECENT = "shopHub.recent";

const EMOJIS = ["🛒","👗","👟","💄","📚","🎮","🏠","🐾","🍔","💻","🎀","🧸","🕯️","🌿","💍","🧴","🍩","🎨","👑","✨"];

/* ---------------- storage helpers ---------------- */

function uid() {
  if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
  return "id-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);
}

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn("Could not save to localStorage:", e);
  }
}

/* ---------------- catalog lookup ---------------- */

function hostOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return "";
  }
}

// Find a catalog entry by typed name, or by the hostname of a URL.
function lookupCatalog(text) {
  if (!text) return null;
  const t = text.trim().toLowerCase();
  if (!t) return null;

  const host = hostOf(t.startsWith("http") ? t : "https://" + t);
  for (const entry of STORE_CATALOG) {
    if (host && hostOf(entry.url) === host) return entry;
    if (entry.name.toLowerCase() === t) return entry;
    if (entry.match.some(m => m === t)) return entry;
  }
  return null;
}

function suggestCatalog(text, limit = 6) {
  const t = (text || "").trim().toLowerCase();
  if (!t) return [];
  return STORE_CATALOG
    .filter(e => e.name.toLowerCase().includes(t) || e.match.some(m => m.includes(t)))
    .slice(0, limit);
}

/* ---------------- search URL building ---------------- */

// Turn a store + query into the URL that shows that store's results.
// Stores without a template fall back to a site-scoped Google search,
// which works everywhere but is a little less precise.
function buildSearchUrl(store, query) {
  const q = encodeURIComponent(query.trim());
  if (store.searchUrl && store.searchUrl.includes("{q}")) {
    return store.searchUrl.replace("{q}", q);
  }
  const host = hostOf(store.url);
  return "https://www.google.com/search?q=" + q + (host ? "+site%3A" + host : "");
}

function usesFallback(store) {
  return !(store.searchUrl && store.searchUrl.includes("{q}"));
}

/* ---------------- state ---------------- */

const SEED = [
  { id: uid(), name: "Target",   url: "https://www.target.com",  searchUrl: "https://www.target.com/s?searchTerm={q}", category: "General",  emoji: "🎯", fav: true },
  { id: uid(), name: "Etsy",     url: "https://www.etsy.com",    searchUrl: "https://www.etsy.com/search?q={q}",       category: "Handmade", emoji: "🎨", fav: true },
  { id: uid(), name: "Sephora",  url: "https://www.sephora.com", searchUrl: "https://www.sephora.com/search?keyword={q}", category: "Beauty", emoji: "💄", fav: false },
];

let stores = read(KEY_STORES, null);
if (!stores) {
  stores = SEED;
  write(KEY_STORES, stores);
}

// Backfill search templates for stores saved before this feature existed.
let migrated = false;
stores.forEach(s => {
  if (!s.searchUrl) {
    const hit = lookupCatalog(s.url) || lookupCatalog(s.name);
    if (hit) { s.searchUrl = hit.search; migrated = true; }
  }
});
if (migrated) write(KEY_STORES, stores);

let saved = read(KEY_SAVED, []);
let recents = read(KEY_RECENT, []);

let activeView = "stores";
let activeCategory = "All";
let storeFilter = "";
let selectedEmoji = EMOJIS[0];

let currentQuery = "";
let searchScope = "All";
let visited = new Set();

/* ---------------- element refs ---------------- */

const $ = id => document.getElementById(id);

const shopInput      = $("shopInput");
const storeGrid      = $("storeGrid");
const storesEmpty    = $("storesEmpty");
const categoryChips  = $("categoryChips");
const storeFilterIn  = $("storeFilter");
const recentsRow     = $("recentsRow");
const resultGrid     = $("resultGrid");
const resultsTitle   = $("resultsTitle");
const progressFill   = $("progressFill");
const progressLabel  = $("progressLabel");
const scopeChips     = $("scopeChips");
const popupHint      = $("popupHint");
const savedGrid      = $("savedGrid");
const savedEmpty     = $("savedEmpty");
const savedCount     = $("savedCount");

/* ---------------- rendering: my stores ---------------- */

function hashHue(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = str.charCodeAt(i) + ((h << 5) - h);
  return Math.abs(h) % 360;
}

function esc(str) {
  const d = document.createElement("div");
  d.textContent = str == null ? "" : String(str);
  return d.innerHTML;
}

function categories() {
  const cats = new Set(stores.map(s => s.category || "Uncategorized"));
  return ["All", "Favorites", ...Array.from(cats).sort()];
}

function renderChips() {
  categoryChips.innerHTML = "";
  categories().forEach(cat => {
    const chip = document.createElement("div");
    chip.className = "chip" + (cat === activeCategory ? " active" : "");
    chip.textContent = cat === "Favorites" ? "⭐ Favorites" : cat;
    chip.onclick = () => { activeCategory = cat; renderStores(); renderChips(); };
    categoryChips.appendChild(chip);
  });
}

function renderStores() {
  const term = storeFilter.toLowerCase();
  const list = stores.filter(s => {
    const matchesText = s.name.toLowerCase().includes(term) ||
                        (s.category || "").toLowerCase().includes(term);
    const matchesCat = activeCategory === "All" ||
                       (activeCategory === "Favorites" && s.fav) ||
                       s.category === activeCategory;
    return matchesText && matchesCat;
  });

  storeGrid.innerHTML = "";
  storesEmpty.style.display = list.length ? "none" : "block";

  list.forEach(store => {
    const card = document.createElement("a");
    card.className = "store-card";
    card.href = store.url;
    card.target = "_blank";
    card.rel = "noopener noreferrer";
    card.innerHTML = `
      <button class="fav-star ${store.fav ? "active" : ""}" title="Favorite" aria-label="Favorite">⭐</button>
      <div class="card-actions">
        <button class="icon-btn edit-btn" title="Edit" aria-label="Edit">✏️</button>
        <button class="icon-btn del-btn" title="Remove" aria-label="Remove">🗑️</button>
      </div>
      <div class="store-emoji" style="background:hsl(${hashHue(store.name)}, 70%, 91%);">${esc(store.emoji || "🛍️")}</div>
      <div class="store-name">${esc(store.name)}</div>
      <div class="store-category">${esc(store.category || "Uncategorized")}</div>
      ${usesFallback(store) ? '<div class="no-search-flag">no direct search</div>' : ""}
    `;

    card.querySelector(".fav-star").onclick = e => {
      e.preventDefault(); e.stopPropagation();
      store.fav = !store.fav;
      write(KEY_STORES, stores);
      renderStores();
    };
    card.querySelector(".edit-btn").onclick = e => {
      e.preventDefault(); e.stopPropagation();
      openStoreModal(store);
    };
    card.querySelector(".del-btn").onclick = e => {
      e.preventDefault(); e.stopPropagation();
      if (confirm(`Remove ${store.name} from your Shop Hub?`)) {
        stores = stores.filter(s => s.id !== store.id);
        write(KEY_STORES, stores);
        renderChips(); renderStores();
      }
    };

    storeGrid.appendChild(card);
  });
}

/* ---------------- rendering: results dashboard ---------------- */

function scopeOptions() {
  const cats = new Set(stores.map(s => s.category || "Uncategorized"));
  return ["All", "Favorites", ...Array.from(cats).sort()];
}

function storesInScope() {
  return stores.filter(s =>
    searchScope === "All" ||
    (searchScope === "Favorites" && s.fav) ||
    s.category === searchScope
  );
}

function renderScopeChips() {
  scopeChips.innerHTML = "";
  scopeOptions().forEach(cat => {
    const chip = document.createElement("div");
    chip.className = "chip" + (cat === searchScope ? " active" : "");
    chip.textContent = cat === "All" ? "All my stores"
                     : cat === "Favorites" ? "⭐ Favorites only"
                     : cat;
    chip.onclick = () => { searchScope = cat; renderResults(); };
    scopeChips.appendChild(chip);
  });
}

function renderResults() {
  const list = storesInScope();

  resultsTitle.innerHTML = `Shopping for <span>“${esc(currentQuery)}”</span>`;
  renderScopeChips();

  const done = list.filter(s => visited.has(s.id)).length;
  progressFill.style.width = list.length ? (done / list.length * 100) + "%" : "0%";
  progressLabel.textContent = `${done} of ${list.length} store${list.length === 1 ? "" : "s"} checked`;

  resultGrid.innerHTML = "";

  list.forEach(store => {
    const url = buildSearchUrl(store, currentQuery);
    const card = document.createElement("div");
    card.className = "result-card" + (visited.has(store.id) ? " visited" : "");
    card.innerHTML = `
      <div class="visited-tick">✓</div>
      <div class="result-top">
        <div class="store-emoji" style="background:hsl(${hashHue(store.name)}, 70%, 91%);">${esc(store.emoji || "🛍️")}</div>
        <div class="result-meta">
          <div class="n">${esc(store.name)}</div>
          <div class="c">${esc(store.category || "Uncategorized")}</div>
        </div>
      </div>
      <div class="result-actions">
        <a class="btn-primary open-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">See results ↗</a>
        <button class="btn-ghost save-btn" title="Save something you found here">💖</button>
      </div>
      ${usesFallback(store)
        ? '<div class="fallback-note">Searching this store through Google — add a search link in Edit for exact results.</div>'
        : ""}
    `;

    card.querySelector(".open-link").addEventListener("click", () => {
      visited.add(store.id);
      renderResults();
    });

    card.querySelector(".save-btn").onclick = () => openSaveModal(store, currentQuery);

    resultGrid.appendChild(card);
  });
}

function runSearch(query) {
  const q = (query || "").trim();
  if (!q) return;

  currentQuery = q;
  visited = new Set();
  popupHint.style.display = "none";

  recents = [q, ...recents.filter(r => r.toLowerCase() !== q.toLowerCase())].slice(0, 6);
  write(KEY_RECENT, recents);
  renderRecents();

  shopInput.value = q;
  switchView("results");
  renderResults();
}

function openAll() {
  const list = storesInScope();
  if (!list.length) return;

  let blocked = 0;
  list.forEach(store => {
    const win = window.open(buildSearchUrl(store, currentQuery), "_blank", "noopener");
    if (win) visited.add(store.id); else blocked++;
  });

  popupHint.style.display = blocked ? "block" : "none";
  if (blocked) {
    popupHint.textContent =
      `Your browser blocked ${blocked} of ${list.length} tabs. Allow pop-ups for this page ` +
      `(look for the blocked-popup icon in the address bar), or just click the stores one at a time.`;
  }
  renderResults();
}

/* ---------------- rendering: saved ---------------- */

function renderSaved() {
  savedCount.textContent = saved.length
    ? `${saved.length} item${saved.length === 1 ? "" : "s"} saved`
    : "";
  savedGrid.innerHTML = "";
  savedEmpty.style.display = saved.length ? "none" : "block";

  saved.forEach(item => {
    const card = document.createElement("div");
    card.className = "saved-card";
    card.innerHTML = `
      <div class="card-actions">
        <button class="icon-btn del-btn" title="Remove" aria-label="Remove">🗑️</button>
      </div>
      <div class="s">${esc(item.storeEmoji || "🛍️")} ${esc(item.storeName)}</div>
      <div class="t">${esc(item.title)}</div>
      ${item.price ? `<div class="p">${esc(item.price)}</div>` : ""}
      ${item.note ? `<div class="note">${esc(item.note)}</div>` : ""}
      ${item.url ? `<a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">Open ↗</a>` : ""}
    `;
    card.querySelector(".del-btn").onclick = () => {
      if (confirm(`Remove “${item.title}” from your saved items?`)) {
        saved = saved.filter(s => s.id !== item.id);
        write(KEY_SAVED, saved);
        renderSaved();
      }
    };
    savedGrid.appendChild(card);
  });
}

function renderRecents() {
  recentsRow.innerHTML = "";
  if (!recents.length) return;

  const label = document.createElement("span");
  label.textContent = "Recent:";
  recentsRow.appendChild(label);

  recents.forEach(r => {
    const pill = document.createElement("button");
    pill.className = "recent-pill";
    pill.textContent = r;
    pill.onclick = () => runSearch(r);
    recentsRow.appendChild(pill);
  });
}

/* ---------------- views ---------------- */

function switchView(view) {
  activeView = view;
  document.querySelectorAll(".view").forEach(v => {
    v.classList.toggle("active", v.dataset.view === view);
  });
  document.querySelectorAll(".tab").forEach(t => {
    t.classList.toggle("active", t.dataset.view === view);
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ---------------- store modal ---------------- */

const storeOverlay   = $("storeOverlay");
const storeModalTitle= $("storeModalTitle");
const fEditId        = $("editId");
const fName          = $("storeName");
const fUrl           = $("storeUrl");
const fSearch        = $("storeSearchUrl");
const fCategory      = $("storeCategory");
const emojiPicker    = $("emojiPicker");
const suggestionsBox = $("suggestions");
const testLink       = $("testLink");

function renderEmojiPicker() {
  emojiPicker.innerHTML = "";
  EMOJIS.forEach(e => {
    const el = document.createElement("div");
    el.className = "emoji-choice" + (e === selectedEmoji ? " selected" : "");
    el.textContent = e;
    el.onclick = () => { selectedEmoji = e; renderEmojiPicker(); };
    emojiPicker.appendChild(el);
  });
}

function updateTestLink() {
  const raw = fSearch.value.trim();
  if (raw.includes("{q}")) {
    testLink.href = raw.replace("{q}", encodeURIComponent("white sneakers"));
    testLink.style.display = "inline-block";
  } else {
    testLink.style.display = "none";
  }
}

function openStoreModal(store) {
  fEditId.value  = store ? store.id : "";
  fName.value    = store ? store.name : "";
  fUrl.value     = store ? store.url : "";
  fSearch.value  = store ? (store.searchUrl || "") : "";
  fCategory.value= store ? (store.category || "") : "";
  selectedEmoji  = store ? (store.emoji || EMOJIS[0]) : EMOJIS[0];
  storeModalTitle.textContent = store ? "Edit store" : "Add a store";
  suggestionsBox.classList.remove("open");
  renderEmojiPicker();
  updateTestLink();
  storeOverlay.classList.add("open");
  fName.focus();
}

function closeStoreModal() {
  storeOverlay.classList.remove("open");
  suggestionsBox.classList.remove("open");
}

function applyCatalogEntry(entry) {
  fName.value     = entry.name;
  fUrl.value      = entry.url;
  fSearch.value   = entry.search;
  fCategory.value = entry.category;
  selectedEmoji   = entry.emoji;
  renderEmojiPicker();
  updateTestLink();
  suggestionsBox.classList.remove("open");
}

fName.addEventListener("input", () => {
  const hits = suggestCatalog(fName.value);
  suggestionsBox.innerHTML = "";
  if (!hits.length) { suggestionsBox.classList.remove("open"); return; }

  hits.forEach(entry => {
    const row = document.createElement("div");
    row.className = "suggestion";
    row.innerHTML = `<span>${esc(entry.emoji)}</span><span>${esc(entry.name)}</span><span class="cat">${esc(entry.category)}</span>`;
    row.onclick = () => applyCatalogEntry(entry);
    suggestionsBox.appendChild(row);
  });
  suggestionsBox.classList.add("open");
});

// If you paste a URL for a store we know, fill in its search template.
fUrl.addEventListener("blur", () => {
  if (fSearch.value.trim()) return;
  const entry = lookupCatalog(fUrl.value);
  if (entry) {
    fSearch.value = entry.search;
    if (!fCategory.value.trim()) fCategory.value = entry.category;
    updateTestLink();
  }
});

fSearch.addEventListener("input", updateTestLink);

$("saveStore").onclick = () => {
  const id       = fEditId.value;
  const name     = fName.value.trim();
  const urlRaw   = fUrl.value.trim();
  const category = fCategory.value.trim() || "Uncategorized";
  let searchUrl  = fSearch.value.trim();

  if (!name || !urlRaw) {
    alert("Please fill in a store name and its website.");
    return;
  }
  if (searchUrl && !searchUrl.includes("{q}")) {
    alert("The search link needs {q} where your search term should go.\n\nExample: https://www.target.com/s?searchTerm={q}");
    return;
  }

  const url = /^https?:\/\//i.test(urlRaw) ? urlRaw : "https://" + urlRaw;
  if (searchUrl && !/^https?:\/\//i.test(searchUrl)) searchUrl = "https://" + searchUrl;

  if (id) {
    const store = stores.find(s => s.id === id);
    Object.assign(store, { name, url, searchUrl, category, emoji: selectedEmoji });
  } else {
    stores.push({ id: uid(), name, url, searchUrl, category, emoji: selectedEmoji, fav: false });
  }

  write(KEY_STORES, stores);
  closeStoreModal();
  renderChips();
  renderStores();
  if (activeView === "results") renderResults();
};

/* ---------------- save-an-item modal ---------------- */

const saveOverlay = $("saveOverlay");
const sTitle      = $("itemTitle");
const sPrice      = $("itemPrice");
const sUrl        = $("itemUrl");
const sNote       = $("itemNote");
const sStoreLabel = $("itemStoreLabel");
let saveContext   = null;

function openSaveModal(store, prefillTitle) {
  saveContext = store;
  sStoreLabel.textContent = `${store.emoji || "🛍️"} ${store.name}`;
  sTitle.value = prefillTitle || "";
  sPrice.value = "";
  sUrl.value   = "";
  sNote.value  = "";
  saveOverlay.classList.add("open");
  sTitle.focus();
  sTitle.select();
}

function closeSaveModal() { saveOverlay.classList.remove("open"); }

$("saveItem").onclick = () => {
  const title = sTitle.value.trim();
  if (!title) { alert("Give this item a name so you can find it later."); return; }

  let url = sUrl.value.trim();
  if (url && !/^https?:\/\//i.test(url)) url = "https://" + url;

  saved.unshift({
    id: uid(),
    title,
    price: sPrice.value.trim(),
    url,
    note: sNote.value.trim(),
    storeName: saveContext ? saveContext.name : "",
    storeEmoji: saveContext ? saveContext.emoji : "🛍️",
    createdAt: Date.now(),
  });

  write(KEY_SAVED, saved);
  closeSaveModal();
  renderSaved();
};

/* ---------------- wiring ---------------- */

$("shopGo").onclick = () => runSearch(shopInput.value);
shopInput.addEventListener("keydown", e => { if (e.key === "Enter") runSearch(shopInput.value); });

storeFilterIn.addEventListener("input", e => { storeFilter = e.target.value; renderStores(); });

document.querySelectorAll(".tab").forEach(tab => {
  tab.onclick = () => switchView(tab.dataset.view);
});

$("openAddModal").onclick = () => openStoreModal(null);
$("addFirstStore").onclick = () => openStoreModal(null);
$("cancelStore").onclick = closeStoreModal;
$("cancelItem").onclick = closeSaveModal;
$("openAllBtn").onclick = openAll;
$("resetVisited").onclick = () => { visited = new Set(); renderResults(); };

storeOverlay.onclick = e => { if (e.target === storeOverlay) closeStoreModal(); };
saveOverlay.onclick  = e => { if (e.target === saveOverlay)  closeSaveModal(); };

document.addEventListener("keydown", e => {
  if (e.key === "Escape") { closeStoreModal(); closeSaveModal(); }
});

// Hosted as a plain file or on GitHub Pages, a normal download link works.
// Inside the claude.ai artifact viewer, pages can't start their own downloads,
// so we hand the file to the host's save prompt instead.
$("exportBtn").onclick = async () => {
  const json = JSON.stringify({ stores, saved }, null, 2);
  const filename = "shop-hub-backup.json";

  const claudeHost = typeof claude !== "undefined" && claude.use ? claude : null;
  if (claudeHost) {
    try {
      const downloads = await claudeHost.use("downloads");
      if (downloads) {
        try {
          await downloads.save({ filename, data: json });
        } catch (err) {
          if (err && err.code !== "declined") {
            alert("Couldn't save your backup here. Try opening Shop Hub as its own page.");
          }
        }
        return;
      }
    } catch { /* fall through to the plain download */ }
  }

  const blob = new Blob([json], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
};

$("importBtn").onclick = () => $("importFile").click();
$("importFile").onchange = e => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (Array.isArray(data.stores)) { stores = data.stores; write(KEY_STORES, stores); }
      if (Array.isArray(data.saved))  { saved  = data.saved;  write(KEY_SAVED, saved); }
      renderChips(); renderStores(); renderSaved();
      alert("Backup restored!");
    } catch {
      alert("That file didn't look like a Shop Hub backup.");
    }
    e.target.value = "";
  };
  reader.readAsText(file);
};

/* ---------------- go ---------------- */

renderChips();
renderStores();
renderSaved();
renderRecents();
switchView("stores");
