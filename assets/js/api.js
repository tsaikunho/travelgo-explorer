/* ==============================
   api.js｜資料讀取 + localStorage
   職責：所有資料的存取，不碰 DOM
   ============================== */

const DESTINATIONS_URL = './data/destinations.json';
const WEATHER_API = 'https://api.open-meteo.com/v1/forecast';
const FAVORITES_KEY = 'travelgo_favorites';

/* ---------- 景點資料 ---------- */

async function fetchDestinations() {
  const res = await axios.get(DESTINATIONS_URL);
  return res.data;
}

/* ---------- 天氣 API（Open-Meteo）---------- */

async function fetchWeather(lat, lng) {
  const res = await axios.get(WEATHER_API, {
    params: {
      latitude: lat,
      longitude: lng,
      current_weather: true,
    },
  });
  return res.data.current_weather;
}

/* ---------- 天氣代碼轉文字與 emoji ---------- */

function getWeatherInfo(code) {
  if (code === 0)              return { text: '晴天',   emoji: '☀️' };
  if (code <= 3)               return { text: '多雲',   emoji: '⛅' };
  if (code <= 48)              return { text: '起霧',   emoji: '🌫️' };
  if (code <= 67)              return { text: '有雨',   emoji: '🌧️' };
  if (code <= 77)              return { text: '降雪',   emoji: '❄️' };
  if (code <= 99)              return { text: '雷陣雨', emoji: '⛈️' };
  return { text: '未知', emoji: '🌡️' };
}

/* ---------- localStorage 收藏操作 ---------- */

function getFavorites() {
  return JSON.parse(localStorage.getItem(FAVORITES_KEY)) || [];
}

function saveFavorites(ids) {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids));
}

function isFavorite(id) {
  return getFavorites().includes(id);
}

function toggleFavorite(id) {
  const favs = getFavorites();
  const idx = favs.indexOf(id);
  if (idx === -1) {
    favs.push(id);
  } else {
    favs.splice(idx, 1);
  }
  saveFavorites(favs);
  return favs;
}
