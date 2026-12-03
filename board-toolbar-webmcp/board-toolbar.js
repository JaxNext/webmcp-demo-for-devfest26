// board-toolbar.js — WebMCP-enabled copy of the Undo / Clear / Export toolbar.
//
// Same three-file split as the original component:
//
//   board-toolbar.template.html   markup, fetched once and cloned per instance
//   board-toolbar.css             styles, linked normally from the page's <head>
//   board-toolbar.js              this file: the custom element + imperative tools
//
// Beyond the original clicks, this version registers three imperative WebMCP
// tools with `document.modelContext.registerTool()`:
//
//   undo_last_action  → 撤销
//   clear_board       → 清空
//   export_board_png  → 导出 PNG
//
// The tools call the same `actions` map as the buttons, so mouse and agent
// share one code path.

import { loadTemplate } from '../shared/load-template.js';
import { undo, clear } from '../state/index.js';
import { getCanvas } from '../board-canvas/board-canvas.js';


const actions = {
  undo,
  clear,
  export () {
    const a = document.createElement('a');
    a.href = getCanvas().toDataURL('image/png');
    a.download = 'whiteboard.png';
    a.click();
  },
};

// Start the fetch immediately; the element waits on this promise in `ready`.
const templatePromise = loadTemplate(new URL('./board-toolbar.template.html', import.meta.url));

let reported = false;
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
        undo();
        return '已撤销上一步操作。';
      },
    },
    {
      name: 'clear_board',
      description: '清空整块画板。清空后仍可以通过撤销恢复。',
      inputSchema: { type: 'object', properties: {} },
      execute: async () => {
        clear();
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
        console.warn('[board-toolbar] could not register ' + tool.name + ':', error);
      });
  }
}

class BoardToolbar extends HTMLElement {
  connectedCallback() {
    if (this.dataset.ready) return;
    this.dataset.ready = '1';

    this.ready = templatePromise
      .then((template) => {
        this.append(template.content.cloneNode(true));
        this.#wireButtons();
        return this;
      })
      .catch((err) => {
        if (!reported) {
          reported = true;
          console.error('[board-toolbar] could not load board-toolbar.template.html:', err);
        }
        throw err;
      });
  }

  // Run the board command named by each button's data-action.
  #wireButtons() {
    for (const button of this.querySelectorAll('button[data-action]')) {
      button.addEventListener('click', () => actions[button.dataset.action]());
    }
  }
}

customElements.define('board-toolbar', BoardToolbar);

registerModelContextTools();
