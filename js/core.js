const TAU = Math.PI * 2;
const rand = (a, b) => a + Math.random() * (b - a);
const randInt = (a, b) => Math.floor(rand(a, b + 1));
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const dist2 = (ax, ay, bx, by) => {
  const dx = bx - ax, dy = by - ay;
  return dx * dx + dy * dy;
};
const dist = (ax, ay, bx, by) => Math.sqrt(dist2(ax, ay, bx, by));
const angTo = (ax, ay, bx, by) => Math.atan2(by - ay, bx - ax);
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const chance = p => Math.random() < p;
const fmtTime = s => {
  const m = Math.floor(s / 60);
  const ss = Math.floor(s % 60);
  return `${m}:${ss.toString().padStart(2, '0')}`;
};
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
  }
  return arr;
}
function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}
function hexA(hex, a) {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${a})`;
}

const glowCache = {};
const glowOff = makeCanvas(1, 1);
function glowSprite(color, size = 64, force) {
  if (!force && window.DEV && window.DEV.lowQuality) return glowOff;
  const key = color + '|' + size;
  if (glowCache[key]) return glowCache[key];
  const c = makeCanvas(size, size);
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, hexA(color, 0.85));
  grad.addColorStop(0.35, hexA(color, 0.32));
  grad.addColorStop(1, hexA(color, 0));
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  glowCache[key] = c;
  return c;
}

const Input = {
  keys: {},
  pressed: {},
  mouse: { x: 0, y: 0 },
  joy: { active: false, dx: 0, dy: 0, id: null },
  init() {
    window.addEventListener('keydown', e => {
      if (e.repeat) return;
      const tag = document.activeElement ? document.activeElement.tagName : '';
      if (tag === 'SELECT' || tag === 'INPUT' || tag === 'TEXTAREA') return;
      Input.keys[e.code] = true;
      Input.pressed[e.code] = true;
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    });
    window.addEventListener('keyup', e => { Input.keys[e.code] = false; });
    window.addEventListener('focusin', () => {
      const tag = document.activeElement ? document.activeElement.tagName : '';
      if (tag === 'SELECT' || tag === 'INPUT' || tag === 'TEXTAREA') Input.keys = {};
    });
    window.addEventListener('blur', () => { Input.keys = {}; });
    window.addEventListener('pointermove', e => {
      Input.mouse.x = e.clientX;
      Input.mouse.y = e.clientY;
    });
  },
  down(...codes) {
    for (const c of codes) if (Input.keys[c]) return true;
    return false;
  },
  press(code) {
    const v = Input.pressed[code];
    Input.pressed[code] = false;
    return v;
  },
  moveVec() {
    let x = 0, y = 0;
    if (Input.down('KeyW', 'ArrowUp')) y -= 1;
    if (Input.down('KeyS', 'ArrowDown')) y += 1;
    if (Input.down('KeyA', 'ArrowLeft')) x -= 1;
    if (Input.down('KeyD', 'ArrowRight')) x += 1;
    if (Input.joy.active) {
      x = Input.joy.dx;
      y = Input.joy.dy;
    }
    const len = Math.hypot(x, y);
    if (len > 1) { x /= len; y /= len; }
    return { x, y, len: len > 0 ? 1 : 0 };
  }
};

class SpatialGrid {
  constructor(cell = 96) {
    this.cell = cell;
    this.map = new Map();
  }
  clear() { this.map.clear(); }
  key(cx, cy) { return cx + '_' + cy; }
  insert(x, y, obj) {
    const cx = Math.floor(x / this.cell);
    const cy = Math.floor(y / this.cell);
    const k = this.key(cx, cy);
    let arr = this.map.get(k);
    if (!arr) { arr = []; this.map.set(k, arr); }
    arr.push(obj);
  }
  query(x, y, r, out = []) {
    const c0x = Math.floor((x - r) / this.cell);
    const c1x = Math.floor((x + r) / this.cell);
    const c0y = Math.floor((y - r) / this.cell);
    const c1y = Math.floor((y + r) / this.cell);
    for (let cx = c0x; cx <= c1x; cx++) {
      for (let cy = c0y; cy <= c1y; cy++) {
        const arr = this.map.get(this.key(cx, cy));
        if (arr) for (let i = 0; i < arr.length; i++) out.push(arr[i]);
      }
    }
    return out;
  }
  queryFast(x, y, r, out) {
    const cell = this.cell;
    const c0x = Math.floor((x - r) / cell);
    const c1x = Math.floor((x + r) / cell);
    const c0y = Math.floor((y - r) / cell);
    const c1y = Math.floor((y + r) / cell);
    for (let cx = c0x; cx <= c1x; cx++) {
      for (let cy = c0y; cy <= c1y; cy++) {
        const arr = this.map.get(cx + '_' + cy);
        if (arr) for (let i = 0; i < arr.length; i++) out.push(arr[i]);
      }
    }
    return out;
  }
}

const AudioSys = {
  ctx: null,
  master: null,
  muted: false,
  musicVol: 0.7,
  sfxVol: 0.9,
  musicOn: false,
  musicMode: 'none',
  musicTimer: null,
  step: 0,
  last: {},
  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.72;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      const p = this.ctx.resume();
      if (p && p.catch) p.catch(() => {});
    }
  },
  setMuted(m) {
    this.muted = m;
    try { localStorage.setItem('ns-muted', m ? '1' : '0'); } catch (e) {}
    if (this.master) this.master.gain.value = m ? 0 : 0.72;
  },
  setMusicVol(v) {
    this.musicVol = Math.max(0, Math.min(1, v));
  },
  setSfxVol(v) {
    this.sfxVol = Math.max(0, Math.min(1, v));
  },
  tone(o, ch) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + (o.delay || 0);
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(o.freq, t0);
    if (o.end && o.end !== o.freq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.end), t0 + o.dur);
    const vol = (o.vol || 0.1) * (ch === 'music' ? this.musicVol * 2 : this.sfxVol);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + (o.attack || 0.004));
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + o.dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + o.dur + 0.02);
  },
  noise(o, ch) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + (o.delay || 0);
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * o.dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = o.type || 'lowpass';
    filter.frequency.value = o.freq || 1200;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime((o.vol || 0.1) * (ch === 'music' ? this.musicVol * 2 : this.sfxVol), t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + o.dur);
    src.connect(filter); filter.connect(gain); gain.connect(this.master);
    src.start(t0);
    src.stop(t0 + o.dur + 0.02);
  },
  gate(name, ms) {
    const now = performance.now();
    if (this.last[name] && now - this.last[name] < ms) return false;
    this.last[name] = now;
    return true;
  },
  sfx(name, opt) {
    if (!this.ctx || this.muted) return;
    switch (name) {
      case 'weapon':
        return this.weaponSfx(opt && opt.id);
      case 'shoot':
        if (!this.gate('shoot', 55)) return;
        this.tone({ freq: 420 + Math.random() * 90, end: 180, type: 'triangle', dur: 0.06, vol: 0.028 });
        break;
      case 'hit':
        if (!this.gate('hit', 45)) return;
        this.tone({ freq: 210, end: 110, type: 'sine', dur: 0.05, vol: 0.02 });
        this.noise({ dur: 0.045, vol: 0.026, freq: 650, type: 'lowpass' });
        break;
      case 'kill':
        if (!this.gate('kill', 70)) return;
        this.tone({ freq: 300 + Math.random() * 120, end: 560, type: 'triangle', dur: 0.09, vol: 0.034 });
        this.noise({ dur: 0.05, vol: 0.016, freq: 950, type: 'lowpass' });
        break;
      case 'stat_crit':
        this.tone({ freq: 520, end: 860, type: 'triangle', dur: 0.12, vol: 0.036 });
        this.tone({ freq: 720, end: 980, type: 'sine', dur: 0.1, vol: 0.024, delay: 0.02 });
        break;
      case 'stat_pickup':
        this.tone({ freq: 780, end: 1180, type: 'sine', dur: 0.07, vol: 0.045 });
        break;
      case 'level':
        [440, 554, 659, 880].forEach((f, i) => {
          this.tone({ freq: f, type: 'triangle', dur: 0.12, vol: 0.05, delay: i * 0.06 });
        });
        break;
      case 'evolve':
        [330, 415, 494, 659].forEach((f, i) => {
          this.tone({ freq: f * 0.85, type: 'triangle', dur: 0.24, vol: 0.035, delay: i * 0.07 });
          this.tone({ freq: f * 1.2, type: 'sine', dur: 0.2, vol: 0.026, delay: i * 0.07 });
        });
        break;
      case 'hurt':
        this.tone({ freq: 180, end: 72, type: 'sine', dur: 0.2, vol: 0.075 });
        this.noise({ dur: 0.12, vol: 0.038, freq: 360, type: 'lowpass' });
        break;
      case 'dash':
        this.tone({ freq: 420, end: 1900, type: 'sawtooth', dur: 0.16, vol: 0.13 });
        this.tone({ freq: 120, end: 260, type: 'triangle', dur: 0.16, vol: 0.09 });
        this.noise({ dur: 0.12, vol: 0.1, freq: 2600, type: 'bandpass' });
        break;
      case 'weapon_cryo':
        this.tone({ freq: 140, end: 48, type: 'sine', dur: 0.3, vol: 0.07 });
        this.noise({ dur: 0.28, vol: 0.048, freq: 280, type: 'lowpass' });
        break;
      case 'boss':
        this.tone({ freq: 68, end: 54, type: 'sine', dur: 0.7, vol: 0.08 });
        this.tone({ freq: 90, end: 62, type: 'triangle', dur: 0.55, vol: 0.04 });
        break;
      case 'click':
        this.tone({ freq: 520, type: 'sine', dur: 0.05, vol: 0.06 });
        break;
      case 'coin':
        this.tone({ freq: 940, end: 1250, type: 'sine', dur: 0.08, vol: 0.05 });
        break;
      case 'death':
        [392, 311, 233, 155].forEach((f, i) => {
          this.tone({ freq: f * 0.9, end: f * 0.78, type: 'triangle', dur: 0.4, vol: 0.05, delay: i * 0.13 });
        });
        break;
      case 'shock':
        this.tone({ freq: 78, end: 36, type: 'sine', dur: 0.5, vol: 0.075 });
        this.noise({ dur: 0.48, vol: 0.05, freq: 240, type: 'lowpass' });
        break;
      case 'beamHit':
        if (!this.gate('beamHit', 90)) return;
        this.tone({ freq: 520, end: 840, type: 'sine', dur: 0.09, vol: 0.034 });
        this.tone({ freq: 920, type: 'sine', dur: 0.06, vol: 0.014, delay: 0.01 });
        this.noise({ dur: 0.06, vol: 0.018, freq: 1300, type: 'lowpass' });
        break;
    }
  },
  weaponSfx(id) {
    if (!this.ctx || this.muted) return;
    const gate = ms => {
      if (!this.gate('w:' + id, ms)) return false;
      return true;
    };
    switch (id) {
      case 'weapon_laser':
      case 'weapon_starrain':
        if (!gate(90)) return;
        this.tone({ freq: id === 'weapon_starrain' ? 540 : 460, end: 240, type: 'sine', dur: 0.06, vol: 0.022 });
        this.noise({ dur: 0.035, vol: 0.012, freq: 900, type: 'lowpass' });
        break;
      case 'weapon_saber':
      case 'weapon_solar':
        if (!gate(120)) return;
        this.noise({ dur: 0.05, vol: 0.018, freq: 1200, type: 'bandpass' });
        this.tone({ freq: 340, end: 170, type: 'sine', dur: 0.06, vol: 0.016 });
        break;
      case 'weapon_arc':
      case 'weapon_stormgrid':
        if (!gate(150)) return;
        this.tone({ freq: 120, end: 45, type: 'sine', dur: 0.16, vol: 0.045 });
        this.noise({ dur: 0.1, vol: 0.024, freq: 480, type: 'lowpass' });
        break;
      case 'weapon_plasma':
      case 'weapon_supernova':
        if (!gate(140)) return;
        this.noise({ dur: 0.18, vol: 0.026, freq: 360, type: 'lowpass' });
        this.tone({ freq: 120, end: 60, type: 'sine', dur: 0.16, vol: 0.02 });
        break;
      case 'weapon_cryo':
      case 'weapon_zero':
        if (!gate(220)) return;
        this.tone({ freq: 720, end: 420, type: 'sine', dur: 0.14, vol: 0.02 });
        this.tone({ freq: 1080, end: 760, type: 'sine', dur: 0.1, vol: 0.012, delay: 0.02 });
        break;
      case 'weapon_rail':
      case 'weapon_deathray':
        if (!gate(220)) return;
        this.tone({ freq: 460, end: 760, type: 'sine', dur: 0.16, vol: 0.02 });
        this.tone({ freq: 700, type: 'sine', dur: 0.14, vol: 0.014, delay: 0.03 });
        break;
      case 'weapon_swarm':
      case 'weapon_blight':
        if (!gate(100)) return;
        this.noise({ dur: 0.05, vol: 0.018, freq: 700, type: 'lowpass' });
        this.tone({ freq: 240, end: 130, type: 'sine', dur: 0.08, vol: 0.02 });
        break;
      case 'weapon_gyro':
      case 'weapon_crimson':
        if (!gate(130)) return;
        this.noise({ dur: 0.07, vol: 0.028, freq: 520, type: 'lowpass' });
        this.tone({ freq: 150, end: 70, type: 'sine', dur: 0.1, vol: 0.026 });
        break;
      case 'weapon_grav':
      case 'weapon_singularity':
        if (!gate(300)) return;
        this.tone({ freq: 170, end: 34, type: 'sine', dur: 0.38, vol: 0.035 });
        this.noise({ dur: 0.34, vol: 0.018, freq: 260, type: 'lowpass' });
        break;
      case 'weapon_spear':
      case 'weapon_javelin':
        if (!gate(140)) return;
        this.tone({ freq: 520, end: 240, type: 'sine', dur: 0.08, vol: 0.022 });
        this.noise({ dur: 0.05, vol: 0.014, freq: 820, type: 'lowpass' });
        break;
      case 'weapon_tox':
      case 'weapon_nebula':
        if (!gate(260)) return;
        this.noise({ dur: 0.22, vol: 0.022, freq: 320, type: 'lowpass' });
        this.tone({ freq: 100, end: 55, type: 'sine', dur: 0.2, vol: 0.018 });
        break;
      case 'weapon_ice':
      case 'weapon_icepike':
        if (!gate(90)) return;
        this.tone({ freq: 760, end: 460, type: 'sine', dur: 0.06, vol: 0.016 });
        this.tone({ freq: 1160, end: 860, type: 'sine', dur: 0.05, vol: 0.01, delay: 0.01 });
        break;
      case 'weapon_dart':
      case 'weapon_eclipse':
        if (!gate(70)) return;
        this.tone({ freq: 620, end: 340, type: 'triangle', dur: 0.045, vol: 0.014 });
        this.noise({ dur: 0.035, vol: 0.01, freq: 1500, type: 'bandpass' });
        break;
      default:
        this.sfx('shoot');
        break;
    }
  },
  startMusic(mode = 'game') {
    if (this.musicOn && this.musicMode === mode) return;
    this.stopMusic();
    this.ensure();
    this.musicMode = mode;
    this.musicOn = true;
    this.step = 0;
    this.musicTimer = setInterval(() => this.musicTick(), mode === 'menu' ? 165 : 150);
  },
  stopMusic() {
    this.musicOn = false;
    this.musicMode = 'none';
    if (this.musicTimer) clearInterval(this.musicTimer);
    this.musicTimer = null;
  },
  musicTick() {
    if (!this.ctx || this.muted) return;
    if (this.ctx.state !== 'running') return;
    if (this.musicMode === 'menu') {
      this.menuMusicTick();
      return;
    }
    const s = this.step;
    this.step = (s + 1) % 64;
    const bar = Math.floor(s / 16) % 4;
    const roots = [73.42, 87.31, 110, 130.81];
    const root = roots[bar];
    const stabs = [
      [146.83, 174.61, 220],
      [174.61, 220, 261.63],
      [220, 261.63, 329.63],
      [261.63, 329.63, 392]
    ];
    const p16 = s % 16;
    // 放克鼓组：底鼓 1、3 拍，军鼓 2、4 拍
    if (p16 === 0 || p16 === 8) {
      this.tone({ freq: 110, end: 40, type: 'sine', dur: 0.14, vol: 0.16 }, 'music');
    }
    if (p16 === 4 || p16 === 12) {
      this.noise({ dur: 0.09, vol: 0.06, freq: 1800, type: 'bandpass' }, 'music');
    }
    // 八分踩镲为主，反拍稍亮，末拍开镲
    if (p16 % 2 === 0) {
      this.noise({ dur: p16 === 14 ? 0.16 : 0.03, vol: p16 % 4 === 2 ? 0.022 : 0.012, freq: 8000, type: 'highpass' }, 'music');
    }
    // 拍击贝斯：根音 + 五度 + 八度弹跳（更稀疏）
    const bassSteps = [0, 6, 10, 12];
    if (bassSteps.includes(p16)) {
      const oct = p16 === 6 || p16 === 14 ? 1.5 : p16 === 10 ? 2 : 1;
      this.tone({ freq: root * oct, end: root, type: 'sawtooth', dur: 0.11, vol: 0.1 }, 'music');
    }
    // 和弦刺（每小节两次）
    if (p16 === 0 || p16 === 10) {
      stabs[bar].forEach(f => this.tone({ freq: f, type: 'square', dur: 0.06, vol: 0.015 }, 'music'));
    }
    // 太空垫音（每小节起，慢起音三角波）
    if (p16 === 0) {
      stabs[bar].forEach(f => this.tone({ freq: f, type: 'triangle', dur: 1.8, vol: 0.012, attack: 0.35 }, 'music'));
    }
    // 放克主音：更稀疏，去掉滑音
    const riffSteps = [2, 11];
    if (riffSteps.includes(p16)) {
      const notes = [587.33, 659.25, 698.46, 880];
      const f = notes[(bar * 4 + riffSteps.indexOf(p16)) % notes.length];
      this.tone({ freq: f, type: 'square', dur: 0.08, vol: 0.015 }, 'music');
    }
  },
  menuMusicTick() {
    if (!this.ctx || this.muted) return;
    const s = this.step;
    this.step = (s + 1) % 128;
    const bar = Math.floor(s / 16) % 8;
    const p16 = s % 16;
    // A 大调 · ♩≈92 · 8 小节循环：五度 ostinato 引子 → 旋律 → 中段加厚 → 低音区余韵收尾
    // （原创旋律与和声，只借鉴《星际拓荒》式的结构气质，不复制原曲）
    const bass = [55, 41.2, 46.25, 73.42, 55, 41.2, 46.25, 55];
    const pads = [
      [220, 277.18, 329.63],
      [164.81, 207.65, 246.94],
      [174.61, 220, 277.18],
      [146.83, 174.61, 220],
      [220, 277.18, 329.63],
      [164.81, 207.65, 246.94],
      [174.61, 220, 277.18],
      [220, 277.18, 329.63]
    ];
    const arp = [
      [110, 164.81, 220, 164.81],
      [82.41, 123.47, 164.81, 123.47],
      [92.5, 138.59, 174.61, 138.59],
      [146.83, 220, 293.66, 220]
    ];
    const melody = [
      null,
      null,
      { a: 2, b: 8, c: 12, na: 329.63, nb: 440, nc: 554.37 },
      { a: 3, b: 9, c: 13, na: 493.88, nb: 440, nc: 329.63 },
      { a: 2, b: 6, c: 10, na: 587.33, nb: 554.37, nc: 493.88 },
      { a: 3, b: 7, c: 11, na: 659.25, nb: 587.33, nc: 554.37 },
      { a: 3, b: 9, na: 369.99, nb: 293.66 },
      { a: 2, b: 10, na: 329.63, nb: 440 }
    ];
    if (p16 === 0) pads[bar].forEach(f => this.tone({ freq: f, type: 'triangle', dur: 2.5, vol: 0.011, attack: 0.5 }, 'music'));
    // 引子：A–E 五度 ostinato（第 0–1 小节），左手休止/轻入
    if (bar <= 1 && p16 % 2 === 0) {
      const f = (p16 % 4 === 0) ? 440 : 659.25;
      this.tone({ freq: f, type: 'sine', dur: 0.15, vol: 0.026, attack: 0.004 }, 'music');
    }
    if (bar === 1 && p16 === 8) {
      this.tone({ freq: 110, type: 'sine', dur: 0.9, vol: 0.03, attack: 0.1 }, 'music');
    }
    // 旋律段：左手八分分解和弦（低音-五度-双音-五度），右手旋律铃音
    if (bar >= 2 && bar <= 5 && p16 % 2 === 0) {
      const ci = [2, 3, 0, 1][bar - 2];
      const idx = [0, 1, 2, 1, 0, 1, 2, 1][(p16 / 2) | 0];
      const f = arp[ci][idx];
      if (idx === 2) {
        this.tone({ freq: f, type: 'sine', dur: 0.18, vol: 0.024, attack: 0.008 }, 'music');
        this.tone({ freq: f * 1.26, type: 'sine', dur: 0.18, vol: 0.016, attack: 0.008 }, 'music');
      } else {
        this.tone({ freq: f, type: 'sine', dur: 0.16, vol: 0.026, attack: 0.008 }, 'music');
      }
    }
    const m = melody[bar];
    if (m) {
      const ms = p16 === m.a ? m.na : p16 === m.b ? m.nb : (m.c && p16 === m.c ? m.nc : 0);
      if (ms) {
        const jitter = 1 + (Math.random() - 0.5) * 0.004;
        this.tone({ freq: ms * jitter, type: 'sine', dur: 1.05, vol: 0.024, attack: 0.014, delay: Math.random() * 0.02 }, 'music');
        this.tone({ freq: ms * 2 * jitter, type: 'triangle', dur: 0.5, vol: 0.006, attack: 0.012, delay: Math.random() * 0.02 }, 'music');
      }
    }
    // 中段（第 4–5 小节）：十六分经过音点缀
    if (bar >= 4 && bar <= 5 && (p16 === 5 || p16 === 13)) {
      this.tone({ freq: bar === 4 ? 659.25 : 587.33, type: 'sine', dur: 0.16, vol: 0.014, attack: 0.006 }, 'music');
    }
    // 结尾（第 6–7 小节）：左手低八度长音托底（延音感），右手低音区收束
    if (bar >= 6 && p16 === 0) {
      const root = bass[bar];
      this.tone({ freq: root, type: 'sine', dur: 2.4, vol: 0.05, attack: 0.12 }, 'music');
      this.tone({ freq: root * 2, type: 'sine', dur: 2.4, vol: 0.032, attack: 0.12 }, 'music');
    }
    if (bar === 7 && p16 === 12) {
      this.tone({ freq: 440, type: 'sine', dur: 1.2, vol: 0.028, attack: 0.03 }, 'music');
      this.tone({ freq: 880, type: 'triangle', dur: 1.0, vol: 0.007, attack: 0.03 }, 'music');
    }
    // 星尘高音点缀（引子与结尾）
    if ((bar <= 1 || bar === 7) && (p16 === 4 || p16 === 12)) {
      const tw = [880, 987.77, 1174.66];
      this.tone({ freq: tw[(bar + (p16 === 12 ? 1 : 0)) % 3], type: 'sine', dur: 0.7, vol: 0.007, attack: 0.05 }, 'music');
    }
  }
};
