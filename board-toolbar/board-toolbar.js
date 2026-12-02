// board-toolbar.js — the Undo / Clear / Export buttons.
//
// Same three-file split as brush-palette — template / style / script —
// without a build step:
//
//   board-toolbar.template.html   markup, fetched once and cloned per instance
//   board-toolbar.css             styles, linked normally from each page's <head>
//   board-toolbar.js              this file: the custom element
//
// Usage in a page:
//
//   <board-toolbar></board-toolbar>
//   <script type="module" src="board-toolbar/board-toolbar.js"></script>
//
// The component owns its markup, clicks, and the board commands they run.

import { loadTemplate } from '../shared/load-template.js';
import { state, pushSnapshot, notifyChange } from '../editor/state.js';
import { getCanvas } from '../board-canvas/board-canvas.js';


const actions = {
  undo() {
    const prev = state.undoStack.pop();
    if (prev != null) {
      state.items = JSON.parse(prev);
      notifyChange();
    }
  },
  clear() {
    pushSnapshot();
    state.items = [];
    notifyChange();
  },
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
