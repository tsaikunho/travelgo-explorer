# PRD｜TravelGo Explorer 台灣旅遊探索與行程收藏平台

> **課程作業**：HW｜Bootstrap 5 + Axios + JavaScript 整合實作
> **截止日期**：2027 年 1 月 24 日（日）23:59
> **部署方式**：GitHub Pages（無需 API Key，無需 Vercel）

---

## 一、專案概述

### 1-1 一句話介紹

讓使用者探索台灣旅遊景點、即時查詢天氣，並用收藏清單管理想去的地方。

### 1-2 目標使用者

計畫自助旅遊的台灣本地旅客，需要在出發前快速瀏覽景點、確認天氣、整理行程。

### 1-3 解決的問題

| 痛點 | TravelGo 的解法 |
|:--|:--|
| 景點資訊散落各處，難以比較 | 統一卡片格式，支援搜尋與分類篩選 |
| 不知道目的地天氣如何 | 一鍵查詢景點座標對應的即時天氣 |
| 想去的地方沒地方記 | 收藏功能 + localStorage，重新整理不消失 |

---

## 二、作業強制規格

| 項目 | 要求 | 狀態 |
|:--|:--|:--:|
| UI 框架 | Bootstrap 5（CDN，不混用其他框架） | ✓ |
| HTTP 請求 | Axios（CDN），`async/await` + `try/catch` | ✓ |
| 資料來源 | 自建 `destinations.json` + Open-Meteo（免金鑰） | ✓ |
| 持久化 | 收藏功能使用 `localStorage` | ✓ |
| 防呆三態 | 載入中（Spinner）、查無資料、連線失敗（Alert） | ✓ |
| JS 拆檔 | `api.js` → `ui.js` → `main.js`（`<script>` 依序引入） | ✓ |
| 安全性 | 程式碼與 Git 歷史無金鑰 | ✓ |
| 部署 | GitHub Pages | ✓ |
| Commit 次數 | 至少 5 次，每完成一個小功能 commit 一次 | ✓ |
| README | 七段完整（含 6 題核心觀念問答） | ✓ |

---

## 三、MVP 功能規格

| 優先 | 功能 | 實作內容 | 技術 |
|:--:|:--|:--|:--|
| P0 | **景點列表** | 以卡片格式顯示所有景點（圖、名稱、縣市、類別、評分） | Axios + JSON |
| P0 | **景點搜尋** | 關鍵字即時篩選景點名稱與描述 | JavaScript |
| P0 | **分類篩選** | 依縣市、景點類別（自然、文化、美食、購物）篩選 | JavaScript |
| P1 | **景點詳細** | 點卡片開 Modal，顯示完整資訊（描述、地址、開放時間） | Bootstrap Modal |
| P1 | **天氣查詢** | Modal 內一鍵查詢景點座標對應的即時天氣 | Axios + Open-Meteo |
| P1 | **收藏功能** | 心形按鈕切換收藏／取消，收藏清單獨立分頁顯示 | localStorage |
| P2 | **統計摘要列** | 顯示景點總數、收藏數、篩選結果數 | JavaScript |

> **P0** = 基本功能必做 ｜ **P1** = 完整體驗 ｜ **P2** = 加分用

**不納入本版本**：會員登入、Google Maps 嵌入、訂房連結、後台管理

---

## 四、資料規格

### 4-1 Open-Meteo API

| 項目 | 內容 |
|:--|:--|
| 是否需要 Key | **否** |
| CORS | 支援瀏覽器直接呼叫 |
| 請求範例 | `https://api.open-meteo.com/v1/forecast?latitude=25.047&longitude=121.517&current_weather=true` |
| 回傳欄位 | `temperature`（氣溫 °C）、`windspeed`（風速）、`weathercode`（天氣代碼） |
| 天氣代碼對應 | `0`=晴天、`1-3`=多雲、`45-48`=霧、`51-67`=雨、`71-77`=雪、`80-99`=雷陣雨 |

> 只使用 `current_weather=true`，回傳當前天氣即可，不需要預報資料。

### 4-2 自建 JSON 欄位設計（`./data/destinations.json`）

```json
[
  {
    "id": "d001",
    "name": "九份老街",
    "city": "新北市",
    "category": "文化",
    "description": "保留日治時期礦業聚落風貌，俯瞰山城與海灣，夜晚燈籠點亮別有情調。",
    "address": "新北市瑞芳區九份老街",
    "openHours": "全天開放，商家營業時間不一",
    "lat": 25.1093,
    "lng": 121.8440,
    "rating": 4.5,
    "imageUrl": "https://picsum.photos/seed/d001/400/250",
    "tags": ["夜景", "老街", "山城"]
  }
]
```

