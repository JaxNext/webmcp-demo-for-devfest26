// prompt-generator.js — the "What can I draw?" sidebar, shared by every whiteboard folder.
//
// The component is split into three files, the same separation a .vue SFC gives
// you — template / style / script — without a build step:
//
//   prompt-generator.template.html   markup, fetched once and cloned per instance
//   prompt-generator.css             styles, linked normally from each page's <head>
//   prompt-generator.js              this file: the custom element and its behaviour
//
// Usage in a page:
//
//   <div class="workspace">
//     <canvas id="board" ...></canvas>
//     <prompt-generator></prompt-generator>
//   </div>
//   <script type="module" src="../prompt-generator/prompt-generator.js"></script>
//
// The styles are linked rather than fetched so the sidebar's box is laid out on
// first paint — only its contents pop in after the template arrives.

import { loadTemplate } from '../shared/load-template.js';

// Start the fetch immediately; instances wait on this promise in `connectedCallback`.
const templatePromise = loadTemplate(new URL('./prompt-generator.template.html', import.meta.url));

// One source of truth for the tab buttons and their panes.
const STYLES = [
  {
    name: 'LeWitt',
    slug: 'lewitt',
    thumb: 'thumbs/lewitt.jpg',
    title: 'Wall Drawing',
    template: 'Draw a Sol LeWitt wall drawing: a {grid} grid, one line per cell in one of four directions, {tint}.',
    fields: [
      { label: 'Grid', field: 'grid', options: [
        { value: '12×8', label: '12×8', selected: true },
        { value: '10×8', label: '10×8' },
        { value: '16×10', label: '16×10' },
      ] },
      { label: 'Tint', field: 'tint', options: [
        { value: 'tinted with a blue→orange gradient', label: 'blue → orange', selected: true },
        { value: 'tinted with a teal→amber gradient', label: 'teal → amber' },
        { value: 'drawn in black on a white ground', label: 'monochrome' },
      ] },
    ],
  },
  {
    name: 'Mondrian',
    slug: 'mondrian',
    thumb: 'thumbs/mondrian.jpg',
    title: 'Composition',
    template: 'Draw a Mondrian composition on white: a {grid} grid of thick black lines, filling a few cells in {palette}.',
    fields: [
      { label: 'Grid', field: 'grid', options: [
        { value: '4×4', label: '4×4', selected: true },
        { value: '5×5', label: '5×5' },
        { value: '6×4', label: '6×4' },
      ] },
      { label: 'Palette', field: 'palette', options: [
        { value: 'red, blue and yellow', label: 'red / blue / yellow', selected: true },
        { value: 'red and blue only', label: 'red + blue' },
        { value: 'greys only', label: 'monochrome' },
      ] },
    ],
  },
  {
    name: 'Kandinsky',
    slug: 'kandinsky',
    thumb: 'thumbs/kandinsky.jpg',
    title: 'Several Circles',
    template: 'Draw a Kandinsky piece: a {ground} ground with ~{count} circles in {palette}, clustered near the centre.',
    fields: [
      { label: 'Circles', field: 'count', type: 'range', min: 10, max: 60, step: 5, value: 30 },
      { label: 'Palette', field: 'palette', options: [
        { value: 'cobalt, teal, amber, vermilion and violet', label: 'cobalt / amber', selected: true },
        { value: 'cool blues and greens', label: 'cool' },
        { value: 'warm reds and oranges', label: 'warm' },
      ] },
      { label: 'Ground', field: 'ground', options: [
        { value: 'near-black', label: 'near-black', selected: true },
        { value: 'off-white', label: 'off-white' },
        { value: 'deep-grey', label: 'grey' },
      ] },
    ],
  },
  {
    name: 'Picasso',
    slug: 'picasso',
    thumb: 'thumbs/picasso.jpg',
    title: 'Dove of Peace',
    template: 'Draw {subject} in one continuous line, black ink on white, {detail} — approximate curves with short straight segments.',
    fields: [
      { label: 'Subject', field: 'subject', options: [
        { value: 'a dove', label: 'dove', selected: true },
        { value: 'an owl', label: 'owl' },
        { value: 'a bull', label: 'bull' },
        { value: 'a camel', label: 'camel' },
      ] },
      { label: 'Detail', field: 'detail', options: [
        { value: 'holding an olive branch', label: 'olive branch', selected: true },
        { value: 'with no extra detail', label: 'plain' },
      ] },
    ],
  },
  {
    name: 'Riley',
    slug: 'riley',
    thumb: 'thumbs/riley.jpg',
    title: 'Op Art',
    template: 'Draw a Bridget Riley Op Art piece: {mode}, {palette}.',
    fields: [
      { label: 'Mode', field: 'mode', options: [
        { value: 'twelve rows of alternating squares that compress toward a vertical line', label: 'squares', selected: true },
        { value: 'thin parallel lines whose spacing warps the surface, approximated with many short segments', label: 'lines' },
      ] },
      { label: 'Palette', field: 'palette', options: [
        { value: 'in black and white', label: 'black / white', selected: true },
        { value: 'in red on blue', label: 'red on blue' },
        { value: 'in greys', label: 'greys' },
      ] },
    ],
  },
  {
    name: 'Molnár',
    slug: 'molnar',
    thumb: 'thumbs/molnar.jpg',
    title: 'Algorithmic grid',
    template: 'Draw a Vera Molnár style piece: a {grid} grid of small squares, each nudged by up to {jitter} pixels, {palette}.',
    fields: [
      { label: 'Grid', field: 'grid', options: [
        { value: '10×6', label: '10×6', selected: true },
        { value: '12×8', label: '12×8' },
        { value: '16×10', label: '16×10' },
      ] },
      { label: 'Jitter', field: 'jitter', type: 'range', min: 2, max: 14, step: 1, value: 4 },
      { label: 'Style', field: 'palette', options: [
        { value: 'in black outline on white', label: 'outline', selected: true },
        { value: 'filled in one accent colour', label: 'accent' },
        { value: 'in greys', label: 'greys' },
      ] },
    ],
  },
  {
    name: 'Morellet',
    slug: 'morellet',
    thumb: 'thumbs/morellet.jpg',
    title: 'Systematic lines',
    template: 'Draw a François Morellet piece: {count} {orient} lines whose spacing {rule}, drawn in black on white.',
    fields: [
      { label: 'Lines', field: 'count', type: 'range', min: 20, max: 80, step: 4, value: 40 },
      { label: 'Axis', field: 'orient', options: [
        { value: 'vertical', label: 'vertical', selected: true },
        { value: 'horizontal', label: 'horizontal' },
      ] },
      { label: 'Rule', field: 'rule', options: [
        { value: 'increases steadily', label: 'increase', selected: true },
        { value: 'is randomised', label: 'random' },
        { value: 'compresses toward the centre', label: 'compress' },
      ] },
    ],
  },
  {
    name: 'Lissitzky',
    slug: 'lissitzky',
    thumb: 'thumbs/lissitzky.jpg',
    title: 'Proun',
    template: 'Draw an El Lissitzky Proun composition: {ground} ground with a large {color} rectangle, a circle, and diagonal lines creating dynamic tension.',
    fields: [
      { label: 'Ground', field: 'ground', options: [
        { value: 'an off-white', label: 'off-white', selected: true },
        { value: 'a pale grey', label: 'pale grey' },
        { value: 'a charcoal', label: 'charcoal' },
      ] },
      { label: 'Key shape', field: 'color', options: [
        { value: 'black', label: 'black', selected: true },
        { value: 'red', label: 'red' },
        { value: 'deep blue', label: 'blue' },
      ] },
    ],
  },
  {
    name: 'Broadway',
    slug: 'broadway',
    thumb: 'thumbs/broadway.jpg',
    title: 'Broadway Boogie Woogie',
    template: "Draw Mondrian's Broadway Boogie Woogie: a {density} grid of small rectangles in {palette}, with no black lines.",
    fields: [
      { label: 'Density', field: 'density', options: [
        { value: 'fine 16×10', label: 'fine', selected: true },
        { value: 'coarse 10×6', label: 'coarse' },
      ] },
      { label: 'Palette', field: 'palette', options: [
        { value: 'yellow, red, blue and grey', label: 'full', selected: true },
        { value: 'yellow and grey', label: 'yellow' },
        { value: 'warm reds and ochres', label: 'warm' },
      ] },
    ],
  },
  {
    name: 'Pixel',
    slug: 'pixel',
    thumb: 'thumbs/pixel.png',
    title: 'Pixel sprite',
    template: 'Draw {subject} as {size} pixel art: a grid of filled squares, {palette}.',
    fields: [
      { label: 'Subject', field: 'subject', options: [
        { value: 'a heart', label: 'heart', selected: true },
        { value: 'a mushroom', label: 'mushroom' },
        { value: 'a space invader', label: 'invader' },
        { value: 'a smiley', label: 'smiley' },
      ] },
      { label: 'Size', field: 'size', options: [
        { value: '16×16', label: '16×16', selected: true },
        { value: '8×8', label: '8×8' },
        { value: '32×32', label: '32×32' },
      ] },
      { label: 'Palette', field: 'palette', options: [
        { value: 'in a four-colour retro palette', label: 'retro', selected: true },
        { value: 'in black and white', label: 'mono' },
        { value: 'in warm sunset colours', label: 'warm' },
      ] },
    ],
  },
];

