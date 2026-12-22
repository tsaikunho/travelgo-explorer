# TravelGo Explorer｜台灣旅遊探索與行程收藏平台

> 探索台灣精選景點、即時查詢天氣，用收藏清單整理你的理想行程。

- **線上網址**：https://tsaikunho.github.io/travelgo-explorer/

---

### 畫面預覽

![TravelGo Explorer 桌面版](./assets/images/preview.png)

<!-- 完成部署後補上桌面版與手機版截圖 -->

---

## 一、專案簡介與動機（WHAT & WHY）

- **目標使用者**：計畫自助旅遊的台灣本地旅客，需要在出發前快速瀏覽景點、確認天氣、整理行程。
- **解決的問題**：旅遊資訊散落各處難以比較、出發前不知道目的地天氣、想去的地方沒地方記——TravelGo 把景點瀏覽、即時天氣查詢與個人收藏整合在同一個頁面，出發前一站搞定。

---

## 二、核心功能（MVP）

- [x] **景點列表**：以 Bootstrap 卡片格式顯示 20 筆台灣精選景點，支援 RWD 響應式版面（手機 1 欄、平板 2 欄、桌機 3 欄）
- [x] **關鍵字搜尋**：即時過濾景點名稱與描述，輸入即反應
- [x] **分類 + 縣市篩選**：依「自然、文化、美食、購物」四大類別與 10 個縣市進行組合篩選
- [x] **景點詳細 Modal**：點擊查看完整資訊（描述、地址、開放時間、標籤）
- [x] **即時天氣查詢**：Modal 內一鍵向 Open-Meteo API 查詢景點座標對應的當前氣溫、風速與天氣狀況
- [x] **收藏功能**：心形按鈕切換收藏／取消，收藏清單以 localStorage 儲存，重新整理後資料不消失

---

## 三、資料來源與 API 說明

