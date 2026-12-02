// prompt-generator.js — the "What can I draw?" sidebar, shared by every whiteboard folder.
//
// The component is split into three files, the same separation a .vue SFC gives
// you — template / style / script — without a build step:
//
//   prompt-generator.template.html   markup, fetched once and cloned per instance
//   prompt-generator.css             styles, linked normally from each page's <head>
//   prompt-generator.styles.js       the style data: tabs, panes, templates, fields
//   style-pane/style-pane.js         the <style-pane> element: one tab panel
//   style-pane/style-pane.template.html  markup for one tab panel, fetched once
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
import './style-pane/style-pane.js';
import { STYLES } from './data.js';

// Start the fetch immediately; instances wait on this promise in `connectedCallback`.
const templatePromise = loadTemplate(new URL('./prompt-generator.template.html', import.meta.url));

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
        initTabs(this);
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
    const pane = document.createElement('style-pane');
    pane.dataset.pane = style.slug;
    pane.data = style;
    if (i > 0) pane.setAttribute('hidden', 'until-found');
    return pane;
  });
  tablist.after(...panes);
}

function initTabs(root) {
  const tabs = Array.from(root.querySelectorAll('.style-tab'));
  const panes = Array.from(root.querySelectorAll('style-pane'));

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

customElements.define('prompt-generator', PromptGenerator);
