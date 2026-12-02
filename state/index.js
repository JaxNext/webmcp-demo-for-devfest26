// state/index.js — the whiteboard's data. No drawing, no DOM.
//
// `state` is one mutable object, so every module sees the same board.
// `draft` is reassigned on every stroke instead of mutated, and imported
// bindings are read-only, so it is exposed through accessors.

export const state = {
  tool: 'brush',        // brush | rect | ellipse | line | text
  color: '#1e88e5',
  width: 4,
  fill: false,
  items: [],            // drawn objects, oldest first
  undoStack: [],        // JSON snapshots for undo
};

let draft = null;

export const getDraft = () => draft;
export const setDraft = (next) => { draft = next; };

export function setBrush({ tool, color, width, fill }) {
  Object.assign(state, { tool, color, width, fill });
}

export function pushSnapshot() {
  state.undoStack.push(JSON.stringify(state.items));
}

export function undo() {
  const prev = state.undoStack.pop();
  if (prev != null) {
    state.items = JSON.parse(prev);
    notifyChange();
  }
}

export function clear() {
  pushSnapshot();
  state.items = [];
  notifyChange();
}

// --- change notification -----------------------------------------------------
//
// Commands announce that the model changed; the view (the board canvas)
// subscribes to repaint. This keeps the model from importing the view.

const listeners = new Set();

export function onStateChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function notifyChange() {
  for (const fn of listeners) fn();
}
