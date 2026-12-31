# InkPad · 在 ChatGPT 右侧写公式，只发你想问的那一步

**左边跟 GPT 学，右边用笔算。** 写完点一下发送，手写图片就进入当前对话。只想问某个等式？框选那一行，其他演算留在画板上。

[复制私有部署提示词](#sites) · [先试网页版](https://changxi4848.github.io/inkpad/) · [快捷键](#keys) · [English](#english)

![经济学示例：在对话右侧手写推导，框选 MR 等于 100 减 4Q，点击发送后左侧只收到这一行](inkpad-economics.gif)

*经济学 · 求边际收益。[查看静态图](inkpad-sidebar.png)。演示中右侧运行本仓库的手写板插件，左侧是模拟对话，显示插件实际传出的 PNG。真实客户端的入口、消息气泡和图片预览可能不同。*

## 卡在哪一步，就把哪一步发给 GPT

学数学、经济学时，纸上几秒就能写完的积分、上下标和偏导，在聊天框里却要先想怎么打出来。InkPad 把草稿纸放在对话旁边，让你接着上一轮问题往下算。

- **直接交答案**：没有选区时，点击右上角发送按钮，把整张画板的笔迹裁成图片发给当前对话。
- **只问一行**：按 `Q` 框选，确认高亮范围后点击发送。上面的例子里，需求函数、成本和总收益都留在右侧，GPT 收到的图片里只有 `MR = 100 − 4Q`。
- **先补一句问题**：按住 `Shift` 点击发送，图标变成剪贴板，图片先放进输入框。触屏可用「更多 → 放入对话框」。确认文字和图片后再发出。

![数学示例：右侧框选分部积分公式，Shift 点击后，左侧输入框同时放着手写图片和关于减号的问题](inkpad-draft.png)

*数学 · 分部积分。想问「这里为什么要减去后面的积分？」时，直接把这一步放进草稿，不用先敲 LaTeX。左侧为模拟输入框。*

> **想用右侧栏和一键发送？请安装插件。**  [网页体验版](https://changxi4848.github.io/inkpad/)只能独立书写、复制和导出，无法连接你正在使用的对话。插件发送的是手写图片，不会先把笔迹转换为文本。

<a id="sites"></a>

## 和作者一样，用 ChatGPT Sites 部署私人版

作者使用 **ChatGPT Sites 托管 MCP 服务**，再通过关联的私人插件打开侧栏。你可以在自己的账号下部署一份，无需租服务器、注册 Cloudflare 或让电脑一直开机。作者的私人插件不能通过网站链接直接安装，仓库也没有提供共用的公共 MCP 地址。

**使用前提**：账号能创建和发布 ChatGPT Sites，也有创建及安装插件的权限。建议在具备这些工具的 ChatGPT 桌面端工作模式或 Codex 中操作。所在工作区的权限、客户端对侧栏及草稿的支持都会影响结果。[官方托管和安装说明](https://help.openai.com/en/articles/20001547-hosting-a-plugin-with-chatgpt-sites)

### ① 把下面整段复制给自己的 ChatGPT 或 Codex

```text
请直接帮我把 https://github.com/changxi4848/inkpad 部署为我自己账号下的
ChatGPT Sites 私有手写板插件。请执行部署和验证，不要只给我一篇教程。

目标：在支持的 ChatGPT 客户端中，左边继续对话，右侧栏打开 InkPad。
点击发送时，有选区只发所选笔迹，无选区发整张画板；Shift 点击放入草稿。

1. 先检查你能否读取公开仓库、构建 Node.js 项目、创建并私有发布
   ChatGPT Site、创建关联插件。如果缺少权限，明确告诉我缺哪一项、
   怎样补齐。不要擅自改用公共托管、付费服务、本机常驻服务或修改客户端。
2. 在独立目录获取仓库 main 分支，记录提交号。先检查构建脚本和服务端代码，
   只使用本仓库需要的源码。不上传我电脑里的笔迹、备份、其他项目或密钥。
3. 新建仅本人可见的 Site，保留项目原作者 changxi4848 和 MIT 许可。
   使用新 Site 返回的项目 ID 配置 .openai/hosting.json，保留平台要求的
   字段，在 capabilities 中声明 "mcp"。采用 Worker 服务端构建，不配置静态目录。
4. 使用 Node.js 22 或更高版本，在仓库根目录运行 npm test。
   使用生成的 dist/server/index.js 作为 Worker 入口，保留 POST /mcp、
   open_inkpad 工具、thread 入口、交互式资源和 ui/message 消息桥。
   不要把独立版 index.html 当作插件界面，也不要连接 mcp.json 的示例地址。
5. 按 Sites 的标准流程校验、打包并私有发布。核对部署成功、可见范围、
   MCP 连接和关联插件。复用 Sites 生成的插件，不要再创建重复插件。
   展示安装卡片或实际安装入口；需要本人确认、登录或授权时让我完成该步骤。
6. 安装后尝试在当前对话打开 InkPad。验证入口和画板加载，说明如何测试
   整板发送、选区发送和 Shift 草稿。未经我确认，不要代我发送任何图片。
   最后分别列出已验证和待验证的项目。不要把网站能打开当作插件安装成功。
```

如果助手无法读取 GitHub，可[下载源码 ZIP](https://github.com/changxi4848/inkpad/archive/refs/heads/main.zip) 并附在同一条消息中。这个 ZIP 是给助手构建的源码，不是直接安装包。

### ② 安装自己的插件

发布成功后，在关联插件卡片点击 **安装**，按提示完成连接。回到学习对话，用 `@` 选择 InkPad 并说「打开手写板」。如果客户端提供右侧栏「打开」入口，也可以从那里启动。

### ③ 用两行公式验收

在右侧分别写下 `P = 100 − 2Q` 和 `MR = 100 − 4Q`。框选第二行，按住 Shift 点击发送。**只有第二行应出现在输入框里，此时还没发送。** 移除草稿图片后，保留选区普通点击发送，检查当前对话收到的内容。取消选区再发送可测试整板。

<details>
<summary>排查：只能复制、没有入口，或消息只显示「共享内容」</summary>

- **只能复制**：确认自己是从对话内的插件打开画板。直接访问 GitHub Pages、打开 HTML 文件或访问 Site 首页都不能验证对话桥接。
- **没有插件卡片**：确认 Site 所有者已经发布带 MCP 能力的版本。让部署助手检查关联插件状态、工具列表和资源读取结果，再核对账号权限。
- **能打开但没有右侧栏**：先通过 @ 调用。部分宿主只支持内嵌卡片，不能保证每台设备都显示相同入口。
- **气泡只有共享提示**：请让 GPT 复述刚才图片中的公式，确认收到的是哪一行。若提示发送未确认，先检查对话，避免重复发送。

</details>

<details>
<summary>开发者选项：自行托管 MCP，或只在本地运行网页</summary>

使用 Node.js 22+ 运行 `npm test`，可生成独立画板 `index.html` 和 MCP Worker `dist/server/index.js`。离线绘图可直接打开仓库内的 `index.html`。

若选择自行托管，可用 `npx wrangler dev` 本地预览。检查 `wrangler.json`、费用、限流和访问控制后，使用自己的 Cloudflare 账号运行 `npx wrangler login` 和 `npx wrangler deploy`。默认示例服务没有登录验证。

按[官方快速入门](https://developers.openai.com/plugins/quickstart)连接你部署的 HTTPS 地址，末尾加 `/mcp`。接口使用 JSON-RPC POST，浏览器直接 GET 可能返回 405。GitHub Pages 不能运行这个接口。`plugin.json` 和 `mcp.json` 是[打包模板](https://developers.openai.com/plugins/build/plugins)，请替换示例地址。

</details>

<details>
<summary>更多画板示例：函数切线、单位圆与选区调整</summary>

![用坐标系和手写求导步骤画出抛物线的切线](inkpad-tangent.png)

| 七种图形预设 | 框选、移动、缩放和旋转 |
| --- | --- |
| ![单位圆和图形工具](inkpad-geometry.png) | ![完全平方公式选区](inkpad-selection.png) |

这三张截图来自独立网页版。

</details>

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

<a id="english"></a>

## English

**Write in ChatGPT’s side panel and send just the step you want to discuss.** Work through a derivation with a pen, mouse or touch. Select one line and click Send to share it as a PNG in the current conversation. With no selection, the whole drawing is sent. Shift-click to put the image in a draft on supported clients.

The demonstrations above use the real InkPad widget and a simulated chat that displays the PNG it receives.

**The author uses ChatGPT Sites.** If your account has Sites publishing and plugin creation permissions, paste the [deployment prompt](#sites) into a tool-enabled ChatGPT or Codex session. It asks the assistant to build the Worker, privately publish a new Site with MCP enabled and help you install the linked plugin. You may need to approve installation and test sending yourself.

The [standalone web board](https://changxi4848.github.io/inkpad/) supports copying and exporting, without chat integration. Drafts are stored locally. Export JSON before switching devices or clearing storage.

---

作者 **[changxi4848](https://github.com/changxi4848)** · [MIT License](LICENSE) · [反馈问题 / Report an issue](https://github.com/changxi4848/inkpad/issues)

本项目由作者独立开发，未在 OpenAI 官方插件目录上架。反馈问题时请勿附上私人笔迹、账号凭据或未脱敏的备份。
