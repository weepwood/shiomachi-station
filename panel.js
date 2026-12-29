import { spots } from './walk.js';
import { icon, dropdowns, buttonLabel, modes, rates } from './selector.js';
import { STOP, chapters } from './timetable.js';
import { V } from './studio.js';
import { unlock } from './ambient.js';
const $ = (id) => document.getElementById(id);
const clock = (t) => [Math.floor(t / 60), Math.floor(t % 60)].map((n) => String(n).padStart(2, '0')).join(':');
const tips = {
  auto: '拖动环绕 · G 漫步 · T 跟车 · C 车内 · H 隐藏',
  orbit: '拖动环绕 · 右键平移 · M 收藏 · V 飞行 · F 自动',
  follow: '跟拍中 · 拖动绕车 · 滚轮推拉 · V 脱离 · F 自动',
  ride: '随车移动 · 拖动转头 · WASD 行走 · T 车外 · F 自动',
  fly: 'WASD 移动 · Q/E 升降 · Shift 加速 · M 收藏 · F 自动',
};
export function panel(player, nav, camera, qs) {
  const bar = $('console'),
    time = $('time'),
    jump = $('jump'),
    lens = $('lens');
  let open = false,
    pin = qs.has('controls'),
    hover = false,
    timer,
    scrub = false,
    playing = false;
  const menu = dropdowns(bar, (shown) => {
    if (shown) {
      clearTimeout(timer);
      nav.clear();
    } else if (open) show(true);
  });
  const stick = $('stick');
  stick.onpointerdown = (e) => {
    stick.setPointerCapture(e.pointerId);
    stickMove(e);
  };
  function stickMove(e) {
    if (!stick.hasPointerCapture(e.pointerId)) return;
    const box = stick.getBoundingClientRect();
    const dx = e.clientX - box.left - box.width / 2,
      dy = e.clientY - box.top - box.height / 2;
    const scale = Math.max(box.width * 0.339, Math.hypot(dx, dy));
    nav.analog(dx / scale, dy / scale);
    stick.firstElementChild.style.transform = 'translate(' + (dx / scale) * 29 + 'px,' + (dy / scale) * 29 + 'px)';
  }
  stick.onpointermove = stickMove;
  stick.onlostpointercapture = () => {
    nav.analog(0, 0);
    stick.firstElementChild.style.transform = '';
  };
  $('again').innerHTML = icon('again');
  $('close').innerHTML = icon('close');
  buttonLabel(jump, '选择镜头', 'jump');
  function show(on = true) {
    if (player.external || (on && document.pointerLockElement)) return;
    open = on;
    if (!on) menu.close();
    bar.classList.toggle('open', on);
    bar.inert = !on;
    clearTimeout(timer);
    if (on && !hover && !pin && !scrub && !menu.open)
      timer = setTimeout(() => {
        if (!bar.matches(':focus-within') || !document.activeElement.matches(':focus-visible')) show(false);
      }, 3600);
  }
  function refresh() {
    const hideStick = nav.mode !== 'walk' || player.external;
    if (stick.hidden !== hideStick) stick.hidden = hideStick;
    bar.classList.toggle('walking', nav.mode === 'walk');
    if (!open) return;
    if ($('play').dataset.play !== String(player.paused)) {
      $('play').innerHTML = icon(player.paused ? 'play' : 'pause');
      $('play').dataset.play = String(player.paused);
      $('play').setAttribute('aria-label', player.paused ? '继续播放' : '暂停播放');
    }
    const stamp = clock(player.t);
    if ($('now').textContent !== stamp) $('now').textContent = stamp;
    if (!scrub) time.value = player.t;
    if ($('mode').value !== nav.mode) $('mode').value = nav.mode;
    if ($('speed').value !== String(player.rate)) $('speed').value = String(player.rate);
    buttonLabel($('mode'), modes.find(([id]) => id === nav.mode)[1], nav.mode);
    buttonLabel($('speed'), player.rate + '×');
    const degrees = Math.round(camera.fov);
    if (+lens.value !== degrees) lens.value = degrees;
    if ($('fov').textContent !== degrees + '°') $('fov').textContent = degrees + '°';
    const tip =
      nav.mode === 'walk'
        ? nav.hint() + (nav.freeLook ? ' · 移动鼠标转头 · L 退出' : ' · WASD 移动 · L 自由转头')
        : tips[nav.mode];
    if ($('tips').textContent !== tip) $('tips').textContent = tip;
    bar.classList.toggle('manual', nav.mode !== 'auto');
  }
  const reveal = (on = true) => {
    show(on);
    if (on) refresh();
  };
  bar.hidden = false;
  bar.addEventListener('pointerdown', unlock);
  bar.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse') {
      hover = true;
      clearTimeout(timer);
    }
  });
  bar.addEventListener('pointerleave', () => {
    hover = false;
    if (open) reveal();
  });
  window.addEventListener('pointermove', (e) => {
    if (
      !document.pointerLockElement &&
      !e.buttons &&
      e.pointerType === 'mouse' &&
      e.clientY > innerHeight - 30 &&
      !open
    )
      reveal();
  });
  document.addEventListener('pointerlockchange', () => {
    if (document.pointerLockElement) show(false);
    else if (nav.mode === 'walk') reveal();
  });
  $('play').onclick = () => player.toggle();
  $('again').onclick = () => player.reset();
  $('close').onclick = () => {
    pin = false;
    show(false);
  };
  menu.bind(
    $('speed'),
    () => rates.map((v) => [v, v + '×']),
    () => player.rate,
    (value) => {
      player.rate = value;
      reveal();
    },
  );
  menu.bind(
    $('mode'),
    () => modes.map(([id, label, hot]) => [id, label, hot, id]),
    () => nav.mode,
    (value) => {
      nav.clear();
      nav.select(value);
      reveal();
    },
  );
  lens.oninput = () => nav.zoom(+lens.value);
  lens.onpointerup = () => lens.blur();
  const stored = 'shiomachi.v3.camera';
  const shots = [];
  try {
    const data = JSON.parse(localStorage.getItem(stored) || '[]');
    for (const { t, cam } of data.slice(0, 6)) {
      if (!(t >= 0 && t <= 72) || !['auto', 'orbit', 'follow', 'fly', 'ride', 'walk'].includes(cam.mode)) continue;
      if (
        ![...cam.eye, ...cam.target, cam.fov, cam.anchor, cam.aspect, t].every(Number.isFinite) ||
        cam.eye.length !== 3 ||
        cam.target.length !== 3 ||
        cam.aspect <= 0 ||
        cam.fov < 1 ||
        cam.fov > 179
      )
        continue;
      shots.push({ t, cam: { ...cam, eye: V(...cam.eye), target: V(...cam.target) } });
    }
  } catch {}

  function remember() {
    const s = { t: player.t, cam: nav.save() };
    shots.unshift(s);
    shots.length = Math.min(shots.length, 6);
    try {
      localStorage.setItem(
        stored,
        JSON.stringify(
          shots.map(({ t, cam }) => ({ t, cam: { ...cam, eye: cam.eye.toArray(), target: cam.target.toArray() } })),
        ),
      );
    } catch {}

    reveal();
    buttonLabel(jump, '已收藏 ' + clock(s.t), 'save');
    setTimeout(() => {
      buttonLabel(jump, '选择镜头', 'jump');
    }, 1600);
  }
  function restore(i = 0) {
    if (!shots[i]) return;
    const { t, cam } = shots[i];
    nav.clear();
    player.paused = true;
    player.seek(t);
    nav.restore(cam);
    reveal();
  }
  function photo() {
    const filename = 'Shiomachi_' + player.t.toFixed(2) + 's.png';
    document.querySelector('canvas').toBlob((blob) => {
      if (!blob) return;
      const a = document.createElement('a');
      a.download = filename;
      a.href = URL.createObjectURL(blob);
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    });
  }
  const presets = { shore: '站前低机位', tree: '樱树下', track: '贴近轮轨', bay: '海湾全景' };
  function scenes() {
    return [
      ['board', '车门前步行上车', '00:20', 'walk'],
      ['save', '收藏当前机位', 'M', 'save'],
      ['photo', '保存画面 PNG', 'P', 'photo'],
      ...(shots.length ? [[null, '我的机位']] : []),
      ...shots.map(({ t, cam }, i) => ['saved' + i, modes.find(([id]) => id === cam.mode)[1], clock(t), cam.mode]),
      [null, '第一人称漫步 · 保留时间'],
      ...Object.entries(spots).map(([k, [label]]) => [k, label, '', 'walk']),
      [null, '固定机位 · 保留时间'],
      ...Object.entries(presets),
      [null, '分镜 · 跳转时间'],
      ...chapters.map(([t, label], i) => [String(i), label, clock(t)]),
    ];
  }
  menu.bind(jump, scenes, null, (k) => {
    if (Object.hasOwn(spots, k)) nav.visit(k);
    else if (k === 'board') {
      player.reset(20.5, true);
      nav.select('walk');
    } else if (k === 'save') remember();
    else if (k === 'photo') photo();
    else if (k.startsWith('saved')) restore(Number(k.slice(5)));
    else if (k in presets) nav.select(k);
    else player.reset(chapters[+k][0], player.paused);
    reveal();
  });
  function release() {
    if (!scrub) return;
    scrub = false;
    player.paused = !playing;
    player.dirty = true;
    time.blur();
    reveal();
  }
  time.onpointerdown = (e) => {
    playing = !player.paused;
    scrub = true;
    player.paused = true;
    player.dirty = true;
    clearTimeout(timer);
    time.setPointerCapture(e.pointerId);
  };
  time.oninput = () => player.seek(+time.value);
  time.onlostpointercapture = release;
  addEventListener('blur', release);
  for (const button of $('pad').children) {
    button.onpointerdown = (e) => {
      button.setPointerCapture(e.pointerId);
      nav.key(button.dataset.key, true);
      clearTimeout(timer);
    };
    button.onlostpointercapture = () => {
      nav.key(button.dataset.key, false);
      reveal();
    };
  }
  addEventListener('keydown', (e) => {
    if (menu.open) return;
    if (e.code === 'Tab' && !open && !player.external) reveal();
    if (player.external || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target instanceof HTMLInputElement) {
      if (e.code.startsWith('Arrow') || ['Enter', 'Home', 'End', 'Space'].includes(e.code)) return;
    }
    if (e.code === 'Space' && e.target instanceof HTMLButtonElement && e.target.matches(':focus-visible')) return;
    unlock();
    if (nav.key(e.code, true)) {
      e.preventDefault();
      if (!e.repeat && (open || nav.mode !== 'walk')) reveal();
      return;
    }
    if (e.repeat) return;
    const names = { KeyG: 'walk', KeyF: 'auto', KeyT: 'follow', KeyC: 'ride', KeyV: 'fly', KeyO: 'orbit' };
    if (e.code === 'KeyL' || (e.code === 'Escape' && nav.freeLook)) {
      nav.lock();
      if (!document.pointerLockElement) reveal();
      return;
    }
    if (e.code === 'KeyB' && nav.mode === 'walk') {
      nav.sit();
      if (open) reveal();
      return;
    }
    if (e.code === 'KeyM') return e.shiftKey ? restore() : remember();
    if (e.code === 'KeyP') return photo();
    if (e.code in names) nav.select(names[e.code]);
    else if (e.code === 'KeyH') {
      pin = !open;
      reveal(pin);
      return;
    } else if (e.code === 'Space') player.toggle();
    else if (e.code === 'KeyR') player.reset();
    else if (e.code === 'Home') player.reset(STOP, true);
    else if (e.code === 'Escape') {
      nav.clear();
      nav.select('orbit');
      pin = false;
      reveal(false);
      return;
    } else if (e.code === 'BracketLeft' || e.code === 'BracketRight')
      player.seek(player.t + (e.code === 'BracketLeft' ? -3 : 3));
    else if (e.code === 'Minus' || e.code === 'Equal') {
      player.rate =
        rates[Math.max(0, Math.min(rates.length - 1, rates.indexOf(player.rate) + (e.code === 'Minus' ? -1 : 1)))];
    } else if (/^Digit[0-9]$/.test(e.code)) player.reset(chapters[(+e.code[5] + 9) % 10][0], player.paused);
    else return;
    e.preventDefault();
    reveal();
  });
  addEventListener('keyup', (e) => {
    if (!player.external) nav.key(e.code, false);
  });
  reveal(pin);
  return {
    show: reveal,
    refresh,
    exporting(active) {
      if (active) {
        menu.close();
        stick.hidden = true;
      }
      bar.hidden = active;
      if (!active) reveal(open);
    },
  };
}
