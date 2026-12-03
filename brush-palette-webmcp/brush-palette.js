// brush-palette.js — the brush controls bar, shared by every whiteboard folder.
//
// Same three-file split as prompt-generator — template / style / script —
// without a build step:
//
//   brush-palette.template.html   markup, fetched once and cloned per instance
//   brush-palette.css             styles, linked normally from each page's <head>
//   brush-palette.js              this file: the custom element
//
// Usage in a page:
//
//   <brush-palette></brush-palette>
//   <script type="module" src="brush-palette/brush-palette.js"></script>
//
// The component owns its controls and applies the brush to the editor's state
// once the template has loaded; its markup and IDs stay internal.

import { loadTemplate } from '../shared/load-template.js';
import { setBrush } from '../state/index.js';

// Start the fetch immediately; the element waits on this promise in `ready`.
const templatePromise = loadTemplate(new URL('./brush-palette.template.html', import.meta.url));

let reported = false;

class BrushPalette extends HTMLElement {
  connectedCallback() {
    if (this.dataset.ready) return;
    this.dataset.ready = '1';

    this.ready = templatePromise
      .then((template) => {
        this.append(template.content.cloneNode(true));
        this.#wireControls();
        this.#applyBrush();
        return this;
      })
      .catch((err) => {
        if (!reported) {
          reported = true;
          console.error('[brush-palette] could not load brush-palette.template.html:', err);
        }
      });
  }

  // The current brush settings, or null until the template has loaded.
  #readValue() {
    const field = (id) => this.querySelector('#' + id);
    const color = field('brush-color');
    if (!color) return null;

    return {
      color: color.value,
      width: Number(field('brush-width').value),
      tool: field('brush-tool').value,
      fill: field('brush-fill').checked,
    };
  }

  // Push the controls' current values into the editor's brush state.
  #applyBrush() {
    const value = this.#readValue();
    if (value) setBrush(value);
  }

  #wireControls() {
    for (const field of this.querySelectorAll('input, select')) {
      field.addEventListener('input', () => this.#applyBrush());
      field.addEventListener('change', () => this.#applyBrush());
    }
  }
}

customElements.define('brush-palette', BrushPalette);
