/* ==============================
   main.js｜入口：開頁流程與事件綁定
   職責：呼叫 api.js + ui.js，綁定所有使用者事件
   注意：所有事件用 addEventListener，不用 onclick 屬性
   ============================== */

/* ---------- 全域狀態（唯一存放點）---------- */

let allDestinations = [];   // 全部景點原始資料
let filteredList = [];      // 目前篩選後的景點
let activeCategory = 'all'; // 目前選中的類別
let activeCity = 'all';     // 目前選中的縣市
let currentDestination = null; // Modal 目前顯示的景點
let currentPage = 1;        // 目前分頁頁碼
const PAGE_SIZE = 18;       // 每頁筆數

/* ==============================
   開頁流程
   ============================== */

async function init() {
  animateHero();
  renderLoading();

  try {
    allDestinations = await fetchDestinations();

    renderCityFilter(allDestinations);
    applyFilters();
    renderStats(allDestinations.length, filteredList.length, getFavorites().length);
    updateNavFavBadge(getFavorites().length);

  } catch (err) {
    renderError(err.message);
  }
}

/* ==============================
   篩選邏輯（搜尋 + 類別 + 縣市）
   ============================== */

function applyFilters() {
  const keyword = document.getElementById('searchInput').value.trim().toLowerCase();

  filteredList = allDestinations.filter(d => {
    const matchCategory = activeCategory === 'all' || d.category === activeCategory;
    const matchCity     = activeCity === 'all'     || d.city === activeCity;
    const matchKeyword  = !keyword ||
      d.name.toLowerCase().includes(keyword) ||
      d.description.toLowerCase().includes(keyword);
    return matchCategory && matchCity && matchKeyword;
  });

  currentPage = 1;
  renderPage();
}

function renderPage() {
  const start    = (currentPage - 1) * PAGE_SIZE;
  const pageData = filteredList.slice(start, start + PAGE_SIZE);
  renderDestinations(pageData);
  renderPagination(filteredList.length, currentPage, PAGE_SIZE);
  renderStats(allDestinations.length, filteredList.length, getFavorites().length);
}

/* ==============================
   事件綁定
   ============================== */

/* --- 搜尋框即時過濾（輸入 / 按鈕 / Enter 鍵）--- */
document.getElementById('searchInput').addEventListener('input', applyFilters);
document.getElementById('searchBtn').addEventListener('click', applyFilters);
document.getElementById('searchInput').addEventListener('keydown', function (e) {
  if (e.key === 'Enter') applyFilters();
});

/* --- 類別篩選（事件委派）--- */
document.getElementById('categoryFilter').addEventListener('click', function (e) {
  const btn = e.target.closest('[data-category]');
  if (!btn) return;

  activeCategory = btn.dataset.category;

  this.querySelectorAll('button').forEach(b => {
    b.classList.toggle('btn-primary', b === btn);
    b.classList.toggle('btn-outline-primary', b !== btn);
    b.classList.toggle('active', b === btn);
  });

  applyFilters();
});

/* --- 縣市篩選（事件委派，動態按鈕需用委派）--- */
document.getElementById('cityFilter').addEventListener('click', function (e) {
  const btn = e.target.closest('[data-city]');
  if (!btn) return;

  activeCity = btn.dataset.city;

  this.querySelectorAll('button').forEach(b => {
    b.classList.toggle('btn-success', b === btn);
    b.classList.toggle('btn-outline-success', b !== btn);
    b.classList.toggle('active', b === btn);
  });

  applyFilters();
});

