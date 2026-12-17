// Каталог шрифтов и кинетических вариантов
(function () {
  'use strict';

  window.Grapheme = window.Grapheme || {};

  window.Grapheme.FONTS = [
    {
      id: 'unbounded', name: 'Unbounded', category: 'display',
      tag: 'Акцидент / Геометрия',
      family: "'Unbounded', sans-serif",
      weight: 700, style: 'normal'
    },
    {
      id: 'playfair', name: 'Playfair Display', category: 'serif',
      tag: 'Антиква / Контраст',
      family: "'Playfair Display', Georgia, serif",
      weight: 700, style: 'normal'
    },
    {
      id: 'cormorant', name: 'Cormorant Garamond', category: 'serif',
      tag: 'Антиква / Книжная',
      family: "'Cormorant Garamond', Georgia, serif",
      weight: 600, style: 'italic'
    },
    {
      id: 'jetbrains', name: 'JetBrains Mono', category: 'mono',
      tag: 'Моно / Техно',
      family: "'JetBrains Mono', monospace",
      weight: 700, style: 'normal'
    },
    {
      id: 'oswald', name: 'Oswald', category: 'sans',
      tag: 'Гротеск / Плакат',
      family: "'Oswald', sans-serif",
      weight: 700, style: 'normal'
    },
    {
      id: 'philosopher', name: 'Philosopher', category: 'serif',
      tag: 'Антиква / Заголовок',
      family: "'Philosopher', Georgia, serif",
      weight: 700, style: 'italic'
    },
    {
      id: 'caveat', name: 'Caveat', category: 'script',
      tag: 'Рукописный / Курсив',
      family: "'Caveat', cursive",
      weight: 700, style: 'normal'
    },
    {
      id: 'plexsans', name: 'IBM Plex Sans', category: 'sans',
      tag: 'Гротеск / Интерфейс',
      family: "'IBM Plex Sans', sans-serif",
      weight: 600, style: 'normal'
    },
    {
      id: 'manrope', name: 'Manrope', category: 'sans',
      tag: 'Гротеск / Технический',
      family: "'Manrope', sans-serif",
      weight: 700, style: 'normal'
    },
    {
      id: 'yeseva', name: 'Yeseva One', category: 'display',
      tag: 'Акцидент / Плакат',
      family: "'Yeseva One', Georgia, serif",
      weight: 400, style: 'normal'
    },
    {
      id: 'raleway', name: 'Raleway', category: 'sans',
      tag: 'Гротеск / Изящный',
      family: "'Raleway', sans-serif",
      weight: 800, style: 'normal'
    },
    {
      id: 'plexmono', name: 'IBM Plex Mono', category: 'mono',
      tag: 'Моно / Интерфейс',
      family: "'IBM Plex Mono', monospace",
      weight: 600, style: 'normal'
    }
  ];

  window.Grapheme.MOTIONS = [
    { id: 'rise',     label: 'Подъём',     hint: 'rise',    desc: 'Буквы поднимаются снизу' },
    { id: 'wave',     label: 'Волна',      hint: 'wave',    desc: 'Буквы качаются по кругу' },
    { id: 'type',     label: 'Печать',     hint: 'type',    desc: 'Появление по одной букве' },
    { id: 'flip',     label: 'Переворот',  hint: 'flip',    desc: 'Поворот по оси X' },
    { id: 'pulse',    label: 'Пульс',      hint: 'pulse',   desc: 'Мягкое масштабирование' },
    { id: 'drift',    label: 'Дрейф',      hint: 'drift',   desc: 'Горизонтальное покачивание' },
    { id: 'assemble', label: 'Сборка',     hint: 'assemble',desc: 'Буквы слетаются к центру' },
    { id: 'still',    label: 'Покой',      hint: 'still',   desc: 'Без анимации' }
  ];

  window.Grapheme.MODALS = {
    privacy: {
      title: 'Политика конфиденциальности',
      html: '<p>ГРАФЕМА не запрашивает имя, email, телефон и не создаёт учётных записей. Введённый текст обрабатывается исключительно в памяти вашего браузера.</p>' +
            '<h3>Какие данные сохраняются</h3>' +
            '<ul>' +
              '<li>Последняя фраза, выбранный шрифт, кинетический вариант, тема и список избранных гарнитур хранятся в localStorage.</li>' +
              '<li>Серверная часть отсутствует. Аналитические трекеры не подключены.</li>' +
            '</ul>' +
            '<h3>Внешние запросы</h3>' +
            '<p>Браузер обращается к fonts.googleapis.com и fonts.gstatic.com только за файлами шрифтов. Сам введённый текст в эти запросы не передаётся.</p>'
    },
    terms: {
      title: 'Пользовательское соглашение',
      html: '<p>Сервис предоставляется как есть для локального подбора типографических вариаций и подготовки CSS-правил.</p>' +
            '<h3>Правила использования</h3>' +
            '<ul>' +
              '<li>Вы сохраняете все права на вводимый текст.</li>' +
              '<li>Шрифты распространяются по лицензиям их авторов, в том числе SIL Open Font License для Google Fonts.</li>' +
              '<li>Разработчик не отвечает за недоступность внешних шрифтов при проблемах с сетью.</li>' +
            '</ul>'
    },
    storage: {
      title: 'Локальное хранилище',
      html: '<p>Сайт не использует рекламные или сторонние cookies. Применяется localStorage для четырёх настроек:</p>' +
            '<ul>' +
              '<li>выбранная тема (Графит или Бетон);</li>' +
              '<li>отметки «Избранное» для карточек гарнитур;</li>' +
              '<li>последний введённый текст и параметры стенда;</li>' +
              '<li>выбранный шрифт и кинетический вариант.</li>' +
            '</ul>' +
            '<p>Очистить эти данные можно в настройках браузера или кнопкой «Сбросить» в стенде.</p>'
    }
  };

  window.Grapheme.DEFAULT_TEXT = 'Тишина громче слов';
})();