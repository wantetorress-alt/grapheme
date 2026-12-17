// Кинетические объекты страницы: курсор-последователь, шкала прогресса чтения,
// canvas-фон с «типографской пылью», обработчик появления секций.
(function () {
  'use strict';

  window.Grapheme = window.Grapheme || {};

  function initCursorFollower() {
    if (!window.matchMedia('(pointer: fine)').matches) return;
    const cursor = document.getElementById('cursor');
    if (!cursor) return;

    let tx = window.innerWidth / 2;
    let ty = window.innerHeight / 2;
    let cx = tx, cy = ty;

    document.addEventListener('pointermove', (e) => {
      tx = e.clientX;
      ty = e.clientY;
    });

    const interactiveSelector = 'a, button, input, textarea, select, summary, label, .chip-btn, .mini-btn';
    document.addEventListener('pointerover', (e) => {
      if (e.target.closest(interactiveSelector)) cursor.classList.add('is-hover');
    });
    document.addEventListener('pointerout', (e) => {
      if (e.target.closest(interactiveSelector)) cursor.classList.remove('is-hover');
    });

    function frame() {
      cx += (tx - cx) * 0.16;
      cy += (ty - cy) * 0.16;
      cursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function initReadingProgress() {
    const bar = document.getElementById('reading-progress');
    if (!bar) return;
    function update() {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      const pct = max > 0 ? (h.scrollTop / max) * 100 : 0;
      bar.style.width = pct.toFixed(2) + '%';
    }
    document.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  // Типографская пыль: медленно плывущие буквы, очень низкая плотность.
  // Не матрица, не дождь: скорее «частицы шрифта» для фона.
  function initGlyphDust() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = document.getElementById('glyph-rain');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let w = 0, h = 0, dpr = 1;
    const particles = [];
    const COUNT = 26;
    const CHARS = 'АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЩЭЮЯ'.split('');
    const reducedPalette = () => {
      const styles = getComputedStyle(document.documentElement);
      return {
        text: styles.getPropertyValue('--text').trim() || '#f1f1ef',
        accent: styles.getPropertyValue('--accent').trim() || '#ff6e42'
      };
    };
    let palette = reducedPalette();

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawn() {
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.12,
        vy: -0.05 - Math.random() * 0.18,
        size: 14 + Math.random() * 34,
        char: CHARS[Math.floor(Math.random() * CHARS.length)],
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.004,
        opacity: 0.035 + Math.random() * 0.07,
        isAccent: Math.random() < 0.15
      };
    }

    function init() {
      resize();
      particles.length = 0;
      for (let i = 0; i < COUNT; i++) particles.push(spawn());
      loop();
    }

    let rafId = null;
    function loop() {
      ctx.clearRect(0, 0, w, h);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        if (p.y < -60) { p.y = h + 40; p.x = Math.random() * w; }
        if (p.x < -40) p.x = w + 30;
        if (p.x > w + 40) p.x = -30;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.font = `600 ${p.size}px 'IBM Plex Mono', monospace`;
        ctx.fillStyle = p.isAccent ? palette.accent : palette.text;
        ctx.globalAlpha = p.opacity;
        ctx.fillText(p.char, 0, 0);
        ctx.restore();
      }
      rafId = requestAnimationFrame(loop);
    }

    window.addEventListener('resize', () => { resize(); });
    init();

    // Останавливаем при скрытой вкладке
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!rafId) {
        loop();
      }
    });

    // Реагируем на смену темы
    document.addEventListener('grapheme:theme', () => { palette = reducedPalette(); });
  }

  function initReveal() {
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
  }

  window.Grapheme.objects = {
    initCursorFollower,
    initReadingProgress,
    initGlyphDust,
    initReveal
  };
})();