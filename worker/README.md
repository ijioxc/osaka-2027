# 共用行程後端（Cloudflare Worker + D1）

網站本身是靜態網頁；這個 Worker 只負責保存「共用行程」：每天的站、午晚餐分隔、營業時間、打勾。
同一個 8 碼邀請碼的手機共用一份，兩人同時修改時由手機端以上次同步的版本為基準逐項合併。

## API
- `POST /trips` `{nick, doc}` → `{code, rev}` 建立
- `GET /trips/:code?nick=` → `{rev, by, updated, doc, members}`
- `PUT /trips/:code` `{nick, rev, doc}` → `{rev}`；版本不是最新時回 409 和最新內容

拿到邀請碼的人可以讀寫那份行程，沒有其他帳號機制。只接受 `ALLOWED_ORIGINS` 列出的網站（和 localhost）從瀏覽器呼叫。

## 部署
```bash
cd worker
npm install
npx wrangler login
npx wrangler d1 create osaka-2027-sync      # 把輸出的 database_id 填進 wrangler.toml
npm run db:remote                            # 建資料表
npm run deploy                               # 會印出 https://osaka-2027-sync.<子網域>.workers.dev
```
然後：
1. 把 Worker 網址填進根目錄 `sync.js` 的 `SYNC_API_DEFAULT`。
2. 如果網站不是放在 `https://ijioxc.github.io`，改 `wrangler.toml` 的 `ALLOWED_ORIGINS` 再部署一次。

`SYNC_API_DEFAULT` 是空字串時，「同行」頁不會出現共用行程區塊，網站照舊只用本機資料和分享連結。

## 本機測試
```bash
cd worker
npm run db:local
npm run dev            # http://localhost:8787
```
在網站的瀏覽器主控台執行 `localStorage.setItem('osaka-sync-api','http://localhost:8787')` 後重新整理，就會連到本機的 Worker。
