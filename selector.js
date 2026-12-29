// One popover per player. Menu items are created only while a menu is open.
const paths = {
  play: 'M7 4L20 12 7 20Z',
  pause: 'M8 5V19M16 5V19',
  again: 'M4 10a8 8 0 1 1 1.5 7M4 4v6h6',
  close: 'M6 6L18 18M6 18L18 6',
  chev: 'M6 9l6 6 6-6',
  tick: 'M4 12l5 5L20 6',
  auto: 'M3 6h12v12H3z M15 10l6-3v10l-6-3',
  walk: 'M13 5a1.65 1.65 0 1 0 0-3.3A1.65 1.65 0 1 0 13 5M6 13l1-4 5-2 3 4 4 1M12 7l-2 7 5 3 1 5M10 14l-1 4-4 4',
  fly: 'M21 3L2 10l8 3 4 8Z M10 13L21 3',
  orbit: 'M7 6a7.5 7.5 0 1 0 7-1 M7 2v5h5 M12 14a2 2 0 1 0 0-4 2 2 0 1 0 0 4',
  ride: 'M4 4h16v14H4z M4 13h16M12 4v9M2 21h20',
  follow: 'M5 14V6q0-3 3-3h8q3 0 3 3v8q0 3-3 3H8q-3 0-3-3M5 10h14M8 17l-3 4M16 17l3 4M8 13h1M15 13h1',
  jump: 'M9 6h12M9 12h12M9 18h12M3 6h.5M3 12h.5M3 18h.5',
  photo: 'M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 0-8 0 4 4 0 0 0 8 0',
  save: 'M6 3h12v18l-6-4-6 4z',
};
export const icon = (name) =>
  '<svg class="glyph ' + name + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + paths[name] + '"/></svg>';
export const modes = [
  ['auto', '自动运镜', 'F'],
  ['walk', '第一人称漫步', 'G'],
  ['orbit', '环绕观察', 'O'],
  ['fly', '自由飞行', 'V'],
  ['follow', '车外跟拍', 'T'],
  ['ride', '车内随行', 'C'],
];
export const rates = [0.5, 1, 1.5, 2];
export function dropdowns(bar, active) {
  const popup = document.createElement('div');
  popup.id = 'choices';
  popup.hidden = true;
  popup.setAttribute('role', 'menu');
  document.body.append(popup);
  let source = null,
    options = [],
    index = 0;
  function close(refocus = false) {
    if (!source) return;
    const button = source;
    source = null;
    button.setAttribute('aria-expanded', 'false');
    bar.classList.remove('choosing');
    popup.hidden = true;
    popup.replaceChildren();
    if (refocus) button.focus({ preventScroll: true });
    active(false);
  }
  function aim(i) {
    index = (i + options.length) % options.length;
    options[index].focus({ preventScroll: true });
    options[index].scrollIntoView({ block: 'nearest' });
  }
  function position() {
    if (!source) return;
    const b = source.getBoundingClientRect(),
      w = popup.offsetWidth;
    popup.style.left = Math.max(9, Math.min(innerWidth - w - 9, b.left + b.width / 2 - w / 2)) + 'px';
    const y = bar.querySelector('.tray').getBoundingClientRect().top;
    popup.style.maxHeight = Math.min(371, Math.max(102, y - 19)) + 'px';
    popup.style.bottom = innerHeight - y + 8 + 'px';
  }
  function bind(button, rows, getValue, action) {
    button.setAttribute('aria-haspopup', 'menu');
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-controls', popup.id);
    function open(end = false) {
      if (source === button) {
        close(true);
        return;
      }
      close();
      active(true);
      source = button;
      bar.classList.add('choosing');
      button.setAttribute('aria-expanded', 'true');
      popup.setAttribute('aria-label', button.getAttribute('aria-label'));
      popup.dataset.source = button.id;
      let current = 0;
      options = [];
      for (const [value, label, hot, glyph] of rows()) {
        if (value === null) {
          const section = document.createElement('div');
          section.className = 'caption';
          section.textContent = label;
          section.setAttribute('role', 'presentation');
          popup.append(section);
          continue;
        }
        const chosen = getValue && value === getValue(),
          row = document.createElement('button');
        row.tabIndex = -1;
        row.dataset.value = value;
        row.setAttribute('role', getValue ? 'menuitemradio' : 'menuitem');
        if (getValue) row.setAttribute('aria-checked', String(chosen));
        row.innerHTML =
          (glyph ? icon(glyph) : '') + '<span></span>' + (chosen ? icon('tick') : '') + (hot ? '<kbd></kbd>' : '');
        row.querySelector('span').textContent = label;
        if (hot) row.querySelector('kbd').textContent = hot;
        row.onclick = (e) => {
          close(e.detail === 0);
          action(value);
        };
        if (chosen) current = options.length;
        popup.append(row);
        options.push(row);
      }
      popup.hidden = false;
      position();
      aim(end ? options.length - 1 : current);
    }
    button.onclick = () => open();
    button.onkeydown = (e) => {
      if (['ArrowDown', 'ArrowUp'].includes(e.code)) {
        e.preventDefault();
        e.stopPropagation();
        open(e.code === 'ArrowUp');
      }
    };
  }
  popup.onkeydown = (e) => {
    e.stopPropagation();
    switch (e.code) {
      case 'Escape':
        close(true);
        break;
      case 'ArrowUp':
        aim(index - 1);
        break;
      case 'ArrowDown':
        aim(index + 1);
        break;
      case 'Home':
        aim(0);
        break;
      case 'End':
        aim(options.length - 1);
        break;
      case 'Tab':
        close(true);
        return;
      default:
        return;
    }
    e.preventDefault();
  };
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (!source || popup.contains(e.target) || source.contains(e.target)) return;
      close();
      if (e.target.tagName === 'CANVAS') {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    true,
  );
  addEventListener('resize', position);
  addEventListener('blur', () => close());
  return {
    bind,
    close,
    get open() {
      return !!source;
    },
  };
}
export function buttonLabel(button, text, glyph = '') {
  const key = glyph + text;
  if (key === button.dataset.label) return;
  button.dataset.label = key;
  button.innerHTML = (glyph ? icon(glyph) : '') + '<span></span>' + icon('chev');
  button.querySelector('span').textContent = text;
}
