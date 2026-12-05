# DevFest 26 Workshop：WebMCP 赛博改装实战

> 这是一个面向碳基生物的[手绘画板应用](https://jaxnext.github.io/webmcp-demo-for-devfest26/) ，人类用户可以一眼就看明白如何使用，通过操作表单来设置画笔，通过点击按钮来清空画布、导出作品，通过手势动作在白板上肆意泼墨挥洒……
> 
> 但对于硅基生物 AI Agent 的来说，上手成本就高得多。无论是读取 HTML 代码，还是对画板的界面截图进行视觉读取，消耗的时间和 token 都不够经济划算。
>
> 如何让 AI Agent 又快又准地读取和操作网页呢？[WebMCP](https://developer.chrome.com/docs/ai/webmcp) 就是答案！
>
> 今天，我们以这个画板应用为例，用 WebMCP 把它改装成[智能体友好版](https://jaxnext.github.io/webmcp-demo-for-devfest26/webmcp-version.html)，对开发者来说，改装成本极低，对用户来说，节省时间和 token，双赢！


## 1. 准备环境

### 浏览器

1. 安装最新版 Chrome 浏览器。

2. 在 Chrome 中访问页面 `chrome://inspect/#remote-debugging`，勾选「Allow remote debugging for this browser instance」

3. 在 Chrome 中访问页面 `chrome://flags/#enable-webmcp-testing`，将「WebMCP for testing」设为 **Enabled**，重启浏览器。

4. 在 Chrome 中访问页面 <https://jaxnext.github.io/webmcp-demo-for-devfest26/webmcp-version.html>，并用 F12 打开 DevTools → Application → WebMCP，若能看到「Available tools」 列表不为空，则代表浏览器已就绪。

### IDE

1. 安装最新版 Antigravity IDE，并确保能够正常登录并调用模型。（其他 Coding Agent 亦可，但操作方式和生成结果可能会略有差异）

2. 在 Antigravity IDE 中新建一个会话，执行如下指令，确保 IDE 能够顺利地与 Chrome 建立连接。

   ```text
   用 Chrome 打开 https://jaxnext.github.io/webmcp-demo-for-devfest26/webmcp-version.html
   列出当前页面提供的 WebMCP 工具，然后调用 get_canvas_state，把原始返回结果告诉我。
   ```
### Node.js

确保 Node.js 版本不低于 v18：

```js
node -v
```

---

## 2. 做一个对照实验

> 为了直观感受 WebMCP 改装带来的收益，我们让 AI Agent 在改装前后两个版本的画板上各完成一次画画任务，在保证单一变量的前提下，对比两次任务消耗的时间和 token。

### 实验条件

- 相同的提示词：实验组和对照组使用同一套提示词，唯一变量为画板应用的 URL。

- 相同的 AI Agent 会话：实验中每次新建一个干净的会话、使用相同的模型配置，确保上下文隔离，避免实验结果受到干扰。

### 对照组

1. 在 Antigrativy IDE 中新建一个对话，不绑定任何文件或目录。

2. 发送如下提示词：

  ```
  用 Chrome 打开这个网页端画板应用：https://jaxnext.github.io/webmcp-demo-for-devfest26/，按照如下要求进行绘图：

  绘制4只像素风猫咪，做成16×16尺寸的精灵图：每只都呈坐姿，粉色耳朵、卷曲的尾巴、黑色描边，毛色各不相同——黑、白、灰虎斑和橘虎斑，米色底。
  ```

3. 完成绘画后，把消耗的时间和 token 记录下来。

### 实验组

1. 在 Antigrativy IDE 中新建一个对话，不绑定任何文件或目录。

2. 发送如下提示词：

  ```
  用 Chrome 打开这个网页端画板应用：https://jaxnext.github.io/webmcp-demo-for-devfest26/webmcp-version.html，使用 WebMCP 工具按照如下要求进行绘图：

  绘制4只像素风猫咪，做成16×16尺寸的精灵图：每只都呈坐姿，粉色耳朵、卷曲的尾巴、黑色描边，毛色各不相同——黑、白、灰虎斑和橘虎斑，米色底。
  ```

3. 完成绘画后，把消耗的时间和 token 记录下来。

### 比较结果

对比两次任务消耗的时间和 token，看看实验组是否更快、更省。

> 提醒：如果智能体还没有支持 WebMCP，那么当执行实验组任务时，可能需要花费额外成本去理解如何使用 WebMCP。请酌情考虑这一影响因素。

## 3. 开始动手改装

### 3.1 获取代码并启动

```bash
git clone https://github.com/JaxNext/webmcp-demo-for-devfest26.git
cd webmcp-demo-for-devfest26
node serve.js
```

`serve.js` 会自动打开画板页面 <http://localhost:7788/>。在该页面打开 DevTools → Application → WebMCP，可以看到「Available tools」是空的，没有任何工具。


### 3.2 用声明式 API 改装画笔表单

在 IDE 中打开 [brush-palette/brush-palette.template.html](./brush-palette/brush-palette.template.html)，开始如下改造：

1. 将四个表单元素的父容器 `<div id="palette"></div>` 替换为 `<form id="palette"></form>`
2. 给 `<form>` 元素增加语义化描述和自动提交支持：
  
  ```html
  <form id="palette"
      <!--⬇️ 增加这两个属性 ⬇️-->
      toolname="set-brush-style"
      tooldescription="设置画板的画笔颜色、笔画粗细、绘制工具以及是否填充图形，修改会立即生效。"
      <!--⬇️ 增加这两个属性 ⬇️-->
      toolautosubmit
      onsubmit="return handlePaletteSubmit(event)">
    ...
  </form>
  ```

3. 给表单元素增加参数描述：

  ```html
  <input name="color" ...
    <!--⬇️ 增加这个参数描述 ⬇️-->
    toolparamdescription="画笔颜色的十六进制色值，例如 #1e88e5。">

  <input name="width" ...
    <!--⬇️ 增加这个参数描述 ⬇️-->
    toolparamdescription="笔画粗细，单位为像素，取值 1 到 40。">
    
  <select name="tool" ...
    <!--⬇️ 增加这个参数描述 ⬇️-->
    toolparamdescription="绘制工具：brush 画笔、rect 矩形、ellipse 椭圆、line 直线、text 文字。">
    
  <input name="fill"
    <!--⬇️ 增加这个参数描述 ⬇️-->
    toolparamdescription="是否填充矩形和椭圆等图形。">

  ```

4. 在 IDE 中打开 [brush-palette/brush-palette.js](./brush-palette/brush-palette.js)，在最后一行代码 `customElements.define('brush-palette', BrushPalette);` 的上面插入下列代码：

  ```js
  window.handlePaletteSubmit = (event) => {
    event.preventDefault();

    const data = new FormData(event.target);
    const brush = {
      color: data.get('color'),
      width: Number(data.get('width')),
      tool: data.get('tool'),
      fill: data.get('fill') === 'on',
    };
    setBrush(brush);

    if (event.agentInvoked) {
      event.respondWith(Promise.resolve(
        `已更新画笔：颜色 ${brush.color}，粗细 ${brush.width}px，工具 ${brush.tool}，填充${brush.fill ? '开启' : '关闭'}。`
      ));
    }

    return false;
  };
  ```

  这一步的主要作用是定义表单元素的提交回调，以便于智能体调用工具后能够更新状态并得到明确的回执信息。

保存后，在 Chrome 中刷新页面 <http://localhost:7788/>，此时，我们在 DevTools 中能看到一个名为「set-brush-style」的方法，点击该方法可以看到详情。

至此，调色板改装成功，智能体已经能够用 WebMCP 的方式来设置画笔。

### 3.3 用命令式 API 改装三个按钮

画板应用有三个功能按钮：回退、清空、导出，现在我们来改装它们。

1. 在 IDE 中打开文件夹 `board-toolbar`，在其中新建文件 `tool.js`。

2. 在 `tool.js` 中导入如下方法，这三个方法就是三个功能按钮的点击回调

  ```js
  // 导入原有的三个方法
  import { actions } from './board-toolbar.js'
  const { undo, clear, export: exportImg } = actions
  ```

3. 在 `tool.js` 中定义回退工具：

  ```js
  const undoTool = {
    name: 'undo_last_action',
    description: '撤销画板上的上一步操作，恢复到上一步之前的样子。',
    inputSchema: { type: 'object', properties: {} },
    execute: async () => {
      undo()
      return '已撤销上一步操作。'
    },
  }
  ```
4. 在 `tool.js` 中注册回退工具：

  ```js
  document.modelContext.registerTool(undoTool)
  ```

5. 在 IDE 中打开 [index.html](./index.html)， 在 `</body>` 标签的前面引入 `tool.js`

  ```html
    <script type="module" src="board-toolbar/tools.js"></script>
  </body>
  ```

6. 保存刷新后，在 DevTools 可以看到新增了 1 个工具：`undo_last_action`。

7. 用相同的方式注册 clear 和 export 工具，具体实现可参考 [board-toolbar/webmcp-tools.js](./board-toolbar/webmcp-tools.js)。

至此，三个功能按钮改装成功，智能体已经能够用 WebMCP 的方式来操作回退、清空、导出操作。


### 3.4 用命令式 API 改装画图功能

接下来，我们把画图的能力也用 WebMCP 来改装。这里的改装逻辑和上一步相同，都是把原来已有的方法包装成工具再注册。为节省时间，我已经在 [board-canvas/webmcp-tools.js](./board-canvas/webmcp-tools.js) 中预先实现了工具包装和注册逻辑，我们直接复用即可：

1. 在 IDE 中打开 [index.html](./index.html)， 在 `</body>` 标签的前面引入 `tool.js`

  ```html
    <script type="module" src="board-canvas/webmcp-tools.js"></script>
  </body>
  ```

2. 保存刷新后，在 DevTools 可以看到新增了 3 个工具：`draw_shape`、`add_text`、`get_canvas_state`。

### 3.5 改装后的验证

在 Antigravity IDE 中，让 AI 执行如下指令：

```
  打开：http://localhost:7788/，使用 WebMCP 按照如下要求进行绘图：

  绘制4只像素风猫咪，做成16×16尺寸的精灵图：每只都呈坐姿，粉色耳朵、卷曲的尾巴、黑色描边，毛色各不相同——黑、白、灰虎斑和橘虎斑，米色底。
```

如果一切顺利，你会在页面的 DevTools → Application → WebMCP 中看到一系列的工具调用记录，而白板上也出现了智能体绘制的图画。






