# InkPad 手写板 · 为 ChatGPT 设计

想把一道题的推导发给 GPT，不必先敲一遍 LaTeX。用数位笔、鼠标或手指写下推导，框选卡住的那一步，就能把它作为图片发到当前对话。

**[打开网页版](https://changxi4848.github.io/inkpad/)** · [连接 ChatGPT](#chatgpt) · [快捷键](#keys) · [English](#english) · [MIT](LICENSE)

![InkPad 实际操作截图：用蓝色画出抛物线，用红色画出经过 (1,1) 的切线，并在右侧手写求导步骤](inkpad-tangent.png)

*示例：在同一张画板上画出函数图像，求出切点处的斜率，再写出切线方程。*

## 选一种用法

|  | 独立网页版 | ChatGPT 插件 |
| --- | --- | --- |
| 开始使用 | [打开画板](https://changxi4848.github.io/inkpad/)，无需登录 | 自行部署 MCP 服务并连接支持交互组件的 ChatGPT 客户端 |
| 把笔迹交给 GPT | 点击右上角复制按钮，然后在聊天框粘贴，也可以保存 PNG 后上传 | 点击发送，或按住 Shift 点击请求放入草稿 |
| 发送范围 | 有选区时只复制选中的笔画，否则复制整张画板 | 有选区时只发送选中的笔画，否则发送整张画板 |

想离线使用？[下载源码](https://github.com/changxi4848/inkpad/archive/refs/heads/main.zip)，解压后双击 `index.html`。不需要启动服务器。如果浏览器限制图片复制，请使用 **更多 → 保存 PNG**。

## 画图与选取

| 用坐标系画单位圆 | 只选中推导的最后一行 |
| :--- | :--- |
| ![雾蓝画板中的单位圆、三角函数投影和七种图形工具](inkpad-geometry.png) | ![象牙色画板中的完全平方公式，最后一行被框选并显示旋转手柄](inkpad-selection.png) |
| 再点一次图形工具或再按一次 L，选择直线、虚线、箭头、矩形、圆形或两种坐标系。 | 用方框或自由套索圈选。拖动选区移动，拖角点缩放，拖圆形手柄旋转。 |

以上三张图均截自独立网页版。插件版工具栏右侧为发送按钮，具体呈现取决于宿主客户端。

**试试这样提问**：框选上图最后一行，配上「请解释中间的 2ab 从哪里来，画一个面积图说明」。InkPad 传递的是图片，手写内容不用先转成文字。

<a id="keys"></a>

## 快捷键与触控

| 操作 | 默认快捷键或手势 |
| --- | --- |
| 画笔 / 临时直线 | `P` / 按住 `Shift` 落笔 |
| 图形 / 展开图形菜单 | `L` / 再按一次 `L` |
| 方框或自由套索 | `Q`，再点套索可切换形状和选中规则 |
| 加选 / 减选 | 按住 `Shift` / `Ctrl`（Mac 用 `⌘`）圈选 |
| 橡皮 / 清空画板 | `E` / 再点橡皮，选择清空 |
| 切换笔色 / 调整笔宽 | `,` 和 `.` / `[` 和 `]` |
| 平移 / 缩放 / 适应全部笔迹 | 空格拖动或中键拖动 / 滚轮 / `0` |
| 复制图片或发送 | `Ctrl + Enter`（Mac 用 `⌘ + Enter`），行为随版本变化 |

- **触屏**：单指使用当前工具，双指移动和缩放。用触控笔时，可在「更多」关闭手指书写，减少手掌误触。
- **个性化**：「更多 → 快捷键」可为七种图形分别绑定按键。调整画布底色、工具栏收起方式和笔宽后，可选择「存为默认设置」。

## 笔迹保存在何处？

笔迹和偏好保存在当前设备的浏览器或应用本地存储中，不会跨设备自动同步。相同存储环境下可能重新打开上一次草稿，使用共享设备时请留意隐私。

- **备份与迁移**：在「更多 → 本机草稿」导出 JSON，在另一台设备导入为新稿。PNG 适合分享，JSON 可继续编辑。
- **发送记录**：插件在本机保留最近 10 张直接发送的图片。发送或放入草稿会把图片交给对话客户端。独立版没有对话连接。
- **防止丢稿**：清理站点数据、更换浏览器或结束隐私会话可能导致草稿丢失。重要笔迹请提前导出。

<a id="chatgpt"></a>

## 连接 ChatGPT（可选，需自行部署）

本仓库提供 MCP 服务源码，**不提供公共 MCP 地址**。GitHub Pages 只托管独立画板，不能把在线体验链接当作 MCP 服务器地址。如果只是偶尔给 GPT 发公式，直接从网页版复制即可。

### 1. 构建并测试

安装 Node.js 22 或更高版本。在仓库根目录运行以下命令，构建和协议测试无需安装额外依赖。

```sh
npm test
```

生成的 `index.html` 是独立画板，`dist/server/index.js` 是 Worker 模块。可用 `npx wrangler dev` 预览。

### 2. 部署到自己的服务器

以 Cloudflare Workers 为例，先检查 `wrangler.json` 中的服务名称，确认账号、访问范围和计费设置。在自己的环境中运行：

```sh
npx wrangler login
npx wrangler deploy
```

默认示例提供无登录验证的服务。部署者负责访问控制、限流和可能产生的费用。也可以使用兼容该 Worker 模块的托管环境。

### 3. 添加并验证

1. 复制部署得到的 HTTPS 地址，在末尾加上 `/mcp`。该接口接收 JSON-RPC POST 请求，直接在浏览器地址栏打开返回 405 属于预期行为。
2. 在支持自定义 MCP 的 ChatGPT 账号中，按照[官方快速入门](https://developers.openai.com/plugins/quickstart)添加自己的服务器。仅在原样使用无认证示例时选择无身份验证。
3. 创建并安装插件，在新对话里通过 `@` 选择它，请它打开手写板。先用不含隐私的例子测试框选、放入草稿和发送。部分客户端可能以内嵌卡片显示。

`plugin.json` 与 `mcp.json` 是[插件打包模板](https://developers.openai.com/plugins/build/plugins)。打包前请将示例地址替换为自己的服务地址。仓库 ZIP 不能直接作为安装包使用。

<a id="english"></a>

## English

**InkPad is an independent handwriting and diagramming tool for ChatGPT.** Write equations, sketch graphs and select just the strokes you want to discuss.

- **[Try the web board](https://changxi4848.github.io/inkpad/)** or open `index.html` offline. Copy your selection into chat or export a PNG. No account or backend is required for drawing.
- **ChatGPT integration** requires a self-hosted MCP server and a compatible client. Run `npm test` with Node.js 22+, deploy the Worker, then connect its HTTPS `/mcp` endpoint. The GitHub Pages URL is not an MCP endpoint.
- **Controls**: press P for the pen, L twice for shapes, Q for selection and E for the eraser. Pinch to zoom or drag with two fingers to pan.
- **Storage**: drafts stay in local browser storage. Export JSON before switching devices or clearing site data. Sending an image or adding it to a draft shares it with the chat client.

---

作者 **[changxi4848](https://github.com/changxi4848)** · [MIT License](LICENSE) · [反馈问题 / Report an issue](https://github.com/changxi4848/inkpad/issues)

本项目由作者独立开发，未在 OpenAI 官方插件目录上架。反馈问题时请勿附上私人笔迹、账号凭据或未脱敏的备份。
