# figdoc

[English](README.md) | 台灣中文

原名 `diagram-first`。

> 文不如圖。Agent 說明流程、架構、狀態或呼叫順序時，會主動附上圖，幫助你更快理解；你要報告時，交付的是可單獨讀懂的頁面，不是只有一張圖。

`figdoc` 是一個 [Agent Skill](https://agentskills.io)。說明內容出現多步驟、分支、元件關係、狀態轉換、呼叫順序、時程或數據比較時，Agent 會主動附圖，不需要你開口；你要報告、提案、比較，或明確要求畫流程圖、架構圖、sequence diagram 時，也會使用這個 Skill。

> 本專案為個人作品，並非 Anthropic 官方專案。

## 範例

### 對話中的 ASCII

> **你：** 結帳時怎麼決定付款方式？
>
> **Agent：** 已儲存的預設付款方式仍啟用時就用它，否則用第一個啟用的付款方式。
>
> ```text
> 有儲存預設付款方式？
> |
> +- 是 -> 仍啟用？
> |     +- 是 -> 使用
> |     `- 否 -> 使用第一個啟用的方式（顯示提示）
> |
> `- 否 -> 有任何啟用的方式？
>       +- 是 -> 使用第一個啟用的方式
>       `- 否 -> Reject NO_PAYMENT_METHOD
>
> 最後：金額 > 卡片額度 -> Reject LIMIT_EXCEEDED
> ```

### 報告與較大的圖用圖文頁

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/html-example-zh-tw-dark.png">
  <img alt="圖文頁產出：結帳流程的提案，含改什麼、為什麼、代價、要決定的事與架構圖卡" src="docs/images/html-example-zh-tw-light.png">
</picture>

- 以文章為主：結論、要決定的事、理由與限制都寫成文字，圖只放在需要的段落
- 截圖並排：提案把「現在」與各方案的畫面放在一起比較，點圖片看原始大小
- 滿版寬：圖、表格與程式碼用滿視窗，文字限制行長
- 淺色／深色模式與 Mermaid Theme
- 橫向螢幕自動轉為水平，也可個別切換每張圖的方向
- 無限畫布：任意位置拖曳或觸控板雙指平移，滑鼠滾輪、捏合或 Ctrl／⌘＋滾輪縮放，並支援全螢幕
- 以 1x／2x／4x／最大尺寸下載 SVG／PNG／JPEG／WebP／PDF，可選只有圖或帶標題與結論的卡片，列印向量 PDF，或複製成圖片
- 討論時可在圖上畫線（筆、螢光筆、雷射筆），並連同筆跡匯出
- 點擊或 Tab 到節點即高亮上下游，可複製節點引用或問題回報貼回給 Agent
- 點圖卡進入單圖檢視：一次一張圖撐滿視窗，用目錄、‹ › 或 PageUp／PageDown 切換，按鈕與說明都浮在圖上

## 三種產出方式

```text
要寫進 repo 或既有文件？
|
+- 是 -> Doc：Mermaid code block
`- 否 -> 報告類，或兩張以上的圖？
      +- 是 -> 圖文頁
      `- 否 -> 圖在 ASCII 上限內？
            +- 是 -> 對話中的 ASCII
            `- 否 -> 圖文頁：解釋加上圖；只要圖時寫一句結論
```

| 路徑 | 何時使用 | 產出 |
|---|---|---|
| **ASCII** | 對話中的簡單圖：節點 ≤ 5、每個分支出口 ≤ 3、沒有交叉線和回流、單一方向 | 直接放在對話中的 `text` code block，附圖例 |
| **Doc** | 要寫入或更新文件時 | 嵌入 Mermaid code block，只用穩定圖種；依目標平台決定是否附 ASCII 備案 |
| **圖文頁** | 報告、提案、設計說明、分析、比較、審查結果；需要兩張以上的圖；或單張圖超過 ASCII 上限 | 本機 HTML 檔，並開啟瀏覽器：一篇可單獨讀懂的文章，圖（Mermaid 12.1.0，ELK 排版）以圖卡放在需要的段落。點圖卡進入單圖檢視，按 Esc 返回。Agent 不在你的電腦上執行時，改用 Artifact、傳送檔案，或文字加上 Mermaid code block |

不會附圖的情況：只有一兩句話的回答、圖的資訊不比文字多、同一段對話已經畫過相同的圖，或你表示不需要圖。

## 安裝

### Claude Code(plugin marketplace)

```text
/plugin marketplace add puckwang/puck-orbit
/plugin install figdoc@puck-orbit
```

更新時執行 `/plugin update figdoc@puck-orbit`。各版本的變更見 [CHANGELOG.zh-tw.md](CHANGELOG.zh-tw.md)。

### claude.ai

1. 到 [Releases](https://github.com/puckwang/figdoc-skill/releases) 下載原始碼，或 clone 這個 repo。
2. 把 `skills/figdoc/` 資料夾壓縮成 `figdoc.zip`。zip 最上層必須是 `figdoc/` 資料夾。
3. 在 claude.ai 的 Skills 設定頁上傳這個 zip。

### 手動安裝

```bash
git clone https://github.com/puckwang/figdoc-skill.git
cp -r figdoc-skill/skills/figdoc ~/.claude/skills/
```

只想在單一專案中使用的話，改放到該專案的 `.claude/skills/`。

## 檔案結構

```text
skills/figdoc/
+-- SKILL.md                  入口：觸發條件、路由、產出流程
+-- references/
|   +-- routing.md            輸出目標、交付環境、複雜度上限、拆圖
|   +-- ascii-spec.md         ASCII 規範、樣板、自檢程序
|   +-- mermaid-guide.md      28 種圖種、通用規則、範例、排查
|   +-- doc-embedding.md      文件平台對照、ASCII 備案規則
|   `-- doc-page.md           圖文頁的結構、允許的 HTML、從 Markdown 轉換、提案
+-- scripts/
|   `-- embed-images.mjs     把截圖內嵌到頁面
`-- templates/
    +-- doc.html              圖文頁樣板(Mermaid 12.1.0)
    +-- proposal.html         提案的參考範本，可以不照它
    `-- doc-section.md        文件嵌入樣板
```

repo 根目錄另有 `.claude-plugin/plugin.json`，是透過 marketplace 安裝時使用的 plugin manifest，其中的 `version` 與 release tag、[CHANGELOG.zh-tw.md](CHANGELOG.zh-tw.md) 最新版本一致。`docs/images/` 放本 README 使用的截圖。

這個 Skill 不包含任何 script。Agent 產出 HTML 時只會執行 `mkdir`、`cp`、`grep` 複製樣板與檢查佔位符，以及開啟瀏覽器。

### 修改 HTML 樣板

`templates/doc.html` 由 build 產生，不要直接修改：

```text
src/
+-- template-doc.html         圖文頁的骨架與給 Agent 的佔位符說明
+-- viewer.css                檢視頁樣式（含註解）
`-- viewer.js                 檢視頁程式（含註解）
scripts/build-template.mjs    去除註解與縮排後內嵌，並計算 CSP 的 sha256
```

改完 `src/` 後執行 `node scripts/build-template.mjs`（Node 18 以上，無其他依賴）。CI 會以 `--check` 確認樣板與 `src/` 一致。

### 發佈新版本

步驟見 [RELEASING.md](RELEASING.md)。

## 已知限制

- **sankey 節點名稱只能用 ASCII**：Mermaid 12.1.0 的 sankey 解析器不接受中文等非 ASCII 字元，加引號也無效。遇到這種情況時，Skill 會改用英文節點名稱並在圖例說明，或改用 `flowchart` 呈現。
- **文件平台的 Mermaid 版本由平台決定**：GitHub、GitLab 等平台內建的 Mermaid 通常比較舊，可能不支援 ELK 排版和 beta 圖種。不支援 ELK 時會改用預設排版，不會報錯，但版面可能不同。因此 Doc 路徑只使用穩定圖種。
- **HTML 需要網路**：HTML 檔會從 jsDelivr CDN 載入 Mermaid，離線時無法顯示。
- **Agent 看不到 render 結果**：HTML 頁面上方如果出現錯誤或警告訊息，請回報給 Agent 修正。

## 授權

[MIT](LICENSE)
