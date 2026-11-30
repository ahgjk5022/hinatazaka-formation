# 日向坂46 Formation Archive

以成員名字記錄日向坂46 歌曲站位的個人網站，使用原生 HTML、CSS、JavaScript，可直接部署到 GitHub Pages，不需要安裝依賴或建置。

網站：https://ahgjk5022.github.io/hinatazaka-formation/

## 使用方式

- 依發行年份篩選、以歌曲或成員名字搜尋，並切換新舊排序。
- 作品按發行日期分組。點擊「FORMATION」展開或收合，每次載入會展開第一部作品。
- 圖表為觀眾視角：上方後列、下方前列；同一列由左至右。桌面姓名橫排、手機姓名直排。姓名不換到另一列，人數較多時可在站位圖內左右捲動。
- 搜尋成員時會以淡黃色標示符合的姓名。
- 點歌曲名稱可取得該站位的網址（瀏覽器網址列），可收藏或分享。
- 官網將多首歌列為同一站位時，保留為一組。

## 維護資料

編輯 `data/formations.json`，儲存後提交到 `main`，GitHub Pages 會重新發布。

資料初次整理日期：2026-11-30。包含當時官網公開的 21 部作品、80 組站位；包含已公布、尚未發售的作品，年份依發行日，因此 19th Single 歸在 2027 年。這是靜態資料快照，**不會自動同步官網**。

每部作品格式：

```json
{
  "id": "19th-single",
  "label": "19th Single",
  "number": 19,
  "title": "アーカイブ",
  "date": "2027-01-20",
  "songs": [
    {
      "id": "19th-single-01",
      "title": "アーカイブ",
      "rows": [
        { "label": "3", "members": ["平岡海月", "高井俐香", "清水理央", "髙橋未来虹", "平尾帆夏", "上村ひなの"] },
        { "label": "2", "members": ["山下葉留花", "片山紗希", "金村美玖", "正源司陽子", "藤嶌果歩"] },
        { "label": "1", "members": ["松尾桜", "大野愛実", "小坂菜緒"] }
      ]
    }
  ]
}
```

- 作品及歌曲 `id` 需唯一且穩定；歌曲 `id` 用於網址錨點，不建議在公開後更換。
- `rows` 按畫面由上到下（後列到前列），每列 `members` 按觀眾視角由左到右。
- 第 1 列使用淡藍底。沒有額外推定或標記 center。
- 成員姓名使用日文正字，例如「髙橋未来虹」與「渡辺莉奈」。
- 歌曲可加 `note` 欄位顯示補充記錄。
- 更新資料時，同時修改 `source.checkedAt`。

## 本機預覽與檢查

需要 Node.js，不需要 `npm install`。

```sh
npm start
```

開啟 http://127.0.0.1:4173 。請使用 HTTP 伺服器，直接雙擊 HTML 無法載入 JSON 資料。

```sh
npm run check
```

檢查 JavaScript 語法、資料日期、唯一 ID、重複成員與已核對的 19th Single 站位。

## GitHub Pages 設定

Repository → Settings → Pages → Build and deployment：

1. Source 選 **Deploy from a branch**。
2. Branch 選 **main**，資料夾選 **/ (root)**，按 Save。
3. 等候 Pages build and deployment 成功。

所有資源皆使用相對路徑，可部署在 repository 子路徑。`.nojekyll` 讓 GitHub 直接發佈靜態檔案。

## 檔案

- `index.html`：頁面內容與無障礙結構。
- `styles.css`：桌面與手機排版。
- `app.js`：篩選、搜尋、排序、站位呈現與歌曲網址錨點。
- `data/formations.json`：所有作品與站位資料。
- `scripts/serve.mjs`：本機預覽伺服器。
- `scripts/validate.mjs`：資料完整性檢查。

## 資料來源

站位、作品名稱及發行日期參考[日向坂46 官方 Formation 頁面](https://www.hinatazaka46.com/s/official/diary/formation/list)。本專案為個人非官方記錄，沒有使用成員公式照、專輯封面或官方 logo。
