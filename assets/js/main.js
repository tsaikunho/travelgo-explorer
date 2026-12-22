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

let userLat = null;         // 距離排序基準緯度
let userLng = null;         // 距離排序基準經度
let sortByDistance = false; // 是否啟用距離排序

/* 22 縣市中心座標（距離排序「指定縣市」用）*/
const CITY_CENTERS = {
  '台北市': [25.0330, 121.5654], '新北市': [25.0169, 121.4627],
  '基隆市': [25.1276, 121.7392], '桃園市': [24.9936, 121.3010],
  '新竹市': [24.8138, 120.9675], '新竹縣': [24.8387, 121.0177],
  '苗栗縣': [24.5602, 120.8214], '台中市': [24.1477, 120.6736],
  '彰化縣': [24.0518, 120.5161], '南投縣': [23.9609, 120.9718],
  '雲林縣': [23.7092, 120.4313], '嘉義市': [23.4800, 120.4491],
  '嘉義縣': [23.4518, 120.2554], '台南市': [22.9999, 120.2269],
  '高雄市': [22.6273, 120.3014], '屏東縣': [22.5519, 120.5487],
  '宜蘭縣': [24.6941, 121.7378], '花蓮縣': [23.9871, 121.6015],
  '台東縣': [22.7972, 121.0712], '澎湖縣': [23.5711, 119.5793],
  '金門縣': [24.4493, 118.3765], '連江縣': [26.1605, 119.9517],
};

/* ==============================
   開頁流程
   ============================== */

async function init() {
  animateHero();
  renderLoading();

  try {
    allDestinations = await fetchDestinations();

    renderCityFilter(allDestinations);
    renderCitySelectOptions(CITY_CENTERS);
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

/* Haversine 公式：兩點球面距離（km）*/
function haversine(lat1, lng1, lat2, lng2) {
  const R    = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a    = Math.sin(dLat / 2) ** 2
             + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180)
             * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getSortedList(list) {
  if (!sortByDistance || userLat === null) return list;
  return [...list]
    .map(d => ({ ...d, distance: haversine(userLat, userLng, d.lat, d.lng) }))
    .sort((a, b) => a.distance - b.distance);
}

function setDistanceOrigin(lat, lng, label) {
  userLat = lat;
  userLng = lng;
  sortByDistance = true;
  document.getElementById('distanceBadge').textContent = `📍 ${label}`;
  document.getElementById('distanceBadge').classList.remove('d-none');
  document.getElementById('clearDistanceBtn').classList.remove('d-none');
}

function clearDistanceSort() {
  userLat = null;
  userLng = null;
  sortByDistance = false;
  document.getElementById('distanceBadge').classList.add('d-none');
  document.getElementById('clearDistanceBtn').classList.add('d-none');
  document.getElementById('citySelect').value = '';
}

function renderPage() {
  const start    = (currentPage - 1) * PAGE_SIZE;
  const sorted   = getSortedList(filteredList);
  const pageData = sorted.slice(start, start + PAGE_SIZE);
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

/* --- 距離排序：目前位置 --- */
document.getElementById('locateBtn').addEventListener('click', function () {
  if (!navigator.geolocation) {
    alert('您的瀏覽器不支援定位功能');
    return;
  }
  this.disabled = true;
  this.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span>定位中…';
  navigator.geolocation.getCurrentPosition(
    pos => {
      setDistanceOrigin(pos.coords.latitude, pos.coords.longitude, '目前位置');
      currentPage = 1;
      renderPage();
      this.disabled = false;
      this.innerHTML = '<i class="bi bi-geo-alt-fill me-1"></i>目前位置';
    },
    () => {
      alert('無法取得位置，請確認已允許定位權限。');
      this.disabled = false;
      this.innerHTML = '<i class="bi bi-geo-alt-fill me-1"></i>目前位置';
    },
    { timeout: 10000 }
  );
});

/* --- 距離排序：指定縣市 --- */
document.getElementById('citySelect').addEventListener('change', function () {
  const city = this.value;
  if (!city) return;
  const [lat, lng] = CITY_CENTERS[city];
  setDistanceOrigin(lat, lng, city);
  currentPage = 1;
  renderPage();
});

/* --- 清除距離排序 --- */
document.getElementById('clearDistanceBtn').addEventListener('click', function () {
  clearDistanceSort();
  currentPage = 1;
  renderPage();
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