| 欄位 | 型別 | 說明 |
|:--|:--|:--|
| `id` | String | 唯一識別碼 |
| `name` | String | 景點名稱 |
| `city` | String | 所在縣市（用於縣市篩選） |
| `category` | String | `"自然"` / `"文化"` / `"美食"` / `"購物"` |
| `description` | String | 景點描述（約 50 字） |
| `address` | String | 地址 |
| `openHours` | String | 開放時間說明 |
| `lat` | Number | 緯度（提供給 Open-Meteo） |
| `lng` | Number | 經度（提供給 Open-Meteo） |
| `rating` | Number | 評分 1.0–5.0 |
| `imageUrl` | String | 景點圖片（使用 picsum.photos 佔位圖） |
| `tags` | Array | 標籤陣列（選用，可空） |

> **目標筆數**：20 筆，涵蓋北中南東 + 離島，每種 category 至少 4 筆。

### 4-3 localStorage 設計

```js
// 收藏清單：存景點 id 的陣列
localStorage.setItem('favorites', JSON.stringify(['d001', 'd005', 'd012']));

// 開頁讀取：
const favorites = JSON.parse(localStorage.getItem('favorites')) || [];
```

---

## 五、UI / UX 規格

### 5-1 頁面結構（單頁式）

```
固定導覽列（Bootstrap Navbar）
│  ├── Logo + TravelGo Explorer
│  ├── 導覽連結：「探索景點」「我的收藏」
│  └── 搜尋快捷 Input（可選）
│
Hero 區塊（首頁大圖 / Jumbotron）
│  └── 標題、副標、搜尋框
│
統計摘要列（Bootstrap Cards）
│  ├── 景點總數、收藏數、篩選結果數
│
分類 / 縣市篩選列（Button Group）
│
景點卡片列表（Bootstrap Grid）
│  ├── col-12 col-md-6 col-xl-4
│  └── 卡片：圖片、名稱、縣市、類別 Badge、評分、收藏按鈕
│
景點詳細 Modal（Bootstrap Modal）
│  ├── 大圖、名稱、描述、地址、開放時間
│  ├── 標籤 Badges
│  └── 「查詢天氣」按鈕 → 顯示 Open-Meteo 回傳資訊
│
我的收藏分頁（同頁切換，或 Bootstrap Tabs）
│  └── 顯示已收藏景點，可取消收藏
```

### 5-2 RWD 斷點

| 螢幕寬度 | 卡片欄數 |
|:--|:--|
| < 768px（手機） | 1 欄 |
| 768px ～ 1200px（平板） | 2 欄 |
| ≥ 1200px（桌機） | 3 欄 |

### 5-3 防呆三態 UI

| 狀態 | 顯示內容 | Bootstrap 元件 |
|:--|:--|:--|
| 載入中 | 旋轉 Spinner + 「景點載入中…」 | `spinner-border text-primary` |
| 查無資料 | 圖示 + 「找不到符合的景點，請調整搜尋條件」 | `text-muted text-center` |
| 連線失敗 | 「讀取失敗，請重新整理頁面」+ 錯誤訊息 | `alert alert-danger` |
| 天氣載入中 | Spinner（在 Modal 內） | `spinner-border spinner-border-sm` |
| 天氣查詢失敗 | Modal 內 Alert | `alert alert-warning` |

---

## 六、JS 模組分工

### `api.js`（第 1 個載入）

```js
// 負責：所有資料讀寫
const DESTINATIONS_URL = './data/destinations.json';
const WEATHER_API = 'https://api.open-meteo.com/v1/forecast';
const FAVORITES_KEY = 'travelgo_favorites';

async function fetchDestinations() { ... }
async function fetchWeather(lat, lng) { ... }
function getFavorites() { ... }
function saveFavorites(ids) { ... }
function toggleFavorite(id) { ... }
function isFavorite(id) { ... }
```

### `ui.js`（第 2 個載入）

```js
// 負責：所有畫面渲染
function renderDestinations(list) { ... }
function renderLoading() { ... }
function renderEmpty() { ... }
function renderError(msg) { ... }
function renderWeather(data) { ... }
function updateFavoriteButtons() { ... }
function renderStats(total, filtered, favCount) { ... }
```

### `main.js`（最後載入）

```js
// 負責：開頁流程、所有事件綁定
async function init() { ... }

// 事件綁定（全用 addEventListener）
document.getElementById('searchInput').addEventListener('input', handleSearch);
document.getElementById('categoryFilter').addEventListener('click', handleFilter);
// 動態元素用事件委派
document.getElementById('cardContainer').addEventListener('click', handleCardClick);
```

**規則確認**：
- 無 `type="module"`、`import`、`export`
- 無 `onclick` 屬性在 HTML 上
- 各檔案最上層變數名稱全域不重複
- `await` 一律在 `async function` 內

