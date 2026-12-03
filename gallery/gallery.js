(() => {
  const wall = document.getElementById('wall');
  const empty = document.getElementById('empty');
  const chipsBox = document.getElementById('agent-chips');
  const sortSelect = document.getElementById('sort');
  const statPeople = document.getElementById('stat-people');
  const statWorks = document.getElementById('stat-works');
  const statTime = document.getElementById('stat-time');
  const statSteps = document.getElementById('stat-steps');

  let entries = [];
  let agent = 'all';
  let sortMode = 'composite';

  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[ch]);

  const isNum = (value) => typeof value === 'number' && Number.isFinite(value);
  const mean = (list) => (list.length ? list.reduce((sum, value) => sum + value, 0) / list.length : null);
  const fmt = (value) => (isNum(value) ? value.toLocaleString('zh-CN') : '—');

  function pctChange(before, after) {
    if (!isNum(before) || !isNum(after) || before <= 0) return null;
    return Math.round(((after - before) / before) * 100);
  }

  function totalTokens(side) {
    if (!isNum(side.tokensIn) && !isNum(side.tokensOut)) return null;
    return (side.tokensIn || 0) + (side.tokensOut || 0);
  }

  function statsOf(entry) {
    const baselineTokens = totalTokens(entry.baseline);
    const webmcpTokens = totalTokens(entry.webmcp);
    return {
      time: pctChange(entry.baseline.time, entry.webmcp.time),
      steps: isNum(entry.baseline.steps) && isNum(entry.webmcp.steps)
        ? entry.baseline.steps - entry.webmcp.steps
        : null,
      tokens: pctChange(baselineTokens, webmcpTokens),
      baselineTokens,
      webmcpTokens,
    };
  }

  function signed(value, unit = '%') {
    if (value === 0) return '持平';
    return `${value < 0 ? '−' : '+'}${Math.abs(value)}${unit}`;
  }

  function metricTime(entry, stats) {
    if (!isNum(entry.baseline.time) || !isNum(entry.webmcp.time)) {
      return '<li><span class="k">耗时</span><b>—</b><em>未记录</em></li>';
    }
    const delta = stats.time == null
      ? '<em>—</em>'
      : `<em class="${stats.time <= 0 ? 'good' : 'bad'}">${signed(stats.time)}</em>`;
    return `<li><span class="k">耗时</span><b>${entry.baseline.time}s → ${entry.webmcp.time}s</b>${delta}</li>`;
  }

  function metricSteps(entry, stats) {
    if (!isNum(entry.baseline.steps) || !isNum(entry.webmcp.steps)) {
      return '<li><span class="k">步数</span><b>—</b><em>未记录</em></li>';
    }
    const delta = stats.steps == null
      ? '<em>—</em>'
      : `<em class="${stats.steps >= 0 ? 'good' : 'bad'}">${signed(-stats.steps, ' 步')}</em>`;
    return `<li><span class="k">步数</span><b>${entry.baseline.steps} → ${entry.webmcp.steps}</b>${delta}</li>`;
  }

  function metricTokens(stats) {
    if (stats.tokens == null) {
      return '<li><span class="k">token</span><b>—</b><em>未记录</em></li>';
    }
    const delta = `<em class="${stats.tokens <= 0 ? 'good' : 'bad'}">${signed(stats.tokens)}</em>`;
    return `<li><span class="k">token</span><b>${fmt(stats.baselineTokens)} → ${fmt(stats.webmcpTokens)}</b>${delta}</li>`;
  }

  function card(entry) {
    const stats = statsOf(entry);
    const initial = String(entry.name || '?').trim().slice(0, 1) || '?';
    const order = entry.order === 'webmcp-first' ? '先对照' : '先基线';

    return `<article class="card">
      <header>
        <div class="who">
          <span class="avatar">${esc(initial)}</span>
          <div>
            <strong>${esc(entry.name)}</strong>
            <small>${esc(entry.agent)}${entry.model ? ' · ' + esc(entry.model) : ''}</small>
          </div>
        </div>
        <span class="order">${order}</span>
      </header>
      <div class="compare" style="--pos:50">
        <img class="shot base" src="${esc(entry.baseline.image)}" alt="无 WebMCP 作品" loading="lazy">
        <img class="shot over" src="${esc(entry.webmcp.image)}" alt="WebMCP 作品" loading="lazy">
        <span class="tag left">无 WebMCP</span>
        <span class="tag right">有 WebMCP</span>
        <span class="divider"></span>
        <span class="grip">⇆</span>
        <input class="slider" type="range" min="0" max="100" value="50" aria-label="拖动对比 ${esc(entry.name)} 的两次作品">
      </div>
      <ul class="metrics">
        ${metricTime(entry, stats)}
        ${metricSteps(entry, stats)}
        ${metricTokens(stats)}
      </ul>
      ${entry.prompt ? `<p class="prompt">“${esc(entry.prompt)}”</p>` : ''}
    </article>`;
  }

  function renderStats() {
    statPeople.textContent = entries.length;
    statWorks.textContent = entries.length * 2;

    const times = entries.map((entry) => statsOf(entry).time).filter((value) => value != null);
    const avgTime = times.length ? Math.round(mean(times)) : null;
    statTime.textContent = avgTime == null ? '—' : signed(avgTime);

    const steps = entries.map((entry) => statsOf(entry).steps).filter((value) => value != null);
    const avgSteps = steps.length ? Math.round(mean(steps)) : null;
    statSteps.textContent = avgSteps == null
      ? '—'
      : avgSteps > 0
        ? `少 ${avgSteps} 步`
        : avgSteps < 0
          ? `多 ${-avgSteps} 步`
          : '持平';
  }

  function renderChips() {
    const agents = ['all', ...Array.from(new Set(entries.map((entry) => entry.agent).filter(Boolean)))];
    chipsBox.innerHTML = agents.map((name) => `<button class="chip" type="button" data-agent="${esc(name)}" aria-pressed="${name === agent}">${name === 'all' ? '全部' : esc(name)}</button>`).join('');
  }

  function ascending(a, b) {
    if (a == null && b == null) return 0;
    if (a == null) return 1;
    if (b == null) return -1;
    return a - b;
  }

  function compareEntries(a, b) {
    const statsA = statsOf(a);
    const statsB = statsOf(b);
    const stepsA = statsA.steps == null ? null : -statsA.steps;
    const stepsB = statsB.steps == null ? null : -statsB.steps;

    if (sortMode === 'time') return ascending(statsA.time, statsB.time);
    if (sortMode === 'tokens') return ascending(statsA.tokens, statsB.tokens);
    if (sortMode === 'steps') return ascending(stepsA, stepsB);
    return ascending(statsA.time, statsB.time) || ascending(stepsA, stepsB);
  }

  function renderWall() {
    const visible = entries
      .filter((entry) => agent === 'all' || entry.agent === agent)
      .sort(compareEntries);

    wall.innerHTML = visible.map(card).join('');
    empty.hidden = visible.length > 0;
  }

  chipsBox.addEventListener('click', (event) => {
    const chip = event.target.closest('.chip');
    if (!chip) return;
    agent = chip.dataset.agent;
    for (const button of chipsBox.querySelectorAll('.chip')) {
      button.setAttribute('aria-pressed', String(button.dataset.agent === agent));
    }
    renderWall();
  });

  sortSelect.addEventListener('change', () => {
    sortMode = sortSelect.value;
    renderWall();
  });

  wall.addEventListener('input', (event) => {
    const slider = event.target;
    if (slider.classList && slider.classList.contains('slider')) {
      const compareBox = slider.closest('.compare');
      if (compareBox) compareBox.style.setProperty('--pos', slider.value);
    }
  });

  wall.addEventListener('error', (event) => {
    if (event.target.classList && event.target.classList.contains('shot')) {
      event.target.classList.add('broken');
    }
  }, true);

  async function init() {
    try {
      const response = await fetch('data.json', { cache: 'no-store' });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const data = await response.json();
      entries = Array.isArray(data.entries) ? data.entries : [];
    } catch (error) {
      console.error('[gallery] failed to load data.json', error);
      empty.hidden = false;
      empty.textContent = '加载 data.json 失败：请确认文件存在，并通过本地服务器打开页面。';
      return;
    }
    renderStats();
    renderChips();
    renderWall();
  }

  init();
})();
