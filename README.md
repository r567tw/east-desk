# East Desk

East Desk 是獨立的 Vue 3 前端，使用 Vue Router 和 SFC。用 East 帳號登入後，可以分頁查看、新增和完成待辦。導覽列也可開啟天氣頁，查看台灣城市的目前天氣與五日預報。

## 本機啟動

需要 Node.js 20.19+（20.x）或 22.12+，以及已設定資料庫與 JWT 的 East 後端。

1. 在 East 目錄執行 `php artisan serve --host=127.0.0.1 --port=8000`。
2. 在 East Desk 目錄執行 `npm ci`、`npm run dev`，開啟 Vite 顯示的網址。
3. 使用既有的 East 帳號登入。若 East 在其他網址，將 `.env.example` 複製為 `.env.local` 並修改 `EAST_DEV_TARGET`，再重啟 Vite。

預設由 Vite 將 `/api` 代理到 East。本分頁使用 `sessionStorage` 保存 JWT，伺服器回傳 401 時會清除登入狀態。

## 部署

執行 `npm run build`，由靜態站台提供 `dist/`。將 `/api` 轉送到 East，其餘前端路由（包含 `/login` 與 `/todos`）回退至 `index.html`。若直接跨來源呼叫 East，在建置前將 `VITE_EAST_API_BASE` 設為包含 `/api` 的 HTTPS 網址，並在 East 允許前端來源與 `Authorization`、`Content-Type` 標頭。正式環境請透過 HTTPS 提供前端。

`VITE_*` 變數可能進入公開的前端建置產物，請只放公開設定。將 East Desk 放在專用的網站來源，同來源的其他頁面也可能讀取這個分頁儲存的 JWT。

### GitHub Pages

1. 在儲存庫的 **Settings → Pages** 將 **Source** 設為 **GitHub Actions**。
2. 在 **Settings → Secrets and variables → Actions → Variables** 新增 `VITE_EAST_API_BASE`，值為 East 的公開 HTTPS API 網址，例如 `https://east.example.com/api`。這個網址會包含在公開的建置產物中。
3. 在 East 的 CORS 設定允許 Pages 網站的來源（預設為 `https://r567tw.github.io`）及 `Authorization`、`Content-Type` 請求標頭。
4. 推送至 `main` 後會部署，也可在 **Actions → Deploy East Desk to GitHub Pages** 手動執行。

Pages 使用雜湊路由，例如 `/east-desk/#/weather`，因此重新整理頁面時仍會載入應用程式。

## 公開資料

天氣頁直接呼叫 [Open-Meteo Forecast API](https://open-meteo.com/en/docs)，可在登入前使用。城市選單使用預設座標，API 請求只傳天氣查詢參數。

## 書籤

登入後可從「書籤」透過 `GET /api/bookmarks` 瀏覽 East 中有標題的有效短網址。短碼連到 East 的公開短網址網域，可用 `VITE_SHORT_URL_BASE` 調整。
