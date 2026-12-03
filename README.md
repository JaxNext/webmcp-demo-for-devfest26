# DevFest 26 工作坊：用 WebMCP 让 AI Agent 操作画板

用同一个 AI Agent、同一组任务，先在没有 WebMCP 的页面上操作，再在改造后的页面上操作，对比耗时、步数和 token 消耗。(todo：找到测量工具)

- 基线页面（无 WebMCP）：<https://jaxnext.github.io/webmcp-demo-for-devfest26/>
- 对照页面（已接好 WebMCP）：<https://jaxnext.github.io/webmcp-demo-for-devfest26/webmcp-version.html>

## 目录

todo

## 1. 准备环境

- 最新版 Chrome
- 一个支持 WebMCP 的 Agent（见 [附录 B](#b-agent-兼容性矩阵)）

**开启 WebMCP 测试开关**

1. 地址栏打开 `chrome://flags/#enable-webmcp-testing`
2. 设为 **Enabled**
3. 点击 **Relaunch** 重启浏览器

**浏览器自检**

1. 打开对照页面 <https://jaxnext.github.io/webmcp-demo-for-devfest26/webmcp-version.html>
2. F12 打开 DevTools → **Application** → **WebMCP**，应该能看到 `set-brush-style`
3. 看不到就先不要开始：flag 未生效，或该源没有 Origin Trial token（见 [常见问题](#6-常见问题)），请找讲师

**Agent 自检**

> 确认 Agent 真的在这个 Chrome 实例里工作，而不是自带的浏览器。

新建一个 Agent 会话，发送：

   ```text
   用 Chrome 打开 <https://jaxnext.github.io/webmcp-demo-for-devfest26/webmcp-version.html>
   列出当前页面提供的 WebMCP 工具，然后调用 get_canvas_state，把原始返回结果告诉我。
   ```

## 2. 线上双页对比

1. 打开 https://jaxnext.github.io/webmcp-demo-for-devfest26/，在右侧复制一个提示词模板

2. 让自己的 Agent 按照提示词模板内容，在页面 https://jaxnext.github.io/webmcp-demo-for-devfest26/ 上绘画，完成绘画后，把消耗的时间和 token 记录下来

3. 新建一个全新的 Agent 会话，用相同的提示词在页面 https://jaxnext.github.io/webmcp-demo-for-devfest26/webmcp-version.html 上绘画，记录消耗时间和 token

4. 比较两次任务的消耗情况。

## 3. clone 并自己实现

### 3.1 获取代码并启动

```bash
git clone https://github.com/JaxNext/webmcp-demo-for-devfest26.git
cd webmcp-demo-for-devfest26
node serve.js
```

`serve.js` 会自动打开 <http://localhost:7788/>，直接进入画板。


### 3.3 动手改

打开 `brush-palette/brush-palette.template.html`，把第 8–31 行（`<div id="palette">` 到 `</div>`）**整块替换**为：

```html
<form id="palette"
      toolname="set-brush-style"
      tooldescription="设置画板的画笔颜色、笔画粗细、绘制工具以及是否填充图形，修改会立即生效。"
      toolautosubmit
      onsubmit="return false">
  <label for="brush-color">画笔颜色
    <input id="brush-color" name="color" type="color" value="#1e88e5"
           toolparamdescription="画笔颜色的十六进制色值，例如 #1e88e5。">
  </label>

  <label for="brush-width">笔画粗细
    <input id="brush-width" name="width" type="range" min="1" max="40" value="4"
           toolparamdescription="笔画粗细，单位为像素，取值 1 到 40。">
  </label>

  <label for="brush-tool">工具
    <select id="brush-tool" name="tool"
            toolparamdescription="绘制工具：brush 画笔、rect 矩形、ellipse 椭圆、line 直线、text 文字。">
      <option value="brush">画笔</option>
      <option value="rect">矩形</option>
      <option value="ellipse">椭圆</option>
      <option value="line">直线</option>
      <option value="text">文字</option>
    </select>
  </label>

  <label for="brush-fill">
    <input id="brush-fill" name="fill" type="checkbox"
           toolparamdescription="是否填充矩形和椭圆等图形。">
    填充图形
  </label>
</form>
```

保存后，在浏览器打开本地页面 <http://localhost:7788/>（若未启动：`node serve.js`），**硬刷新**（macOS `Cmd+Shift+R` / Windows `Ctrl+Shift+R`）。

### 3.4 验证

- 打开页面 `http://localhost:7788/`
- 在页面的 DevTools → Application → WebMCP 中看是否出现 `set-brush-style`
- 展开 schema，是否能看到 `color` / `width` / `tool` / `fill` 四个属性且都有 description
- 对 Agent 说“列出这个页面提供的工具”，它是否能提到 `set-brush-style`


### 3.5 用命令式 API 给工具栏加三个工具

声明式 API 只能包住表单；工具栏是三个按钮，需要用 `document.modelContext.registerTool()` 手动注册。

打开 `board-toolbar/board-toolbar.js`，把下面这段追加到文件末尾（`customElements.define(...)` 之后）：

```js
// 把三个按钮注册成命令式 WebMCP 工具
const tools = [
  {
    name: 'undo_last_action',
    description: '撤销画板上的上一步操作，恢复到上一步之前的样子。',
    inputSchema: { type: 'object', properties: {} },
    execute: async () => {
      actions.undo();
      return '已撤销上一步操作。';
    },
  },
  {
    name: 'clear_board',
    description: '清空整块画板。清空后仍可以通过撤销恢复。',
    inputSchema: { type: 'object', properties: {} },
    execute: async () => {
      actions.clear();
      return '画板已清空。';
    },
  },
  {
    name: 'export_board_png',
    description: '把当前画板导出为 whiteboard.png，并触发浏览器下载。',
    inputSchema: { type: 'object', properties: {} },
    execute: async () => {
      actions.export();
      return '已导出 whiteboard.png。';
    },
  },
];

if (document.modelContext?.registerTool) {
  for (const tool of tools) {
    document.modelContext.registerTool(tool).catch((error) => {
      console.warn('[board-toolbar] 注册失败：', tool.name, error);
    });
  }
}
```

保存后硬刷新，再确认：

- DevTools → Application → WebMCP 里一共 4 个工具：`set-brush-style`、`undo_last_action`、`clear_board`、`export_board_png`
- 对 Agent 说“清空画板并导出 PNG”，画布应被清空，并下载 `whiteboard.png`
- 点“撤销”，清空前的画面应恢复

参考实现见 `board-toolbar/webmcp-tools.js`（额外用 `AbortController` 管理工具生命周期）。


### 3.6 用命令式 API 给画布加三个工具

3.5 加的三个工具只能撤销、清空、导出；真正“画出来”还得让 Agent 模拟鼠标拖拽。这一步先把绘制能力抽成画布自己的命令，再用 WebMCP 包一层。

**1. 把鼠标逻辑抽成命令**（`board-canvas.js`）

新增并导出三个函数（`pushSnapshot` / `notifyChange` 已由 state 层提供）：

```js
export function drawShape({ type, x = 0, y = 0, width = 80, height = 80, color = state.color }) {
  pushSnapshot();
  state.items.push({ kind: 'shape', type, x, y, width, height, color, fill: state.fill, strokeWidth: state.width });
  notifyChange();
}

export function addText(text, x = 0, y = 0, color = state.color) {
  pushSnapshot();
  state.items.push({ kind: 'text', text, x, y, color });
  notifyChange();
}

export function getCanvasState() {
  return {
    shapeCount: state.items.length,
    items: state.items.map(({ kind, type, text, x, y, color, points }) => ({
      kind, type, text, x, y, color,
      pointCount: points ? points.length : undefined,
    })),
  };
}
```

然后把现有指针逻辑改成调用它们：`pointerdown` 的文字分支调用 `addText(text, x, y)`，`pointerup` 的图形分支调用 `drawShape({ type: draft.type, x: draft.x, y: draft.y, width: draft.width, height: draft.height, color: draft.color })`，并删掉原来的内联 `pushSnapshot / state.items.push / notifyChange`。这样鼠标和 Agent 共用同一条数据与撤销路径。

**2. 注册三个工具**（新建 `board-canvas/webmcp-tools.js`）

```js
import { drawShape, addText, getCanvasState } from './board-canvas.js';

const SHAPE_NAMES = { rect: '矩形', ellipse: '椭圆', line: '直线' };
let registered = false;

function registerCanvasTools() {
  const context = document.modelContext;
  if (registered || !context || typeof context.registerTool !== 'function') return;
  registered = true;

  const controller = new AbortController();
  window.addEventListener('pagehide', () => controller.abort(), { once: true });

  const tools = [
    {
      name: 'draw_shape',
      description: '在画板上绘制矩形、椭圆或直线。坐标与尺寸均为画布像素，画布为 900 × 600。',
      inputSchema: {
        type: 'object',
        properties: {
          type: { type: 'string', enum: ['rect', 'ellipse', 'line'], description: '图形类型。' },
          x: { type: 'number', description: '左上角 x；直线为起点 x。默认 0。' },
          y: { type: 'number', description: '左上角 y；直线为起点 y。默认 0。' },
          width: { type: 'number', description: '宽度；直线为水平位移，可为负。默认 80。' },
          height: { type: 'number', description: '高度；直线为垂直位移，可为负。默认 80。' },
          color: { type: 'string', description: '颜色，例如 "#e53935"。' },
        },
        required: ['type'],
      },
      execute: async ({ type, x, y, width, height, color }) => {
        drawShape({ type, x, y, width, height, color });
        return '已绘制' + (SHAPE_NAMES[type] ?? type) + '。';
      },
    },
    {
      name: 'add_text',
      description: '在画板指定位置添加一段文字。y 为文字基线，坐标为画布像素。',
      inputSchema: {
        type: 'object',
        properties: {
          text: { type: 'string', description: '要显示的文字。' },
          x: { type: 'number', description: '文字起点 x。' },
          y: { type: 'number', description: '文字基线 y。' },
          color: { type: 'string', description: '文字颜色。' },
        },
        required: ['text', 'x', 'y'],
      },
      execute: async ({ text, x, y, color }) => {
        addText(text, x, y, color);
        return '已添加文字「' + text + '」。';
      },
    },
    {
      name: 'get_canvas_state',
      description: '返回画布内容摘要：图元总数与每个图元的类型、位置、颜色等。',
      inputSchema: { type: 'object', properties: {} },
      outputSchema: {
        type: 'object',
        properties: {
          shapeCount: { type: 'number' },
          items: { type: 'array', items: { type: 'object' } },
        },
        required: ['shapeCount', 'items'],
      },
      annotations: { readOnlyHint: true },
      execute: async () => getCanvasState(),
    },
  ];

  for (const tool of tools) {
    context.registerTool(tool, { signal: controller.signal }).catch((error) => {
      console.warn('[canvas-webmcp-tools] 注册失败：', tool.name, error);
    });
  }
}

registerCanvasTools();
```

最后在 `webmcp-version.html` 里加载这个模块（放在 `board-canvas.js` 之后）：

```html
<script type="module" src="board-canvas/webmcp-tools.js"></script>
```

保存后硬刷新，再确认：

- DevTools → Application → WebMCP 里一共 7 个工具：`set-brush-style`、`undo_last_action`、`clear_board`、`export_board_png`、`draw_shape`、`add_text`、`get_canvas_state`
- 对 Agent 说“在左上角画一个红色矩形，右边加一行字”，画布上应直接出现图形和文字，而不是鼠标拖拽的中间轨迹
- 让 Agent 调用 `get_canvas_state`，应返回 `shapeCount` 和 `items`
- 点“撤销”，Agent 刚画的图形应被撤销

参考实现见 `board-canvas/board-canvas.js` 和 `board-canvas/webmcp-tools.js`。


### 3.7 如果没有出现工具

1. `chrome://flags/#enable-webmcp-testing` 是否 Enabled 并重启过
2. 改的是不是 `brush-palette/brush-palette.template.html`（不是 `.bak`）
3. 属性是否拼错（是 `toolname`，不是 `toolName` / `tool-name`）
4. 是否硬刷新（模板是运行时 fetch 的）
5. `<form>` 是否闭合
6. 你的 Agent 是否真的支持 WebMCP（见 [附录 B](#b-agent-兼容性矩阵)）
7. 命令式工具（工具栏或画布的）没出现：在 DevTools Console 输入 `typeof document.modelContext`，应为 `"object"`；否则是 flag/Origin Trial 未生效

## 4. 本地复测（不纳入对比）

改完后，用同一组任务在本机再跑一遍，确认 Agent 真的调用了你写的工具。

## 5. 对比与讨论

用 Step 0 两个会话的数据填写：

| 任务 | 基线耗时 | 对照耗时 | 基线步数 | 对照步数 | token 变化 | 成功？ |
|---|---|---|---|---|---|---|
| A | | | | | | |
| B | | | | | | |
| C | | | | | | |



## 6. 常见问题

**Q：线上对照页在 DevTools 里没有工具？**

`chrome://flags/#enable-webmcp-testing` 未生效，或 `jaxnext.github.io` 这个源没有 Origin Trial token。先在本机 `localhost` + flag 下确认声明式属性本身没问题；线上演示需要给该源注册 trial 并注入 token。

**Q：为什么 Step 0 必须在 clone 之前做？**

避免 Agent 读到本地源码，提前知道内部逻辑；线上页面只暴露行为，不暴露仓库。

**Q：基线页面在 DevTools 里没有工具，正常吗？**

正常，基线就是没有 WebMCP。

**Q：Agent 填完表单，页面刷新了？**

`toolautosubmit` 会触发提交导航。`onsubmit="return false"` 用来阻止刷新，让现有 `input`/`change` 监听即时生效。

**Q：Agent 能填表单，但没“调用工具”？**

看 DevTools 的 WebMCP 面板是否有工具；再确认 Agent 是否支持 WebMCP。不支持时它只会继续点 DOM。

**Q：改完没变化？**

确认文件已保存、硬刷新、没有改到 `.bak`，并且服务器是从本目录启动的。


## 7. 待办：尚未实现的 WebMCP 能力

对照 `webmcp-docs/workshop-webmcp-demo-spec.md`，下面这些能力还没做。

### 7.1 命令式工具

- [x] `draw_shape`：让 Agent 直接画矩形、椭圆、直线（`board-canvas.js` 提供 `drawShape`，不再需要模拟鼠标拖拽）
- [x] `add_text`：在指定坐标添加文字（`board-canvas.js` 提供 `addText`）
- [x] `get_canvas_state`：返回画布内容摘要，带 `outputSchema` 和 `readOnlyHint: true`（`board-canvas.js` 提供 `getCanvasState`）

> 三个工具注册在 `board-canvas/webmcp-tools.js`，只是包装 `board-canvas.js` 导出的命令；鼠标与 Agent 共用同一份 `state` 和撤销栈。

### 7.2 声明式与交互反馈

- [ ] 画笔表单提交时用 `e.agentInvoked` + `e.respondWith()` 给 Agent 明确回执（替代当前的 `onsubmit="return false"`）
- [ ] 监听 `toolactivated` / `toolcancel`，在页面上提示当前被激活或取消的工具
- [ ] 给 `:tool-form-active` / `:tool-submit-active` 加高亮样式，让 Agent 的目标可见

### 7.3 Schema 与元数据

- [ ] 为工具补 `outputSchema`，让 Agent 能校验返回值
- [ ] 补工具注解：`clear_board`、`export_board_png` 加 `consequentialHint: true`；只读工具加 `readOnlyHint: true`

### 7.4 可选（规格参考材料中出现，演示未强制）

- [ ] 监听 `toolchange`，工具列表变化时刷新页面状态
- [ ] 演示 `toolcancel`：取消一次进行中的工具调用


## 8. 附录

### A. 测量表模板

```text
轮次 | 页面(baseline/webmcp) | 任务 | Agent/模型 | 顺序 | 耗时(s) | 步数 | input tokens | output tokens | 成功 | 备注
```

### B. Agent 兼容性矩阵

以下信息待现场确认；不支持 WebMCP 的 Agent 只能当观察者，不能参与前后对比。

| Agent | 最低版本 | 需要 flag/token | 能否看到 token 数 | 备注 |
|---|---|---|---|---|
| Chrome 内置 Agent | 待定 | flag | 待定 | 现场默认方案 |
| ChatGPT Desktop | 待定 | 待定 | 待定 | 官方文档标注支持 |
| Brave Leo | 1.102.2（2027-01 预期） | — | — | 现场大概率不可用 |
| 其他（Cursor / Claude Code 等） | — | — | — | 通常不消费 WebMCP，只能当观察者 |

### C. 参考链接

- 规范：<https://webmachinelearning.github.io/webmcp/>
- 声明式 API 说明：仓库内 `webmcp-docs/webmcp/declarative-api-explainer.md`
- Chrome 文档：<https://developer.chrome.com/docs/ai/webmcp>
- 实现状态：仓库内 `webmcp-docs/webmcp/implementation-status.md`