let reported = false;

class PromptGenerator extends HTMLElement {
  connectedCallback() {
    if (this.dataset.ready) return;
    this.dataset.ready = '1';

    templatePromise
      .then((template) => {
        // Render the tab buttons into the clone before it enters the document,
        // so `focusgroup` sees them when it initialises.
        const content = template.content.cloneNode(true);
        renderTabs(content);
        renderPanes(content);
        this.append(content);
        initPromptBuilders(this);
        initTabs(this);
        initCopyButtons(this);
      })
      .catch((err) => {
        if (!reported) {
          reported = true;
          console.error('[prompt-generator] could not load prompt-generator.template.html:', err);
        }
        this.textContent = 'The prompt generator failed to load.';
      });
  }
}

function initPromptBuilders(root) {
  root.querySelectorAll('.pb').forEach((pb) => {
    const template = pb.dataset.template;
    const fields = Array.from(pb.querySelectorAll('[data-field]'));
    const out = pb.querySelector('.pb-out');
    const copyBtn = pb.closest('.style-pane').querySelector('.copy');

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
  });
}

function renderTabs(content) {
  const tablist = content.querySelector('.style-tabs');
  tablist.append(...STYLES.map((style, i) => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'style-tab';
    tab.dataset.tab = style.slug;
    tab.textContent = style.name;
    if (i === 0) {
      tab.classList.add('is-selected');
      tab.toggleAttribute('focusgroupstart', true);
    }
    return tab;
  }));
}

