# InkPad 手写板 · 为 ChatGPT 设计的手写插件

**changxi4848 · MIT · 中文 / English**

在 ChatGPT 对话中用数位笔、鼠标或手指写公式、画图，框选后直接把图片发给 GPT。无需先把公式打成文字。支持七种图形、直角坐标系和自定义快捷键。

InkPad is an independent MCP app for ChatGPT. Handwrite equations, sketch diagrams and send a selection as an image to the current chat. The standalone web version supports local drawing and export only.

## 在 ChatGPT 中使用

按下方说明部署 MCP 服务，在支持自定义 MCP 的 ChatGPT 账户中添加并安装。打开画板后，点击发送按钮提交图片，按住 Shift 点击可请求放入草稿。请勿把下方网页版地址填入 MCP 配置。

## 体验独立网页版

[在线使用](https://changxi4848.github.io/inkpad/) 或下载源码并解压，双击 [index.html](index.html) 即可离线书写，无需账号、API 密钥或本地服务。浏览器限制剪贴板时，请在更多菜单选择「保存 PNG」。发布到 GitHub Pages 时选择主分支的根目录。

| 操作 | 快捷方式 |
| --- | --- |
| 画笔 / 临时直线 | P / 按住 Shift 画线 |
| 图形 / 图形菜单 | L / 再按 L |
| 套索 / 加选 / 减选 | Q / Shift / Ctrl 或 ⌘ |
| 橡皮 / 清空菜单 | E / 再点橡皮 |
| 移动画布 / 缩放 | 空格拖动 / 滚轮，或双指操作 |
| 复制或保存 | Ctrl 或 ⌘ + Enter（独立版） |

## 作为 MCP 工具使用

独立 HTML 只做本地绘图。需要向对话发送图片时，可自行部署包含 MCP 服务的 Worker，并连接支持交互组件的宿主。点击发送会提交选区或全部笔迹，按住 Shift 点击请求放入输入框。各客户端的草稿和侧栏能力可能不同。此项目独立开发，未经 OpenAI 官方目录审核。



## 构建与测试

安装 Node.js 22 或更新版本，在项目根目录运行 `npm test`。构建和协议检查不需要安装依赖。生成的 Worker 位于 `dist/server/index.js`。用 `npx wrangler dev` 本地预览。浏览器直接打开根页面可测试书写、复制或保存，直接发送需要对话宿主。

## 自行部署

1. 用自己的 Cloudflare Workers 账号，检查并按需修改 `wrangler.json` 中的服务名称。在本机登录 Wrangler，运行 `npx wrangler deploy`。此操作会公开无登录服务，先评估用量、日志、限流和费用。也可将生成的 ES 模块部署到兼容的 Worker 环境。
2. 记录实际 HTTPS 域名。根路径提供画板，`/mcp` 处理 JSON-RPC POST。直接用浏览器 GET 访问后者会返回 405。GitHub Pages 只能托管静态内容，不能直接运行此服务。
3. 在支持自定义 MCP 的 ChatGPT 账户中，打开插件目录，点加号，添加自定义 MCP 服务器。使用部署后的完整 HTTPS 地址（含 /mcp），此示例选择无身份验证。只连接自己信任的服务。创建为插件后在个人插件中安装，用 @ 调用并测试。
4. 先在空白对话验证手写、选区、Shift 点击放入草稿、普通点击只发送一次，再检查重开时的恢复。此示例未验证所有客户端的侧栏入口。外部服务器在不同宿主上可能以内嵌卡片显示。

## 操作

- 钢笔按住 Shift 画直线。L 选择上次图形，再按打开菜单。可为七种图形分别绑定快捷键。
- 触屏可开关单指书写。双指移动、缩放，使用触控笔时可关闭手指书写防误触。触屏的更多菜单可将图片放入草稿。
- 画板使用本机存储。换设备前从「更多 → 本机草稿」导出 JSON，在目标设备导入。没有云端同步。共享设备或同一浏览器配置文件的使用者可能读到草稿。
- 最近十张直接发送的 PNG 也保存在本机。清理站点数据可能删除笔迹及图片。直接发送或放入草稿会把图片交给宿主，宿主按其政策处理。画板代码未实现向绘图服务器上传笔迹的接口。部署者需另行说明服务日志等数据处理。


## Packaging

The standalone board in **index.html** works offline. Draw with a pen, mouse or touch, select strokes, and export a PNG. Use **More → Local drafts** to transfer editable JSON backups. Browser storage is local and may be cleared. Anyone using the same browser profile may see the last draft.

Run `npm test` with Node.js 22+ to build both the static page and the optional MCP Worker. No runtime packages or API keys are required. The Worker serves the board at `/` and handles MCP requests at `/mcp`. The hosted widget sends a PNG to its host only on user action. Check your hosting provider's privacy and access settings before deploying.

The root files `plugin.json` and `mcp.json` are Agent Plugins **templates**, not a ready-to-install ZIP. Replace the example.com endpoint in mcp.json with your own verified HTTPS endpoint. See the [packaging guide](https://developers.openai.com/plugins/build/plugins). The static site alone cannot host MCP.

[MIT License](LICENSE) · [Report an issue](https://github.com/changxi4848/inkpad/issues). Do not attach sensitive notes, credentials or private files.
