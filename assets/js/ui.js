/* ==============================
   ui.js｜畫面渲染
   職責：所有 DOM 操作，不做資料存取
   ============================== */

/* ---------- 防呆三態 ---------- */

function renderLoading() {
  document.getElementById('loadingState').classList.remove('d-none');
  document.getElementById('emptyState').classList.add('d-none');
  document.getElementById('errorState').classList.add('d-none');
  document.getElementById('cardContainer').innerHTML = '';
}

function renderEmpty() {
  document.getElementById('loadingState').classList.add('d-none');
  document.getElementById('emptyState').classList.remove('d-none');
  document.getElementById('errorState').classList.add('d-none');
}

function renderError(msg) {
  document.getElementById('loadingState').classList.add('d-none');
  document.getElementById('emptyState').classList.add('d-none');
  document.getElementById('errorState').classList.remove('d-none');
  document.getElementById('errorMsg').textContent = msg || '';
}

function hideStates() {
  document.getElementById('loadingState').classList.add('d-none');
  document.getElementById('emptyState').classList.add('d-none');
  document.getElementById('errorState').classList.add('d-none');
}

/* ---------- 分類 Badge 顏色對應 ---------- */

function getCategoryColor(category) {
  const colorMap = {
    '自然': 'success',
    '文化': 'warning text-dark',
    '美食': 'danger',
    '購物': 'info text-dark',
  };
  return colorMap[category] || 'secondary';
}

/* ---------- 評分顯示 ---------- */

function renderStars(rating) {
  const full  = Math.floor(rating);
  const half  = rating - full >= 0.5 ? 1 : 0;
  const empty = 5 - full - half;
  return (
    '<i class="bi bi-star-fill text-warning"></i>'.repeat(full) +
    (half ? '<i class="bi bi-star-half text-warning"></i>' : '') +
    '<i class="bi bi-star text-warning"></i>'.repeat(empty)
  );
}

/* ---------- 景點卡片 ---------- */

function renderDestinations(list) {
  hideStates();
  const container = document.getElementById('cardContainer');

  if (!list || list.length === 0) {
    renderEmpty();
    return;
  }

  container.innerHTML = list.map(d => {
    const distHtml = d.distance !== undefined
      ? `<p class="card-text small text-primary mb-1">
           <i class="bi bi-signpost-split me-1"></i>${
             d.distance < 1
               ? Math.round(d.distance * 1000) + ' m'
               : d.distance.toFixed(1) + ' km'
           }
         </p>`
      : '';
    return `
    <div class="col-12 col-md-6 col-xl-4">
      <div class="card h-100 destination-card shadow-sm" data-id="${d.id}">
        <div class="card-img-wrapper">
          <img src="${d.imageUrl}" class="card-img-top" alt="${d.name}" loading="lazy">
        </div>
        <div class="card-body d-flex flex-column">
          <div class="d-flex justify-content-between align-items-start mb-2">
            <div>
              <span class="badge bg-${getCategoryColor(d.category)} me-1">${d.category}</span>
              <span class="badge bg-secondary">${d.city}</span>
            </div>
            <button class="btn btn-sm btn-outline-danger favorite-btn ${isFavorite(d.id) ? 'is-favorited' : ''}"
              data-id="${d.id}" aria-label="收藏 ${d.name}">
              <i class="bi ${isFavorite(d.id) ? 'bi-heart-fill' : 'bi-heart'}"></i>
            </button>
          </div>
          <h5 class="card-title mb-1">${d.name}</h5>
          <p class="card-text small text-muted mb-2">
            <i class="bi bi-geo-alt me-1"></i>${d.address}
          </p>
          ${distHtml}
          <p class="card-text small description-text flex-grow-1">${d.description}</p>
          <div class="d-flex justify-content-between align-items-center mt-3 pt-2 border-top">
            <span class="small">${renderStars(d.rating)} <span class="text-muted">${d.rating}</span></span>
            <button class="btn btn-sm btn-primary detail-btn" data-id="${d.id}">
              <i class="bi bi-info-circle me-1"></i>查看詳情
            </button>
          </div>
        </div>
      </div>
    </div>`;
  }).join('');

  animateCards('#cardContainer .destination-card');
}

/* ---------- 收藏卡片（同結構，加「取消收藏」說明） ---------- */

