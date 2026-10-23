# Young HDR Gallery 旅程地圖實作基準

## 既有來源

- 納米比亞互動地圖：`app/travel/RealRouteMap.tsx`
- 納米比亞地圖樣式：`app/travel/real-map.css`
- 納米比亞選取狀態與站點資料：`app/travel/NamibiaExperience.tsx`
- 德瑞法互動地圖：`components/alpine-route-map.tsx`
- 德瑞法地圖樣式：`app/travel/germany-switzerland-france/alpine.css`
- 德瑞法總覽頁：`app/travel/germany-switzerland-france/page.tsx`
- Leaflet 全域樣式：`app/layout.tsx`

先讀取以上與本次任務直接相關的檔案。不要從截圖重做一套與專案元件平行的地圖。

## 技術組合

- Leaflet `1.9.4`
- OpenStreetMap raster tiles
- `world-atlas/countries-50m.json`
- `topojson-client`
- Next.js client component
- GitHub Pages 靜態輸出

不得將 API token 或私人地點放入前端。OpenStreetMap attribution 必須保持可見。

## Leaflet 安全初始化

順序必須是：

1. 動態載入 Leaflet。
2. 確認 host element 存在且尚未建立 map。
3. `L.map(host, options).setView(center, zoom)`。
4. 加入 tile layer。
5. 加入 GeoJSON 國界、路線、國名與站點。
6. 最後用路線 bounds 執行 `fitBounds`。

不要在地圖尚未取得初始中心與 zoom 時加入 GeoJSON。這會觸發 Leaflet renderer 尚未備妥的 `_clipPoints` 類型錯誤，造成整張地圖無法顯示。

在 effect cleanup 內執行 `map.remove()` 並清空 instance 與 marker refs，以支援 React Strict Mode 與頁面切換。

## 路線幾何選擇

### 公路旅程

納米比亞版本先以站點座標畫 fallback 虛線，再呼叫 OSRM driving route。成功時用實際公路 geometry 替換；失敗時保留 fallback。

### 鐵路旅程

德瑞法是鐵道敘事，不可把 OSRM driving route 當作鐵軌。未導入可靠 rail geometry 前，以城市級座標連線呈現「規劃路線」。需要更精確時，先確認合法、可歸屬且能靜態使用的 rail dataset，再更換 route coordinates。

## 德瑞法行程基準

目前總覽採 13 個主要站點，回程閉合至法蘭克福：

| # | 繁中名稱 | 英文名稱 | 國家 | 緯度 | 經度 |
|---:|---|---|---|---:|---:|
| 01 | 法蘭克福 | Frankfurt | DE | 50.1109 | 8.6821 |
| 02 | 海德堡 | Heidelberg | DE | 49.3988 | 8.6724 |
| 03 | 史特拉斯堡 | Strasbourg | FR | 48.5734 | 7.7521 |
| 04 | 科瑪 | Colmar | FR | 48.0794 | 7.3585 |
| 05 | 伯恩 | Bern | CH | 46.9480 | 7.4474 |
| 06 | 策馬特 | Zermatt | CH | 46.0207 | 7.7491 |
| 07 | 安德馬特 | Andermatt | CH | 46.6356 | 8.5939 |
| 08 | 茵特拉根 | Interlaken | CH | 46.6863 | 7.8632 |
| 09 | 少女峰 | Jungfrau | CH | 46.5475 | 7.9853 |
| 10 | 盧森 | Lucerne | CH | 47.0502 | 8.3093 |
| 11 | 蘇黎世 | Zurich | CH | 47.3769 | 8.5417 |
| 12 | 蒂蒂湖 | Titisee | DE | 47.9026 | 8.1567 |
| 13 | 斯圖加特 | Stuttgart | DE | 48.7758 | 9.1829 |

以上是城市或景點中心，不是即時 GPS，也不是精確住宿位置。旅行社行程若更新，先修改旅程資料，再同步地圖；不要讓地圖成為另一份互相矛盾的行程來源。

## 國界與國名

`world-atlas` 使用 ISO 3166-1 numeric id：

- 法國：`250`
- 德國：`276`
- 瑞士：`756`

只篩出這三國作強調圖層。底圖仍會顯示鄰國，但鄰國不加填色、不加大國名。

德瑞法目前的視覺優先順序：

1. 瑞士邊界約 3px，德法約 2px。
2. 瑞士可使用較明顯的冰川藍低透明填色；德法填色更淡。
3. 瑞士中文國名字級可高於德法，英文代碼保持小型 metadata。
4. 國名字體不得壓住站點、路線或選取卡片。

## 路線與站點視覺

- 路線 halo：深綠黑、約 8px。
- 主路線：鐵道橘紅、約 3.5px。
- 站點：34px 圓形、兩位數編號；active 站點用橘紅並稍微放大。
- 地圖底色：低飽和、輕微灰階與暖色調，保留道路、河流、城市及國界辨識度。
- 選取卡片：置於左上但不得遮住主要路線；包含英文站名、繁中站名、國家與一段自然的行程規劃文字。

## 標籤碰撞

桌面版每個站點使用獨立的 `direction` 與 `offset`。標籤位置屬於構圖資料，不要全部套同一方向。

必查的密集區：

- 法蘭克福、海德堡、斯圖加特
- 史特拉斯堡、科瑪、蒂蒂湖
- 伯恩、茵特拉根、少女峰、策馬特
- 安德馬特、盧森、蘇黎世

在 720px 以下不要常駐所有 tooltip，只開 active 站點。若使用者提供的參考截圖接近直向地圖，優先維持約 `aspect-ratio: 1.08 / 1`，再用 `fitBounds(..., { padding: [55, 55] })` 調整取景，不要靠加入無關國家填滿畫面。

## 無障礙與內容語氣

- 地圖容器提供繁中 `aria-label` 與鍵盤焦點樣式。
- Leaflet marker 設為 keyboard-enabled，title 含編號與繁中站名。
- 選取卡片使用 `aria-live="polite"`。
- 文案應說明這是行程規劃或已發佈紀錄，不得寫成旅程已經發生。
- 不顯示觀看教學、功能宣傳、AI 整理提示或精確位置聲明。

## 驗證清單

- 地圖首次進入與重新整理均正常，沒有 `_clipPoints` 或重複初始化錯誤。
- 德、法、瑞三國國界清楚，瑞士在構圖與視覺上有較高比重。
- 13 個站點順序正確，回程閉合符合頁面敘事。
- 桌面中文標籤不互蓋；手機只顯示 active 標籤。
- 所有站點都能以滑鼠及鍵盤選取。
- OpenStreetMap attribution 可見。
- TypeScript 與 `build:github` 成功。
- 靜態輸出不依賴伺服器端地圖 API。
