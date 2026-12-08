# FruLink 推文编辑台

把 Blue Archive 里的 **FruLink**（游戏内 SNS）帖子当成一张卡片来排版。左边是预览，右边是表单，写完导出一张 PNG。

复刻自游戏内与中文 Wiki 的实际样式，不是"仿 Twitter"——卡片的圆角、头像尺寸、底部那对浅蓝图标、右上角的解锁章节角标，都是按原样量出来的。

**在线使用**：<https://peigen72.github.io/furlink-editor/>

![编辑模式：左侧预览、右侧编辑区](docs/preview-desktop.jpg)

---

## 能做什么

- **编辑 / 观赏两种模式**，顶栏滑块切换。观赏模式收起编辑区、隐藏编号，只剩导出，推文永远单列竖排。
- **二级回复**。每条推文可以指定"回复对象"，缩进一档、左边出现游戏里那条浅色回复槽和 `^` 折角；再往下选一次就是二级回复（两级封顶）。
- **头像**：4 个默认头像 + 3 个特殊头像，也能导入自己的图（导入的图只作当前头像，不会进预设列表）。
- **可选元素**：配图、官方认证徽章、"解锁章节"角标（默认关闭，可改章节号）。
- **互动数据**：点赞、转发数字。
- **一键导出**：导当前那条，或把所有推文竖着拼成一张长图，均 2× 分辨率 PNG。
- **中 / 英双语**，切了会记住。
- **草稿自动保存**在本机（localStorage），关掉页面再打开还在。

<table>
<tr>
<td width="46%"><img src="docs/preview-mobile.jpg" alt="手机构图：编辑区在上、预览在下"></td>
<td width="54%" valign="top">
<p><strong>手机构图</strong>：编辑区在上、预览在下，预览是一个独立的滚动窗口；新建推文后会自动滚到它。</p>
<p><strong>配色与字体</strong>：IBM Plex Sans / Plex Mono 自托管，蓝灰外框 + 白色工作台，强调色只出现在选中态和焦点上。</p>
<p><strong>导出</strong>不是截图，而是用 Canvas 按同一套尺寸（<code>icons.js</code> 里的 <code>CARD</code>）重画的，所以导出图里的换行、中英混排和折角都和屏幕上一致。</p>
</td>
</tr>
</table>

---

## 上手

**直接打开线上版**：<https://peigen72.github.io/furlink-editor/>

本地跑：

```bash
# 任选一种静态服务器
npx serve .
# 或
python -m http.server 8000
```

然后打开 `http://localhost:3000`（或 `:8000`）。

> **不要直接双击 `index.html`**。那样编辑和预览都正常，但浏览器会把 `file://` 下的本地图片当作跨域，画布被污染，**导出会被拒绝**（界面会提示）。这是浏览器安全策略，用 http 打开就行，GitHub Pages 本身就是 http。

### 部署到你自己的 Pages

Fork 或 clone 本仓库 → Settings → Pages → Source 选 `main` / `/ (root)` → 保存，几十秒后即可访问。

没有构建步骤、没有后端，也不发任何外部请求——字体和图标都在仓库里，不走 CDN。

---

## 怎么用

**编辑模式**下，每条推文左侧有编号（`#01`、`#02`…），当前这条描边高亮。

| 位置 | 作用 |
| --- | --- |
| 顶部下拉 | 按编号选推文，选中的那条会滑到预览顶端 |
| 新建 / 复制 / 上移 / 下移 / 删除 | 删除要点两次确认，按 Esc 取消 |
| 头像 | 点预设或「＋」导入 |
| 昵称右侧徽章按钮 | 官方认证开关 |
| 回复对象 | 选一条更早的推文，这条就缩进到它下面 |
| 展示选项 | 解锁章节（含章节号）、回复对象 |

**观赏模式**下没有工作按钮，编号隐藏，点推文不会滚动；只剩「导出图片」（当前那条）和「导出全部」（竖排长图）。

---

## 复刻的细节

卡片按 Wiki 的 TemplateStyles 量取，主要数值：

| 项 | 值 |
| --- | --- |
| 卡片 | 600×auto，白底，`1px #ececec` 边框，8px 圆角，内距 20/24 |
| 头像 | 64×64 圆形，右距 16 |
| 昵称 / ID | 19px 700 / 15px 灰 |
| 正文 | 16px，行高 25，`pre-wrap` |
| 配图 | 最宽 216px，不放大原图 |
| 底部计数 | `#88bbee`（游戏原色，刻意保留，故对比度偏低） |
| 章节角标 | 锁形图标 17px + 等宽数字 |
| 回复缩进 | 桌面 28px / 手机 22px，每级一档 |

界面本身是"外框 + 白纸"的结构：蓝灰底上放一张白色工作台纸面，深度只靠一个色阶、不用阴影。

---

## 文件

```
furlink-editor/
├─ index.html          页面骨架（顶栏 / 两个窗格 / toast）
├─ styles.css          设计令牌 + 全部样式，含卡片与回复槽
├─ icons.js            5 个 UI 图标 SVG + 卡片尺寸常量 CARD
├─ app.js              状态、i18n、编辑表单、预览渲染、交互
├─ exporter.js         Canvas 渲染单条 / 长图
├─ docs/               README 用的预览图
└─ assets/
   ├─ avatars/         7 张头像
   ├─ icons/           原始 SVG（official.svg 同时用作 favicon）
   └─ fonts/           IBM Plex Sans / Mono（woff2 子集，约 160KB）
```

零依赖、零构建。改完刷新即可。

---

## 素材与致谢

- **卡片版式**：照 [中文 Blue Archive Wiki 的 FruLink 页面](https://zh.bluearchive.wiki/wiki/FruLink/Posts/Astera) 的 TemplateStyles 复刻。
- **UI 图标**：同页面的 `SNS_Like_Icon` / `SNS_Repost_Icon` / `SNS_Reply_Icon` / `SNS_Official_Icon` / `Unlock_Icon`，内联在 `icons.js`（原始文件保留在 `assets/icons/`）。
- **字体**：[IBM Plex](https://github.com/IBM/plex)，SIL Open Font License 1.1，自托管。
- **头像**：由项目作者提供。

界面代码可自由取用；《蔚蓝档案 / Blue Archive》的游戏素材版权归 NEXON Games / Yostar 所有，本工具仅供同人创作与非商业使用。

---

## English

A static, dependency-free editor for **FruLink**, the in-game social feed in *Blue Archive*. Compose posts on the right, watch them render on the left, and export them as 2× PNG — either one card or the whole thread.

Post cards follow the in-game/wiki metrics (600px wide, 64px avatar, `#88bbee` counts, unlock-chapter tag), replies nest up to two levels with the game's own reply slot and caret, and the export is redrawn on a canvas rather than screenshotted so text and line breaks match.

Run it with any static server (`npx serve .`), or open the hosted copy: <https://peigen72.github.io/furlink-editor/>. Opening `index.html` from the filesystem works for editing, but the browser blocks canvas export of local images.

Blue Archive assets © NEXON Games / Yostar. Built for fan use, non-commercial.