function renderFavoriteCards(list) {
  const container = document.getElementById('favCardContainer');
  const emptyState = document.getElementById('favEmptyState');
  const countEl = document.getElementById('favCount');

  countEl.textContent = list.length;

  if (!list || list.length === 0) {
    emptyState.classList.remove('d-none');
    container.innerHTML = '';
    return;
  }

  emptyState.classList.add('d-none');
  container.innerHTML = list.map(d => `
    <div class="col-12 col-md-6 col-xl-4">
      <div class="card h-100 destination-card shadow-sm" data-id="${d.id}">
        <div class="card-img-wrapper">
          <img src="${d.imageUrl}" class="card-img-top" alt="${d.name}" loading="lazy">
        </div>
        <div class="card-body d-flex flex-column">
          <div class="d-flex justify-content-between align-items-start mb-2">
            <div>
              <span class="badge bg-${getCategoryColor(d.category)} me-1">${d.category}</span>
              <span class="badge bg-secondary">${d.city}</span>
            </div>
            <button class="btn btn-sm btn-danger favorite-btn is-favorited"
              data-id="${d.id}" aria-label="取消收藏 ${d.name}">
              <i class="bi bi-heart-fill"></i>
            </button>
          </div>
          <h5 class="card-title mb-1">${d.name}</h5>
          <p class="card-text small text-muted mb-2">
            <i class="bi bi-geo-alt me-1"></i>${d.address}
          </p>
          <p class="card-text small description-text flex-grow-1">${d.description}</p>
          <div class="d-flex justify-content-between align-items-center mt-3 pt-2 border-top">
            <span class="small">${renderStars(d.rating)} <span class="text-muted">${d.rating}</span></span>
            <button class="btn btn-sm btn-primary detail-btn" data-id="${d.id}">
              <i class="bi bi-info-circle me-1"></i>查看詳情
            </button>
          </div>
        </div>
      </div>
    </div>
  `).join('');
}

/* ---------- Modal 填入景點資訊 ---------- */

function renderModal(d) {
  document.getElementById('modalImage').src = d.imageUrl;
  document.getElementById('modalImage').alt = d.name;
  document.getElementById('destinationModalLabel').textContent = d.name;
  document.getElementById('modalRating').textContent = d.rating;
  const addressEl = document.getElementById('modalAddress');
  addressEl.innerHTML = '';
  const mapLink = document.createElement('a');
  mapLink.href = `https://www.google.com/maps/?q=${d.lat},${d.lng}`;
  mapLink.target = '_blank';
  mapLink.rel = 'noopener noreferrer';
  mapLink.textContent = d.address;
  mapLink.className = 'link-primary';
  addressEl.appendChild(mapLink);
  document.getElementById('modalOpenHours').textContent = d.openHours;
  document.getElementById('modalDescription').textContent = d.description;

  document.getElementById('modalBadges').innerHTML = `
    <span class="badge bg-${getCategoryColor(d.category)} me-1">${d.category}</span>
    <span class="badge bg-secondary">${d.city}</span>
  `;

  document.getElementById('modalTags').innerHTML = (d.tags || [])
    .map(t => `<span class="badge bg-light text-dark border me-1">${t}</span>`)
    .join('');

  const favBtn = document.getElementById('modalFavoriteBtn');
  favBtn.dataset.id = d.id;
  updateModalFavoriteBtn(d.id);

  document.getElementById('weatherBtn').dataset.lat = d.lat;
  document.getElementById('weatherBtn').dataset.lng = d.lng;
  renderWeatherIdle();
}

function updateModalFavoriteBtn(id) {
  const favBtn = document.getElementById('modalFavoriteBtn');
  const faved = isFavorite(id);
  favBtn.classList.toggle('is-favorited', faved);
  favBtn.querySelector('i').className = `bi ${faved ? 'bi-heart-fill text-danger' : 'bi-heart text-secondary'} fs-5`;
}

/* ---------- Modal 天氣三態 ---------- */

function renderWeatherIdle() {
  document.getElementById('weatherLoading').classList.add('d-none');
  document.getElementById('weatherResult').classList.add('d-none');
  document.getElementById('weatherError').classList.add('d-none');
}

function renderWeatherLoading() {
  document.getElementById('weatherLoading').classList.remove('d-none');
  document.getElementById('weatherResult').classList.add('d-none');
  document.getElementById('weatherError').classList.add('d-none');
}

function renderWeather(data) {
  const info = getWeatherInfo(data.weathercode);
  document.getElementById('weatherLoading').classList.add('d-none');
  document.getElementById('weatherResult').classList.remove('d-none');
  document.getElementById('weatherError').classList.add('d-none');
  document.getElementById('weatherTemp').textContent = data.temperature;
  document.getElementById('weatherWind').textContent = data.windspeed;
  document.getElementById('weatherIcon').textContent = info.emoji;
  document.getElementById('weatherDesc').textContent = info.text;
}

function renderWeatherError() {
  document.getElementById('weatherLoading').classList.add('d-none');
  document.getElementById('weatherResult').classList.add('d-none');
  document.getElementById('weatherError').classList.remove('d-none');
}

/* ---------- 統計摘要 ---------- */

function renderStats(total, filtered, favCount) {
  document.getElementById('statTotal').textContent = total;
  document.getElementById('statFiltered').textContent = filtered;
  document.getElementById('statFavorites').textContent = favCount;
}

/* ---------- 收藏 Badge（Navbar）---------- */

