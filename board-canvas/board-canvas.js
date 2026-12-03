// board-canvas.js — the drawing surface: the canvas element, its pointer
// input, and painting the board.
//
// Same three-file split as the other components — template / style / script —
// without a build step:
//
//   board-canvas.template.html   markup, fetched once and cloned per instance
//   board-canvas.css             styles, linked normally from each page's <head>
//   board-canvas.js              this file: the custom element
//
// Usage in a page:
//
//   <board-canvas></board-canvas>
//   <script type="module" src="board-canvas/board-canvas.js"></script>
//
// The component owns painting and pointer input; the model itself stays in
// state/index.js so the toolbar and the WebMCP tools can share it. Commands
// announce changes through `onStateChange`, which this component subscribes to.

import { loadTemplate } from '../shared/load-template.js';
import { state, getDraft, setDraft, onStateChange, pushSnapshot, notifyChange } from '../state/index.js';

// Start the fetch immediately; the element waits on this promise in `ready`.
const templatePromise = loadTemplate(new URL('./board-canvas.template.html', import.meta.url));

// The mounted canvas, once the template has loaded. Other modules import this
// instead of querying the DOM themselves.
let canvas = null;

export function getCanvas() {
  return canvas;
}

// Programmatic commands, shared by pointer input and the WebMCP tools.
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

// A compact, serializable summary for agents — no pixel data.
export function getCanvasState() {
  return {
    shapeCount: state.items.length,
    items: state.items.map(({ kind, type, text, x, y, color, points }) => ({
      kind,
      type,
      text,
      x,
      y,
      color,
      pointCount: points ? points.length : undefined,
    })),
  };
}

let reported = false;

class BoardCanvas extends HTMLElement {
  connectedCallback() {
    if (this.dataset.ready) return;
    this.dataset.ready = '1';

    this.ready = templatePromise
      .then((template) => {
        this.append(template.content.cloneNode(true));
        this.canvas = this.querySelector('#board');
        canvas = this.canvas;   // publish it to importers

        onStateChange(() => this.#paint());   // commands ask for a repaint
        this.#wirePointer();
        this.#paint();
        return this;
      })
      .catch((err) => {
        if (!reported) {
          reported = true;
          console.error('[board-canvas] could not load board-canvas.template.html:', err);
        }
        throw err;
      });
  }

  // Paint the committed items, then the in-progress draft on top.
  #paint() {
    const ctx = this.canvas.getContext('2d');
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    for (const item of state.items) drawItem(ctx, item);

    const draft = getDraft();
    if (draft) drawItem(ctx, draft);
  }

  #toLocal(e) {
    const rect = this.canvas.getBoundingClientRect();
    // Scale client coordinates into the canvas's internal pixel grid, so drawing
    // stays correct even when CSS resizes the element.
    return {
      x: (e.clientX - rect.left) * (this.canvas.width / rect.width),
      y: (e.clientY - rect.top) * (this.canvas.height / rect.height),
    };
  }

  #wirePointer() {
    const canvas = this.canvas;

    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      const { x, y } = this.#toLocal(e);

      if (state.tool === 'text') {
        const text = prompt('要添加的文字：');   // a nicer inline editor can replace this
        if (text) addText(text, x, y);
        return;
      }

      if (state.tool === 'brush') {
        setDraft({ kind: 'path', points: [{ x, y }], color: state.color, width: state.width });
      } else {
        setDraft({ kind: 'shape', type: state.tool, x, y, width: 0, height: 0, color: state.color, fill: state.fill, strokeWidth: state.width });
      }
      this.#paint();
    });

    canvas.addEventListener('pointermove', (e) => {
      const draft = getDraft();
      if (!draft) return;
      const { x, y } = this.#toLocal(e);
      if (draft.kind === 'path') {
        draft.points.push({ x, y });
      } else {
        draft.width = x - draft.x;
        draft.height = y - draft.y;
      }
      this.#paint();
    });

    canvas.addEventListener('pointerup', () => {
      const draft = getDraft();
      if (!draft) return;
      setDraft(null);   // clear before drawing, so the stroke isn't painted twice

      if (draft.kind === 'path') {
        pushSnapshot();
        state.items.push({ kind: 'path', points: draft.points, color: draft.color, width: draft.width });
        notifyChange();
      } else {
        drawShape({ type: draft.type, x: draft.x, y: draft.y, width: draft.width, height: draft.height, color: draft.color });
      }
    });

    canvas.addEventListener('pointercancel', () => {
      setDraft(null);
      this.#paint();
    });
  }
}

function drawItem(ctx, item) {
  ctx.strokeStyle = item.color;
  ctx.fillStyle = item.color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (item.kind === 'path') {
    ctx.lineWidth = item.width;
    if (item.points.length === 1) {
      const [p] = item.points;                 // single click → dot
      ctx.beginPath();
      ctx.arc(p.x, p.y, item.width / 2, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    ctx.beginPath();
    ctx.moveTo(item.points[0].x, item.points[0].y);
    for (const p of item.points.slice(1)) ctx.lineTo(p.x, p.y);
    ctx.stroke();
  } else if (item.kind === 'shape') {
    ctx.lineWidth = item.strokeWidth;          // outline width captured at draw time
    ctx.beginPath();
    if (item.type === 'ellipse') {
      ctx.ellipse(item.x, item.y, Math.abs(item.width) / 2, Math.abs(item.height) / 2, 0, 0, Math.PI * 2);
    } else if (item.type === 'line') {
      ctx.moveTo(item.x, item.y);
      ctx.lineTo(item.x + item.width, item.y + item.height);
    } else { // rect
      ctx.rect(item.x, item.y, item.width, item.height);
    }
    if (item.type === 'line') ctx.stroke();
    else if (item.fill) ctx.fill();
    else ctx.stroke();
  } else if (item.kind === 'text') {
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText(item.text, item.x, item.y);
  }
}

customElements.define('board-canvas', BoardCanvas);
