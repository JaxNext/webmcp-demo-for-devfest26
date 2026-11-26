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
//   <script src="../prompt-generator.js"></script>
//
// The styles are linked rather than fetched so the sidebar's box is laid out on
// first paint — only its contents pop in after the template arrives.

(function () {
  const scriptSrc = document.currentScript && document.currentScript.src;
  const base = scriptSrc ? new URL('.', scriptSrc) : new URL('./', location.href);

  const templatePromise = fetch(new URL('prompt-generator.template.html', base))
    .then((res) => {
      if (!res.ok) throw new Error('prompt-generator.template.html → HTTP ' + res.status);
      return res.text();
    })
    .then((html) => {
      // Parse as a full document: dev servers (live-server) inject their reload
      // script into text/html responses, and this keeps any such trailing junk
      // out of the cloned markup.
      const doc = new DOMParser().parseFromString(html, 'text/html');
      doc.body.querySelectorAll('script').forEach((node) => node.remove());

      const template = document.createElement('template');
      template.innerHTML = doc.body.innerHTML;
      return template;
    });

  let reported = false;

  class PromptGenerator extends HTMLElement {
    connectedCallback() {
      if (this.dataset.ready) return;
      this.dataset.ready = '1';

      templatePromise
        .then((template) => {
          this.append(template.content.cloneNode(true));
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

  function initTabs(root) {
    const tabs = Array.from(root.querySelectorAll('.style-tab'));
    const panes = Array.from(root.querySelectorAll('.style-pane'));

    const selectTab = (name) => {
      for (const tab of tabs) {
        const on = tab.dataset.tab === name;
        tab.setAttribute('aria-selected', String(on));
        tab.tabIndex = on ? 0 : -1;
      }
      for (const pane of panes) {
        const on = pane.dataset.pane === name;
        pane.dataset.active = String(on);
        pane.hidden = !on;
      }
    };

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => selectTab(tab.dataset.tab));
      tab.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        const next = (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
        tabs[next].focus();
        selectTab(tabs[next].dataset.tab);
      });
    });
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
})();
