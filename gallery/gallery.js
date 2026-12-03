(() => {
  const wall = document.getElementById('wall');
  const count = document.getElementById('count');
  const empty = document.getElementById('empty');
  const lightbox = document.getElementById('lightbox');
  const lightboxImage = document.getElementById('lightbox-image');
  const lightboxName = document.getElementById('lightbox-name');
  const lightboxAgent = document.getElementById('lightbox-agent');
  const lightboxPrompt = document.getElementById('lightbox-prompt');
  const lightboxClose = document.getElementById('lightbox-close');

  let entries = [];

  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[ch]);

  const imageOf = (entry) => entry.webmcp?.image || entry.baseline?.image || '';

  function tile(entry, index) {
    const author = entry.name || '匿名';
    return `<figure class="tile">
      <button class="art" type="button" data-index="${index}" aria-label="查看 ${esc(author)} 的作品">
        <img src="${esc(imageOf(entry))}" alt="${esc(author)} 的作品" loading="lazy">
      </button>
      <figcaption>
        <strong>${esc(author)}</strong>
        <span>${esc(entry.agent)}</span>
      </figcaption>
    </figure>`;
  }

  function render() {
    wall.innerHTML = entries.map(tile).join('');
    count.textContent = `${entries.length} 位参与者 · ${entries.length} 件作品`;
    empty.hidden = entries.length > 0;
  }

  function openLightbox(index) {
    const entry = entries[index];
    if (!entry) return;
    lightboxImage.src = imageOf(entry);
    lightboxImage.alt = `${entry.name || '匿名'} 的作品`;
    lightboxName.textContent = entry.name || '匿名';
    lightboxAgent.textContent = [entry.agent, entry.model].filter(Boolean).join(' · ');
    lightboxPrompt.textContent = entry.prompt ? `“${entry.prompt}”` : '';
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lightboxClose.focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    lightboxImage.removeAttribute('src');
    document.body.style.overflow = '';
  }

  wall.addEventListener('click', (event) => {
    const button = event.target.closest('.art');
    if (!button) return;
    openLightbox(Number(button.dataset.index));
  });

  wall.addEventListener('error', (event) => {
    if (event.target.tagName === 'IMG') event.target.classList.add('broken');
  }, true);

  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !lightbox.hidden) closeLightbox();
  });

  async function init() {
    try {
      const response = await fetch('data.json', { cache: 'no-store' });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const data = await response.json();
      entries = (Array.isArray(data.entries) ? data.entries : []).filter((entry) => imageOf(entry));
    } catch (error) {
      console.error('[gallery] failed to load data.json', error);
      empty.hidden = false;
      empty.textContent = '加载 data.json 失败：请确认文件存在，并通过本地服务器打开页面。';
      return;
    }
    render();
  }

  init();
})();
