// Рендер кинетического специмена: разбивка на буквы + назначение motion-класса
(function () {
  'use strict';

  window.Grapheme = window.Grapheme || {};

  /**
   * Разбивает строку на буквы-спаны с --i индексом.
   * Пробелы заменяются на &nbsp;, чтобы анимация не схлопывала их.
   */
  function buildLetters(text) {
    const wrapper = document.createElement('span');
    wrapper.className = 'letters';
    Array.from(text).forEach((ch, i) => {
      const span = document.createElement('span');
      span.className = 'ch';
      span.style.setProperty('--i', String(i));
      // Для "assemble" направление "откуда" чередуется
      if (i % 2 === 0) {
        span.style.setProperty('--from-x', '-10px');
      } else {
        span.style.setProperty('--from-x', '10px');
      }
      span.textContent = ch === ' ' ? '\u00A0' : ch;
      wrapper.appendChild(span);
    });
    return wrapper;
  }

  /**
   * Рендер кинетической строки в конкретный контейнер с заданным motion-классом.
   */
  function renderInto(container, text, motion) {
    container.innerHTML = '';
    if (!text || !text.trim()) {
      container.classList.add('empty');
      container.textContent = 'Введите текст слева';
      return;
    }
    container.classList.remove('empty');
    const letters = buildLetters(text);
    container.appendChild(letters);
    container.classList.remove(
      'mv-rise', 'mv-wave', 'mv-type', 'mv-flip', 'mv-pulse', 'mv-drift', 'mv-assemble', 'mv-still'
    );
    container.classList.add('mv-' + (motion || 'rise'));
  }

  /**
   * Рендер hero-заголовка: три строки, каждая разбита на буквы.
   */
  function renderHeroHeading(el) {
    if (!el) return;
    const lines = [
      { text: 'Тишина', cls: 'kinetic-line' },
      { text: 'громче', cls: 'kinetic-line' },
      { text: 'слов.', cls: 'kinetic-line accent' }
    ];
    el.innerHTML = '';
    let base = 0;
    lines.forEach((line) => {
      const lineEl = document.createElement('span');
      lineEl.className = line.cls;
      const letters = document.createElement('span');
      letters.className = 'letters';
      Array.from(line.text).forEach((ch, i) => {
        const span = document.createElement('span');
        span.className = 'ch';
        span.style.setProperty('--i', String(base + i));
        span.textContent = ch === ' ' ? '\u00A0' : ch;
        letters.appendChild(span);
      });
      base += line.text.length + 2; // добавляем задержку между строками
      lineEl.appendChild(letters);
      el.appendChild(lineEl);
    });
  }

  /**
   * Перезапуск анимации: удалить класс, форсировать рефлоу, вернуть класс.
   */
  function restartAnimation(container, motion) {
    if (!container) return;
    container.classList.remove('mv-' + motion);
    void container.offsetWidth;
    container.classList.add('mv-' + motion);
  }

  window.Grapheme.specimen = { buildLetters, renderInto, renderHeroHeading, restartAnimation };
})();