---

## 七、檔案架構

```
travelgo-explorer/
│
├── index.html              # 主頁面（所有 UI 骨架）
├── README.md               # 作業說明文件（評分項目）
├── .gitignore              # 排除 .DS_Store 等系統檔
│
├── assets/
│   ├── css/
│   │   └── style.css       # 自訂樣式（覆蓋 Bootstrap 預設）
│   ├── js/
│   │   ├── api.js          # 資料讀取、Open-Meteo、localStorage
│   │   ├── ui.js           # 所有畫面渲染函式
│   │   └── main.js         # 入口：開頁流程與事件綁定
│   └── images/             # 預覽圖（README 用）
│
├── data/
│   └── destinations.json   # 20 筆景點資料
│
└── docs/
    └── 02.API操作大全/     # 課程參考手冊（不需部署）
```

> `index.html` 內 `<script>` 引入順序：
> `Axios CDN` → `assets/js/api.js` → `assets/js/ui.js` → `assets/js/main.js`

---

## 八、開發任務清單 × Commit 計畫

依照 8 個 Phase 拆解，每個小任務完成並測試後即 commit。

### Phase 01｜專案規劃（本文件）
- [x] 確認主題、功能、資料來源（PRD 完成即代表完成）

### Phase 02｜GitHub 與開發環境
- [ ] 建立 GitHub Repo `travelgo-explorer`，設定 `.gitignore`
- [ ] 建立資料夾結構（空檔案先佔位）
- [ ] `git commit`: `init: 建立專案資料夾與基礎檔案`

### Phase 03｜Bootstrap 5 介面骨架
- [ ] 完成 `index.html`：Navbar、Hero、篩選列、卡片容器、Modal 骨架
- [ ] 完成 `assets/css/style.css` 基礎自訂樣式（色系、Hero 背景）
- [ ] 確認手機版（< 768px）不破版
- [ ] `git commit`: `feat: 完成 Bootstrap 響應式版面骨架`

### Phase 04｜Axios 讀取 JSON 資料
- [ ] 建立 `data/destinations.json`（20 筆景點，含 lat/lng）
- [ ] `api.js`：`fetchDestinations()` + localStorage 讀寫函式
- [ ] `ui.js`：`renderDestinations()`、`renderLoading()`、`renderEmpty()`、`renderError()`
- [ ] `main.js`：`init()` 開頁呼叫，確認資料渲染到畫面
- [ ] `git commit`: `feat: 完成景點資料讀取與卡片渲染`

### Phase 05｜搜尋、篩選與收藏互動
- [ ] 關鍵字搜尋（即時過濾）
- [ ] 縣市 + 分類篩選（Button Group 切換）
- [ ] 收藏按鈕（心形圖示切換 + localStorage 存取）
- [ ] 我的收藏分頁顯示
- [ ] `git commit`: `feat: 完成搜尋篩選與收藏功能`

### Phase 06｜景點詳細 Modal + Open-Meteo 天氣
- [ ] 點擊卡片開啟 Modal，動態填入景點資訊
- [ ] Modal 內「查詢天氣」按鈕呼叫 Open-Meteo
- [ ] `api.js`：`fetchWeather(lat, lng)` + weathercode 文字對應
- [ ] `ui.js`：`renderWeather(data)` 在 Modal 內顯示
- [ ] 天氣防呆：載入中 Spinner、查詢失敗 Alert
- [ ] `git commit`: `feat: 完成景點 Modal 與 Open-Meteo 天氣查詢`

### Phase 07｜測試與部署
- [ ] 全功能測試（F12 Console 無紅字、Network 檢查回傳格式）
- [ ] 手機版 RWD 測試（開發者工具切換裝置）
- [ ] 收藏按 F5 資料仍在（localStorage 測試）
- [ ] 啟用 GitHub Pages，確認線上網址可正常操作
- [ ] `git commit`: `fix: 修正測試問題，完成部署`

### Phase 08｜作業交付
- [ ] 完成 `README.md`（七段，含 6 題核心觀念問答）
- [ ] 擷取桌面版 + 手機版截圖，存至 `assets/images/preview.png`
- [ ] 請 AI 做「API Key 前端安全性檢測」
- [ ] 確認 Git commit 記錄 ≥ 5 次
- [ ] `git commit`: `docs: 完成 README 與截圖`

---

## 九、評分對照自查表

### 功能與互動體驗（20 分）
- [ ] 景點卡片正常顯示所有 20 筆資料
- [ ] 搜尋輸入後即時過濾結果
- [ ] 縣市 / 分類篩選正常運作
- [ ] Modal 開啟後景點資訊正確填入
- [ ] 天氣查詢顯示當前氣溫與天氣狀況
- [ ] 收藏按鈕切換即時反映，重新整理後仍保留