function updateNavFavBadge(count) {
  const badge = document.getElementById('favBadge');
  badge.textContent = count;
  badge.classList.toggle('d-none', count === 0);
}

/* ---------- 更新所有卡片收藏按鈕狀態 ---------- */

function updateAllFavoriteButtons() {
  document.querySelectorAll('.favorite-btn[data-id]').forEach(btn => {
    const id = btn.dataset.id;
    const faved = isFavorite(id);
    btn.classList.toggle('is-favorited', faved);
    btn.querySelector('i').className = `bi ${faved ? 'bi-heart-fill' : 'bi-heart'}`;
    if (faved) {
      btn.classList.replace('btn-outline-danger', 'btn-danger');
    } else {
      btn.classList.replace('btn-danger', 'btn-outline-danger');
    }
  });
}

/* ---------- 分頁切換（探索 / 收藏）---------- */

function showExploreSection() {
  document.getElementById('exploreSection').classList.remove('d-none');
  document.getElementById('favoritesSection').classList.add('d-none');
  document.getElementById('navExplore').classList.add('active');
  document.getElementById('navFavorites').classList.remove('active');
}

function showFavoritesSection() {
  document.getElementById('exploreSection').classList.add('d-none');
  document.getElementById('favoritesSection').classList.remove('d-none');
  document.getElementById('navExplore').classList.remove('active');
  document.getElementById('navFavorites').classList.add('active');
}

/* ---------- 縣市篩選按鈕動態建立 ---------- */

function renderCityFilter(destinations) {
  const cities = ['all', ...new Set(destinations.map(d => d.city))];
  const container = document.getElementById('cityFilter');
  container.innerHTML = cities.map((city, i) => `
    <button type="button"
      class="btn btn-sm ${i === 0 ? 'btn-success active' : 'btn-outline-success'}"
      data-city="${city}">
      ${city === 'all' ? '全部縣市' : city}
    </button>
  `).join('');
}

/* ---------- 距離排序縣市下拉選單 ---------- */

function renderCitySelectOptions(cityCenters) {
  const sel = document.getElementById('citySelect');
  const opts = Object.keys(cityCenters).map(c => `<option value="${c}">${c}</option>`).join('');
  sel.innerHTML = '<option value="">指定縣市…</option>' + opts;
}

/* ---------- 分頁導覽列 ---------- */

function getPageNumbers(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = [1];
  const left  = current - 2;
  const right = current + 2;
  if (left > 2)         pages.push('...');
  for (let i = Math.max(2, left); i <= Math.min(total - 1, right); i++) pages.push(i);
  if (right < total - 1) pages.push('...');
  pages.push(total);
  return pages;
}

function renderPagination(total, page, pageSize) {
  const container  = document.getElementById('pagination');
  const totalPages = Math.ceil(total / pageSize);

  if (totalPages <= 1) { container.innerHTML = ''; return; }

  const pages   = getPageNumbers(page, totalPages);
  const isFirst = page === 1;
  const isLast  = page === totalPages;

  let html = '<nav aria-label="景點分頁"><ul class="pagination justify-content-center flex-wrap mb-0">';

  html += `<li class="page-item${isFirst ? ' disabled' : ''}">
    <a class="page-link" href="#" data-page="${page - 1}">上一頁</a></li>`;

  for (const p of pages) {
    if (p === '...') {
      html += '<li class="page-item disabled"><span class="page-link">…</span></li>';
    } else {
      html += `<li class="page-item${p === page ? ' active' : ''}">
        <a class="page-link" href="#" data-page="${p}">${p}</a></li>`;
    }
  }

  html += `<li class="page-item${isLast ? ' disabled' : ''}">
    <a class="page-link" href="#" data-page="${page + 1}">下一頁</a></li>`;

  html += '</ul></nav>';
  container.innerHTML = html;
}

/* ==============================
   GSAP 動畫（CDN 未載入時自動跳過）
   ============================== */

/* 景點卡片 stagger 淡入（每次渲染後呼叫）*/
function animateCards(selector) {
  if (typeof gsap === 'undefined') return;
  gsap.from(selector, {
    opacity: 0,
    y: 40,
    duration: 0.5,
    stagger: 0.07,
    ease: 'power2.out',
    clearProps: 'all',
  });
}

/* Hero 區塊進場（頁面首次載入時呼叫）*/
function animateHero() {
  if (typeof gsap === 'undefined') return;
  const tl = gsap.timeline();
  tl.from('.hero-section h1',          { opacity: 0, y: -30, duration: 0.7, ease: 'power3.out' })
    .from('.hero-section .lead',        { opacity: 0, y: -15, duration: 0.6, ease: 'power3.out' }, '-=0.4')
    .from('.hero-section .input-group', { opacity: 0, y: 20,  duration: 0.6, ease: 'power3.out' }, '-=0.3');
}