function renderPanes(content) {
  const tablist = content.querySelector('.style-tabs');
  const panes = STYLES.map((style, i) => {
    const pane = document.createElement('div');
    pane.className = 'style-pane';
    pane.dataset.pane = style.slug;
    if (i > 0) pane.setAttribute('hidden', 'until-found');

    // Each style's thumbnail is a downloaded image under ./thumbs.
    const thumb = document.createElement('img');
    thumb.className = 'pane-thumb';
    thumb.src = new URL('./' + style.thumb, import.meta.url).href;
    thumb.alt = '';
    pane.append(thumb);

    const head = document.createElement('div');
    head.className = 'pane-head';

    const title = document.createElement('h4');
    title.className = 'pane-name';
    title.textContent = style.title;

    const copy = document.createElement('button');
    copy.type = 'button';
    copy.className = 'copy';
    copy.textContent = 'Copy prompt';

    head.append(title, copy);

    const fields = document.createElement('div');
    fields.className = 'pb-fields';
    for (const field of style.fields) fields.append(renderField(field));

    const pb = document.createElement('div');
    pb.className = 'pb';
    pb.dataset.template = style.template;

    const out = document.createElement('code');
    out.className = 'pb-out';
    pb.append(fields, out);

    pane.append(head, pb);
    return pane;
  });
  tablist.after(...panes);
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

function initTabs(root) {
  const tabs = Array.from(root.querySelectorAll('.style-tab'));
  const panes = Array.from(root.querySelectorAll('.style-pane'));

  // Selection follows focus: `focusgroup="tablist"` owns arrow/Home/End
  // movement, so any focus change — pointer, keyboard, or script — is one
  // event to react to. `focusgroupstart` keeps Tab landing on the selected tab.
  const selectTab = (name) => {
    for (const tab of tabs) {
      const on = tab.dataset.tab === name;
      tab.classList.toggle('is-selected', on);
      tab.toggleAttribute('focusgroupstart', on);
    }
    for (const pane of panes) {
      if (pane.dataset.pane === name) pane.removeAttribute('hidden');
      else pane.setAttribute('hidden', 'until-found');
    }
  };

  for (const tab of tabs) {
    tab.addEventListener('click', () => selectTab(tab.dataset.tab));
    tab.addEventListener('focus', () => selectTab(tab.dataset.tab));
  }

  // Find-in-page can reveal a hidden panel: update the tablist to match.
  for (const pane of panes) {
    pane.addEventListener('beforematch', () => selectTab(pane.dataset.pane));
  }
}

function initCopyButtons(root) {
  root.querySelectorAll('.copy').forEach((btn) => {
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
  });
}

customElements.define('prompt-generator', PromptGenerator);
