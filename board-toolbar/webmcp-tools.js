// webmcp-tools.js — the three imperative WebMCP tools for the board toolbar.
//
// The page opts in by loading this module:
//
//   <script type="module" src="board-toolbar/webmcp-tools.js"></script>
//
// Registration runs on import, independent of whether a <board-toolbar>
// element is on the page. Each tool calls the same `actions` map as the
// buttons in board-toolbar.js, so mouse and agent share one code path.
//
//   undo_last_action  → 撤销
//   clear_board       → 清空
//   export_board_png  → 导出 PNG

import { actions } from './board-toolbar.js';

let registered = false;

// Register the three board commands as imperative WebMCP tools.
// Silently does nothing when the API is unavailable (Chrome without the flag).
function registerModelContextTools() {
  const context = document.modelContext;
  if (registered || !context || typeof context.registerTool !== 'function') return;
  registered = true;

  const controller = new AbortController();
  window.addEventListener('pagehide', () => controller.abort(), { once: true });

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

  for (const tool of tools) {
    Promise.resolve()
      .then(() => context.registerTool(tool, { signal: controller.signal }))
      .catch((error) => {
        console.warn('[webmcp-tools] could not register ' + tool.name + ':', error);
      });
  }
}

registerModelContextTools();