| 資料 | 來源 | 是否需要 Key |
|:--|:--|:--:|
| 台灣旅遊景點（20 筆） | 自建 `./data/destinations.json` | 否 |
| 即時天氣 | [Open-Meteo](https://open-meteo.com) Free Weather API | 否 |
| 收藏清單 | 瀏覽器 `localStorage` | — |

**使用到的資料欄位**：

- `destinations.json`：`name`（景點名稱）、`city`（縣市）、`category`（類別）、`description`（描述）、`address`（地址）、`openHours`（開放時間）、`lat` / `lng`（座標，提供給 Open-Meteo）、`rating`（評分）、`imageUrl`（圖片）、`tags`（標籤）
- `Open-Meteo`：`temperature`（氣溫 °C）、`windspeed`（風速 km/h）、`weathercode`（天氣代碼，轉換為中文說明與 emoji）

**資料串接方式**：使用 Axios 搭配 `async / await` + `try / catch` 非同步取得資料，開頁時優先讀取 localStorage 收藏清單，景點原始資料則每次從 JSON 讀取後在前端執行篩選與搜尋。

---

## 四、使用技術與工具

- **前端技術**：HTML5、CSS3、JavaScript（ES6+）、Bootstrap 5（CDN）、Bootstrap Icons（CDN）、Axios（CDN）、**GSAP 3（CDN，進場動畫）**
  - GSAP 使用位置：① Hero 區塊標題、副標、搜尋框依序淡入滑動（`animateHero()`，頁面首次載入觸發）；② 景點卡片清單 stagger 淡入（`animateCards()`，每次搜尋或篩選後觸發）
- **開發與除錯工具**：VS Code（Live Server）、Chrome DevTools（F12）、Postman（Open-Meteo API 測試）
- **版本控制與部署**：Git、GitHub、GitHub Pages

---

## 五、專案目錄結構

```text
travelgo-explorer/
├── index.html              # 主頁面（所有 UI 骨架）
├── README.md               # 專案說明文件
├── .gitignore
│
├── assets/
│   ├── css/
│   │   └── style.css       # 自訂樣式（Hero 漸層、卡片 hover、RWD 微調）
│   ├── js/
│   │   ├── api.js          # 資料讀取、Open-Meteo 請求、localStorage 收藏操作（第 1 個載入）
│   │   ├── ui.js           # 所有畫面渲染函式、防呆三態（第 2 個載入）
│   │   └── main.js         # 入口：開頁流程與 addEventListener 事件綁定（最後載入）
│   └── images/
│       └── preview.png     # 專案預覽截圖（README 用）
│
└── data/
    └── destinations.json   # 20 筆台灣景點資料（含座標供天氣查詢使用）
```

---

## 六、本機啟動方式

1. 下載或 Clone 本專案：
   ```bash
   git clone https://github.com/tsaikunho/travelgo-explorer.git
   ```
2. 以 VS Code 開啟專案資料夾
3. 右鍵點選 `index.html` → 選擇 **Open with Live Server**（需安裝 Live Server 擴充套件）
4. 瀏覽器自動開啟 `http://127.0.0.1:5500` 即可使用

> ⚠️ 請勿直接雙擊開啟 `index.html`（`file://` 協定會被瀏覽器擋住讀取本地 JSON）。

---

## 七、核心觀念問答

每題字數 **200 字以內（不含標點符號）**

**Q1. 什麼是 CORS（跨來源資源共用）？遇到時該如何處理？**

CORS 是瀏覽器的安全機制，當前端從不同來源（協定、網域或埠口任一不同）請求資料時，伺服器必須在回應標頭加上 `Access-Control-Allow-Origin` 才能允許存取，否則瀏覽器會直接擋下請求。本專案使用的 Open-Meteo API 本身支援 CORS，可直接從瀏覽器呼叫。若遇到不支援的 API，解法是自己架一支後端程式（如 Vercel Serverless Function）作為中繼，讓前端打自己的後端、後端再打外部 API，藉此繞過瀏覽器限制。

**Q2. 什麼是同步與非同步？在 Axios 串接資料時有什麼差別？**

同步指程式逐行執行，前一行沒結束就不往下走；非同步則是發出請求後不等待，程式繼續執行，資料回來再處理。Axios 請求本質上是非同步的。若強制同步等待，整個瀏覽器畫面會卡住直到資料回傳，使用者看到的是白畫面。本專案在 `fetchDestinations()` 與 `fetchWeather()` 中使用 `async / await`，讓頁面等待 API 回應時仍能顯示 Spinner，資料到了再渲染卡片，兼顧功能與使用者體驗。

**Q3. 為什麼 API Key / Bearer Token 不能寫在前端程式碼或上傳 GitHub？**

前端程式碼在瀏覽器中完全公開，任何人按 F12 開啟開發者工具就能看到原始碼與金鑰。把金鑰上傳 GitHub 更危險，因為即使之後刪除，Git 歷史紀錄仍保留，自動化爬蟲會定期掃描公開 repo 尋找外洩金鑰。金鑰一旦曝光，他人可用你的帳號呼叫 API 產生費用或導致帳號被停用。本專案全程使用免金鑰的 Open-Meteo 與自建 JSON，不需處理此問題。若未來需要金鑰，應使用 Vercel Serverless Function 在後端保管，前端只打自己的 `/api/` 路由。

**Q4. 什麼是職責分離？為什麼要把 JS 拆成多個檔案？**

職責分離指讓每個模組只負責一件事，不互相混入。本專案將 JS 拆成三個檔案：`api.js` 只負責資料取得與存取（Axios 請求、localStorage 讀寫）；`ui.js` 只負責畫面渲染（DOM 操作、HTML 樣板產生）；`main.js` 只負責連接兩者（開頁流程、事件綁定）。這樣當天氣 API 要替換時只需修改 `api.js`，不影響畫面邏輯；調整卡片樣式時只需修改 `ui.js`，不影響資料邏輯。每個檔案職責單一、易於定位問題，大幅降低維護與除錯的成本。

**Q5. 資料、資料處理與資訊之間有什麼關係？請以你的作品為例說明。**

資料是未加工的原始事實，資料處理是對資料進行篩選或計算，資訊是處理後對使用者有意義的內容。以本專案為例：`destinations.json` 中的 20 筆景點紀錄是原始資料；當使用者輸入「台北」並選擇「自然」類別，JavaScript 在陣列中過濾比對的過程是資料處理；最終畫面呈現的「2 張符合條件的台北自然景點卡片，含評分、地址與即時天氣」就是資訊。Open-Meteo 回傳的 `weathercode: 0` 也是資料，經過 `getWeatherInfo()` 轉換成「☀️ 晴天」才成為使用者看得懂的資訊。

**Q6. 在這次與 AI 協作的過程中，你把哪些事交給 AI？哪些決定與檢查是由你自己完成的？**

交給 AI 的部分：根據規格產生 HTML 骨架、CSS 樣式設計、JS 函式的程式碼實作，以及 20 筆 JSON 測試資料的批量生成。由自己負責的部分：專案主題選定與 MVP 功能取捨、資料結構欄位設計（決定加入 `lat`/`lng` 支援天氣 API）、PRD 規格書撰寫、每段程式碼的閱讀理解與確認、Live Server 實際測試驗證、發現問題時的除錯判斷，以及最終確認作品符合評分標準。AI 能快速產出程式碼，但不理解需求背景與使用情境，所有功能方向、品質把關與解釋能力都是自己的責任。