### 資料串接與防呆（20 分）
- [ ] `fetchDestinations()` 使用 `async/await` + `try/catch`
- [ ] `fetchWeather()` 使用 `async/await` + `try/catch`
- [ ] 載入中顯示 Bootstrap Spinner
- [ ] 查無資料顯示友善提示
- [ ] 連線失敗顯示 `alert-danger`

### 視覺美觀與 RWD（15 分）
- [ ] 手機版（< 768px）版面正常，不橫向溢出
- [ ] 卡片圖片等高，排版整齊
- [ ] 色彩搭配一致（推薦：藍綠旅遊色系）

### 程式碼與檔案架構（10 分）
- [ ] `assets/css/`、`assets/js/`、`data/`、`assets/images/` 分類正確
- [ ] JS 拆成 `api.js`、`ui.js`、`main.js`
- [ ] HTML 中無 `onclick` 屬性，全用 `addEventListener`
- [ ] `<script>` 引入順序正確

### README（15 分）
- [ ] 一至六段填寫完整（非空白、非佔位文字）
- [ ] 第七段 6 題問答，每題不超過 200 字

### Git 與部署（10 分）
- [ ] GitHub Pages 線上網址可正常操作
- [ ] commit 紀錄 ≥ 5 次，分佈合理

### 安全性
- [ ] 程式碼無任何金鑰（本專案使用免金鑰 API，風險低）
- [ ] `.gitignore` 已設定

---

## 十、核心觀念問答（README 第七段，每題 ≤ 200 字）

| # | 題目 | 本專案作答切入點 |
|:--:|:--|:--|
| 1 | 什麼是 CORS？遇到時怎麼處理？ | Open-Meteo 支援 CORS，但若改用不支援的 API 會遇到；說明三要素與解法 |
| 2 | 同步與非同步的差別？ | 若同步讀取天氣 API，整個頁面會卡住；`async/await` 讓其他互動仍可運作 |
| 3 | 為何 API Key 不能寫在前端？ | 本專案免金鑰；但若未來接 TMDB 或 Google Maps，說明瀏覽器開發工具可直接看見 |
| 4 | 什麼是職責分離？ | `api.js` 管資料、`ui.js` 管畫面、`main.js` 管流程，三者各自獨立修改不互相干擾 |
| 5 | 資料 / 資料處理 / 資訊的關係？ | `destinations.json` 是原始資料 → JS 過濾搜尋是資料處理 → 畫面上的卡片是資訊 |
| 6 | 與 AI 協作：哪些交給 AI？哪些自己做？ | 程式碼生成交 AI；需求判斷、功能取捨、測試驗證、理解邏輯由自己負責 |

---

## 十一、開工第一句 Prompt

```text
我想製作「TravelGo Explorer｜台灣旅遊探索與行程收藏平台」，以下是規劃：

- 專案目的：讓使用者瀏覽台灣景點、即時查天氣、收藏想去的地方
- 規定技術：純 HTML / CSS / JavaScript + Bootstrap 5 (CDN) + Axios (CDN)（不可使用其他框架）
- JS 拆檔：
    - assets/js/api.js  → 讀 JSON、Open-Meteo 請求、localStorage 讀寫
    - assets/js/ui.js   → 所有渲染函式（卡片、Modal 填入、天氣、防呆三態）
    - assets/js/main.js → 開頁流程 init() 與所有 addEventListener 事件綁定
  引入順序：Axios CDN → api.js → ui.js → main.js（不用 type="module"）
- 資料檔：./data/destinations.json（欄位範例如下）：
  {"id":"d001","name":"九份老街","city":"新北市","category":"文化",
   "description":"...","address":"新北市瑞芳區","openHours":"全天",
   "lat":25.1093,"lng":121.844,"rating":4.5,
   "imageUrl":"https://picsum.photos/seed/d001/400/250","tags":["夜景","老街"]}
- 天氣 API：Open-Meteo（免金鑰）
  GET https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lng}&current_weather=true
- 之後會加 GSAP / Swiper，這一步先不要用

【本次只做 Phase 03 第一步】
請先幫我建立 index.html 與 Bootstrap 5 響應式骨架：
  1. 固定導覽列（Logo + 導覽連結「探索景點」「我的收藏」）
  2. Hero 區塊（大標題 + 副標 + 搜尋框）
  3. 分類篩選 Button Group 區（縣市、類別）
  4. 景點卡片容器 div（id="cardContainer"，先放一張靜態示範卡片）
  5. 景點詳細 Modal 骨架（先只有基本結構，不填入資料）
先不要寫 JS 互動。完成後請說明版面結構讓我確認。
```
