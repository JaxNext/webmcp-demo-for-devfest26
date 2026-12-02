// style-pane.js — one tab panel of the "What can I draw?" sidebar.
//
// The markup lives in style-pane.template.html, fetched once at module load and
// cloned per instance, the same template/style/script split <prompt-generator>
// uses. This file fills the clone from the style data handed to it and wires the
// prompt preview and its copy button.

import { loadTemplate } from '../../shared/load-template.js';

// Start the fetch immediately; instances wait on this promise in `connectedCallback`.
const templatePromise = loadTemplate(new URL('./style-pane.template.html', import.meta.url));

let reported = false;

class StylePane extends HTMLElement {
  // `data` rather than `style`: HTMLElement already owns `style`.
  set data(style) {
    this._data = style;
  }

  get data() {
    return this._data;
  }

  connectedCallback() {
    if (this.dataset.ready) return;
    this.dataset.ready = '1';

    const style = this.data;

    templatePromise
      .then((template) => {
        const content = template.content.cloneNode(true);
        fillPane(content, style);
        this.append(content);
        initPromptBuilder(this);
        initCopyButton(this);
      })
      .catch((err) => {
        if (!reported) {
          reported = true;
          console.error('[style-pane] could not load style-pane.template.html:', err);
        }
        this.textContent = 'This style failed to load.';
      });
  }
}

function fillPane(content, style) {
  // Each style's thumbnail is a downloaded image under ../thumbs, next to the
  // style data rather than next to this file.
  const thumb = content.querySelector('.pane-thumb');
  thumb.src = new URL('../' + style.thumb, import.meta.url).href;

  content.querySelector('.pane-name').textContent = style.title;

  const pb = content.querySelector('.pb');
  pb.dataset.template = style.template;

  const fields = content.querySelector('.pb-fields');
  for (const field of style.fields) fields.append(renderField(field));
}

function renderField({ label, field, type = 'select', options, min, max, step, value }) {
  const wrap = document.createElement('label');
  wrap.className = 'pb-field';
  wrap.append(label);

  let control;
  if (type === 'range') {
    control = document.createElement('input');
    control.type = 'range';
    control.min = min;
    control.max = max;
    control.step = step;
    control.value = value;
  } else {
    control = document.createElement('select');
    for (const option of options) {
      const opt = document.createElement('option');
      opt.value = option.value;
      opt.textContent = option.label;
      opt.selected = Boolean(option.selected);
      control.append(opt);
    }
  }
  control.dataset.field = field;
  wrap.append(control);
  return wrap;
}

function initPromptBuilder(root) {
  const pb = root.querySelector('.pb');
  const template = pb.dataset.template;
  const fields = Array.from(pb.querySelectorAll('[data-field]'));
  const out = pb.querySelector('.pb-out');
  const copyBtn = root.querySelector('.copy');

  const render = () => {
    let text = template;
    for (const field of fields) {
      text = text.replaceAll('{' + field.dataset.field + '}', field.value);
    }
    out.textContent = text;
    copyBtn.dataset.prompt = text;
  };

  for (const field of fields) {
    field.addEventListener('input', render);
    field.addEventListener('change', render);
  }
  render();
}

function initCopyButton(root) {
  const btn = root.querySelector('.copy');
  btn.addEventListener('click', async () => {
    const text = btn.dataset.prompt;
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch (e) {
      ok = false;
    }
    if (!ok) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
    }
    btn.textContent = 'Copied';
    setTimeout(() => { btn.textContent = 'Copy prompt'; }, 1500);
  });
}

customElements.define('style-pane', StylePane);