/* --- 景點卡片：收藏按鈕 + 查看詳情（事件委派）--- */
document.getElementById('cardContainer').addEventListener('click', function (e) {
  /* 收藏按鈕 */
  const favBtn = e.target.closest('.favorite-btn[data-id]');
  if (favBtn) {
    const id = favBtn.dataset.id;
    toggleFavorite(id);
    updateAllFavoriteButtons();
    updateNavFavBadge(getFavorites().length);
    renderStats(allDestinations.length, filteredList.length, getFavorites().length);
    return;
  }

  /* 查看詳情按鈕 */
  const detailBtn = e.target.closest('.detail-btn[data-id]');
  if (detailBtn) {
    const id = detailBtn.dataset.id;
    currentDestination = allDestinations.find(d => d.id === id);
    if (currentDestination) {
      renderModal(currentDestination);
      bootstrap.Modal.getOrCreateInstance(document.getElementById('destinationModal')).show();
    }
  }
});

/* --- 收藏頁：收藏按鈕 + 查看詳情（事件委派）--- */
document.getElementById('favCardContainer').addEventListener('click', function (e) {
  /* 取消收藏 */
  const favBtn = e.target.closest('.favorite-btn[data-id]');
  if (favBtn) {
    const id = favBtn.dataset.id;
    toggleFavorite(id);
    const favIds = getFavorites();
    const favDests = allDestinations.filter(d => favIds.includes(d.id));
    renderFavoriteCards(favDests);
    updateAllFavoriteButtons();
    updateNavFavBadge(favIds.length);
    renderStats(allDestinations.length, filteredList.length, favIds.length);
    return;
  }

  /* 查看詳情 */
  const detailBtn = e.target.closest('.detail-btn[data-id]');
  if (detailBtn) {
    const id = detailBtn.dataset.id;
    currentDestination = allDestinations.find(d => d.id === id);
    if (currentDestination) {
      renderModal(currentDestination);
      bootstrap.Modal.getOrCreateInstance(document.getElementById('destinationModal')).show();
    }
  }
});

/* --- Modal：收藏按鈕 --- */
document.getElementById('modalFavoriteBtn').addEventListener('click', function () {
  const id = this.dataset.id;
  toggleFavorite(id);
  updateModalFavoriteBtn(id);
  updateAllFavoriteButtons();
  updateNavFavBadge(getFavorites().length);
  renderStats(allDestinations.length, filteredList.length, getFavorites().length);
});

/* --- Modal：查詢天氣按鈕 --- */
document.getElementById('weatherBtn').addEventListener('click', async function () {
  const lat = parseFloat(this.dataset.lat);
  const lng = parseFloat(this.dataset.lng);
  renderWeatherLoading();
  try {
    const weather = await fetchWeather(lat, lng);
    renderWeather(weather);
  } catch (err) {
    renderWeatherError();
  }
});

/* --- Navbar：探索景點 --- */
document.getElementById('navExplore').addEventListener('click', function (e) {
  e.preventDefault();
  showExploreSection();
});

/* --- Navbar：我的收藏 --- */
document.getElementById('navFavorites').addEventListener('click', function (e) {
  e.preventDefault();
  const favIds = getFavorites();
  const favDests = allDestinations.filter(d => favIds.includes(d.id));
  renderFavoriteCards(favDests);
  showFavoritesSection();
});

/* --- 收藏頁「前往探索景點」按鈕 --- */
document.getElementById('goExploreBtn').addEventListener('click', function () {
  showExploreSection();
});

/* --- 分頁導覽（事件委派）--- */
document.getElementById('pagination').addEventListener('click', function (e) {
  e.preventDefault();
  const link = e.target.closest('a[data-page]');
  if (!link) return;
  const page = parseInt(link.dataset.page, 10);
  const totalPages = Math.ceil(filteredList.length / PAGE_SIZE);
  if (page < 1 || page > totalPages) return;
  currentPage = page;
  renderPage();
  document.getElementById('exploreSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

/* --- Modal 關閉時重置天氣區塊（避免舊資料殘留）--- */
document.getElementById('destinationModal').addEventListener('hidden.bs.modal', function () {
  renderWeatherIdle();
});

/* ==============================
   啟動
   ============================== */
init();
