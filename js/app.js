// Точка входа: связывает данные, состояние, рендер и события
(function () {
  'use strict';

  const { FONTS, MOTIONS, MODALS, DEFAULT_TEXT } = window.Grapheme;
  const { escapeHtml, $, $$, toast, copyText } = window.Grapheme.utils;
  const { renderInto, renderHeroHeading, restartAnimation } = window.Grapheme.specimen;

  const STORAGE_KEY = 'grapheme_state_v2';

  const state = {
    text: DEFAULT_TEXT,
    fontId: 'unbounded',
    motion: 'rise',
    size: 48,
    tracking: 0,
    theme: 'dark',
    category: 'all',
    search: '',
    favorites: []
  };

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        text: state.text,
        fontId: state.fontId,
        motion: state.motion,
        size: state.size,
        tracking: state.tracking,
        theme: state.theme,
        favorites: state.favorites
      }));
    } catch (e) { /* приватный режим, работаем в памяти */ }
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const p = JSON.parse(raw);
      if (typeof p.text === 'string') state.text = p.text.slice(0, 80);
      if (typeof p.fontId === 'string') state.fontId = p.fontId;
      if (typeof p.motion === 'string') state.motion = p.motion;
      if (typeof p.size === 'number') state.size = Math.min(96, Math.max(20, p.size));
      if (typeof p.tracking === 'number') state.tracking = Math.min(0.20, Math.max(-0.04, p.tracking));
      if (p.theme === 'light' || p.theme === 'dark') state.theme = p.theme;
      if (Array.isArray(p.favorites)) state.favorites = p.favorites.filter((id) => typeof id === 'string');
    } catch (e) { /* игнорируем повреждённые данные */ }
  }

  function getFont(id) {
    return FONTS.find((f) => f.id === id) || FONTS[0];
  }

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
    const label = $('#theme-label');
    if (label) label.textContent = state.theme === 'dark' ? 'Графит' : 'Бетон';
    const use = document.querySelector('#theme-toggle use');
    if (use) use.setAttribute('href', state.theme === 'dark' ? '#i-sun' : '#i-moon');
    document.dispatchEvent(new CustomEvent('grapheme:theme', { detail: state.theme }));
  }

  function updateHeaderStatus() {
    const status = $('#online-status');
    if (!status) return;
    status.textContent = navigator.onLine === false ? 'ОФФЛАЙН' : 'ЛОКАЛЬНО';
  }

  function buildFontSelect() {
    const sel = $('#font-select');
    if (!sel) return;
    sel.innerHTML = FONTS.map((f) =>
      `<option value="${escapeHtml(f.id)}">${escapeHtml(f.name)} — ${escapeHtml(f.tag)}</option>`
    ).join('');
    sel.value = state.fontId;
  }

  function buildMotionPicker() {
    const wrap = $('#motion-picker');
    if (!wrap) return;
    wrap.innerHTML = MOTIONS.map((m) =>
      `<button type="button" class="motion-btn" data-motion="${escapeHtml(m.id)}" ` +
      `aria-pressed="${m.id === state.motion ? 'true' : 'false'}" ` +
      `aria-label="Анимация: ${escapeHtml(m.label)}. ${escapeHtml(m.desc)}">` +
      `<span>${escapeHtml(m.label)}</span><small>${escapeHtml(m.hint)}</small>` +
      `</button>`
    ).join('');
  }

  function renderStage() {
    const viewport = $('#stage-viewport');
    if (!viewport) return;
    const font = getFont(state.fontId);
    viewport.style.setProperty('--preview-size', state.size + 'px');
    viewport.style.setProperty('--preview-tracking', state.tracking + 'em');
    viewport.style.fontFamily = font.family;
    viewport.style.fontWeight = String(font.weight);
    viewport.style.fontStyle = font.style;

    renderInto(viewport, state.text, state.motion);

    const stageFont = $('#stage-font');
    const stageMotion = $('#stage-motion');
    const stageSize = $('#stage-size');
    const motion = MOTIONS.find((m) => m.id === state.motion);
    if (stageFont) stageFont.textContent = font.name;
    if (stageMotion) stageMotion.textContent = motion ? motion.label : 'Подъём';
    if (stageSize) stageSize.textContent = `${state.size}px / ${state.tracking.toFixed(2)}em`;
  }

  function renderCatalog() {
    const grid = $('#catalog-grid');
    if (!grid) return;

    const q = state.search.trim().toLowerCase();
    const list = FONTS.filter((f) => {
      if (state.category === 'fav' && !state.favorites.includes(f.id)) return false;
      if (state.category !== 'all' && state.category !== 'fav' && f.category !== state.category) return false;
      if (q && !f.name.toLowerCase().includes(q) && !f.tag.toLowerCase().includes(q)) return false;
      return true;
    });

    if (!list.length) {
      grid.innerHTML = '<div class="state-box">' +
        '<h3>Ничего не найдено</h3>' +
        '<p>Измените запрос или сбросьте категорию.</p>' +
        '<button type="button" class="btn-secondary" id="reset-filters">Сбросить фильтры</button>' +
        '</div>';
      const rb = $('#reset-filters');
      if (rb) rb.addEventListener('click', () => {
        state.category = 'all';
        state.search = '';
        const si = $('#font-search'); if (si) si.value = '';
        $$('.filter-btn').forEach((b) => b.setAttribute('aria-pressed', b.dataset.cat === 'all' ? 'true' : 'false'));
        renderCatalog();
      });
      return;
    }

    const sample = state.text.trim() || DEFAULT_TEXT;

    grid.innerHTML = list.map((f, idx) => {
      const num = String(idx + 1).padStart(2, '0');
      const isFav = state.favorites.includes(f.id);
      const lettersHtml = Array.from(sample).map((ch, i) => {
        const char = ch === ' ' ? '\u00A0' : ch;
        return `<span class="ch" style="--i:${i}">${escapeHtml(char)}</span>`;
      }).join('');

      return '' +
        `<article class="font-card${isFav ? ' is-fav' : ''}" data-font-id="${escapeHtml(f.id)}">` +
          `<div class="font-card-top">` +
            `<span>${num} / ${escapeHtml(f.tag)}</span>` +
            `<span class="font-card-tag">${escapeHtml(f.name)}</span>` +
          `</div>` +
          `<div class="font-card-preview" style="font-family:${escapeHtml(f.family)};font-weight:${f.weight};font-style:${f.style};">` +
            `<span class="letters">${lettersHtml}</span>` +
          `</div>` +
          `<div class="font-card-foot">` +
            `<span class="font-card-name">${escapeHtml(f.name)}</span>` +
            `<div class="font-card-actions">` +
              `<button type="button" class="mini-btn" data-action="use" data-id="${escapeHtml(f.id)}" aria-label="Применить ${escapeHtml(f.name)} в стенде">В стенд</button>` +
              `<button type="button" class="mini-btn" data-action="css" data-id="${escapeHtml(f.id)}" aria-label="Скопировать CSS для ${escapeHtml(f.name)}">CSS</button>` +
              `<button type="button" class="mini-btn" data-action="fav" data-id="${escapeHtml(f.id)}" ` +
                `aria-pressed="${isFav ? 'true' : 'false'}" ` +
                `aria-label="${isFav ? 'Убрать из избранного ' : 'В избранное '}${escapeHtml(f.name)}">` +
                `<svg width="14" height="14" aria-hidden="true"><use href="#${isFav ? 'i-bookmark-fill' : 'i-bookmark'}"/></svg>` +
              `</button>` +
            `</div>` +
          `</div>` +
        `</article>`;
    }).join('');
  }

  function updateCounters() {
    const len = state.text.length;
    const cc = $('#char-count'); if (cc) cc.textContent = String(len);
    const sv = $('#size-val'); if (sv) sv.textContent = String(state.size);
    const tv = $('#tracking-val'); if (tv) tv.textContent = state.tracking.toFixed(2);
    const sr = $('#size-range'); if (sr) sr.value = String(state.size);
    const tr = $('#tracking-range'); if (tr) tr.value = String(state.tracking);
    const ut = $('#user-text'); if (ut && ut.value !== state.text) ut.value = state.text;
  }

  function setText(v) {
    state.text = String(v).slice(0, 80);
    updateCounters();
    renderStage();
    renderCatalog();
    save();
  }

  function setMotion(id) {
    state.motion = id;
    $$('.motion-btn').forEach((b) => b.setAttribute('aria-pressed', b.dataset.motion === id ? 'true' : 'false'));
    renderStage();
    save();
  }

  function setFont(id) {
    state.fontId = id;
    const sel = $('#font-select'); if (sel) sel.value = id;
    renderStage();
    save();
  }

  function cssSnippet() {
    const font = getFont(state.fontId);
    const motion = state.motion;
    const size = state.size;
    const tracking = state.tracking.toFixed(2);
    let keyframes = '';
    if (motion === 'rise') {
      keyframes = `@keyframes ch-rise { from { opacity: 0; transform: translateY(0.5em); } to { opacity: 1; transform: translateY(0); } }`;
    } else if (motion === 'wave') {
      keyframes = `@keyframes ch-wave { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-0.18em); } }`;
    } else if (motion === 'type') {
      keyframes = `@keyframes ch-type { from { opacity: 0; } to { opacity: 1; } }`;
    } else if (motion === 'flip') {
      keyframes = `@keyframes ch-flip { from { opacity: 0; transform: perspective(600px) rotateX(-90deg); } to { opacity: 1; transform: rotateX(0); } }`;
    } else if (motion === 'pulse') {
      keyframes = `@keyframes ch-pulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.08); } }`;
    } else if (motion === 'drift') {
      keyframes = `@keyframes ch-drift { from { transform: translateX(-0.04em); } to { transform: translateX(0.04em); } }`;
    } else if (motion === 'assemble') {
      keyframes = `@keyframes ch-assemble { from { opacity: 0; transform: translateX(-8px) scale(0.8); } to { opacity: 1; transform: translateX(0) scale(1); } }`;
    }
    return [
      `/* ${font.name} · ${motion} · ${size}px · ${tracking}em */`,
      `.specimen {`,
      `  font-family: ${font.family};`,
      `  font-weight: ${font.weight};`,
      `  font-style: ${font.style};`,
      `  font-size: ${size}px;`,
      `  letter-spacing: ${tracking}em;`,
      `  line-height: 1.15;`,
      `}`,
      `.specimen .ch { display: inline-block; }`,
      motion !== 'still' ? `.specimen.mv-${motion} .ch { animation: ch-${motion} 700ms ease-out both; animation-delay: calc(var(--i) * 50ms); }` : '',
      keyframes
    ].filter(Boolean).join('\n');
  }

  function initModal() {
    const modal = $('#modal');
    const title = $('#modal-title');
    const body = $('#modal-body');
    const closeBtn = $('#modal-close');
    if (!modal) return;

    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-modal]');
      if (!btn) return;
      const data = MODALS[btn.dataset.modal];
      if (!data) return;
      title.textContent = data.title;
      body.innerHTML = data.html;
      if (typeof modal.showModal === 'function') {
        modal.showModal();
      } else {
        modal.setAttribute('open', '');
      }
    });

    const close = () => {
      if (typeof modal.close === 'function') modal.close();
      else modal.removeAttribute('open');
    };
    if (closeBtn) closeBtn.addEventListener('click', close);
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal.open) close(); });
  }

  function wireEvents() {
    // Ввод текста
    const ut = $('#user-text');
    if (ut) ut.addEventListener('input', (e) => setText(e.target.value));

    // Быстрые примеры
    $$('[data-sample]').forEach((btn) => {
      btn.addEventListener('click', () => setText(btn.dataset.sample));
    });

    // Ползунки
    const sr = $('#size-range');
    if (sr) sr.addEventListener('input', (e) => {
      state.size = Number(e.target.value);
      updateCounters();
      renderStage();
      save();
    });
    const tr = $('#tracking-range');
    if (tr) tr.addEventListener('input', (e) => {
      state.tracking = Number(e.target.value);
      updateCounters();
      renderStage();
      save();
    });

    // Селект шрифта
    const sel = $('#font-select');
    if (sel) sel.addEventListener('change', (e) => setFont(e.target.value));

    // Кинетический вариант
    const mp = $('#motion-picker');
    if (mp) mp.addEventListener('click', (e) => {
      const b = e.target.closest('.motion-btn');
      if (b) setMotion(b.dataset.motion);
    });

    // Тема в шапке
    const tt = $('#theme-toggle');
    if (tt) tt.addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      applyTheme();
      save();
    });

    // Тема в стенде
    $$('.theme-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.theme = btn.dataset.theme;
        applyTheme();
        save();
      });
    });

    // Копирование и сброс
    const copyAll = $('#copy-all-btn');
    if (copyAll) copyAll.addEventListener('click', () => {
      if (!state.text.trim()) return toast('Сначала введите текст');
      copyText(state.text, 'Текст скопирован');
    });
    const copyCss = $('#copy-css-btn');
    if (copyCss) copyCss.addEventListener('click', () => {
      copyText(cssSnippet(), 'CSS скопирован');
    });
    const replay = $('#replay-btn');
    if (replay) replay.addEventListener('click', () => {
      restartAnimation($('#stage-viewport'), state.motion);
    });
    const reset = $('#reset-btn');
    if (reset) reset.addEventListener('click', () => {
      state.text = DEFAULT_TEXT;
      state.fontId = 'unbounded';
      state.motion = 'rise';
      state.size = 48;
      state.tracking = 0;
      updateCounters();
      buildFontSelect();
      $$('.motion-btn').forEach((b) => b.setAttribute('aria-pressed', b.dataset.motion === 'rise' ? 'true' : 'false'));
      renderStage();
      renderCatalog();
      save();
      toast('Параметры сброшены');
    });

    // Каталог: фильтры
    $$('.filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.category = btn.dataset.cat;
        $$('.filter-btn').forEach((b) => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
        renderCatalog();
      });
    });

    // Каталог: поиск
    const fs = $('#font-search');
    if (fs) fs.addEventListener('input', (e) => {
      state.search = e.target.value;
      renderCatalog();
    });

    // Каталог: действия на карточках
    const grid = $('#catalog-grid');
    if (grid) grid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const id = btn.dataset.id;
      const font = getFont(id);
      const action = btn.dataset.action;
      if (action === 'use') {
        setFont(id);
        toast('Гарнитура в стенде: ' + font.name);
        document.getElementById('studio')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (action === 'css') {
        copyText(`font-family: ${font.family};\nfont-weight: ${font.weight};\nfont-style: ${font.style};`, 'CSS скопирован: ' + font.name);
      } else if (action === 'fav') {
        const idx = state.favorites.indexOf(id);
        if (idx === -1) { state.favorites.push(id); toast('В избранном: ' + font.name); }
        else { state.favorites.splice(idx, 1); toast('Убрано из избранного: ' + font.name); }
        save();
        renderCatalog();
      }
    });

    // Онлайн/офлайн индикатор
    window.addEventListener('online', updateHeaderStatus);
    window.addEventListener('offline', updateHeaderStatus);
  }

  function init() {
    load();
    applyTheme();
    buildFontSelect();
    buildMotionPicker();
    updateCounters();
    updateHeaderStatus();
    renderStage();
    renderCatalog();

    renderHeroHeading($('#hero-heading'));

    wireEvents();
    initModal();

    window.Grapheme.objects.initCursorFollower();
    window.Grapheme.objects.initReadingProgress();
    window.Grapheme.objects.initGlyphDust();
    window.Grapheme.objects.initReveal();

    // Плавное появление секций ниже hero
    $$('.section, .studio-grid > *').forEach((el) => el.classList.add('reveal'));
    window.Grapheme.objects.initReveal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();