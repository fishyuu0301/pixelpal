# PixelPal - 網頁版 AI 互動夥伴

零相依的網頁版互動夥伴專案，保留原有的 Piko 畫布角色、狀態條、對話互動、摸頭彩蛋、專注計時與瀏覽器自動存檔功能。

## 啟動方式

### 方式一：使用本機伺服器（推薦）

```powershell
cd C:\Users\M305\.gemini\antigravity\scratch\pixelpal
node server.js
```

> 若使用 `npm` 腳本且 PowerShell 限制執行 `.ps1`，可改用 `npm.cmd start`。

啟動後於瀏覽器開啟 `http://127.0.0.1:3000`。

可透過環境變數自訂連接埠：

```powershell
$env:PORT = 8080; node server.js
```

### 方式二：直接開啟網頁

直接用瀏覽器雙擊開啟 [index.html](file:///C:/Users/M305/.gemini/antigravity/scratch/pixelpal/index.html) 即可使用，無須安裝任何套件。

## 語法檢查

```powershell
node --check app.js; node --check server.js
```

## 檔案結構

- `index.html`：頁面結構
- `styles.css`：配色、版面與通知樣式
- `app.js`：角色動畫、互動邏輯、專注計時與 `localStorage` 存檔
- `server.js`：零相依 Node.js 本機靜態伺服器
- `package.json`：啟動與檢查指令

## 順手優化項目

- 中文輸入法（注音／拼音）選字時按 `Enter` 不會誤送出訊息
- 開始專注時立即更新倒數文字，完成後改以頁內提示取代會阻塞畫面的 `alert()`
- `canvas` 支援 HiDPI（`devicePixelRatio`）清晰顯示
- `localStorage` 寫入加上錯誤保護，避免隱私模式報錯
- 每次互動／狀態變更時立即重繪角色表情
- 誇獎互動時的親密度增益文字會反映實際增加量
