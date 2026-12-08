# 超稀有宝珠（Super Rarity Orbs）· 简体中文汉化

[Super Rarity Orbs](https://github.com/p-u/Super-Rarity-Orbs)（中文译名**《超稀有宝珠》**）是 randim82 制作的浏览器增量游戏（Demonin's Rarity Orbs 的扩展版）。
本仓库是它的**简体中文汉化分支**：游戏本体原样保留，另加一层中英双语运行层，默认中文，可随时切回英文对照原文。

- 在线游玩：<https://linlei0102.github.io/Super-Rarity-Orbs/>
- GitHub 仓库：<https://github.com/LinLei0102/Super-Rarity-Orbs>
- 上游仓库：<https://github.com/p-u/Super-Rarity-Orbs>
- 上游分支：`main`（汉化时的提交快照，见 `baseline/README.md` 中的文件哈希）
- 游戏版本：v0.7r
- 汉化方式：运行时覆盖层（不改动游戏逻辑），词条表 + 正则规则
- 许可：沿用上游 `LICENSE`（MIT），汉化层同样以 MIT 发布

## 怎么玩

直接用浏览器打开 `index.html` 即可（双击或拖进浏览器），无需安装、无需构建、无需服务器。

> 若浏览器限制 `file://` 下的存档，可在游戏目录执行 `python -m http.server 8080`，再访问 <http://127.0.0.1:8080/>。

## 中英切换

游戏内 → 滚动到 **统计 / 设置 / 信息** 面板 → **语言 / Language** 下拉框：

- `简体中文`：默认，全量中文
- `English (original)`：汉化层完全不运行，页面逐字等于原版

切换后会刷新页面。语言选择记在 `localStorage.sro_lang`，不影响游戏存档。

## 汉化层结构

| 文件 | 作用 |
| --- | --- |
| `zh/i18n.js` | 覆盖层引擎：DOM 文本/属性翻译、MutationObserver 增量补翻、`confirm/alert` 拦截、语言开关 |
| `zh/i18n.zh.js` | 核心界面词条（顶栏、主面板、重生、自动化、设置、稀有度名、天气名） |
| `zh/i18n.zh.text.js` | 长文本（教程 16 步、面板说明、技能树名称与描述） |
| `zh/i18n.zh.more.js` | 动态句子残留词条 |
| `zh/i18n.zh.patch.js` | 零散文案补丁（按钮内嵌、状态词等） |
| `zh/i18n.zh.rules.js` | 带数字的动态句子正则规则（优先于词条表） |

只有两处游戏源码改动，均为汉化必需：

1. `index.html`：设置面板新增语言下拉框；`</body>` 前按顺序引入 `zh/` 下的脚本。
2. `script.js`：教程逐字打字机效果改为按**译文字符**推进（`tutorialDisplayText`），否则中文会被英文长度卡住。

游戏数值、存档格式、按键、判定逻辑一律未改。

## 残局存档

`save/endgame-v0.7r.json` 是一份后期进度存档，`save/import.html` 可离线双击打开、一键写入（只写 `rarityOrbsSXLSave` 一个存档位）。
用途：不必从头肝，也能直接检查后期面板（层级、技能树、天气、稀有度图鉴）的翻译。

导入前请先在游戏设置里导出自己的存档备份。

## 术语与验收

- 术语表：`docs/glossary.md`
- 验收报告（含扫描数据与残留清单）：`docs/验收报告.md`

## 跟版（上游更新后）

1. 用上游新版本覆盖 `repo` 内容，保留 `zh/` 与 `index.html` 的两处补丁；
2. 跑 `node work/test-i18n.mjs work/audit-corpus.json` 检查新词条；
3. 用 `work/final-check.mjs`（无头 Edge/CDP）扫一遍新增面板的残留英文，补词条即可。

## 致谢

- 原作者：randim82（游戏设计与实现）
- 原项目：Demonin's Rarity Orbs
- 字体：VCR OSD Mono / Alagard / MS Sans Serif，随上游一并分发，版权归各自作者

## English

This is a Simplified Chinese localization branch of Super Rarity Orbs (中文名《超稀有宝珠》). Open `index.html` and switch
**语言 / Language** in the Settings panel to `English (original)` to play the untouched original text.
The patch is a runtime overlay; only the language selector and the tutorial typewriter were touched.
