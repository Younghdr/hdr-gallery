---
name: travel-route-map
description: Build or revise interactive travel route maps for the Young HDR Gallery Next.js site with a real OpenStreetMap base, Namibia-style route storytelling, numbered waypoints, Traditional Chinese place labels, clear country boundaries, responsive label collision control, and static-export compatibility. Use when asked to reuse the Namibia map treatment, create a Germany–Switzerland–France or other trip map, adjust map bounds or country emphasis, fix overlapping labels, or diagnose Leaflet route-map rendering.
---

# 旅程路線地圖

以納米比亞專題的地圖語言為基礎，建立可重複套用於各旅程的真實互動路線圖。保留 OpenStreetMap 的地理辨識度，同時用路線、編號站點、選取卡片與中文標示建立攝影誌敘事。

## 開始前

1. 先讀取專案根目錄的 `AGENTS.md`、本次旅程資料、地圖元件與對應樣式。
2. 若處理 Young HDR Gallery，讀取 `references/route-map-pattern.md`；它記錄目前納米比亞與德瑞法地圖的來源位置、已知錯誤與驗證基準。
3. 保留工作區內既有且不屬於本次地圖的修改，不重排其他相簿或頁面。
4. 所有使用者可見文字使用繁體中文；英文只用於國家代碼、路線名稱與必要 metadata。

## 判斷路線資料

- 公路自駕可使用 OSRM driving geometry，但必須先畫可用的 fallback 折線；遠端服務失敗時仍要顯示地圖與站點。
- 鐵路、纜車與船班不得套用 OSRM driving geometry。沒有可靠軌道路徑資料時，使用城市級規劃折線，並以「規劃路線」或「主要停靠城市」描述，不宣稱是精確軌跡。
- 行程仍在規劃時，只顯示城市與景點層級。不得輸出飯店、即時 GPS、精確住宿位置或未公開的移動資訊。
- 每個站點至少包含順序、繁中名稱、英文名稱、國家代碼、緯度、經度與短篇說明。順序與旅程資料模型保持單一來源。

## 建立地圖

1. 優先沿用專案既有的 Leaflet、OpenStreetMap、`world-atlas` 與 `topojson-client`，不要另加功能重複的地圖套件。
2. 將地圖寫成 client component，在 `useEffect` 內載入 Leaflet；建立地圖後先呼叫 `setView`，再加入 GeoJSON、路線與標記。
3. 地圖底圖必須保留 OpenStreetMap attribution。關閉滾輪縮放，縮放控制放在不遮擋敘事卡片的位置。
4. 只加強本次行程涉及的國家邊界與國名；周邊國家留在底圖中作地理參考，但不可搶過主行程。
5. 先畫深色路線 halo，再畫主色細線。站點使用兩位數編號，點擊後同步更新 active 狀態、選取卡片與地圖視角。
6. 元件卸載時移除 Leaflet map instance、markers 與事件，避免 React Strict Mode 造成重複初始化。

## 控制構圖與標籤

- 以 `fitBounds` 和有意義的 padding 包住整條路線，不靠固定 zoom 猜測構圖。
- 桌面版可使用永久中文站點標籤，但必須逐點配置方向與 offset，實際檢查相鄰城市不互相遮蓋。
- 720px 以下預設只開啟目前選取站點的 tooltip，避免密集城市在手機上糊成一團。
- 國名應低對比並放在不遮路線的位置。若旅程重心在瑞士，可提高瑞士邊界、填色與國名字級，但不可扭曲真實國界。
- 地圖比例依參考畫面與內容決定；德瑞法總覽優先使用接近 `1.08 / 1` 的直向區域構圖，讓瑞士有足夠面積而不帶入過多無關國家。
- 不加入觀看教學、系統式提醒或打斷攝影敘事的裝飾訊息。

## 驗證

1. 執行 TypeScript 檢查及 GitHub Pages 靜態建置。
2. 用專案預覽頁檢查首次載入、重新整理、直接網址與 `basePath`。
3. 在手機、1440p 與 4K 檢查地圖比例、國界、路線、選取卡片與中文標籤碰撞。
4. 逐一點選及鍵盤聚焦所有站點，確認 active 樣式、說明與地圖移動一致。
5. 模擬遠端路線服務失敗；fallback 仍須呈現。鐵道路線則不得依賴 driving API。
6. 確認地圖沒有輸出飯店、精確住宿點或即時位置。

## 完成標準

- 真實底圖可辨識行程所在區域，且主行程國家與國界清楚。
- 路線順序、城市名稱與旅程資料一致。
- 桌面版標籤可讀，手機版不重疊。
- 選取卡片、站點互動與無障礙標籤使用繁體中文。
- 靜態建置成功，GitHub Pages 與本機預覽皆能載入。
