// webmcp-tools.js — imperative WebMCP tools that draw straight into the board.
//
// The page opts in by loading this module:
//
//   <script type="module" src="board-canvas/webmcp-tools.js"></script>
//
// Each tool wraps the same commands the pointer handlers call, so agent-drawn
// items share the board's data and undo history, and repaint through
// onStateChange. Coordinates are canvas pixels (the board is 900 × 600).
//
//   draw_shape       → 矩形 / 椭圆 / 直线
//   add_text         → 文字
//   get_canvas_state → 画布内容摘要（只读）

import { drawShape, addText, getCanvasState } from './board-canvas.js';

const SHAPE_NAMES = { rect: '矩形', ellipse: '椭圆', line: '直线' };

let registered = false;

// Register the three canvas commands as imperative WebMCP tools.
// Silently does nothing when the API is unavailable (Chrome without the flag).
function registerModelContextTools() {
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
          type: { type: 'string', enum: ['rect', 'ellipse', 'line'], description: '图形类型：rect 矩形、ellipse 椭圆、line 直线。' },
          x: { type: 'number', description: '图形左上角的 x 坐标；直线为起点 x。默认 0。' },
          y: { type: 'number', description: '图形左上角的 y 坐标；直线为起点 y。默认 0。' },
          width: { type: 'number', description: '宽度，单位为像素；直线时为水平位移，可为负。默认 80。' },
          height: { type: 'number', description: '高度，单位为像素；直线时为垂直位移，可为负。默认 80。' },
          color: { type: 'string', description: '描边或填充颜色，例如 "#e53935"。默认使用当前画笔颜色。' },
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
      description: '在画板指定位置添加一段文字。坐标与字号均为画布像素。',
      inputSchema: {
        type: 'object',
        properties: {
          text: { type: 'string', description: '要显示的文字内容。' },
          x: { type: 'number', description: '文字起点的 x 坐标，画布像素。' },
          y: { type: 'number', description: '文字基线的 y 坐标，画布像素。' },
          color: { type: 'string', description: '文字颜色，例如 "#1e88e5"。默认使用当前画笔颜色。' },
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
      description: '返回画布当前内容的摘要：图元总数，以及每个图元的类型、位置、颜色等。',
      inputSchema: { type: 'object', properties: {} },
      outputSchema: {
        type: 'object',
        properties: {
          shapeCount: { type: 'number', description: '画布上的图元总数。' },
          items: {
            type: 'array',
            description: '按绘制顺序排列的图元，最早的在前。',
            items: {
              type: 'object',
              properties: {
                kind: { type: 'string', description: '图元种类：path 笔迹、shape 图形、text 文字。' },
                type: { type: 'string', description: '图形类型，仅 shape 有值：rect / ellipse / line。' },
                text: { type: 'string', description: '文字内容，仅 text 有值。' },
                x: { type: 'number', description: '位置 x 坐标，画布像素。' },
                y: { type: 'number', description: '位置 y 坐标，画布像素。' },
                color: { type: 'string', description: '颜色。' },
                pointCount: { type: 'number', description: '笔迹点数，仅 path 有值。' },
              },
            },
          },
        },
        required: ['shapeCount', 'items'],
      },
      annotations: { readOnlyHint: true },
      execute: async () => getCanvasState(),
    },
  ];

  for (const tool of tools) {
    Promise.resolve()
      .then(() => context.registerTool(tool, { signal: controller.signal }))
      .catch((error) => {
        console.warn('[canvas-webmcp-tools] could not register ' + tool.name + ':', error);
      });
  }
}

registerModelContextTools();
