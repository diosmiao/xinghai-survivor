let R = { ctx: null, dpr: 1, pattern: null, decors: [], time: 0, skyKey: '', skyCache: null, lightKey: '', lightSprite: null, tintKey: '', tintSprite: null };

function seeded(n) {
  let x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function softRing(ctx, x, y, r, color, width, alpha) {
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = color;
  ctx.lineWidth = width * 3;
  ctx.globalAlpha = alpha * 0.18;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.stroke();
  ctx.lineWidth = width * 1.6;
  ctx.globalAlpha = alpha * 0.45;
  ctx.stroke();
  ctx.lineWidth = width;
  ctx.globalAlpha = alpha;
  ctx.stroke();
  ctx.globalCompositeOperation = 'source-over';
}

function initRenderer() {
  const canvas = document.getElementById('game');
  R.ctx = canvas.getContext('2d');
  R.pattern = (() => {
    const c = makeCanvas(512, 512);
    const g = c.getContext('2d');
    g.fillStyle = '#0d1120';
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 34; i++) {
      const x = seeded(i) * 512;
      const y = seeded(i + 77) * 512;
      const r = 24 + seeded(i + 3) * 70;
      const hue = i % 3;
      g.fillStyle = hue === 0 ? 'rgba(30,58,138,0.10)' : hue === 1 ? 'rgba(13,148,136,0.07)' : 'rgba(91,33,182,0.08)';
      g.beginPath();
      g.arc(x, y, r, 0, TAU);
      g.fill();
    }
    g.strokeStyle = 'rgba(148,190,255,0.045)';
    g.lineWidth = 1;
    for (let i = 0; i <= 512; i += 64) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
    }
    for (let i = 0; i < 12; i++) {
      const x = seeded(i + 5) * 512;
      const y = seeded(i + 9) * 512;
      g.strokeStyle = 'rgba(140,170,255,0.10)';
      g.lineWidth = 1.4;
      g.beginPath();
      let px = x, py = y;
      const steps = 3 + Math.floor(seeded(i + 2) * 4);
      for (let s = 0; s < steps; s++) {
        const nx = px + (seeded(i + s * 3) - 0.5) * 46;
        const ny = py + (seeded(i + s * 5 + 1) - 0.5) * 46;
        g.lineTo(nx, ny);
        px = nx; py = ny;
      }
      g.stroke();
    }
    return c;
  })();
  R.bgPattern = R.ctx.createPattern(R.pattern, 'repeat');
  R.themePatterns = {};
  R.decors = [
    { x: 0.14, y: 0.2, r: 170, color: '#1e40af' },
    { x: 0.85, y: 0.16, r: 140, color: '#7c3aed' },
    { x: 0.76, y: 0.78, r: 190, color: '#0f766e' },
    { x: 0.2, y: 0.85, r: 150, color: '#9d174d' },
    { x: 0.5, y: 0.48, r: 210, color: '#312e81' }
  ];
  resizeRenderer();
  window.addEventListener('resize', resizeRenderer);
}

function themePattern(theme) {
  if (R.themePatterns[theme]) return R.themePatterns[theme];
  const c = makeCanvas(512, 512);
  const g = c.getContext('2d');
  const base = theme === 'volcano' ? '#120604' : theme === 'ice' ? '#081822' : theme === 'corrupt' ? '#0e0620' : theme === 'sanctum' ? '#160c02' : '#070a16';
  g.fillStyle = base;
  g.fillRect(0, 0, 512, 512);
  const gridCol = theme === 'volcano' ? 'rgba(251,146,60,0.10)' : theme === 'ice' ? 'rgba(125,211,252,0.10)' : theme === 'corrupt' ? 'rgba(168,85,247,0.12)' : theme === 'sanctum' ? 'rgba(253,230,138,0.10)' : 'rgba(55,224,255,0.08)';
  g.strokeStyle = gridCol;
  g.lineWidth = 1;
  for (let x = 0; x <= 512; x += 64) {
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke();
    g.beginPath(); g.moveTo(0, x); g.lineTo(512, x); g.stroke();
  }
  const dotCol = theme === 'volcano' ? '#fb923c' : theme === 'ice' ? '#bae6fd' : theme === 'corrupt' ? '#a855f7' : theme === 'sanctum' ? '#fde68a' : '#37e0ff';
  g.fillStyle = dotCol;
  for (let i = 0; i < 40; i++) {
    const x = seeded(i) * 512;
    const y = seeded(i + 90) * 512;
    g.globalAlpha = 0.08 + seeded(i + 3) * 0.14;
    g.fillRect(x, y, 2, 2);
  }
  g.globalAlpha = 1;
  R.themePatterns[theme] = R.ctx.createPattern(c, 'repeat');
  return R.themePatterns[theme];
}
function resizeRenderer() {
  const canvas = document.getElementById('game');
  const resScale = (G.save && [1, 1.5, 2].includes(G.save.resScale)) ? G.save.resScale : 2;
  R.dpr = (window.DEV && window.DEV.lowQuality) ? 1 : Math.min(resScale, window.devicePixelRatio || 1);
  canvas.width = Math.floor(window.innerWidth * R.dpr);
  canvas.height = Math.floor(window.innerHeight * R.dpr);
  canvas.style.width = window.innerWidth + 'px';
  canvas.style.height = window.innerHeight + 'px';
  R.ctx.setTransform(R.dpr, 0, 0, R.dpr, 0, 0);
  R.zoom = 1;
  R.skyKey = '';
  R.lightKey = '';
  R.tintKey = '';
  if (G) G.viewR = Math.hypot(window.innerWidth / 2 / R.zoom, window.innerHeight / 2 / R.zoom) + 160 / R.zoom;
}

G.render = function () {
  const ctx = R.ctx;
  R.time += 0.016;
  const t = R.time;
  if (!ctx) return;
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  if (G.state === 'menu') {
    renderAmbient(t);
    return;
  }
  renderWorld(t);
};

function renderAmbient(t) {
  const ctx = R.ctx;
  const vw = window.innerWidth, vh = window.innerHeight;
  const dx = Math.sin(t * 0.03) * 16;
  const dy = Math.cos(t * 0.026) * 12;
  ctx.fillStyle = '#05060d';
  ctx.fillRect(0, 0, vw, vh);

  // 主题网格纹理（带极慢漂移）
  ctx.save();
  ctx.translate(dx, dy);
  ctx.translate((Math.sin(t * 0.05) * 60 - 256) % 256, (Math.cos(t * 0.04) * 40 - 256) % 256);
  ctx.fillStyle = themePattern(G.levelTheme || 'night');
  ctx.fillRect(-300, -300, vw + 600, vh + 600);
  ctx.restore();

  // 暗色遮罩（压暗网格，制造纵深）
  ctx.fillStyle = 'rgba(5,7,18,0.66)';
  ctx.fillRect(0, 0, vw, vh);

  ctx.save();
  ctx.translate(dx, dy);

  // 多层星云（加色混合的软光斑）
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const nebs = [
    { x: 0.28, y: 0.30, r: 0.52, c: '#1d4ed8', a: 0.22, sp: 0.05 },
    { x: 0.72, y: 0.26, r: 0.48, c: '#7c3aed', a: 0.20, sp: 0.04 },
    { x: 0.52, y: 0.80, r: 0.56, c: '#0f766e', a: 0.18, sp: 0.06 }
  ];
  for (let i = 0; i < nebs.length; i++) {
    const nb = nebs[i];
    const nx = vw * nb.x + Math.sin(t * nb.sp + i * 2) * 40;
    const ny = vh * nb.y + Math.cos(t * nb.sp * 0.8 + i * 1.7) * 30;
    const nr = Math.max(vw, vh) * nb.r;
    const ng = ctx.createRadialGradient(nx, ny, 0, nx, ny, nr);
    ng.addColorStop(0, hexA(nb.c, nb.a));
    ng.addColorStop(0.35, hexA(nb.c, nb.a * 0.6));
    ng.addColorStop(1, hexA(nb.c, 0));
    ctx.fillStyle = ng;
    ctx.fillRect(nx - nr, ny - nr, nr * 2, nr * 2);
  }
  ctx.restore();

  // 远处细星点（十字星光 + 轻微闪烁）
  for (let i = 0; i < 90; i++) {
    const x = seeded(i + 100) * vw;
    const y = seeded(i + 200) * vh;
    const tw = 0.42 + 0.25 * Math.sin(t * (0.5 + seeded(i) * 1.2) + i * 2.7);
    ctx.globalAlpha = tw;
    const col = i % 4 === 0 ? '#b78bff' : i % 5 === 0 ? '#ffcf5c' : '#dbeafe';
    ctx.strokeStyle = col;
    ctx.fillStyle = col;
    const s = 1 + seeded(i + 50) * 1.4;
    const arm = s * (2 + seeded(i + 80) * 2);
    ctx.lineWidth = Math.max(1, s * 0.55);
    ctx.beginPath();
    ctx.moveTo(x - arm, y); ctx.lineTo(x + arm, y);
    ctx.moveTo(x, y - arm); ctx.lineTo(x, y + arm);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, s * 0.7, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // 中距离漂浮光点
  for (let i = 0; i < 26; i++) {
    const x = (seeded(i) * vw + t * (8 + seeded(i + 4) * 18)) % vw;
    const y = (seeded(i + 2) * vh + Math.sin(t * 0.6 + i * 2.1) * 26) % vh;
    const col = i % 3 === 0 ? '#37e0ff' : i % 3 === 1 ? '#b78bff' : '#ffcf5c';
    const a = 0.42 + 0.32 * Math.sin(t * 1.4 + i);
    ctx.globalAlpha = a;
    ctx.drawImage(glowSprite(col, 64, true), x - 18, y - 18, 36, 36);
    ctx.globalAlpha = 1;
  }

  // 近处大颗星尘（缓慢漂移）
  for (let i = 0; i < 9; i++) {
    const x = (seeded(i + 300) * vw + t * (14 + seeded(i + 8) * 26)) % (vw + 80) - 40;
    const y = (seeded(i + 310) * vh + t * (6 + seeded(i + 9) * 10)) % (vh + 60) - 30;
    const col = i % 3 === 0 ? '#67e8f9' : i % 3 === 1 ? '#c4b5fd' : '#fde68a';
    const a = 0.5 + 0.3 * Math.sin(t * 1.1 + i * 1.9);
    ctx.globalAlpha = a;
    ctx.drawImage(glowSprite(col, 96, true), x - 34, y - 34, 68, 68);
    ctx.globalAlpha = 1;
  }

  const grad = ctx.createRadialGradient(vw / 2, vh * 0.42, 30, vw / 2, vh * 0.42, Math.max(vw, vh) * 0.75);
  grad.addColorStop(0, 'rgba(31,64,128,0.16)');
  grad.addColorStop(1, 'rgba(5,6,15,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, vw, vh);
  ctx.restore();

  drawMenuShip(t);
}

function drawMenuShip(t) {
  const c = document.getElementById('menuShip');
  if (!c || c.offsetParent === null) return;
  const g = c.getContext('2d');
  if (!g) return;
  const W = c.width, H = c.height;
  g.clearRect(0, 0, W, H);
  const ch = CHARACTERS.find(x => x.id === 'char_scout');
  if (!ch) return;
  const col = ch.color;
  const sx = W * 0.68, sy = H / 2;
  const flame = 14 + Math.sin(t * 19) * 4 + Math.sin(t * 43) * 2.5;
  g.save();
  g.globalCompositeOperation = 'lighter';
  const fg = g.createLinearGradient(sx - 17, 0, sx - 17 - flame - 30, 0);
  fg.addColorStop(0, hexA(col, 0.95));
  fg.addColorStop(0.5, hexA('#7dd3fc', 0.5));
  fg.addColorStop(1, 'rgba(103,232,249,0)');
  g.fillStyle = fg;
  g.beginPath();
  g.moveTo(sx - 16, sy - 4.5);
  g.lineTo(sx - 17 - flame - 30, sy);
  g.lineTo(sx - 16, sy + 4.5);
  g.closePath();
  g.fill();
  for (let i = 0; i < 22; i++) {
    const x = sx - 20 - i * 9;
    const fade = Math.max(0, 1 - i / 22);
    const a = fade * (0.5 + 0.5 * Math.sin(t * 9 - i * 0.9));
    const s = Math.max(0.8, 3.2 - i * 0.1);
    g.globalAlpha = a * 0.85;
    g.fillStyle = i % 3 === 0 ? '#e0faff' : col;
    g.beginPath();
    g.arc(x, sy + Math.sin(t * 6 + i * 1.7) * 1.8, s, 0, TAU);
    g.fill();
  }
  g.globalAlpha = 1;
  g.restore();

  g.save();
  g.translate(sx, sy);
  g.scale(1.45, 1.45);
  drawCharFigure(g, ch, t);
  g.restore();
}

function drawSky(t) {
  const ctx = R.ctx;
  const vw = window.innerWidth, vh = window.innerHeight;
  const theme = G.levelTheme || 'night';
  const cam = G.cam || { x: 0, y: 0 };
  const key = theme + '|' + vw + 'x' + vh;
  if (!R.skyCache || R.skyKey !== key) {
    R.skyKey = key;
    if (!R.skyCache || R.skyCache.width !== vw || R.skyCache.height !== vh) R.skyCache = makeCanvas(vw, vh);
    const g = R.skyCache.getContext('2d');
    g.clearRect(0, 0, vw, vh);
    const top = theme === 'volcano' ? '#070309' : theme === 'ice' ? '#04070f' : theme === 'corrupt' ? '#060210' : theme === 'sanctum' ? '#070302' : '#02030a';
    const bot = theme === 'volcano' ? '#2a0a06' : theme === 'ice' ? '#0a2438' : theme === 'corrupt' ? '#1c0a38' : theme === 'sanctum' ? '#2b1506' : '#0c1530';
    const lg = g.createLinearGradient(0, 0, 0, vh);
    lg.addColorStop(0, top);
    lg.addColorStop(1, bot);
    g.fillStyle = lg;
    g.fillRect(0, 0, vw, vh);
    const neb = theme === 'volcano' ? ['#f97316', '#7c2d12'] : theme === 'ice' ? ['#38bdf8', '#0e7490'] : theme === 'corrupt' ? ['#a855f7', '#4ade80'] : theme === 'sanctum' ? ['#fde68a', '#d97706'] : ['#37e0ff', '#7c3aed'];
    for (let i = 0; i < 3; i++) {
      const nx = vw * (0.22 + seeded(i + 7) * 0.56);
      const ny = vh * (0.15 + seeded(i + 19) * 0.5);
      const nr = Math.max(vw, vh) * (0.2 + seeded(i + 3) * 0.18);
      const ng = g.createRadialGradient(nx, ny, 10, nx, ny, nr);
      ng.addColorStop(0, hexA(neb[i % 2], 0.18));
      ng.addColorStop(1, hexA(neb[i % 2], 0));
      g.fillStyle = ng;
      g.fillRect(nx - nr, ny - nr, nr * 2, nr * 2);
    }
    const px = vw * 0.78, py = vh * 0.18;
    const pr = theme === 'sanctum' ? 74 : 56;
    const pcol = theme === 'volcano' ? '#fb923c' : theme === 'ice' ? '#7dd3fc' : theme === 'corrupt' ? '#a855f7' : theme === 'sanctum' ? '#fde68a' : '#c7d2fe';
    g.globalAlpha = 0.9;
    g.drawImage(glowSprite(pcol, 128), px - pr - 24, py - pr - 24, pr * 2 + 48, pr * 2 + 48);
    g.globalAlpha = 1;
    const pg = g.createRadialGradient(px - pr * 0.35, py - pr * 0.35, pr * 0.15, px, py, pr);
    pg.addColorStop(0, '#ffffff');
    pg.addColorStop(0.35, pcol);
    pg.addColorStop(1, theme === 'volcano' ? '#7c2d12' : theme === 'ice' ? '#0e7490' : theme === 'corrupt' ? '#3b0764' : theme === 'sanctum' ? '#92400e' : '#1e3a8a');
    g.fillStyle = pg;
    g.beginPath();
    g.arc(px, py, pr, 0, TAU);
    g.fill();
    if (theme === 'night') {
      g.strokeStyle = 'rgba(199,210,254,0.4)';
      g.lineWidth = 5;
      g.beginPath();
      g.ellipse(px, py, pr * 1.7, pr * 0.55, -0.35, 0, TAU);
      g.stroke();
    }
  }
  ctx.drawImage(R.skyCache, 0, 0, vw, vh);
  for (let i = 0; i < 110; i++) {
    const x = (seeded(i) * vw + cam.x * 0.02) % vw;
    const y = seeded(i + 31) * vh;
    ctx.globalAlpha = 0.2 + 0.5 * Math.sin(t * (0.6 + seeded(i) * 1.4) + i * 2.3);
    ctx.fillStyle = i % 4 === 0 ? '#b78bff' : i % 5 === 0 ? '#ffcf5c' : '#e0f0ff';
    const s = 1 + seeded(i + 5) * 1.8;
    ctx.fillRect(x, y, s, s);
  }
  ctx.globalAlpha = 1;
  const pcol = theme === 'volcano' ? '#fb923c' : theme === 'ice' ? '#7dd3fc' : theme === 'corrupt' ? '#a855f7' : theme === 'sanctum' ? '#fde68a' : '#c7d2fe';
  ctx.fillStyle = 'rgba(8,11,24,0.92)';
  const off = (cam.x * 0.08) % 1100;
  for (let i = -1; i < 4; i++) {
    const bx = i * 1100 + off - 200;
    ctx.beginPath();
    ctx.moveTo(bx, vh);
    ctx.lineTo(bx + 90, vh * 0.58);
    ctx.lineTo(bx + 190, vh * 0.58);
    ctx.lineTo(bx + 260, vh);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = hexA(pcol, 0.3);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx + 90, vh * 0.58);
    ctx.lineTo(bx + 190, vh * 0.58);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(bx + 136, vh * 0.55, 3, 3);
  }
}
function renderWorld(t) {
  const ctx = R.ctx;
  const vw = window.innerWidth, vh = window.innerHeight;
  const cam = G.cam;
  ctx.fillStyle = '#04050b';
  ctx.fillRect(0, 0, vw, vh);
  drawSky(t);
  ctx.save();
  ctx.translate(vw / 2 - cam.x + cam.sx, vh / 2 - cam.y + cam.sy);
  const z = R.zoom || 1;
  if (z !== 1) ctx.scale(z, z);
  const x0 = cam.x - vw / 2 / z - 30, y0 = cam.y - vh / 2 / z - 30;
  const x1 = cam.x + vw / 2 / z + 30, y1 = cam.y + vh / 2 / z + 30;
  ctx.fillStyle = themePattern(G.levelTheme || 'night');
  ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  const tint = G.levelTheme === 'volcano' ? 'rgba(150,50,10,0.20)'
    : G.levelTheme === 'ice' ? 'rgba(60,130,180,0.16)'
      : G.levelTheme === 'corrupt' ? 'rgba(100,30,140,0.18)'
        : G.levelTheme === 'sanctum' ? 'rgba(180,140,60,0.12)'
          : 'rgba(20,30,70,0.10)';
  ctx.fillStyle = tint;
  ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  drawThemeGround(t, x0, y0, x1, y1);
  drawObstacles(t);
  drawEffectsGround(t);
  drawPickups(t);
  drawTurrets(t);
  drawDoves(t);
  drawFeathers(t);
  drawEnemies(t);
  drawPlayer(t);
  drawOrbitals(t);
  drawProjectiles(t);
  drawEnemyBeams(t);
  drawBeam(t);
  drawEffectsAir(t);
  drawParticles(t);
  drawFloats(t);
  ctx.restore();
  drawLight();
  if (G.flash > 0) {
    ctx.fillStyle = hexA(G.flashColor, G.flash * 0.32);
    ctx.fillRect(0, 0, vw, vh);
  }
  drawCompass(t);
}

function drawThemeGround(t, x0, y0, x1, y1) {
  const ctx = R.ctx;
  const theme = G.levelTheme || 'night';
  const sector = 1600;
  const roadColor = theme === 'volcano' ? '#fb923c' : theme === 'ice' ? '#38bdf8' : theme === 'corrupt' ? '#a855f7' : theme === 'sanctum' ? '#f59e0b' : '#37e0ff';
  ctx.save();
  ctx.globalAlpha = 0.1;
  ctx.strokeStyle = roadColor;
  ctx.lineWidth = 3;
  for (let sx = Math.floor(x0 / sector); sx * sector <= x1; sx++) {
    const x = sx * sector;
    ctx.beginPath();
    ctx.moveTo(x, y0);
    ctx.lineTo(x, y1);
    ctx.stroke();
  }
  for (let sy = Math.floor(y0 / sector); sy * sector <= y1; sy++) {
    const y = sy * sector;
    ctx.beginPath();
    ctx.moveTo(x0, y);
    ctx.lineTo(x1, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 0.22;
  ctx.lineWidth = 1.5;
  for (let sx = Math.floor(x0 / sector); sx * sector <= x1; sx++) {
    for (let sy = Math.floor(y0 / sector); sy * sector <= y1; sy++) {
      ctx.strokeRect(sx * sector + 4, sy * sector + 4, sector - 8, sector - 8);
    }
  }
  ctx.globalAlpha = 1;
  const cell = 340;
  const c0x = Math.floor(x0 / cell) - 1;
  const c1x = Math.ceil(x1 / cell) + 1;
  const c0y = Math.floor(y0 / cell) - 1;
  const c1y = Math.ceil(y1 / cell) + 1;
  const patchColor = theme === 'volcano' ? '#ea580c' : theme === 'ice' ? '#0e7490' : theme === 'corrupt' ? '#7e22ce' : theme === 'sanctum' ? '#b45309' : '#1e3a8a';
  for (let cx = c0x; cx <= c1x; cx++) {
    for (let cy = c0y; cy <= c1y; cy++) {
      const h = seeded(cx * 29 + cy * 37);
      if (h > 0.72) continue;
      const px = cx * cell + seeded(cx * 3 + cy * 7) * cell;
      const py = cy * cell + seeded(cx * 11 + cy * 5) * cell;
      ctx.globalAlpha = 0.06 + h * 0.07;
      ctx.fillStyle = patchColor;
      ctx.beginPath();
      ctx.arc(px, py, 150 + h * 180, 0, TAU);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  for (let cx = c0x; cx <= c1x; cx++) {
    for (let cy = c0y; cy <= c1y; cy++) {
      const x = cx * cell + seeded(cx * 3 + cy * 7) * cell;
      const y = cy * cell + seeded(cx * 11 + cy * 5) * cell;
      const h = seeded(cx * 17 + cy * 19);
      ctx.strokeStyle = hexA(roadColor, 0.1 + h * 0.12);
      ctx.lineWidth = 1.5;
      if (h < 0.2) {
        ctx.beginPath();
        ctx.moveTo(x - 26, y + 16);
        ctx.lineTo(x, y - 20);
        ctx.lineTo(x + 30, y + 14);
        ctx.closePath();
        ctx.stroke();
      } else if (h < 0.4) {
        ctx.beginPath();
        ctx.arc(x, y, 16 + h * 18, 0, TAU);
        ctx.stroke();
      } else if (h < 0.55) {
        ctx.beginPath();
        ctx.moveTo(x - 20, y - 14);
        ctx.lineTo(x + 20, y - 14);
        ctx.lineTo(x + 20, y + 14);
        ctx.lineTo(x - 20, y + 14);
        ctx.closePath();
        ctx.stroke();
      } else if (h < 0.68) {
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = t * 0.2 + k * Math.PI / 3;
          const rr = 18 + Math.sin(t * 0.8 + k * 2) * 3;
          const gx = x + Math.cos(a) * rr;
          const gy = y + Math.sin(a) * rr;
          if (k === 0) ctx.moveTo(gx, gy); else ctx.lineTo(gx, gy);
        }
        ctx.closePath();
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}
function drawDecor(t) {
  if (DEV && DEV.lowQuality) return;
  const ctx = R.ctx;
  const cam = G.cam;
  const vw = window.innerWidth, vh = window.innerHeight;
  const cell = 300;
  const c0x = Math.floor((cam.x - vw / 2 / (R.zoom || 1)) / cell) - 1;
  const c1x = Math.ceil((cam.x + vw / 2 / (R.zoom || 1)) / cell) + 1;
  const c0y = Math.floor((cam.y - vh / 2 / (R.zoom || 1)) / cell) - 1;
  const c1y = Math.ceil((cam.y + vh / 2 / (R.zoom || 1)) / cell) + 1;
  const theme = G.levelTheme || 'night';
  const palette = theme === 'volcano' ? ['#fb923c', '#7c2d12', '#fde68a', '#ea580c']
    : theme === 'ice' ? ['#7dd3fc', '#e0faff', '#38bdf8', '#bae6fd']
      : theme === 'corrupt' ? ['#a855f7', '#7c3aed', '#4ade80', '#c084fc']
        : theme === 'sanctum' ? ['#fde68a', '#d4af37', '#fff7d6', '#f59e0b']
          : ['#1e40af', '#7c3aed', '#0f766e', '#9d174d', '#312e81'];
  for (let cx = c0x; cx <= c1x; cx++) {
    for (let cy = c0y; cy <= c1y; cy++) {
      const h = Math.sin(cx * 127.1 + cy * 311.7) * 43758.5453;
      const hh = h - Math.floor(h);
      if (hh > 0.18) continue;
      const fx = Math.sin(cx * 3.7 + cy * 9.1) * 43758.5453;
      const ox = fx - Math.floor(fx);
      const fy = Math.sin(cx * 11.3 + cy * 5.7) * 43758.5453;
      const oy = fy - Math.floor(fy);
      const fz = Math.sin(cx * 17.9 + cy * 23.3) * 43758.5453;
      const rr = 80 + (fz - Math.floor(fz)) * 90;
      const color = palette[Math.floor(Math.abs(hh * 7919)) % palette.length];
      const x = cx * cell + ox * cell;
      const y = cy * cell + oy * cell;
      const pulse = 1 + Math.sin(t * 0.8 + cx * 2.1 + cy * 1.7) * 0.06;
      ctx.globalAlpha = 0.28;
      ctx.drawImage(glowSprite(color, 128), x - rr, y - rr, rr * 2, rr * 2);
      ctx.globalAlpha = 0.22;
      ctx.strokeStyle = hexA(color, 0.55);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y, rr * pulse, 0, TAU);
      ctx.stroke();
      ctx.globalAlpha = 0.3;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = t * 0.25 + i * TAU / 6;
        const r2 = rr * 0.45 + Math.sin(t * 1.1 + i * 2.4) * 10;
        const px = x + Math.cos(a) * r2;
        const py = y + Math.sin(a) * r2;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.strokeStyle = hexA(color, 0.4);
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }
}

function drawBorder() {
  const ctx = R.ctx;
  ctx.strokeStyle = 'rgba(120,160,255,0.35)';
  ctx.lineWidth = 14;
  ctx.shadowColor = 'rgba(80,120,255,0.6)';
  ctx.shadowBlur = 26;
  ctx.strokeRect(7, 7, ARENA.w - 14, ARENA.h - 14);
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(190,220,255,0.5)';
  ctx.lineWidth = 2;
  ctx.strokeRect(7, 7, ARENA.w - 14, ARENA.h - 14);
  const glow = glowSprite('#7aa2ff', 64);
  for (let x = 80; x < ARENA.w; x += 260) {
    for (const y of [40, ARENA.h - 40]) {
      ctx.drawImage(glow, x - 20, y - 20, 40, 40);
    }
  }
  for (let y = 80; y < ARENA.h; y += 260) {
    for (const x of [40, ARENA.w - 40]) {
      ctx.drawImage(glow, x - 20, y - 20, 40, 40);
    }
  }
  drawThemeDecor(t);
}

function drawThemeDecor(t) {
  const ctx = R.ctx;
  const cam = G.cam;
  const vw = window.innerWidth, vh = window.innerHeight;
  const cell = 360;
  const theme = G.levelTheme || 'night';
  const c0x = Math.floor((cam.x - vw / 2 / (R.zoom || 1)) / cell) - 1;
  const c1x = Math.ceil((cam.x + vw / 2 / (R.zoom || 1)) / cell) + 1;
  const c0y = Math.floor((cam.y - vh / 2 / (R.zoom || 1)) / cell) - 1;
  const c1y = Math.ceil((cam.y + vh / 2 / (R.zoom || 1)) / cell) + 1;
  for (let cx = c0x; cx <= c1x; cx++) {
    for (let cy = c0y; cy <= c1y; cy++) {
      const x = cx * cell + seeded(cx * 3 + cy * 7) * cell;
      const y = cy * cell + seeded(cx * 11 + cy * 5) * cell;
      const h = seeded(cx * 17 + cy * 19);
      if (theme === 'volcano' && h < 0.7) {
        ctx.strokeStyle = `rgba(251,146,60,${0.2 + h * 0.25})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x - 34, y + 22);
        ctx.lineTo(x, y - 26);
        ctx.lineTo(x + 36, y + 20);
        ctx.closePath();
        ctx.stroke();
        ctx.globalAlpha = 0.4;
        ctx.drawImage(glowSprite('#f97316', 48), x - 12, y - 12, 24, 24);
        ctx.globalAlpha = 1;
      } else if (theme === 'ice' && h < 0.8) {
        ctx.strokeStyle = `rgba(186,230,253,${0.22 + h * 0.28})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, y - 26);
        ctx.lineTo(x + 10, y + 8);
        ctx.lineTo(x - 10, y + 8);
        ctx.closePath();
        ctx.stroke();
      } else if (theme === 'corrupt' && h < 0.7) {
        ctx.strokeStyle = `rgba(168,85,247,${0.2 + h * 0.25})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, 14 + h * 16, t * 0.5, t * 0.5 + 1.8);
        ctx.stroke();
      } else if (theme === 'sanctum' && h < 0.75) {
        ctx.strokeStyle = `rgba(253,230,138,${0.2 + h * 0.25})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x - 22, y - 14);
        ctx.lineTo(x, y + 18);
        ctx.lineTo(x + 22, y - 14);
        ctx.closePath();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x, y - 18);
        ctx.lineTo(x, y + 14);
        ctx.stroke();
      }
    }
  }
}
function drawObstacles(t) {
  const ctx = R.ctx;
  const cam = G.cam;
  const vw = window.innerWidth, vh = window.innerHeight;
  for (const ob of G.obstacles) {
    const hr = ob.r || Math.max(ob.w, ob.h) / 2;
    if (Math.abs(ob.x - cam.x) > vw / 2 / (R.zoom || 1) + hr + 90 || Math.abs(ob.y - cam.y) > vh / 2 / (R.zoom || 1) + hr + 90) continue;
    ctx.save();
    ctx.translate(ob.x, ob.y);
    const th = ob.theme || G.levelTheme || 'night';
    const ac = th === 'volcano' ? '#fb923c' : th === 'ice' ? '#7dd3fc' : th === 'corrupt' ? '#a855f7' : th === 'sanctum' ? '#fde68a' : '#37e0ff';
    const dark = th === 'volcano' ? '#1c0a05' : th === 'ice' ? '#0a1c2e' : th === 'corrupt' ? '#150a2b' : th === 'sanctum' ? '#241305' : '#0b1020';
    if (ob.hazard) {
      if (ob.w && ob.h) {
        const hw = ob.w / 2, hh = ob.h / 2;
        ctx.globalAlpha = 0.4;
        ctx.drawImage(glowSprite(ob.lava ? '#f97316' : '#a855f7', 96), -hw - 30, -hh - 30, ob.w + 60, ob.h + 60);
        ctx.globalAlpha = 1;
        // 不规则池体：沿椭圆取 12 个点，边缘由哈希扰动并随时间轻微波动
        ctx.fillStyle = dark;
        ctx.beginPath();
        const seedBase = Math.floor(Math.abs(ob.x) * 0.37) + Math.floor(Math.abs(ob.y) * 0.53);
        for (let k = 0; k <= 12; k++) {
          const a = k / 12 * TAU;
          const rx = hw * (0.68 + ((seedBase + k * 7) % 10) / 10 * 0.3 + Math.sin(a * 3.5 + seedBase) * 0.05 + Math.sin(t * 0.35 + k * 1.7) * 0.02);
          const ry = hh * (0.68 + ((seedBase + k * 13) % 10) / 10 * 0.3 + Math.sin(a * 4 + seedBase * 2) * 0.08 + Math.cos(t * 0.3 + k * 1.3) * 0.02);
          const px = Math.cos(a) * rx;
          const py = Math.sin(a) * ry;
          if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = hexA(ac, 0.55);
        ctx.lineWidth = 2;
        ctx.stroke();
        // 内圈亮色能量斑块
        const core = ob.lava ? '#fde68a' : '#4ade80';
        ctx.fillStyle = core;
        for (let k = 0; k < 8; k++) {
          const a = t * 0.5 + k * 0.85;
          const rr = Math.min(hw, hh) * (0.2 + (k % 3) * 0.16);
          const bx = Math.cos(a) * rr;
          const by = Math.sin(a) * rr;
          ctx.beginPath();
          ctx.arc(bx, by, 2.5 + Math.sin(t * 7 + k) * 1, 0, TAU);
          ctx.fill();
        }
      } else {
        ctx.globalAlpha = 0.5;
        ctx.drawImage(glowSprite(ac, 96), -ob.r * 2.2, -ob.r * 2.2, ob.r * 4.4, ob.r * 4.4);
        ctx.globalAlpha = 1;
        ctx.fillStyle = dark;
        ctx.beginPath();
        ctx.arc(0, 0, ob.r, 0, TAU);
        ctx.fill();
        ctx.fillStyle = hexA(ac, 0.85);
        ctx.beginPath();
        ctx.arc(0, 0, ob.r * (0.3 + Math.sin(t * 2 + ob.x) * 0.05), 0, TAU);
        ctx.fill();
        ctx.strokeStyle = hexA(ac, 0.5);
        ctx.lineWidth = 2;
        for (let k = 0; k < 4; k++) {
          const a = t * 1.2 + k * Math.PI / 2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * ob.r * 0.4, Math.sin(a) * ob.r * 0.4);
          ctx.lineTo(Math.cos(a) * ob.r * 1.2, Math.sin(a) * ob.r * 1.2);
          ctx.stroke();
        }
      }
      ctx.restore();
      continue;
    }
    if (ob.w && ob.h) {
      const hw = ob.w / 2, hh = ob.h / 2;
      if (ob.type === 'weapon_laser') {
        ctx.globalAlpha = 0.5;
        ctx.drawImage(glowSprite('#fde68a', 96), -hw - 22, -hh - 22, ob.w + 44, ob.h + 44);
        ctx.globalAlpha = 1;
        const grad = ctx.createLinearGradient(0, -hh, 0, hh);
        grad.addColorStop(0, 'rgba(255,247,214,0.9)');
        grad.addColorStop(0.5, 'rgba(253,230,138,0.4)');
        grad.addColorStop(1, 'rgba(255,247,214,0.9)');
        ctx.fillStyle = grad;
        ctx.fillRect(-hw, -hh, ob.w, ob.h);
        ctx.fillStyle = '#fff7d6';
        ctx.fillRect(-hw * 0.25, -hh, hw * 0.5, ob.h);
        ctx.restore();
        continue;
      }
      ctx.fillStyle = dark;
      ctx.fillRect(-hw, -hh, ob.w, ob.h);
      ctx.strokeStyle = hexA(ac, 0.65);
      ctx.lineWidth = 2;
      ctx.strokeRect(-hw, -hh, ob.w, ob.h);
      ctx.strokeStyle = hexA(ac, 0.3);
      ctx.lineWidth = 1;
      for (let k = 0; k < 3; k++) {
        const ix = -hw + 22 + k * (ob.w - 44) / 2;
        ctx.beginPath();
        ctx.moveTo(ix, -hh);
        ctx.lineTo(ix, hh);
        ctx.stroke();
      }
      ctx.fillStyle = hexA(ac, 0.5);
      ctx.beginPath();
      ctx.arc(0, 0, Math.min(hw, hh) * 0.18, 0, TAU);
      ctx.fill();
      ctx.restore();
      continue;
    }
    if (ob.landmark) {
      ctx.globalAlpha = 0.5;
      ctx.drawImage(glowSprite(ac, 128), -ob.r * 2.4, -ob.r * 2.4, ob.r * 4.8, ob.r * 4.8);
      ctx.globalAlpha = 1;
      ctx.fillStyle = dark;
      ctx.beginPath();
      ctx.moveTo(-ob.r * 0.7, ob.r * 0.8);
      ctx.lineTo(-ob.r * 0.5, -ob.r * 0.6);
      ctx.lineTo(0, -ob.r);
      ctx.lineTo(ob.r * 0.5, -ob.r * 0.6);
      ctx.lineTo(ob.r * 0.7, ob.r * 0.8);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = hexA(ac, 0.7);
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, -ob.r * 0.15, ob.r * 0.14 + Math.sin(t * 3) * 0.04, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = hexA(ac, 0.5);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -ob.r * 1.25);
      ctx.lineTo(0, ob.r * 1.25);
      ctx.moveTo(-ob.r * 1.25, 0);
      ctx.lineTo(ob.r * 1.25, 0);
      ctx.stroke();
      ctx.restore();
      continue;
    }
    if (ob.type === 'grave') {
      // 墓碑 → 陨石贴图（按尺寸选大/中/小）
      const obName = pickMeteor(ob.x * 0.37 + ob.y * 0.53, ob.r);
      const obSpr = typeof Image !== 'undefined' ? getShipSprite(obName) : null;
      if (obSpr && obSpr.complete && obSpr.naturalWidth > 0) {
        const w = ob.r * 2.3, h = w * obSpr.naturalHeight / obSpr.naturalWidth;
        ctx.rotate(t * 0.08 + ob.x * 0.015);
        ctx.drawImage(obSpr, -w / 2, -h / 2, w, h);
        ctx.restore();
        continue;
      }
      ctx.fillStyle = dark;
      ctx.beginPath();
      ctx.moveTo(-ob.r, ob.r * 0.5);
      ctx.lineTo(-ob.r * 0.3, -ob.r * 0.7);
      ctx.lineTo(ob.r * 0.4, -ob.r * 0.3);
      ctx.lineTo(ob.r * 0.8, ob.r * 0.6);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = hexA(ac, 0.55);
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.strokeStyle = hexA(ac, 0.3);
      ctx.beginPath();
      ctx.moveTo(-ob.r * 0.35, -ob.r * 0.55);
      ctx.lineTo(ob.r * 0.55, -ob.r * 0.12);
      ctx.stroke();
      ctx.restore();
      continue;
    }
    if (ob.type === 'tree') {
      // 枯树 → 陨石贴图（按尺寸选大/中/小）
      const obName = pickMeteor(ob.x * 0.37 + ob.y * 0.53, ob.r);
      const obSpr = typeof Image !== 'undefined' ? getShipSprite(obName) : null;
      if (obSpr && obSpr.complete && obSpr.naturalWidth > 0) {
        const w = ob.r * 2.3, h = w * obSpr.naturalHeight / obSpr.naturalWidth;
        ctx.rotate(t * 0.08 + ob.x * 0.015);
        ctx.drawImage(obSpr, -w / 2, -h / 2, w, h);
        ctx.restore();
        continue;
      }
      ctx.rotate(t * 0.08 + ob.x * 0.01);
      ctx.fillStyle = dark;
      ctx.beginPath();
      for (let k = 0; k < 7; k++) {
        const a = k * TAU / 7;
        const rr = ob.r * (0.72 + seeded(ob.x + k) * 0.3);
        if (k === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
        else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = hexA(ac, 0.4);
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
      continue;
    }
    if (ob.type === 'tentacle') {
      ctx.fillStyle = dark;
      ctx.beginPath();
      ctx.arc(0, 0, ob.r, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = hexA(ac, 0.7);
      ctx.lineWidth = 2;
      for (let k = 0; k < 5; k++) {
        const a = t * 1.3 + k * 1.25;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * ob.r * 0.4, Math.sin(a) * ob.r * 0.4);
        ctx.quadraticCurveTo(Math.cos(a + 0.45) * ob.r * 1.3, Math.sin(a + 0.45) * ob.r * 1.3, Math.cos(a) * ob.r * 1.15, Math.sin(a) * ob.r * 1.15);
        ctx.stroke();
      }
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, ob.r * 0.16 + Math.sin(t * 4) * 0.04, 0, TAU);
      ctx.fill();
      ctx.restore();
      continue;
    }
    if (ob.type === 'altar') {
      ctx.fillStyle = dark;
      ctx.beginPath();
      ctx.arc(0, 0, ob.r, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = hexA(ac, 0.7);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, ob.r, 0, TAU);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, ob.r * 0.22 + Math.sin(t * 3) * 0.05, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = hexA(ac, 0.6);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -ob.r * 1.2);
      ctx.lineTo(0, ob.r * 1.2);
      ctx.moveTo(-ob.r * 1.2, 0);
      ctx.lineTo(ob.r * 1.2, 0);
      ctx.stroke();
      ctx.restore();
      continue;
    }
    // 普通岩石障碍：Kenney 随机大陨石（未加载时回退六边形岩石）
    const rkName = pickMeteor(ob.x * 0.37 + ob.y * 0.53, ob.r);
    const rkSpr = typeof Image !== 'undefined' ? getShipSprite(rkName) : null;
    if (rkSpr && rkSpr.complete && rkSpr.naturalWidth > 0) {
      const w = ob.r * 2.3, h = w * rkSpr.naturalHeight / rkSpr.naturalWidth;
      ctx.rotate(t * 0.08 + ob.x * 0.015);
      ctx.drawImage(rkSpr, -w / 2, -h / 2, w, h);
      ctx.restore();
      continue;
    }
    ctx.rotate(t * 0.1 + ob.x * 0.02);
    ctx.fillStyle = dark;
    ctx.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = k * TAU / 6;
      const rr = ob.r * (0.75 + seeded(ob.x + ob.y + k) * 0.28);
      if (k === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
      else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = hexA(ac, 0.45);
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = hexA(ac, 0.8);
    ctx.beginPath();
    ctx.arc(ob.r * 0.2, -ob.r * 0.2, 2, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
}
function drawAmbientMotes(t) {
  if (DEV && DEV.lowQuality) return;
  const ctx = R.ctx;
  const cam = G.cam;
  const vw = window.innerWidth, vh = window.innerHeight;
  const cell = 420;
  const theme = G.levelTheme || 'night';
  const colors = theme === 'volcano' ? ['#fb923c', '#fde68a'] : theme === 'ice' ? ['#bae6fd', '#e0faff'] : theme === 'corrupt' ? ['#a855f7', '#4ade80'] : theme === 'sanctum' ? ['#fde68a', '#fff7d6'] : ['#37e0ff', '#b78bff'];
  const c0x = Math.floor((cam.x - vw / 2 / (R.zoom || 1)) / cell) - 1;
  const c1x = Math.ceil((cam.x + vw / 2 / (R.zoom || 1)) / cell) + 1;
  const c0y = Math.floor((cam.y - vh / 2 / (R.zoom || 1)) / cell) - 1;
  const c1y = Math.ceil((cam.y + vh / 2 / (R.zoom || 1)) / cell) + 1;
  for (let cx = c0x; cx <= c1x; cx++) {
    for (let cy = c0y; cy <= c1y; cy++) {
      const h = Math.sin(cx * 73.1 + cy * 47.7) * 43758.5453;
      const hh = h - Math.floor(h);
      if (hh > 0.4) continue;
      const fx = Math.sin(cx * 19.7 + cy * 83.3) * 43758.5453;
      const ox = fx - Math.floor(fx);
      const fy = Math.sin(cx * 61.9 + cy * 31.7) * 43758.5453;
      const oy = fy - Math.floor(fy);
      const x = cx * cell + ox * cell;
      const y = cy * cell + oy * cell;
      const yy = y + Math.sin(t * 0.7 + cx * 2.7 + cy * 1.3) * 34;
      ctx.globalAlpha = 0.16 + 0.12 * Math.sin(t * 1.3 + cx * 3.1 + cy * 2.9);
      const ci = (((cx + cy) % 2) + 2) % 2;
      ctx.drawImage(glowSprite(colors[ci], 64), x - 14, yy - 14, 28, 28);
    }
  }
  ctx.globalAlpha = 1;
}

function drawEffectsGround(t) {
  const ctx = R.ctx;
  for (const ef of G.effects) {
    if (Math.abs(ef.x - G.cam.x) > window.innerWidth / 2 / (R.zoom || 1) + 420 || Math.abs(ef.y - G.cam.y) > window.innerHeight / 2 / (R.zoom || 1) + 420) continue;
    if (ef.type === 'meteorRock') {
      const fade = Math.min(1, ef.t / 1.2);
      const ac = G.levelTheme === 'volcano' ? '#fb923c' : G.levelTheme === 'ice' ? '#7dd3fc' : G.levelTheme === 'corrupt' ? '#a855f7' : G.levelTheme === 'sanctum' ? '#fde68a' : '#37e0ff';
      ctx.globalAlpha = fade * 0.95;
      // 落地陨石：Kenney 随机大陨石（未加载时回退六边形岩石）
      const rkName = METEOR_BIG[Math.floor(seeded(ef.rseed) * METEOR_BIG.length) % METEOR_BIG.length];
      const rkSpr = typeof Image !== 'undefined' ? getShipSprite(rkName) : null;
      if (rkSpr && rkSpr.complete && rkSpr.naturalWidth > 0) {
        const w = ef.r * 2.2, h = w * rkSpr.naturalHeight / rkSpr.naturalWidth;
        ctx.save();
        ctx.translate(ef.x, ef.y);
        ctx.rotate(t * 0.12 + ef.x * 0.02);
        ctx.drawImage(rkSpr, -w / 2, -h / 2, w, h);
        ctx.restore();
      } else {
        ctx.save();
        ctx.translate(ef.x, ef.y);
        ctx.rotate(t * 0.12 + ef.x * 0.02);
        ctx.fillStyle = '#0b1020';
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = k * TAU / 6;
          const rk = ef.r * (0.75 + seeded(ef.rseed + k) * 0.28);
          if (k === 0) ctx.moveTo(Math.cos(a) * rk, Math.sin(a) * rk);
          else ctx.lineTo(Math.cos(a) * rk, Math.sin(a) * rk);
        }
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = hexA(ac, 0.45);
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = hexA(ac, 0.8);
        ctx.beginPath();
        ctx.arc(ef.r * 0.2, -ef.r * 0.2, 2.5, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      continue;
    }
    if (ef.type === 'warn') {
      const prog = 1 - ef.t / ef.max;
      if (ef.kind === 'crystal') {
        const pulse = 0.85 + prog * 0.2;
        ctx.globalAlpha = 0.45 + prog * 0.35;
        ctx.drawImage(glowSprite('#bff6ff', 128), ef.x - ef.r * pulse, ef.y - ef.r * pulse, ef.r * 2 * pulse, ef.r * 2 * pulse);
        ctx.strokeStyle = `rgba(191,246,255,${0.5 + prog * 0.4})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = t * 2 + k * Math.PI / 3;
          const r0 = ef.r * 0.35;
          const r1 = ef.r * (0.75 + 0.15 * Math.sin(t * 7 + k));
          ctx.moveTo(ef.x + Math.cos(a) * r0, ef.y + Math.sin(a) * r0);
          ctx.lineTo(ef.x + Math.cos(a) * r1, ef.y + Math.sin(a) * r1);
        }
        ctx.stroke();
        ctx.fillStyle = hexA('#e0faff', 0.6 + prog * 0.3);
        ctx.beginPath();
        ctx.moveTo(ef.x, ef.y - ef.r * 0.55);
        ctx.lineTo(ef.x + ef.r * 0.22, ef.y);
        ctx.lineTo(ef.x, ef.y + ef.r * 0.5);
        ctx.lineTo(ef.x - ef.r * 0.22, ef.y);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1;
      } else {
        const warnCol = ef.kind === 'meteor' ? '#ff4d6d' : '#fcd34d';
        const warnA = ef.kind === 'meteor' ? '255,77,109' : '252,211,77';
        ctx.strokeStyle = `rgba(${warnA},${0.35 + prog * 0.45})`;
        ctx.lineWidth = 3;
        ctx.setLineDash([12, 8]);
        ctx.lineDashOffset = -t * 60;
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, ef.r * (0.85 + prog * 0.15), 0, TAU);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 0.5 + prog * 0.3;
        ctx.drawImage(glowSprite(warnCol, 128), ef.x - ef.r, ef.y - ef.r, ef.r * 2, ef.r * 2);
        ctx.strokeStyle = `rgba(${warnA},${0.3 + prog * 0.4})`;
        ctx.lineWidth = 2;
        for (let k = 0; k < 8; k++) {
          const ra = t * 1.6 + k * Math.PI / 4;
          const r0 = ef.r * 0.55, r1 = ef.r * (0.92 + 0.08 * Math.sin(t * 8 + k));
          ctx.beginPath();
          ctx.moveTo(ef.x + Math.cos(ra) * r0, ef.y + Math.sin(ra) * r0);
          ctx.lineTo(ef.x + Math.cos(ra) * r1, ef.y + Math.sin(ra) * r1);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
    } else if (ef.type === 'field') {
      const prog = 1 - ef.t / ef.max;
      if (ef.kind === 'cold') {
        ctx.globalAlpha = 0.24 + prog * 0.1;
        ctx.fillStyle = '#a5f3fc';
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, ef.r, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = `rgba(165,243,252,${0.3 + prog * 0.4})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, ef.r * (0.9 + Math.sin(t * 3) * 0.05), 0, TAU);
        ctx.stroke();
      } else if (ef.kind === 'nest') {
        const pulse = 0.78 + 0.22 * Math.sin(t * 5);
        ctx.globalAlpha = 0.5 + prog * 0.15;
        ctx.fillStyle = '#7f1d1d';
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, ef.r, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = `rgba(244,63,94,${0.45 + prog * 0.3})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, ef.r * pulse, 0, TAU);
        ctx.stroke();
        ctx.strokeStyle = `rgba(251,113,133,${0.35 + prog * 0.2})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const a = t * 1.5 + k * Math.PI / 4;
          ctx.moveTo(ef.x + Math.cos(a) * ef.r * 0.25, ef.y + Math.sin(a) * ef.r * 0.25);
          ctx.lineTo(ef.x + Math.cos(a) * ef.r * 0.9, ef.y + Math.sin(a) * ef.r * 0.9);
        }
        ctx.stroke();
        ctx.fillStyle = '#fb7185';
        for (let k = 0; k < 5; k++) {
          const a = t * 2.2 + k * 1.35;
          const rr = ef.r * (0.2 + 0.6 * (k / 5));
          ctx.beginPath();
          ctx.arc(ef.x + Math.cos(a) * rr, ef.y + Math.sin(a) * rr, 3 + Math.sin(t * 7 + k) * 1.5, 0, TAU);
          ctx.fill();
        }
      } else if (ef.kind === 'weapon_tox') {
        const heavyFx = G.enemies.length > 500 || G.effects.length > 90;
        ctx.globalAlpha = 0.3 + prog * 0.15;
        ctx.fillStyle = '#4ade80';
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, ef.r, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = `rgba(74,222,128,${0.35 + prog * 0.35})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, ef.r * (0.92 + Math.sin(t * 2.4) * 0.05), 0, TAU);
        ctx.stroke();
        if (!heavyFx) {
          for (let k = 0; k < 7; k++) {
            const ba = t * 0.8 + k * 2.1;
            const br = (0.25 + 0.7 * (k / 7)) * ef.r;
            const bx = ef.x + Math.cos(ba + Math.sin(t * 1.3 + k)) * br;
            const by = ef.y + Math.sin(ba + Math.cos(t * 1.1 + k)) * br;
            const bs = 3 + Math.sin(t * 4 + k * 2.7) * 2;
            ctx.globalAlpha = 0.4 + 0.3 * Math.sin(t * 3 + k);
            ctx.strokeStyle = '#bbf7d0';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(bx, by, Math.max(1.5, bs), 0, TAU);
            ctx.stroke();
          }
        }
        ctx.globalAlpha = 1;
      } else if (ef.kind === 'lava') {
        const pulse = 0.82 + 0.18 * Math.sin(t * 4 + ef.x * 0.01);
        ctx.globalAlpha = 0.28 + prog * 0.14;
        ctx.fillStyle = '#431407';
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, ef.r, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = 0.75;
        ctx.fillStyle = '#fb923c';
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, ef.r * pulse, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, ef.r * 0.35 * (1 + Math.sin(t * 6) * 0.18), 0, TAU);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = `rgba(254,215,170,${0.35 + prog * 0.35})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = t * 1.6 + k * Math.PI / 3;
          ctx.moveTo(ef.x + Math.cos(a) * ef.r * 0.2, ef.y + Math.sin(a) * ef.r * 0.2);
          ctx.lineTo(ef.x + Math.cos(a) * ef.r * 1.1, ef.y + Math.sin(a) * ef.r * 1.1);
        }
        ctx.stroke();
      } else if (ef.kind === 'curse') {
        // 地图毒池同款：不规则暗色池体 + 紫色描边 + 绿色能量斑块
        const fade = Math.min(1, ef.t / 0.45);
        ctx.globalAlpha = 0.4 * fade;
        ctx.drawImage(glowSprite('#a855f7', 96), ef.x - ef.r - 30, ef.y - ef.r - 30, ef.r * 2 + 60, ef.r * 2 + 60);
        ctx.globalAlpha = fade;
        const seedBase = Math.floor(Math.abs(ef.x) * 0.37) + Math.floor(Math.abs(ef.y) * 0.53);
        ctx.fillStyle = '#150a2b';
        ctx.beginPath();
        for (let k = 0; k <= 12; k++) {
          const a = k / 12 * TAU;
          const rx = ef.r * (0.68 + ((seedBase + k * 7) % 10) / 10 * 0.3 + Math.sin(a * 3.5 + seedBase) * 0.05 + Math.sin(t * 0.35 + k * 1.7) * 0.02);
          const ry = ef.r * (0.68 + ((seedBase + k * 13) % 10) / 10 * 0.3 + Math.sin(a * 4 + seedBase * 2) * 0.08 + Math.cos(t * 0.3 + k * 1.3) * 0.02);
          const px = ef.x + Math.cos(a) * rx;
          const py = ef.y + Math.sin(a) * ry;
          if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = hexA('#a855f7', 0.55 * fade);
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#4ade80';
        for (let k = 0; k < 8; k++) {
          const a = t * 0.5 + k * 0.85;
          const rr = ef.r * (0.22 + (k % 3) * 0.16);
          const bx = ef.x + Math.cos(a) * rr;
          const by = ef.y + Math.sin(a) * rr;
          ctx.beginPath();
          ctx.arc(bx, by, 2.5 + Math.sin(t * 7 + k) * 1, 0, TAU);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      } else if (ef.kind === 'weapon_supernova') {
        const pulse = 0.88 + 0.08 * Math.sin(t * 2.2);
        ctx.globalAlpha = 0.12 + prog * 0.08;
        ctx.fillStyle = '#7c2d12';
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, ef.r, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = 0.35;
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, ef.r * pulse, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = `rgba(253,230,138,${0.2 + prog * 0.15})`;
        ctx.lineWidth = 2;
        for (let k = 0; k < 7; k++) {
          const a = t * 1.4 + k * TAU / 7;
          const r0 = ef.r * 0.35;
          const r1 = ef.r * (0.72 + 0.12 * Math.sin(t * 3 + k));
          ctx.beginPath();
          ctx.moveTo(ef.x + Math.cos(a) * r0, ef.y + Math.sin(a) * r0);
          ctx.lineTo(ef.x + Math.cos(a) * r1, ef.y + Math.sin(a) * r1);
          ctx.stroke();
        }
      } else if (ef.kind === 'weapon_zero') {
        const pulse = 0.9 + 0.06 * Math.sin(t * 1.8);
        ctx.globalAlpha = 0.12 + prog * 0.08;
        ctx.fillStyle = '#0c4a6e';
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, ef.r, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = 0.32;
        ctx.fillStyle = '#a5f3fc';
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, ef.r * pulse, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = `rgba(224,250,255,${0.24 + prog * 0.16})`;
        ctx.lineWidth = 2;
        for (let k = 0; k < 8; k++) {
          const a = t * 0.9 + k * TAU / 8;
          const r0 = ef.r * 0.4;
          const r1 = ef.r * (0.78 + 0.1 * Math.sin(t * 2.4 + k));
          ctx.beginPath();
          ctx.moveTo(ef.x + Math.cos(a) * r0, ef.y + Math.sin(a) * r0);
          ctx.lineTo(ef.x + Math.cos(a) * r1, ef.y + Math.sin(a) * r1);
          ctx.stroke();
        }
      } else if (ef.kind === 'stormField') {
        const pulse = 0.94 + 0.06 * Math.sin(t * 2.1);
        ctx.globalAlpha = 0.08 + prog * 0.04;
        ctx.fillStyle = '#1e1b4b';
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, ef.r, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = 0.14 + prog * 0.06;
        ctx.fillStyle = '#4c1d95';
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, ef.r * pulse, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = `rgba(139,92,246,${0.2 + prog * 0.12})`;
        ctx.lineWidth = 1.5;
        for (let k = 0; k < 6; k++) {
          const a = t * 1.7 + k * TAU / 6;
          const r0 = ef.r * 0.18;
          const r1 = ef.r * (0.62 + 0.14 * Math.sin(t * 4.2 + k * 1.7));
          const midA = a + Math.sin(t * 5 + k) * 0.22;
          ctx.beginPath();
          ctx.moveTo(ef.x + Math.cos(a) * r0, ef.y + Math.sin(a) * r0);
          ctx.lineTo(ef.x + Math.cos(midA) * (r0 + (r1 - r0) * 0.55), ef.y + Math.sin(midA) * (r0 + (r1 - r0) * 0.55));
          ctx.lineTo(ef.x + Math.cos(a) * r1, ef.y + Math.sin(a) * r1);
          ctx.stroke();
        }
        ctx.strokeStyle = `rgba(196,181,253,${0.2 + Math.sin(t * 3) * 0.08})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, ef.r * 0.98, 0, TAU);
        ctx.stroke();
      } else if (ef.kind === 'static') {
        const pulse = 0.92 + 0.08 * Math.sin(t * 5 + ef.x * 0.02);
        ctx.globalAlpha = 0.1 + prog * 0.08;
        ctx.fillStyle = '#312e81';
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, ef.r, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = 0.32 + prog * 0.16;
        ctx.strokeStyle = '#8b5cf6';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, ef.r * pulse, 0, TAU);
        ctx.stroke();
        ctx.globalAlpha = 0.55;
        ctx.strokeStyle = '#c4b5fd';
        ctx.lineWidth = 1.5;
        for (let k = 0; k < 5; k++) {
          const a = t * 3 + k * 1.26;
          const rr = ef.r * (0.25 + 0.7 * (k / 5));
          const bx = ef.x + Math.cos(a) * rr;
          const by = ef.y + Math.sin(a) * rr;
          ctx.beginPath();
          ctx.moveTo(bx - 12, by + 12);
          ctx.lineTo(bx + 4, by - 8);
          ctx.lineTo(bx + 14, by + 6);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      } else {
        const isSing = ef.kind === 'weapon_singularity';
        const col = isSing ? '#e879f9' : '#c084fc';
        const drawR = isSing ? ef.r * (0.3 + 0.7 * Math.max(0, ef.t / ef.max)) : ef.r;
        const grad = ctx.createRadialGradient(ef.x, ef.y, 2, ef.x, ef.y, drawR);
        grad.addColorStop(0, 'rgba(5,4,12,0.95)');
        grad.addColorStop(0.6, 'rgba(20,8,40,0.7)');
        grad.addColorStop(1, 'rgba(20,8,40,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, drawR, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = hexA(col, 0.45 + prog * 0.3);
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, drawR * 0.92, 0, TAU);
        ctx.stroke();
        for (let i = 0; i < 3; i++) {
          const a0 = t * (isSing ? 3.4 : 2.1) + i * TAU / 3;
          ctx.strokeStyle = hexA(col, 0.3);
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.arc(ef.x, ef.y, drawR * (0.5 + (i % 2) * 0.3), a0, a0 + TAU * 0.42);
          ctx.stroke();
        }
      }
    }
  }
}

function drawTurrets(t) {
  const ctx = R.ctx;
  const cam = G.cam;
  for (const tur of G.turrets || []) {
    if (Math.abs(tur.x - cam.x) > window.innerWidth / 2 / (R.zoom || 1) + 80 || Math.abs(tur.y - cam.y) > window.innerHeight / 2 / (R.zoom || 1) + 80) continue;
    ctx.save();
    ctx.translate(tur.x, tur.y);
    ctx.globalAlpha = 0.45;
    if (!(DEV && DEV.lowQuality)) ctx.drawImage(glowSprite('#ffcf5c', 64), -26, -26, 52, 52);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#0d1226';
    ctx.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3;
      if (k === 0) ctx.moveTo(Math.cos(a) * 12, Math.sin(a) * 12);
      else ctx.lineTo(Math.cos(a) * 12, Math.sin(a) * 12);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffcf5c';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.rotate(tur.angle);
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(3, -3, 16, 6);
    ctx.fillStyle = '#fff7d6';
    ctx.fillRect(3, -1, 16, 2);
    ctx.restore();
  }
}
function drawDoves(t) {
  const ctx = R.ctx;
  const cam = G.cam;
  for (const d of G.doves || []) {
    if (Math.abs(d.x - cam.x) > window.innerWidth / 2 / (R.zoom || 1) + 90 || Math.abs(d.y - cam.y) > window.innerHeight / 2 / (R.zoom || 1) + 90) continue;
    ctx.save();
    ctx.translate(d.x, d.y);
    ctx.rotate(Math.atan2(d.dirY || 0, d.dirX || 1));
    const size = d.pierceAll ? 8 : 6;
    ctx.globalAlpha = 0.5;
    if (!(DEV && DEV.lowQuality)) ctx.drawImage(glowSprite(d.pierceAll ? '#fbbf24' : '#37e0ff', 48), -18, -18, 36, 36);
    ctx.globalAlpha = 1;
    ctx.fillStyle = d.pierceAll ? '#fbbf24' : '#7dd3fc';
    ctx.beginPath();
    ctx.moveTo(size, 0);
    ctx.lineTo(-size * 0.7, -size);
    ctx.lineTo(-size * 0.25, 0);
    ctx.lineTo(-size * 0.7, size);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.moveTo(size * 0.5, 0);
    ctx.lineTo(-size * 0.2, -size * 0.5);
    ctx.lineTo(0, 0);
    ctx.lineTo(-size * 0.2, size * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}
function drawFeathers(t) {
  const ctx = R.ctx;
  const cam = G.cam;
  for (const f of G.feathers || []) {
    if (Math.abs(f.x - cam.x) > window.innerWidth / 2 / (R.zoom || 1) + 60 || Math.abs(f.y - cam.y) > window.innerHeight / 2 / (R.zoom || 1) + 60) continue;
    const a = Math.max(0, 1 - f.t / f.life);
    ctx.globalAlpha = a * 0.7;
    ctx.fillStyle = '#a5f3fc';
    ctx.beginPath();
    ctx.arc(f.x, f.y, 3 + a * 2, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = a * 0.4;
    if (!(DEV && DEV.lowQuality)) ctx.drawImage(glowSprite('#37e0ff', 32), f.x - 12, f.y - 12, 24, 24);
    ctx.globalAlpha = 1;
  }
}
const LOOT_META = {
  heal:   { icon: 'heart',     color: '#ff9fb0', glow: '#ff7fa0' },
  speed:  { icon: 'lightning', color: '#4db8ff', glow: '#5ac8ff' },
  dmg:    { icon: 'up',        color: '#ffcf3e', glow: '#ffd75e' },
  burst:  { icon: 'burst',     color: '#ff8a3d', glow: '#ff9a4d' },
  shield: { icon: 'shield',    color: '#5be0d0', glow: '#5be0d0' },
  magnet: { icon: 'magnet',    color: '#5a7bff', glow: '#5a7bff' }
};
function drawLootIcon(ctx, icon, x, y, s, color) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s / 16, s / 16);
  if (icon === 'heart') {
    ctx.fillStyle = color; ctx.beginPath();
    ctx.moveTo(0, 4); ctx.bezierCurveTo(-2, -1, -7, -2, -8, 2); ctx.bezierCurveTo(-9, 6, -4, 9, 0, 12);
    ctx.bezierCurveTo(4, 9, 9, 6, 8, 2); ctx.bezierCurveTo(7, -2, 2, -1, 0, 4); ctx.closePath(); ctx.fill();
  } else if (icon === 'magnet') {
    ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-5, -6); ctx.lineTo(-5, 2); ctx.arc(0, 2, 5, Math.PI, 0, true); ctx.lineTo(5, -6); ctx.stroke();
  } else if (icon === 'chevron') {
    ctx.strokeStyle = color; ctx.lineWidth = 4.4; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (const off of [-4, 5]) { ctx.beginPath(); ctx.moveTo(-6, off); ctx.lineTo(0, off + 5); ctx.lineTo(6, off); ctx.stroke(); }
  } else if (icon === 'shield') {
    ctx.fillStyle = color; ctx.beginPath();
    ctx.moveTo(0, -7); ctx.lineTo(6, -4); ctx.lineTo(6, 1); ctx.quadraticCurveTo(6, 6, 0, 8); ctx.quadraticCurveTo(-6, 6, -6, 1); ctx.lineTo(-6, -4); ctx.closePath(); ctx.fill();
  } else if (icon === 'burst') {
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(0, 0, 3.4, 0, TAU); ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 5, Math.sin(a) * 5); ctx.lineTo(Math.cos(a) * 8, Math.sin(a) * 8); ctx.stroke(); }
  } else if (icon === 'up') { // 朝上的箭头（伤害增益）
    ctx.fillStyle = color; ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(0, -3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(-5, 0); ctx.lineTo(5, 0); ctx.closePath(); ctx.fill();
  } else if (icon === 'lightning') { // 蓝色闪电（攻速增益）
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(2, -8); ctx.lineTo(-3.5, 1); ctx.lineTo(-0.5, 1); ctx.lineTo(-2, 8); ctx.lineTo(3.5, -1); ctx.lineTo(0.5, -1);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
function drawCompass(t) {
  if (G.state === 'menu' || !G.player) return;
  const ctx = R.ctx;
  const vw = window.innerWidth, vh = window.innerHeight;
  const p = G.player;
  const portrait = vh > vw;
  const rad = Math.round(Math.min(vw, vh) * 0.075);
  const M = 26;
  let cx, cy;
  if (portrait) { cx = vw - M - rad; cy = M + rad + 46; }
  else { cx = M + rad; cy = vh - M - rad; }
  const range = 1700;
  const lq = DEV && DEV.lowQuality;
  ctx.save();
  const back = ctx.createRadialGradient(cx, cy, rad * 0.2, cx, cy, rad);
  back.addColorStop(0, 'rgba(0,0,0,0)'); back.addColorStop(1, 'rgba(0,0,0,0.30)');
  ctx.fillStyle = back; ctx.beginPath(); ctx.arc(cx, cy, rad, 0, TAU); ctx.fill();
  // 飞机雷达线条：同心圆 + 十字 + 刻度
  ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1;
  for (const rr of [0.45, 0.72]) { ctx.beginPath(); ctx.arc(cx, cy, rad * rr, 0, TAU); ctx.stroke(); }
  ctx.beginPath();
  ctx.moveTo(cx - rad, cy); ctx.lineTo(cx + rad, cy);
  ctx.moveTo(cx, cy - rad); ctx.lineTo(cx, cy + rad);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  for (const a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
    ctx.fillRect(cx + Math.cos(a) * rad - 1.5, cy + Math.sin(a) * rad - 1.5, 3, 3);
  }
  // 旋转扫描扇区
  if (!lq) {
    const a = t * 0.5;
    const wg = ctx.createRadialGradient(cx, cy, rad * 0.1, cx, cy, rad);
    wg.addColorStop(0, 'rgba(255,255,255,0.28)'); wg.addColorStop(1, 'rgba(255,255,255,0.02)');
    ctx.fillStyle = wg;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, rad, a - 0.24, a + 0.10); ctx.closePath(); ctx.fill();
  }
  const mark = (wx, wy, cat, sub) => {
    const dx = wx - p.x, dy = wy - p.y;
    const d = Math.hypot(dx, dy);
    const ang = Math.atan2(dy, dx);
    const dn = Math.min(1, d / range);
    const rr = Math.pow(dn, 0.85) * rad;
    const out = d > range;
    const px = out ? cx + Math.cos(ang) * rad * 0.95 : cx + Math.cos(ang) * rr;
    const py = out ? cy + Math.sin(ang) * rad * 0.95 : cy + Math.sin(ang) * rr;
    if (cat === 'target') {
      const c = sub === 'boss' ? '#ff2d5e' : '#ff5050';
      ctx.fillStyle = c; ctx.beginPath(); ctx.arc(px, py, sub === 'boss' ? 5.5 : 4, 0, TAU); ctx.fill();
      if (!lq) { ctx.strokeStyle = 'rgba(255,80,80,0.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(px, py, sub === 'boss' ? 8 : 6.5, 0, TAU); ctx.stroke(); }
    } else {
      const meta = LOOT_META[sub] || LOOT_META.heal;
      drawLootIcon(ctx, meta.icon, px, py, out ? 11 : 14, meta.color);
    }
  };
  for (const e of G.enemies) {
    if (e.dead || e.spawnT > 0) continue;
    if (!e.boss && !e.elite) continue;
    mark(e.x, e.y, 'target', e.boss ? 'boss' : 'elite');
  }
  for (const g of G.pickups) {
    if (g.kind !== 'loot') continue;
    mark(g.x, g.y, 'drop', g.lootType);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx, cy, rad, 0, TAU); ctx.stroke();
  ctx.fillStyle = '#c9d4ee';
  ctx.beginPath(); ctx.arc(cx, cy, 3.2, 0, TAU); ctx.fill();
  ctx.restore();
}
function drawPickups(t) {
  const ctx = R.ctx;
  const cam = G.cam;
  const vw = window.innerWidth, vh = window.innerHeight;
  const x0 = cam.x - vw / 2 / (R.zoom || 1) - 70, x1 = cam.x + vw / 2 / (R.zoom || 1) + 70;
  const y0 = cam.y - vh / 2 / (R.zoom || 1) - 70, y1 = cam.y + vh / 2 / (R.zoom || 1) + 70;
  for (const g of G.pickups) {
    if (g.x < x0 || g.x > x1 || g.y < y0 || g.y > y1) continue;
    const bob = Math.sin(g.t * 3 + g.x * 0.01) * 3;
    const y = g.y + bob;
    if (g.kind === 'loot') {
      const meta = LOOT_META[g.lootType] || LOOT_META.heal;
      ctx.globalAlpha = 0.9;
      if (!(DEV && DEV.lowQuality)) ctx.drawImage(glowSprite(meta.glow, 96), g.x - 34, y - 34, 68, 68);
      ctx.globalAlpha = g.life < 8 ? 0.5 + 0.5 * Math.sin(t * 9) : 1;
      drawLootIcon(ctx, meta.icon, g.x, y, 15, meta.color);
      ctx.globalAlpha = 1;
      continue;
    }
    if (g.kind === 'chest') {
      ctx.globalAlpha = 0.7;
      if (!(DEV && DEV.lowQuality)) ctx.drawImage(glowSprite('#37e0ff', 96), g.x - 34, y - 34, 68, 68);
      ctx.globalAlpha = 1;
      ctx.save();
      ctx.translate(g.x, y);
      ctx.fillStyle = '#0d1226';
      ctx.fillRect(-14, -10, 28, 20);
      ctx.strokeStyle = '#37e0ff';
      ctx.lineWidth = 2;
      ctx.strokeRect(-14, -10, 28, 20);
      ctx.strokeStyle = 'rgba(55,224,255,0.7)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-8, -10);
      ctx.lineTo(-8, 10);
      ctx.moveTo(8, -10);
      ctx.lineTo(8, 10);
      ctx.moveTo(-14, -2);
      ctx.lineTo(14, -2);
      ctx.stroke();
      ctx.fillStyle = '#ffcf5c';
      ctx.beginPath();
      ctx.arc(0, -10, 4 + Math.sin(t * 3) * 0.8, 0, TAU);
      ctx.fill();
      ctx.restore();
      continue;
    }
    const col = g.xp > 10 ? '#ffcf5c' : g.xp > 4 ? '#b78bff' : '#37e0ff';
    const size = 8 + Math.min(8, g.xp * 0.8);
    ctx.globalAlpha = 0.75;
    if (!(DEV && DEV.lowQuality)) ctx.drawImage(glowSprite(col, 64), g.x - size * 1.8, y - size * 1.8, size * 3.6, size * 3.6);
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.translate(g.x, y);
    ctx.rotate(Math.sin(g.t * 2.4) * 0.25);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.lineTo(size * 0.72, 0);
    ctx.lineTo(0, size);
    ctx.lineTo(-size * 0.72, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.5);
    ctx.lineTo(size * 0.28, 0);
    ctx.lineTo(0, size * 0.3);
    ctx.lineTo(-size * 0.28, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}
let bossBlitCanvas = null;
function drawBossHiRes(e, t) {
  const ctx = R.ctx;
  const size = 640;
  if (!bossBlitCanvas) bossBlitCanvas = makeCanvas(size, size);
  const g = bossBlitCanvas.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, size, size);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  g.lineCap = 'butt';
  g.save();
  g.translate(size / 2, size / 2);
  // 画布范围要盖住完整光晕（±2.2r），否则光晕会被方形画布边缘切出矩形
  const span = Math.max(1, e.r * 4.6);
  g.scale(size * 0.92 / span, size * 0.92 / span);
  drawEnemyShape(e, t, g);
  g.restore();
  const drawR = span / 2;
  ctx.drawImage(bossBlitCanvas, -drawR, -drawR, drawR * 2, drawR * 2);
}

function drawEnemies(t) {
  const ctx = R.ctx;
  const cam = G.cam;
  const vw = window.innerWidth, vh = window.innerHeight;
  const x0 = cam.x - vw / 2 / (R.zoom || 1) - 90, x1 = cam.x + vw / 2 / (R.zoom || 1) + 90;
  const y0 = cam.y - vh / 2 / (R.zoom || 1) - 90, y1 = cam.y + vh / 2 / (R.zoom || 1) + 90;
  const dense = G.enemies.length > 400;
  for (const e of G.enemies) {
    if (e.dead) continue;
    if (e.x < x0 - e.r || e.x > x1 + e.r || e.y < y0 - e.r || e.y > y1 + e.r) continue;
    const grow = e.spawnT > 0 ? 1 - e.spawnT / e.spawnMax : 1;
    ctx.save();
    ctx.translate(e.x, e.y);
    if (grow < 1) {
      ctx.globalAlpha = Math.max(0.2, grow);
    }
    if (!dense && !(DEV && DEV.lowQuality)) {
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.ellipse(0, e.r * 0.8, e.r * 0.95, e.r * 0.32, 0, 0, TAU);
      ctx.fill();
    }
    if (e.spawnT > 0) {
      const portProg = 1 - e.spawnT / e.spawnMax;
      ctx.globalAlpha = 0.65;
      const col = e.color || '#c084fc';
      if (!dense && !(DEV && DEV.lowQuality)) ctx.drawImage(glowSprite(col, 128), -e.r * 2.4, -e.r * 2.4, e.r * 4.8, e.r * 4.8);
      ctx.strokeStyle = hexA(col, 0.7);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, e.r * (2.2 - portProg), 0, TAU);
      ctx.stroke();
      ctx.globalAlpha = Math.max(0.2, grow);
    }
    const faceA = G.player ? Math.atan2(G.player.y - e.y, G.player.x - e.x) : 0;
    ctx.rotate(faceA);
    ctx.scale(Math.max(0.02, grow * (e.elite ? 1.4 : 1)), Math.max(0.02, grow * (e.elite ? 1.4 : 1)));
    if ((e.typeId === 'boss' || e.typeId === 'death') && !(DEV && DEV.lowQuality)) {
      drawBossHiRes(e, t);
    } else if (e.typeId === 'boss' || e.typeId === 'death') {
      drawEnemyShape(e, t, ctx);
    } else {
      let drew = false;
      const sprName = ENEMY_SPRITE[e.typeId];
      if (sprName && typeof Image !== 'undefined') {
        const tspr = getTintedShip(sprName, e.color);
        if (tspr) {
          const asp = tspr.width / tspr.height;
          const h = e.r * 2.8, w = h * asp;
          ctx.save();
          ctx.rotate(Math.PI / 2);
          ctx.drawImage(tspr, -w / 2, -h / 2, w, h);
          ctx.restore();
          drew = true;
        }
      }
      if (!drew) {
        const frame = ((Math.floor(t * 10 + e.x * 0.03) % 2) + 2) % 2;
        const spr = enemySprite(e.typeId, frame);
        const size = (e.r / 20) * 384 * (e.typeDef && e.typeDef.ranged && e.theme === 'sanctum' ? 0.7 : 1);
        ctx.drawImage(spr, -size / 2, -size / 2, size, size);
      }
    }
    ctx.rotate(-faceA);
    ctx.scale(1 / Math.max(0.02, grow * (e.elite ? 1.4 : 1)), 1 / Math.max(0.02, grow * (e.elite ? 1.4 : 1)));
    if (!dense || e.elite || e.boss || e.death) drawThemeEnemyOverlay(e, t);
    if (e.elite) {
      ctx.strokeStyle = 'rgba(255,207,92,0.9)';
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 8]);
      ctx.lineDashOffset = -t * 90;
      ctx.beginPath();
      ctx.arc(0, 0, e.r + 10, 0, TAU);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    if (e.freezeT > 0 || e.slowT > 0) {
      ctx.fillStyle = 'rgba(140,220,255,0.35)';
      ctx.beginPath();
      ctx.arc(0, 0, e.r + 3, 0, TAU);
      ctx.fill();
    }
    if (e.typeDef && e.typeDef.ranged && e.fireT > 0 && e.fireT < 0.55) {
      const aim = 1 - e.fireT / 0.55;
      ctx.strokeStyle = hexA(e.color, 0.35 + aim * 0.45);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, e.r + 8 + aim * 5, 0, TAU);
      ctx.stroke();
      ctx.fillStyle = hexA(e.color, 0.12 + aim * 0.18);
      ctx.beginPath();
      ctx.arc(0, 0, e.r + 1, 0, TAU);
      ctx.fill();
    }
    if (e.primed) {
      ctx.strokeStyle = `rgba(255,120,60,${0.5 + Math.sin(t * 22) * 0.4})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, e.r + 8 + (1 - e.primeT / 0.85) * 8, 0, TAU);
      ctx.stroke();
    }
    if (e.hitT > 0) {
      const k = Math.min(1, e.hitT / 0.09);
      const rr = (e.typeId === 'boss' || e.typeId === 'death') ? e.r * 2.2 : e.r * 1.4;
      ctx.globalCompositeOperation = 'source-atop';
      const g = ctx.createRadialGradient(0, 0, 1, 0, 0, rr);
      g.addColorStop(0, `rgba(255,255,255,${k * 0.8})`);
      g.addColorStop(0.55, `rgba(255,255,255,${k * 0.5})`);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(-rr, -rr, rr * 2, rr * 2);
      ctx.globalCompositeOperation = 'source-over';
    }
    if (e.boss || e.elite) {
      const w = Math.max(50, e.r * 2);
      const frac = clamp(e.hp / e.maxHp, 0, 1);
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillRect(-w / 2, -e.r - 18, w, 6);
      ctx.fillStyle = e.boss ? '#ff4d6d' : '#ffcf5c';
      ctx.fillRect(-w / 2, -e.r - 18, w * frac, 6);
    }
    ctx.restore();
  }
}

function drawEnemySignature(e, t, ctx) {
  const r = e.r;
  const col = e.color;
  ctx.save();
  const pulse = 0.5 + Math.sin(t * 8 + e.x * 0.05) * 0.3;
  ctx.globalAlpha = 0.2 + pulse * 0.5;
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(-r * 0.35, -r * 0.5);
  ctx.lineTo(-r * 1.6, 0);
  ctx.lineTo(-r * 0.35, r * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(r * 0.55, -r * 0.65, r * 0.07, 0, TAU);
  ctx.arc(r * 0.55, r * 0.65, r * 0.07, 0, TAU);
  ctx.fill();
  ctx.restore();
}
function drawThemeEnemyOverlay(e, t) {
  const ctx = R.ctx;
  if (e.boss || e.death) return;
  if (e.typeId === 'enemy_spark' || e.typeId === 'enemy_magma' || e.typeId === 'enemy_crystal' || e.typeId === 'enemy_bone' ||
      e.typeId === 'enemy_mutant' || e.typeId === 'enemy_horror' || e.typeId === 'enemy_plague' ||
      e.typeId === 'enemy_guardian' || e.typeId === 'enemy_angel' || e.typeId === 'enemy_blaze' || e.typeId === 'enemy_hound' ||
      e.typeId === 'enemy_ash' || e.typeId === 'enemy_wisp' || e.typeId === 'enemy_tundra' || e.typeId === 'enemy_golem' ||
      e.typeId === 'enemy_frost' || e.typeId === 'enemy_spitter' || e.typeId === 'enemy_corruptor' || e.typeId === 'enemy_brute' ||
      e.typeId === 'enemy_gilt' || e.typeId === 'enemy_warden' || e.typeId === 'enemy_acolyte' || e.typeId === 'enemy_arbiter') return;
  const th = e.theme || G.levelTheme || 'night';
  const r = e.r;
  const col = e.color || '#c084fc';
  if (th === 'volcano') {
    ctx.strokeStyle = hexA(col, 0.7);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let k = 0; k < 4; k++) {
      const a = t * 2 + k * Math.PI / 2;
      ctx.moveTo(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55);
      ctx.lineTo(Math.cos(a) * r * 1.2, Math.sin(a) * r * 1.2);
    }
    ctx.stroke();
  } else if (th === 'ice') {
    ctx.strokeStyle = hexA(col, 0.7);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = t * 0.7 + k * Math.PI / 3;
      ctx.moveTo(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8);
      ctx.lineTo(Math.cos(a) * r * 1.25, Math.sin(a) * r * 1.25);
    }
    ctx.stroke();
  } else if (th === 'corrupt') {
    ctx.strokeStyle = hexA(col, 0.7);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.25, t * 1.2, t * 1.2 + TAU * 0.7);
    ctx.stroke();
  } else if (th === 'sanctum') {
    ctx.strokeStyle = hexA(col, 0.65);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.2, -t * 1.5, -t * 1.5 + TAU * 0.75);
    ctx.stroke();
  }
}
const ENEMY_SHIP_VARIANT = {
  enemy_swarm: 'swarm', enemy_spark: 'swarm', enemy_blaze: 'swarm', enemy_mutant: 'swarm', enemy_acolyte: 'swarm',
  enemy_phantom: 'phantom', enemy_wisp: 'phantom',
  enemy_hulk: 'interceptor', enemy_crystal: 'interceptor', enemy_hound: 'interceptor', enemy_corruptor: 'interceptor', enemy_bone: 'interceptor',
  enemy_ram: 'sphere', enemy_gel: 'sphere', enemy_magma: 'sphere', enemy_spitter: 'sphere',
  enemy_void: 'gunship', enemy_plague: 'gunship', enemy_frost: 'gunship', enemy_ash: 'gunship', enemy_gilt: 'gunship', enemy_guardian: 'gunship', enemy_angel: 'gunship',
  enemy_tundra: 'fighter', enemy_arbiter: 'fighter',
  enemy_bastion: 'heavy', enemy_golem: 'heavy', enemy_warden: 'heavy', enemy_brute: 'heavy', enemy_horror: 'heavy'
};

function drawShipHull(ctx, variant, col, r, t, e) {
  const dark = '#0b1020';
  const pulse = 1 + Math.sin(t * 10 + (e.x || 0) * 0.03) * 0.08;
  ctx.save();
  if (variant === 'swarm') {
    ctx.rotate(t * 1.6 + (e.x || 0));
    ctx.fillStyle = dark;
    ctx.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3;
      const rr = r * 0.85;
      if (k === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
      else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = hexA(col, 0.9);
    ctx.lineWidth = Math.max(1, r * 0.12);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.22 * pulse, 0, TAU);
    ctx.fill();
  } else if (variant === 'phantom') {
    ctx.globalAlpha = 0.85;
    ctx.strokeStyle = hexA(col, 0.9);
    ctx.lineWidth = Math.max(1, r * 0.14);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.8, t * 2.4 + (e.x || 0) * 0.05, t * 2.4 + TAU * 0.72);
    ctx.stroke();
    ctx.fillStyle = hexA(col, 0.18);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.65, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(r * 0.25, -r * 0.25, r * 0.12, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
  } else if (variant === 'sphere') {
    const sq = 1 + Math.sin(t * 6 + (e.x || 0)) * 0.08;
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.ellipse(0, 0, r, r * sq, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = hexA(col, 0.9);
    ctx.lineWidth = Math.max(1, r * 0.12);
    ctx.stroke();
    ctx.strokeStyle = hexA(col, 0.45);
    ctx.lineWidth = Math.max(1, r * 0.08);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.62, r * 0.62 * sq, 0, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-r * 0.3, -r * 0.2, r * 0.13, 0, TAU);
    ctx.fill();
  } else if (variant === 'interceptor') {
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.moveTo(r * 1.05, 0);
    ctx.lineTo(r * 0.15, -r * 0.45);
    ctx.lineTo(-r * 0.85, -r * 0.95);
    ctx.lineTo(-r * 0.55, 0);
    ctx.lineTo(-r * 0.85, r * 0.95);
    ctx.lineTo(r * 0.15, r * 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = hexA(col, 0.95);
    ctx.lineWidth = Math.max(1, r * 0.12);
    ctx.stroke();
    ctx.strokeStyle = hexA(col, 0.5);
    ctx.lineWidth = Math.max(1, r * 0.07);
    ctx.beginPath();
    ctx.moveTo(r * 0.55, 0);
    ctx.lineTo(-r * 0.2, 0);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(r * 0.15, 0, r * 0.2 * pulse, 0, TAU);
    ctx.fill();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(-r * 0.45, -r * 0.42, r * 0.13, 0, TAU);
    ctx.arc(-r * 0.45, r * 0.42, r * 0.13, 0, TAU);
    ctx.fill();
  } else if (variant === 'fighter') {
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.moveTo(r * 1.0, 0);
    ctx.lineTo(r * 0.1, -r * 0.7);
    ctx.lineTo(-r * 0.75, -r * 0.5);
    ctx.lineTo(-r * 0.55, 0);
    ctx.lineTo(-r * 0.75, r * 0.5);
    ctx.lineTo(r * 0.1, r * 0.7);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = hexA(col, 0.95);
    ctx.lineWidth = Math.max(1, r * 0.11);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(r * 0.25, 0, r * 0.2 * pulse, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = hexA(col, 0.6);
    ctx.lineWidth = Math.max(1, r * 0.07);
    ctx.beginPath();
    ctx.moveTo(-r * 0.5, -r * 0.45);
    ctx.lineTo(-r * 0.2, 0);
    ctx.lineTo(-r * 0.5, r * 0.45);
    ctx.stroke();
  } else if (variant === 'gunship') {
    ctx.fillStyle = dark;
    ctx.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3;
      const rr = r * 0.9;
      if (k === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
      else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = hexA(col, 0.95);
    ctx.lineWidth = Math.max(1, r * 0.11);
    ctx.stroke();
    ctx.fillStyle = dark;
    ctx.fillRect(-r * 1.5, -r * 0.95, r * 0.55, r * 0.5);
    ctx.fillRect(-r * 1.5, r * 0.45, r * 0.55, r * 0.5);
    ctx.strokeStyle = hexA(col, 0.8);
    ctx.lineWidth = Math.max(1, r * 0.1);
    ctx.strokeRect(-r * 1.5, -r * 0.95, r * 0.55, r * 0.5);
    ctx.strokeRect(-r * 1.5, r * 0.45, r * 0.55, r * 0.5);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.22 * pulse, 0, TAU);
    ctx.fill();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(-r * 1.22, -r * 0.7, r * 0.12, 0, TAU);
    ctx.arc(-r * 1.22, r * 0.7, r * 0.12, 0, TAU);
    ctx.fill();
  } else {
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.moveTo(r * 0.9, -r * 0.35);
    ctx.lineTo(r * 0.5, -r * 0.95);
    ctx.lineTo(-r * 0.7, -r * 0.7);
    ctx.lineTo(-r * 0.95, -r * 0.25);
    ctx.lineTo(-r * 0.7, r * 0.7);
    ctx.lineTo(-r * 0.3, r * 0.95);
    ctx.lineTo(r * 0.65, r * 0.7);
    ctx.lineTo(r * 0.95, r * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = hexA(col, 0.95);
    ctx.lineWidth = Math.max(1, r * 0.11);
    ctx.stroke();
    ctx.strokeStyle = hexA(col, 0.45);
    ctx.lineWidth = Math.max(1, r * 0.07);
    ctx.beginPath();
    ctx.moveTo(-r * 0.5, -r * 0.45);
    ctx.lineTo(-r * 0.5, r * 0.45);
    ctx.moveTo(r * 0.2, -r * 0.35);
    ctx.lineTo(r * 0.2, r * 0.35);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(r * 0.25, 0, r * 0.18 * pulse, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawCapitalShip(ctx, e, t, col, r) {
  const dark = '#0b1020';
  const pulse = 1 + Math.sin(t * 3) * 0.05;
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.moveTo(r * 1.25, 0);
  ctx.lineTo(r * 0.5, -r * 0.85);
  ctx.lineTo(-r * 1.05, -r * 0.6);
  ctx.lineTo(-r * 1.3, -r * 0.2);
  ctx.lineTo(-r * 1.3, r * 0.2);
  ctx.lineTo(-r * 1.05, r * 0.6);
  ctx.lineTo(r * 0.5, r * 0.85);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = hexA(col, 1);
  ctx.lineWidth = Math.max(2, r * 0.1);
  ctx.stroke();
  ctx.strokeStyle = hexA(col, 0.55);
  ctx.lineWidth = Math.max(1.5, r * 0.06);
  ctx.beginPath();
  ctx.moveTo(r * 0.8, 0);
  ctx.lineTo(r * 0.2, -r * 0.5);
  ctx.lineTo(-r * 0.8, -r * 0.38);
  ctx.lineTo(-r * 0.8, r * 0.38);
  ctx.lineTo(r * 0.2, r * 0.5);
  ctx.closePath();
  ctx.stroke();
  ctx.globalAlpha = 0.5;
  ctx.drawImage(glowSprite(col, 128), -r * 0.5, -r * 0.5, r, r);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.2 * pulse, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = hexA(col, 0.75);
  ctx.lineWidth = Math.max(1.5, r * 0.05);
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.45, t * 0.8, t * 0.8 + TAU * 0.8);
  ctx.stroke();
  ctx.fillStyle = col;
  for (let k = 0; k < 5; k++) {
    const a = t * 1.1 + k * TAU / 5;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * r * 1.42, Math.sin(a) * r * 1.42, r * 0.1, 0, TAU);
    ctx.fill();
  }
}

function drawReaperShip(ctx, e, t, col, r) {
  // 灭星要塞：球形作战站 + 凹面主炮（星战死星风格的霓虹矢量演绎）
  const dark = '#0a0f1f';
  const panel = '#8fa8ff';
  const neon = '#37e0ff';
  const core = '#ff4d6d';
  const pulse = 1 + Math.sin(t * 3) * 0.05;
  // 主体球体
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.95, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = panel;
  ctx.lineWidth = Math.max(1.5, r * 0.06);
  ctx.stroke();
  // 赤道环沟（发光）
  ctx.strokeStyle = neon;
  ctx.lineWidth = Math.max(1.5, r * 0.045);
  ctx.beginPath();
  ctx.moveTo(-r * 0.95, 0);
  ctx.lineTo(r * 0.95, 0);
  ctx.stroke();
  // 经线
  ctx.strokeStyle = hexA(panel, 0.5);
  ctx.lineWidth = Math.max(1, r * 0.025);
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.95);
  ctx.lineTo(0, r * 0.95);
  ctx.moveTo(-r * 0.67, -r * 0.67);
  ctx.lineTo(-r * 0.67, r * 0.67);
  ctx.moveTo(r * 0.67, -r * 0.67);
  ctx.lineTo(r * 0.67, r * 0.67);
  ctx.stroke();
  // 纬线
  ctx.globalAlpha = 0.6;
  for (let k = -2; k <= 2; k++) {
    if (k === 0) continue;
    const yy = k * r * 0.28;
    const hw = Math.sqrt(Math.max(0, (r * 0.95) * (r * 0.95) - yy * yy));
    ctx.beginPath();
    ctx.moveTo(-hw, yy);
    ctx.lineTo(hw, yy);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // 凹面主炮（右上）
  const dx = r * 0.42, dy = -r * 0.42;
  const dr = r * 0.5;
  ctx.globalAlpha = 0.35;
  ctx.drawImage(glowSprite(core, 96), dx - dr * 1.2, dy - dr * 1.2, dr * 2.4, dr * 2.4);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#05070f';
  ctx.beginPath();
  ctx.arc(dx, dy, dr, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = hexA(core, 0.9);
  ctx.lineWidth = Math.max(1.5, r * 0.05);
  ctx.stroke();
  ctx.strokeStyle = hexA(core, 0.6);
  ctx.lineWidth = Math.max(1, r * 0.03);
  ctx.beginPath();
  ctx.arc(dx, dy, dr * 0.62, -2.2, 0.8);
  ctx.stroke();
  // 主炮核心（蓄能脉冲）
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(dx, dy, dr * 0.22 * pulse, 0, TAU);
  ctx.fill();
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(dx, dy, dr * 0.11, 0, TAU);
  ctx.fill();
  // 外层能量环
  ctx.strokeStyle = hexA(core, 0.5);
  ctx.lineWidth = Math.max(1, r * 0.04);
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.12, t * 0.6, t * 0.6 + TAU * 0.75);
  ctx.stroke();
}

function drawEnemyShape(e, t, c) {
  const ctx = c || R.ctx;
  const r = e.r;
  const col = e.color || '#c084fc';
  // BOSS：使用 extension 大船贴图（机头朝上，转到朝右，颜色按 BOSS_DEFS 染色）
  if (e.bossKind && BOSS_SPRITE[e.bossKind] && typeof Image !== 'undefined') {
    const tspr = getTintedShip(BOSS_SPRITE[e.bossKind], col);
    if (tspr) {
      const asp = tspr.width / tspr.height;
      const h = r * 2.7, w = h * asp;
      ctx.save();
      ctx.rotate(Math.PI / 2);
      ctx.drawImage(tspr, -w / 2, -h / 2, w, h);
      ctx.restore();
      return;
    }
  }
  const glow = glowSprite(col, 64);
  if (!R.skipGlow && !(DEV && DEV.lowQuality)) {
    ctx.globalAlpha = 0.5;
    ctx.drawImage(glow, -r * 2.2, -r * 2.2, r * 4.4, r * 4.4);
    ctx.globalAlpha = 1;
  }
  if (e.typeId === 'boss') {
    drawCapitalShip(ctx, e, t, col, r);
  } else if (e.typeId === 'death') {
    drawReaperShip(ctx, e, t, col, r);
  } else {
    const variant = ENEMY_SHIP_VARIANT[e.typeId] || 'fighter';
    drawShipHull(ctx, variant, col, r, t, e);
  }
  if (e.typeId !== 'boss' && e.typeId !== 'death') drawEnemySignature(e, t, ctx);
}
const enemySpriteCache = {};
function enemySprite(typeId, frame) {
  const spriteScale = { enemy_spark: 1.6, enemy_magma: 1.35, enemy_crystal: 1.5, enemy_bone: 1.3, enemy_mutant: 1.45, enemy_horror: 1.25, enemy_plague: 1.3, enemy_guardian: 1.55, enemy_angel: 1.35 }[typeId] || 1;
  const res = (DEV && DEV.lowQuality) ? 320 : 512;
  const key = typeId + '|' + frame + '|' + spriteScale + '|' + res;
  if (enemySpriteCache[key]) return enemySpriteCache[key];
  const size = res;
  const c = makeCanvas(size, size);
  const g = c.getContext('2d');
  const def = ENEMY_TYPES[typeId];
  const mock = {
    typeId, color: def ? def.color : '#c084fc', r: 20,
    x: 0, y: 0, vx: 1, vy: 0, primed: false, primeT: 0.85,
    hitT: 0, poisonColor: null, dead: false
  };
  R.skipGlow = false;
  g.translate(size / 2, size / 2);
  g.scale(size / 512, size / 512);
  g.scale(1.4, 1.4);
  if (spriteScale !== 1) g.scale(spriteScale, spriteScale);
  drawEnemyShape(mock, frame * 0.12, g);
  g.globalCompositeOperation = 'source-atop';
  const shade = g.createLinearGradient(0, -42, 0, 42);
  shade.addColorStop(0, 'rgba(255,255,255,0.38)');
  shade.addColorStop(0.48, 'rgba(255,255,255,0)');
  shade.addColorStop(1, 'rgba(0,0,0,0.32)');
  g.globalAlpha = 0.8;
  g.fillStyle = shade;
  g.fillRect(-48, -48, 96, 96);
  g.globalCompositeOperation = 'source-over';
  g.globalAlpha = 1;
  enemySpriteCache[key] = c;
  return c;
}

function drawCharFigureTopOld(ctx, ch, t) {
  const c = ch.color;
  const bob = Math.sin(t * 7) * 0.5;
  const base = (() => {
    switch (ch.id) {
      case 'char_sentinel': return '#5b6b83';
      case 'char_brood': return '#2a0f24';
      case 'char_viper': return '#4b3a2b';
      case 'char_bulwark': return '#9a742f';
      case 'weapon_blight': return '#2e4a33';
      case 'char_glacier': return '#264a7a';
      case 'char_wraith': return '#141827';
      default: return '#222c52';
    }
  })();

  ctx.fillStyle = base;
  ctx.beginPath();
  ctx.ellipse(0, 0, 16, 11 + bob, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(-13, 0, 5, 8, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = base;
  ctx.beginPath();
  ctx.arc(2, 8.5, 5, 0, TAU);
  ctx.arc(2, -8.5, 5, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(8,10,20,0.6)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(0, 0, 16, 11 + bob, 0, 0, TAU);
  ctx.stroke();

  ctx.fillStyle = (ch.id === 'char_sentinel' || ch.id === 'char_bulwark') ? '#cbd5e1' : '#d8b9a0';
  ctx.beginPath();
  ctx.arc(12, 0, 6, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(8,10,20,0.6)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  switch (ch.id) {
    case 'char_scout':
      ctx.fillStyle = '#0e1426';
      ctx.beginPath();
      ctx.arc(12, 0, 6.5, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = c;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-2, 8);
      ctx.lineTo(22, 4);
      ctx.stroke();
      ctx.fillStyle = '#fff7d6';
      ctx.beginPath();
      ctx.arc(22, 4, 4 + Math.sin(t * 4) * 0.6, 0, TAU);
      ctx.fill();
      break;
    case 'char_sentinel':
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.arc(12, 0, 6.5, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(8, -2, 8, 4);
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(12, 0, 4, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-3, 8);
      ctx.lineTo(22, 6);
      ctx.stroke();
      ctx.fillStyle = '#8b9bb5';
      ctx.beginPath();
      ctx.arc(-2, -9, 6, 0, TAU);
      ctx.fill();
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(-2, -9, 2.5, 0, TAU);
      ctx.fill();
      break;
    case 'char_brood':
      ctx.fillStyle = '#170818';
      ctx.beginPath();
      ctx.arc(12, 0, 6.5, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#ff4d6d';
      ctx.beginPath();
      ctx.arc(14, -1.5, 1.5, 0, TAU);
      ctx.arc(14, 1.5, 1.5, 0, TAU);
      ctx.fill();
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(21, 0, 5 + Math.sin(t * 4) * 1, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 0.7;
      ctx.drawImage(glowSprite(c, 48), 13, -8, 16, 16);
      ctx.globalAlpha = 1;
      break;
    case 'char_viper':
      ctx.fillStyle = '#382b1f';
      ctx.beginPath();
      ctx.arc(12, 0, 6.5, 0, TAU);
      ctx.fill();
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(14, 0, 2, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = c;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(10, 0, 10, -0.7, 0.7);
      ctx.stroke();
      ctx.strokeStyle = '#d9d9d9';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(2, 6);
      ctx.lineTo(16, 3);
      ctx.stroke();
      ctx.fillStyle = '#3a2d22';
      ctx.beginPath();
      ctx.arc(-14, 0, 4, 0, TAU);
      ctx.fill();
      break;
    case 'char_bulwark':
      ctx.fillStyle = '#d4af37';
      ctx.beginPath();
      ctx.arc(12, 0, 6.5, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(8, -2, 8, 4);
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(10, -8);
      ctx.lineTo(12, -12);
      ctx.lineTo(14, -8);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#e8e0c0';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-4, 8);
      ctx.lineTo(24, 2);
      ctx.stroke();
      ctx.fillStyle = '#fff7d6';
      ctx.beginPath();
      ctx.moveTo(24, 2);
      ctx.lineTo(19, -3);
      ctx.lineTo(29, 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#c0392b';
      ctx.beginPath();
      ctx.arc(-3, -9, 6, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = c;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-7, -12);
      ctx.lineTo(1, -6);
      ctx.stroke();
      break;
    case 'weapon_blight':
      ctx.fillStyle = '#d8d3c8';
      ctx.beginPath();
      ctx.arc(12, 0, 6, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#5c5a52';
      ctx.beginPath();
      ctx.moveTo(15, -3);
      ctx.lineTo(24, 0);
      ctx.lineTo(15, 3);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.arc(10, 0, 1.8, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#6b4a2f';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-3, 8);
      ctx.lineTo(20, 6);
      ctx.stroke();
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(20, 6, 4, 0, TAU);
      ctx.fill();
      break;
    case 'char_glacier':
      ctx.fillStyle = '#e0faff';
      ctx.beginPath();
      ctx.arc(12, 0, 6, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(10, -7);
      ctx.lineTo(12, -11);
      ctx.lineTo(14, -7);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#a5f3fc';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-3, 8);
      ctx.lineTo(21, 5);
      ctx.stroke();
      ctx.fillStyle = '#e0faff';
      ctx.beginPath();
      ctx.moveTo(21, -3);
      ctx.lineTo(27, 5);
      ctx.lineTo(21, 13);
      ctx.lineTo(15, 5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(224,250,255,0.85)';
      ctx.beginPath();
      ctx.moveTo(-10, -8);
      ctx.lineTo(-6, -12);
      ctx.lineTo(-2, -8);
      ctx.lineTo(-6, -4);
      ctx.closePath();
      ctx.fill();
      break;
    case 'char_wraith':
      ctx.fillStyle = '#0b0f1e';
      ctx.beginPath();
      ctx.arc(12, 0, 6.5, 0, TAU);
      ctx.fill();
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(13.5, -1.5, 1.3, 0, TAU);
      ctx.arc(13.5, 1.5, 1.3, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = c;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-4, 8);
      ctx.lineTo(17, 5);
      ctx.moveTo(-4, -8);
      ctx.lineTo(17, -5);
      ctx.stroke();
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(17, 5);
      ctx.lineTo(21, 2);
      ctx.lineTo(16, 9);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(17, -5);
      ctx.lineTo(21, -2);
      ctx.lineTo(16, -9);
      ctx.closePath();
      ctx.fill();
      break;
    default:
      break;
  }
  ctx.globalAlpha = 0.3;
  ctx.drawImage(glowSprite(c, 48), -24, -24, 48, 48);
  ctx.globalAlpha = 1;
}

function drawCharFigureOld2(ctx, ch, t) {
  const c = ch.color;
  const r = 13;
  const bob = Math.sin(t * 7) * 0.4;
  const body = (() => {
    switch (ch.id) {
      case 'char_sentinel': return '#5b6b83';
      case 'char_brood': return '#2a0f24';
      case 'char_viper': return '#4b3a2b';
      case 'char_bulwark': return '#9a742f';
      case 'weapon_blight': return '#2e4a33';
      case 'char_glacier': return '#264a7a';
      case 'char_wraith': return '#141827';
      default: return '#222c52';
    }
  })();
  const head = (ch.id === 'char_sentinel' || ch.id === 'char_bulwark') ? '#cbd5e1' : '#d8b9a0';

  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.arc(-8, 0, 5 + bob, 0, TAU);
  ctx.fill();
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(8,10,20,0.6)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = head;
  ctx.beginPath();
  ctx.arc(9, 0, 6, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(8,10,20,0.6)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  switch (ch.id) {
    case 'char_scout':
      ctx.fillStyle = '#0e1426';
      ctx.beginPath();
      ctx.arc(9, 0, 6.2, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = c;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-2, 6);
      ctx.lineTo(20, 2);
      ctx.stroke();
      ctx.fillStyle = '#fff7d6';
      ctx.beginPath();
      ctx.arc(20, 2, 4 + Math.sin(t * 4) * 0.6, 0, TAU);
      ctx.fill();
      break;
    case 'char_sentinel':
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.arc(9, 0, 6.2, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(6, -2, 7, 4);
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(9, 0, 3.5, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-3, 7);
      ctx.lineTo(21, 5);
      ctx.stroke();
      ctx.fillStyle = '#8b9bb5';
      ctx.beginPath();
      ctx.arc(-8, -5, 5, 0, TAU);
      ctx.fill();
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(-8, -5, 2, 0, TAU);
      ctx.fill();
      break;
    case 'char_brood':
      ctx.fillStyle = '#170818';
      ctx.beginPath();
      ctx.arc(9, 0, 6.2, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#ff4d6d';
      ctx.beginPath();
      ctx.arc(11, -1.5, 1.3, 0, TAU);
      ctx.arc(11, 1.5, 1.3, 0, TAU);
      ctx.fill();
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(19, 0, 4.5 + Math.sin(t * 4) * 0.8, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 0.7;
      ctx.drawImage(glowSprite(c, 48), 11, -8, 16, 16);
      ctx.globalAlpha = 1;
      break;
    case 'char_viper':
      ctx.fillStyle = '#382b1f';
      ctx.beginPath();
      ctx.arc(9, 0, 6.2, 0, TAU);
      ctx.fill();
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(11, 0, 2, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = c;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(8, 0, 9, -0.7, 0.7);
      ctx.stroke();
      ctx.strokeStyle = '#d9d9d9';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(1, 5);
      ctx.lineTo(14, 2);
      ctx.stroke();
      ctx.fillStyle = '#3a2d22';
      ctx.beginPath();
      ctx.arc(-9, 0, 3.5, 0, TAU);
      ctx.fill();
      break;
    case 'char_bulwark':
      ctx.fillStyle = '#d4af37';
      ctx.beginPath();
      ctx.arc(9, 0, 6.2, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(6, -2, 7, 4);
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(7, -7);
      ctx.lineTo(9, -11);
      ctx.lineTo(11, -7);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#e8e0c0';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-3, 7);
      ctx.lineTo(23, 1);
      ctx.stroke();
      ctx.fillStyle = '#fff7d6';
      ctx.beginPath();
      ctx.moveTo(23, 1);
      ctx.lineTo(18, -4);
      ctx.lineTo(28, 7);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#c0392b';
      ctx.beginPath();
      ctx.arc(-8, -6, 5, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = c;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-11, -9);
      ctx.lineTo(-5, -3);
      ctx.stroke();
      break;
    case 'weapon_blight':
      ctx.fillStyle = '#d8d3c8';
      ctx.beginPath();
      ctx.arc(9, 0, 5.5, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#5c5a52';
      ctx.beginPath();
      ctx.moveTo(12, -3);
      ctx.lineTo(21, 0);
      ctx.lineTo(12, 3);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.arc(7, 0, 1.6, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#6b4a2f';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-2, 7);
      ctx.lineTo(18, 5);
      ctx.stroke();
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(18, 5, 3.5, 0, TAU);
      ctx.fill();
      break;
    case 'char_glacier':
      ctx.fillStyle = '#e0faff';
      ctx.beginPath();
      ctx.arc(9, 0, 5.5, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(7, -6);
      ctx.lineTo(9, -10);
      ctx.lineTo(11, -6);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#a5f3fc';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-2, 7);
      ctx.lineTo(19, 4);
      ctx.stroke();
      ctx.fillStyle = '#e0faff';
      ctx.beginPath();
      ctx.moveTo(19, -3);
      ctx.lineTo(25, 4);
      ctx.lineTo(19, 11);
      ctx.lineTo(13, 4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(224,250,255,0.85)';
      ctx.beginPath();
      ctx.moveTo(-10, -7);
      ctx.lineTo(-6, -11);
      ctx.lineTo(-2, -7);
      ctx.lineTo(-6, -3);
      ctx.closePath();
      ctx.fill();
      break;
    case 'char_wraith':
      ctx.fillStyle = '#0b0f1e';
      ctx.beginPath();
      ctx.arc(9, 0, 6.2, 0, TAU);
      ctx.fill();
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(10.5, -1.5, 1.2, 0, TAU);
      ctx.arc(10.5, 1.5, 1.2, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = c;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-4, 7);
      ctx.lineTo(16, 4);
      ctx.moveTo(-4, -7);
      ctx.lineTo(16, -4);
      ctx.stroke();
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(16, 4);
      ctx.lineTo(20, 1);
      ctx.lineTo(15, 8);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(16, -4);
      ctx.lineTo(20, -1);
      ctx.lineTo(15, -8);
      ctx.closePath();
      ctx.fill();
      break;
    default:
      break;
  }
  ctx.globalAlpha = 0.3;
  ctx.drawImage(glowSprite(c, 48), -22, -22, 44, 44);
  ctx.globalAlpha = 1;
}

const CHAR_SHIP = {
  char_scout: 'playerShip3_blue',
  char_sentinel: 'playerShip1_red',
  char_brood: 'playerShip2_red',
  char_viper: 'playerShip2_orange',
  char_bulwark: 'playerShip1_orange',
  char_blight: 'playerShip3_green',
  char_glacier: 'playerShip1_blue',
  char_wraith: 'playerShip2_blue'
};
// remastered 素材没有的配色，用画布染色补上
const CHAR_SHIP_TINT = {
  char_sentinel: '#fda4af',
  char_wraith: '#c4b5fd'
};
// 敌人：按机动力/体型映射到 Kenney 5款敌机造型（颜色用各自的角色色染色）
const ENEMY_SPRITE = {
  enemy_swarm: 'enemyRed1', enemy_spark: 'enemyRed1', enemy_blaze: 'enemyRed1', enemy_mutant: 'enemyRed1', enemy_acolyte: 'enemyRed1',
  enemy_phantom: 'enemyRed2', enemy_wisp: 'enemyRed2', enemy_tundra: 'enemyRed2', enemy_arbiter: 'enemyRed2',
  enemy_hulk: 'enemyRed3', enemy_crystal: 'enemyRed3', enemy_hound: 'enemyRed3', enemy_corruptor: 'enemyRed3', enemy_bone: 'enemyRed3',
  enemy_ram: 'enemyRed4', enemy_gel: 'enemyRed4', enemy_magma: 'enemyRed4', enemy_spitter: 'enemyRed4',
  enemy_void: 'enemyRed4', enemy_plague: 'enemyRed4', enemy_frost: 'enemyRed4', enemy_ash: 'enemyRed4', enemy_gilt: 'enemyRed4', enemy_guardian: 'enemyRed4', enemy_angel: 'enemyRed4',
  enemy_bastion: 'enemyRed5', enemy_golem: 'enemyRed5', enemy_warden: 'enemyRed5', enemy_brute: 'enemyRed5', enemy_horror: 'enemyRed5'
};
// BOSS：extension 大船（颜色用 BOSS_DEFS 角色色染色）
const BOSS_SPRITE = {
  boss_queen: 'spaceShips_003',
  boss_forge: 'spaceShips_001',
  boss_glacier: 'spaceShips_002',
  boss_nesteye: 'spaceShips_007',
  boss_archon: 'spaceShips_009'
};
// 陨石贴图：落地随机款（大号）
const METEOR_BIG = ['meteorGrey_big1', 'meteorGrey_big2', 'meteorGrey_big3', 'meteorBrown_big1'];
const METEOR_BIG_POOL = ['meteorGrey_big1', 'meteorGrey_big2', 'meteorGrey_big3', 'meteorGrey_big4', 'meteorBrown_big1', 'meteorBrown_big2', 'meteorBrown_big3', 'meteorBrown_big4'];
const METEOR_MED_POOL = ['meteorGrey_med1', 'meteorGrey_med2', 'meteorBrown_med1', 'meteorBrown_med3'];
const METEOR_SMALL_POOL = ['meteorGrey_small1', 'meteorGrey_small2', 'meteorBrown_small1', 'meteorBrown_small2', 'meteorGrey_tiny1', 'meteorBrown_tiny1'];
function pickMeteor(seed, r) {
  const pool = r >= 48 ? METEOR_BIG_POOL : r >= 30 ? METEOR_MED_POOL : METEOR_SMALL_POOL;
  return pool[Math.floor(seeded(seed) * pool.length) % pool.length];
}
const shipSpriteCache = {};
const shipTintCache = {};
function getShipSprite(name) {
  if (!shipSpriteCache[name]) {
    const img = new Image();
    img.src = 'assets/ships/' + name + '.png';
    shipSpriteCache[name] = img;
  }
  return shipSpriteCache[name];
}
function getTintedShip(name, tint) {
  const key = name + '|' + tint;
  if (shipTintCache[key]) return shipTintCache[key];
  const base = getShipSprite(name);
  if (!base || !base.complete || base.naturalWidth === 0) return null;
  const c = makeCanvas(base.naturalWidth, base.naturalHeight);
  const g = c.getContext('2d');
  g.drawImage(base, 0, 0);
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = hexA(tint, 0.55);
  g.fillRect(0, 0, c.width, c.height);
  shipTintCache[key] = c;
  return c;
}

// 懒加载：不再在启动时一次性创建全部贴图 Image。
// 优先在空闲时机分批预热，避免卡启动，同时尽量让敌人/BOSS 出现前就已就位（减少中途回退成矢量图）。
const SPRITE_LOAD_ORDER = [
  ...Object.values(CHAR_SHIP),
  ...Object.values(ENEMY_SPRITE),
  ...Object.values(BOSS_SPRITE),
  ...METEOR_BIG_POOL,
  ...METEOR_MED_POOL,
  ...METEOR_SMALL_POOL
];
let spriteWarmStarted = false;
function warmSpriteCache() {
  if (spriteWarmStarted || typeof Image === 'undefined') return;
  spriteWarmStarted = true;
  const names = [...new Set(SPRITE_LOAD_ORDER)];
  let i = 0;
  const batch = 3;
  const schedule = (fn) => {
    if (typeof requestIdleCallback === 'function') requestIdleCallback(fn, { timeout: 900 });
    else setTimeout(fn, 24);
  };
  const tick = () => {
    for (let k = 0; k < batch && i < names.length; k++) getShipSprite(names[i++]);
    if (i < names.length) schedule(tick);
  };
  schedule(tick);
}

// 预热一帧内最可能肉眼可见的“星语者”主界面飞船，保证菜单首屏就出贴图，其余全部交给懒加载。
function warmMenuShip() {
  if (typeof Image === 'undefined') return;
  const ch = CHARACTERS.find(x => x.id === 'char_scout');
  const sprName = ch && CHAR_SHIP[ch.id];
  if (sprName) getShipSprite(sprName);
}

function drawCharFigure(ctx, ch, t) {
  const c = ch.color;
  // 玩家飞船：使用 Kenney 素材贴图（机头朝上，转到机头朝右与原有矢量朝向一致）
  if (typeof Image !== 'undefined') {
    const sprName = CHAR_SHIP[ch.id];
    if (sprName) {
      const tint = CHAR_SHIP_TINT[ch.id];
      const spr = tint ? getTintedShip(sprName, tint) : getShipSprite(sprName);
      const ok = tint ? spr !== null : (spr && spr.complete && spr.naturalWidth > 0);
      if (ok) {
      const bob = Math.sin(t * 7) * 0.5;
      const size = 34;
      ctx.save();
      ctx.translate(0, bob * 0.4);
      ctx.rotate(Math.PI / 2);
      ctx.drawImage(spr, -size / 2, -size / 2, size, size);
      ctx.restore();
      return;
      }
    }
  }
  const bob = Math.sin(t * 7) * 0.5;
  const pulse = 1 + Math.sin(t * 9) * 0.05;
  const variant = ch.id === 'char_wraith' || ch.id === 'char_viper' ? 'interceptor'
    : ch.id === 'char_bulwark' ? 'heavy'
      : ch.id === 'weapon_blight' ? 'gunship'
        : ch.id === 'char_glacier' ? 'fighter'
          : ch.id === 'char_brood' ? 'swarm'
            : ch.id === 'char_sentinel' ? 'fighter'
              : 'interceptor';
  const dark = '#0b1020';
  ctx.fillStyle = dark;
  if (variant === 'interceptor') {
    ctx.beginPath();
    ctx.moveTo(17, 0);
    ctx.lineTo(2, -7);
    ctx.lineTo(-14, -15);
    ctx.lineTo(-9, 0);
    ctx.lineTo(-14, 15);
    ctx.lineTo(2, 7);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = c;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(9, 0);
    ctx.lineTo(-3, 0);
    ctx.stroke();
  } else if (variant === 'fighter') {
    ctx.beginPath();
    ctx.moveTo(16, 0);
    ctx.lineTo(2, -11);
    ctx.lineTo(-12, -8);
    ctx.lineTo(-8, 0);
    ctx.lineTo(-12, 8);
    ctx.lineTo(2, 11);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = c;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  } else if (variant === 'gunship') {
    ctx.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3;
      const rr = 13;
      if (k === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
      else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = c;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = dark;
    ctx.fillRect(-20, -6, 7, 12);
    ctx.strokeStyle = c;
    ctx.strokeRect(-20, -6, 7, 12);
  } else {
    ctx.beginPath();
    ctx.moveTo(14, -5);
    ctx.lineTo(8, -14);
    ctx.lineTo(-10, -10);
    ctx.lineTo(-14, -4);
    ctx.lineTo(-10, 10);
    ctx.lineTo(-4, 14);
    ctx.lineTo(10, 10);
    ctx.lineTo(14, 5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = c;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(3, 0, 3.2 * pulse, 0, TAU);
  ctx.fill();
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.arc(3, 0, 1.7, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 0.75;
  ctx.drawImage(glowSprite(c, 48), -20, -9, 18, 18);
  ctx.globalAlpha = 1;
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.arc(-14, -4.5 + bob * 0.4, 2.4, 0, TAU);
  ctx.arc(-14, 4.5 - bob * 0.4, 2.4, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(10, -2);
  ctx.lineTo(10, 2);
  ctx.stroke();
}
function drawCharFigureLegacy(ctx, ch, t) {
  const c = ch.color;
  const cape = Math.sin(t * 9) * 4;
  switch (ch.id) {
    case 'char_sentinel': {
      ctx.fillStyle = '#5b6b83';
      ctx.beginPath();
      ctx.ellipse(0, 2, 15, 16, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#8b9bb5';
      ctx.beginPath();
      ctx.ellipse(-8, -2, 7, 6, 0, 0, TAU);
      ctx.ellipse(8, -2, 7, 6, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.arc(0, -5, 12, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-7, -8, 14, 3);
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(0, -15, 5, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(10, 12);
      ctx.lineTo(26, -14);
      ctx.stroke();
      ctx.fillStyle = '#8b9bb5';
      ctx.beginPath();
      ctx.moveTo(-12, 4);
      ctx.lineTo(-24, 10);
      ctx.lineTo(-22, 22);
      ctx.lineTo(-12, 24);
      ctx.lineTo(-3, 20);
      ctx.lineTo(-5, 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(-13, 14, 4, 0, TAU);
      ctx.fill();
      break;
    }
    case 'char_brood': {
      ctx.fillStyle = '#2a0f24';
      ctx.beginPath();
      ctx.ellipse(0, 3, 14, 16, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#170818';
      ctx.beginPath();
      ctx.moveTo(-9, -10);
      ctx.lineTo(0, -20);
      ctx.lineTo(9, -10);
      ctx.lineTo(5, -16);
      ctx.lineTo(0, -10);
      ctx.lineTo(-5, -16);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ff4d6d';
      ctx.beginPath();
      ctx.arc(-5, -5, 2.5, 0, TAU);
      ctx.arc(5, -5, 2.5, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = c;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(8, 12);
      ctx.lineTo(20, -14);
      ctx.stroke();
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(20, -14, 5 + Math.sin(t * 4) * 1.2, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 0.7;
      ctx.drawImage(glowSprite(c, 48), 12, -22, 16, 16);
      ctx.globalAlpha = 1;
      break;
    }
    case 'char_viper': {
      ctx.fillStyle = '#4b3a2b';
      ctx.beginPath();
      ctx.ellipse(0, 4, 13, 16, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#382b1f';
      ctx.beginPath();
      ctx.arc(0, -6, 11, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(2, -6, 3.5, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = c;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(8, -2, 12, -0.9, 1.2);
      ctx.stroke();
      ctx.strokeStyle = '#d9d9d9';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(18, -12);
      ctx.lineTo(26, -6);
      ctx.moveTo(18, -12);
      ctx.lineTo(20, 0);
      ctx.stroke();
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.moveTo(18, -12);
      ctx.lineTo(14, -15);
      ctx.lineTo(16, -9);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'char_bulwark': {
      ctx.fillStyle = '#9a742f';
      ctx.beginPath();
      ctx.ellipse(0, 2, 15, 16, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#7c5c22';
      ctx.beginPath();
      ctx.ellipse(-9, -2, 7, 6, 0, 0, TAU);
      ctx.ellipse(9, -2, 7, 6, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#d4af37';
      ctx.beginPath();
      ctx.arc(0, -5, 12, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-7, -8, 14, 3);
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(-3, -15);
      ctx.lineTo(0, -22);
      ctx.lineTo(3, -15);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#e8e0c0';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(9, 12);
      ctx.lineTo(28, -18);
      ctx.stroke();
      ctx.fillStyle = '#fff7d6';
      ctx.beginPath();
      ctx.moveTo(28, -18);
      ctx.lineTo(22, -24);
      ctx.lineTo(34, -12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#c0392b';
      ctx.beginPath();
      ctx.moveTo(-11, 4);
      ctx.lineTo(-23, 10);
      ctx.lineTo(-21, 22);
      ctx.lineTo(-11, 24);
      ctx.lineTo(-2, 20);
      ctx.lineTo(-4, 8);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = c;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-14, 6);
      ctx.lineTo(-8, 22);
      ctx.stroke();
      break;
    }
    case 'weapon_blight': {
      ctx.fillStyle = '#2e4a33';
      ctx.beginPath();
      ctx.ellipse(0, 3, 14, 17, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#d8d3c8';
      ctx.beginPath();
      ctx.ellipse(0, -6, 9, 7, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#5c5a52';
      ctx.beginPath();
      ctx.moveTo(6, -9);
      ctx.lineTo(18, -3);
      ctx.lineTo(6, -3);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.arc(-3, -7, 2, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#6b4a2f';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(8, 12);
      ctx.lineTo(22, -16);
      ctx.stroke();
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(22, -16, 5 + Math.sin(t * 3) * 1, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 0.6;
      ctx.drawImage(glowSprite(c, 48), 14, -24, 16, 16);
      ctx.globalAlpha = 1;
      break;
    }
    case 'char_glacier': {
      ctx.fillStyle = '#264a7a';
      ctx.beginPath();
      ctx.ellipse(0, 3, 14, 17, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#e0faff';
      ctx.beginPath();
      ctx.moveTo(-5, -16);
      ctx.lineTo(0, -24);
      ctx.lineTo(5, -16);
      ctx.lineTo(2, -22);
      ctx.lineTo(-2, -22);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(2, -6, 3.5, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#a5f3fc';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(9, 12);
      ctx.lineTo(22, -14);
      ctx.stroke();
      ctx.fillStyle = '#e0faff';
      ctx.beginPath();
      ctx.moveTo(22, -22);
      ctx.lineTo(28, -14);
      ctx.lineTo(22, -6);
      ctx.lineTo(16, -14);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(224,250,255,0.85)';
      ctx.beginPath();
      ctx.moveTo(-18, -8);
      ctx.lineTo(-14, -12);
      ctx.lineTo(-10, -8);
      ctx.lineTo(-14, -4);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'char_wraith': {
      ctx.fillStyle = '#141827';
      ctx.beginPath();
      ctx.ellipse(0, 4, 12, 17, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#0b0f1e';
      ctx.beginPath();
      ctx.arc(0, -7, 10, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(-4, -7, 2.5, 0, TAU);
      ctx.arc(4, -7, 2.5, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#c4b5fd';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-10, 10);
      ctx.lineTo(-22, -12);
      ctx.moveTo(10, 10);
      ctx.lineTo(22, -12);
      ctx.stroke();
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(-22, -12);
      ctx.lineTo(-26, -17);
      ctx.lineTo(-18, -10);
      ctx.closePath();
      ctx.moveTo(22, -12);
      ctx.lineTo(26, -17);
      ctx.lineTo(18, -10);
      ctx.closePath();
      ctx.fill();
      break;
    }
    default: {
      ctx.fillStyle = '#151d38';
      ctx.beginPath();
      ctx.moveTo(-12, 16);
      ctx.quadraticCurveTo(-24, 4 + cape, -14, -14 + cape * 0.5);
      ctx.quadraticCurveTo(-4, -2, 2, 14);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#222c52';
      ctx.beginPath();
      ctx.ellipse(0, 3, 14, 16, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#0e1426';
      ctx.beginPath();
      ctx.arc(0, -4, 13, Math.PI * 0.98, Math.PI * 2.02);
      ctx.fill();
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(3, -5, 4.5 + Math.sin(t * 4) * 0.6, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = c;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(9, 13);
      ctx.lineTo(24, -14);
      ctx.stroke();
      ctx.fillStyle = '#fff7d6';
      ctx.beginPath();
      ctx.arc(24, -14, 4.5, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 0.8;
      ctx.drawImage(glowSprite('#fff7d6', 48), 17, -21, 14, 14);
      ctx.globalAlpha = 1;
    }
  }
  ctx.strokeStyle = 'rgba(8,10,20,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 2, 15, 17, 0, 0, TAU);
  ctx.stroke();
  ctx.fillStyle = 'rgba(8,10,20,0.85)';
  ctx.beginPath();
  ctx.ellipse(-6, 18, 4, 3, 0, 0, TAU);
  ctx.ellipse(6, 18, 4, 3, 0, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 0.3;
  ctx.drawImage(glowSprite(c, 48), -24, -24, 48, 48);
  ctx.globalAlpha = 1;
}

function drawPlayer(t) {
  const ctx = R.ctx;
  const p = G.player;
  if (!p) return;
  const blink = p.invuln > 0 && Math.sin(t * 34) > 0 ? 0.42 : 1;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.globalAlpha = 0.42;
  ctx.drawImage(glowSprite(G.char.color, 128), -44, -44, 88, 88);
  ctx.globalAlpha = 1;
  ctx.save();
  ctx.rotate(p.face);
  ctx.globalAlpha = blink;
  drawCharFigure(ctx, G.char, t);
  ctx.globalAlpha = 0.65 * blink;
  ctx.drawImage(glowSprite(G.char.color, 48), -30, -9, 20, 18);
  ctx.globalAlpha = 1;
  ctx.restore();
  if (p.hurtT > 0) {
    const k = Math.min(1, p.hurtT / 0.35);
    const rr = p.r * 2.2;
    const flash = Math.max(0, 1 - p.hurtT / 0.08);
    ctx.globalCompositeOperation = 'source-atop';
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, rr);
    g.addColorStop(0, `rgba(255,${220 + Math.round(flash * 35)},${200 + Math.round(flash * 55)},${k * 0.8})`);
    g.addColorStop(0.55, `rgba(255,80,110,${k * 0.65})`);
    g.addColorStop(1, 'rgba(255,60,90,0)');
    ctx.fillStyle = g;
    ctx.fillRect(-rr, -rr, rr * 2, rr * 2);
    ctx.globalCompositeOperation = 'source-over';
  }
  if (p.shield > 0) {
    const sr = p.r * 1.9;
    const pulse = 1 + Math.sin(t * 4) * 0.04;
    const grad = ctx.createRadialGradient(0, 0, sr * 0.3, 0, 0, sr * pulse);
    grad.addColorStop(0, 'rgba(168,85,247,0.05)');
    grad.addColorStop(0.8, 'rgba(168,85,247,0.16)');
    grad.addColorStop(1, 'rgba(168,85,247,0.02)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(0, 0, sr * pulse, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(196,132,252,0.85)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, sr * pulse, 0, TAU); ctx.stroke();
    ctx.strokeStyle = 'rgba(168,85,247,0.25)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, 0, sr * pulse, 0, TAU); ctx.stroke();
  }
  ctx.restore();
}
function drawOrbitals(t) {
  const ctx = R.ctx;
  const p = G.player;
  if (!p) return;
  for (const o of G.orbitals) {
    const x = p.x + Math.cos(o.angle) * o.radius;
    const y = p.y + Math.sin(o.angle) * o.radius;
    ctx.strokeStyle = 'rgba(150,170,255,0.14)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(p.x, p.y, o.radius, 0, TAU);
    ctx.stroke();
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(o.angle + Math.PI / 2);
    ctx.scale(o.giant || 1, o.giant || 1);
    const col = o.weaponId === 'weapon_solar' ? '#fbbf24' : '#a5b4fc';
    ctx.globalAlpha = 0.5;
    if (!(DEV && DEV.lowQuality)) ctx.drawImage(glowSprite(col, 64), -30, -30, 60, 60);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#0b1020';
    ctx.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3;
      const rr = 13;
      if (k === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
      else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(18, -5);
    ctx.lineTo(28, 0);
    ctx.lineTo(18, 5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, TAU);
    ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 0.35 + Math.sin(t * 12 + o.angle * 3) * 0.2;
    if (!(DEV && DEV.lowQuality)) ctx.drawImage(glowSprite(col, 48), x - 24, y - 24, 48, 48);
    ctx.globalAlpha = 1;
  }
}
function drawProjectiles(t) {
  const ctx = R.ctx;
  const cam = G.cam;
  const vw = window.innerWidth, vh = window.innerHeight;
  const x0 = cam.x - vw / 2 / (R.zoom || 1) - 80, x1 = cam.x + vw / 2 / (R.zoom || 1) + 80;
  const y0 = cam.y - vh / 2 / (R.zoom || 1) - 80, y1 = cam.y + vh / 2 / (R.zoom || 1) + 80;
  const LQ = !!(DEV && DEV.lowQuality);
  for (const pr of G.projectiles) {
    if (pr.x < x0 || pr.x > x1 || pr.y < y0 || pr.y > y1) continue;
    const gs = pr.giant || 1;
    if (pr.kind === 'turretPellet') {
      const a = Math.atan2(pr.vy, pr.vx);
      ctx.globalAlpha = 0.55;
      if (!LQ)       ctx.drawImage(glowSprite('#3b82f6', 64), pr.x - 22, pr.y - 22, 44, 44);
      ctx.globalAlpha = 1;
      ctx.save();
      ctx.translate(pr.x, pr.y);
      ctx.rotate(a);
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(-12, -5, 22, 10);
      ctx.fillStyle = '#bfdbfe';
      ctx.fillRect(-12, -1.5, 22, 3);
      ctx.restore();
    } else if (pr.kind === 'weapon_laser') {
      const a = Math.atan2(pr.vy, pr.vx);
      const bcol = pr.color || '#6ee7ff';
      ctx.globalAlpha = 0.6;
      if (!LQ)       ctx.drawImage(glowSprite(bcol, 64), pr.x - 20 * gs, pr.y - 20 * gs, 40 * gs, 40 * gs);
      ctx.globalAlpha = 1;
      ctx.save();
      ctx.translate(pr.x, pr.y);
      ctx.rotate(a);
      ctx.scale(gs, gs);
      const tg = ctx.createLinearGradient(-30, 0, 0, 0);
      tg.addColorStop(0, hexA(bcol, 0));
      tg.addColorStop(1, hexA(bcol, 0.55));
      ctx.fillStyle = tg;
      ctx.fillRect(-30, -3, 30, 6);
      ctx.fillStyle = bcol;
      ctx.fillRect(-4, -4, 14, 8);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(8, -2, 8, 4);
      ctx.restore();
    } else if (pr.kind === 'weapon_swarm') {
      const a = Math.atan2(pr.vy, pr.vx);
      ctx.globalAlpha = 0.55;
      if (!LQ)       ctx.drawImage(glowSprite('#f472b6', 64), pr.x - 18 * gs, pr.y - 18 * gs, 36 * gs, 36 * gs);
      ctx.globalAlpha = 1;
      ctx.save();
      ctx.translate(pr.x, pr.y);
      ctx.rotate(a);
      ctx.scale(gs, gs);
      ctx.fillStyle = '#0b1020';
      ctx.beginPath();
      ctx.moveTo(12, 0);
      ctx.lineTo(-8, -5);
      ctx.lineTo(-5, 0);
      ctx.lineTo(-8, 5);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#f472b6';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#f472b6';
      ctx.fillRect(-12, -1.5, 5, 3);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(5, 0, 2, 0, TAU);
      ctx.fill();
      ctx.restore();
    } else if (pr.kind === 'weapon_gyro') {
      const a = pr.t / pr.dur * TAU * 2;
      ctx.globalAlpha = 0.5;
      if (!LQ)       ctx.drawImage(glowSprite(pr.color, 64), pr.x - 26 * gs, pr.y - 26 * gs, 52 * gs, 52 * gs);
      ctx.globalAlpha = 1;
      ctx.save();
      ctx.translate(pr.x, pr.y);
      ctx.rotate(a);
      ctx.scale(gs, gs);
      ctx.strokeStyle = pr.color || '#d9a066';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, 14, -0.7, 0.7);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 14, Math.PI - 0.7, Math.PI + 0.7);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, TAU);
      ctx.fill();
      ctx.restore();
    } else if (pr.kind === 'crescent') {
      const rot = pr.t * 10 + Math.atan2(pr.vy, pr.vx);
      const cc = pr.burn ? '#fcd34d' : '#c7d2fe';
      const cl = pr.burn ? '#fff3c4' : '#eef2ff';
      ctx.globalAlpha = 0.55;
      if (!LQ)       ctx.drawImage(glowSprite(cc, 64), pr.x - 20 * gs, pr.y - 20 * gs, 40 * gs, 40 * gs);
      ctx.globalAlpha = 1;
      ctx.save();
      ctx.translate(pr.x, pr.y);
      ctx.rotate(rot);
      ctx.scale(gs, gs);
      ctx.fillStyle = cl;
      ctx.beginPath();
      ctx.arc(0, 0, 12, -1.1, 1.1);
      ctx.arc(0, 0, 6, 1.1, -1.1, true);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = cc;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 0, 12, -1.1, 1.1);
      ctx.stroke();
      ctx.restore();
    } else if (pr.kind === 'weapon_spear') {
      const a = pr.dir !== undefined ? pr.dir : Math.atan2(pr.vy, pr.vx);
      const sz = (pr.size || 1) * gs;
      const L = !!pr.longinus;
      const tail = L ? -22 : -14;
      const head = L ? 22 : 14;
      const tip = L ? 36 : 24;
      const thick = L ? 4.2 : 3.0;
      ctx.globalAlpha = L ? 0.72 : 0.55;
      if (!LQ)       ctx.drawImage(glowSprite(L ? '#fff7d6' : '#fde68a', 96), pr.x - (L ? 42 : 24) * sz, pr.y - (L ? 42 : 24) * sz, (L ? 84 : 48) * sz, (L ? 84 : 48) * sz);
      ctx.globalAlpha = 1;
      ctx.save();
      ctx.translate(pr.x, pr.y);
      ctx.rotate(a);
      ctx.scale(sz, sz);
      const shaft = ctx.createLinearGradient(tail, 0, head, 0);
      shaft.addColorStop(0, '#8a5a12');
      shaft.addColorStop(0.45, '#fde68a');
      shaft.addColorStop(1, '#fff7d6');
      ctx.fillStyle = shaft;
      ctx.fillRect(tail, -thick, head - tail, thick * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(tail, -thick * 0.4, head - tail, thick * 0.8);
      ctx.fillStyle = '#fff7d6';
      ctx.beginPath();
      ctx.moveTo(head, -7);
      ctx.lineTo(tip, 0);
      ctx.lineTo(head, 7);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else if (pr.kind === 'weapon_dart') {
      const a = Math.atan2(pr.vy, pr.vx);
      ctx.globalAlpha = 0.5;
      if (!LQ)       ctx.drawImage(glowSprite('#c4b5fd', 64), pr.x - 16 * gs, pr.y - 16 * gs, 32 * gs, 32 * gs);
      ctx.globalAlpha = 1;
      ctx.save();
      ctx.translate(pr.x, pr.y);
      ctx.rotate(a);
      ctx.scale(gs, gs);
      ctx.fillStyle = '#0b1020';
      ctx.beginPath();
      ctx.moveTo(14, 0);
      ctx.lineTo(-8, -4);
      ctx.lineTo(-5, 0);
      ctx.lineTo(-8, 4);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#c4b5fd';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(3, 0, 1.8, 0, TAU);
      ctx.fill();
      ctx.restore();
    } else if (pr.kind === 'weapon_ice') {
      const a = Math.atan2(pr.vy, pr.vx);
      ctx.globalAlpha = 0.55;
      if (!LQ)       ctx.drawImage(glowSprite('#a5f3fc', 64), pr.x - 18 * gs, pr.y - 18 * gs, 36 * gs, 36 * gs);
      ctx.globalAlpha = 1;
      ctx.save();
      ctx.translate(pr.x, pr.y);
      ctx.rotate(a);
      ctx.scale(gs, gs);
      ctx.fillStyle = '#e0faff';
      ctx.beginPath();
      ctx.moveTo(14, 0);
      ctx.lineTo(0, -8);
      ctx.lineTo(-10, 0);
      ctx.lineTo(0, 8);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    } else if (pr.kind === 'enemyBolt') {
      const a = Math.atan2(pr.vy, pr.vx);
      const col = pr.color || '#ff4d6d';
      ctx.globalAlpha = 0.6;
      if (!LQ)       ctx.drawImage(glowSprite(col, 48), pr.x - 12, pr.y - 12, 24, 24);
      ctx.globalAlpha = 1;
      ctx.save();
      ctx.translate(pr.x, pr.y);
      ctx.rotate(a);
      ctx.fillStyle = col;
      ctx.fillRect(-12, -3, 18, 6);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-4, -1.5, 8, 3);
      ctx.restore();
    } else {
      ctx.globalAlpha = 0.55;
      if (!LQ)       ctx.drawImage(glowSprite(pr.color || '#7dd3fc', 64), pr.x - 16 * gs, pr.y - 16 * gs, 32 * gs, 32 * gs);
      ctx.globalAlpha = 1;
      ctx.fillStyle = pr.color || '#7dd3fc';
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, 5 * gs, 0, TAU);
      ctx.fill();
    }
  }
}
function drawEnemyBeams(t) {
  const ctx = R.ctx;
  for (const bm of G.enemyBeams || []) {
    const ex = bm.x + Math.cos(bm.a) * bm.len;
    const ey = bm.y + Math.sin(bm.a) * bm.len;
    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.strokeStyle = bm.color;
    ctx.lineWidth = bm.width * 4;
    ctx.beginPath();
    ctx.moveTo(bm.x, bm.y);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = bm.width * 1.8;
    ctx.stroke();
    ctx.globalAlpha = 0.95;
    ctx.lineWidth = bm.width * 0.55;
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.drawImage(glowSprite(bm.color, 128), ex - bm.width, ey - bm.width, bm.width * 2, bm.width * 2);
    ctx.restore();
  }
  const boss = G.boss;
  if (boss && boss.beh && boss.beh.breathT > 0) {
    const bx = boss.x, by = boss.y;
    const a = boss.beh.breathA || 0;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(a);
    ctx.globalAlpha = 0.16 + Math.sin(t * 24) * 0.05;
    const grad = ctx.createLinearGradient(0, 0, 430, 0);
    grad.addColorStop(0, '#a5f3fc');
    grad.addColorStop(1, 'rgba(165,243,252,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(boss.r, -95);
    ctx.lineTo(430, -35);
    ctx.lineTo(430, 35);
    ctx.lineTo(boss.r, 95);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 0.8;
    ctx.strokeStyle = '#e0faff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(boss.r, 0);
    ctx.lineTo(430, 0);
    ctx.stroke();
    ctx.restore();
  }
}

function drawBeamOld(t) {
  const ctx = R.ctx;
  const b = G.beam;
  const p = G.player;
  if (!b || !p) return;
  ctx.save();
  ctx.translate(p.x, p.y);

  if (b.phase === 'charge') {
    const prog = clamp(b.t / b.chargeT, 0, 1);
    ctx.globalAlpha = 0.2 + prog * 0.5;
    ctx.drawImage(glowSprite('#ffe94d', 128), -50 * prog, -50 * prog, 100 * prog, 100 * prog);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = `rgba(255,238,80,${0.4 + prog * 0.5})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 24 + prog * 24, 0, TAU);
    ctx.stroke();
    for (let k = 0; k < 4; k++) {
      const a = t * 3 + k * Math.PI / 2;
      ctx.fillStyle = `rgba(255,238,80,${0.5 + prog * 0.4})`;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * (30 + prog * 22), Math.sin(a) * (30 + prog * 22), 2.5 + prog * 1.5, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  const beams = b.phase === 'orbit' ? 2 : 1;
  let flick = 0.85 + Math.sin(t * 60) * 0.15;
  if (b.phase === 'fire') flick *= Math.min(1, b.t / 0.12, (b.dur - b.t) / 0.14);

  ctx.globalAlpha = 0.3 * flick;
  ctx.drawImage(glowSprite('#fde68a', 128), -64, -64, 128, 128);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(255,240,200,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 30 + Math.sin(t * 5) * 3, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,240,200,0.28)';
  ctx.beginPath();
  ctx.arc(0, 0, 44 + Math.sin(t * 5 + 1.7) * 4, 0, TAU);
  ctx.stroke();

  for (let i = 0; i < beams; i++) {
    const a = b.phase === 'orbit' ? b.orbitA + b.t * 1.6 + (i === 0 ? 0 : Math.PI) : b.dir;
    ctx.save();
    ctx.rotate(a);
    const w = b.st.width;
    const len = b.st.range;
    let grad = ctx.createLinearGradient(0, 0, len, 0);
    grad.addColorStop(0, `rgba(255,226,150,${0.2 * flick})`);
    grad.addColorStop(0.5, `rgba(255,205,120,${0.14 * flick})`);
    grad.addColorStop(1, 'rgba(255,205,120,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(-24, -w * 1.6, len + 24, w * 3.2);
    grad = ctx.createLinearGradient(0, -w / 2, 0, w / 2);
    grad.addColorStop(0, `rgba(255,246,214,${0.9 * flick})`);
    grad.addColorStop(0.5, `rgba(255,222,150,${0.95 * flick})`);
    grad.addColorStop(1, `rgba(255,246,214,${0.55 * flick})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, -w / 2, len, w);
    ctx.fillStyle = `rgba(255,255,255,${0.95 * flick})`;
    ctx.fillRect(0, -w * 0.14, len, w * 0.28);
    ctx.globalAlpha = 0.35 * flick;
    for (let k = 0; k < 3; k++) {
      const sx = ((t * (120 + k * 60) + k * 137) % (len + 120)) - 60;
      const sy = -w * 0.35 + k * w * 0.35;
      ctx.fillStyle = '#fffbe8';
      ctx.beginPath();
      ctx.ellipse(sx, sy, 22, 2.2, 0, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (let k = 0; k < 3; k++) {
      const x = len * (0.22 + 0.26 * k);
      const rr = w * (0.75 + 0.2 * Math.sin(t * 4 + k * 2.1));
      ctx.strokeStyle = `rgba(255,240,200,${0.45 * flick})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(x, 0, rr, rr * 0.42, t * 1.4 + k, 0, TAU);
      ctx.stroke();
    }
    ctx.globalAlpha = 0.65 * flick;
    ctx.drawImage(glowSprite('#fde68a', 128), len - 60, -60, 120, 120);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = `rgba(255,240,200,${0.75 * flick})`;
    ctx.lineWidth = 1.8;
    for (let k = 0; k < 8; k++) {
      const ra = t * 2.2 + k * Math.PI / 4;
      ctx.beginPath();
      ctx.moveTo(len + Math.cos(ra) * 10, Math.sin(ra) * 10);
      ctx.lineTo(len + Math.cos(ra) * (26 + Math.sin(t * 7 + k) * 6), Math.sin(ra) * (26 + Math.sin(t * 7 + k) * 6));
      ctx.stroke();
    }
    ctx.fillStyle = '#fffef5';
    ctx.beginPath();
    ctx.arc(len, 0, 7 + Math.sin(t * 22) * 1.5, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  if (beams === 2) {
    ctx.save();
    ctx.rotate(b.dir + Math.PI / 2);
    ctx.globalAlpha = 0.14 * flick;
    ctx.fillStyle = '#fff7d6';
    ctx.fillRect(-26, -220, 52, 440);
    ctx.globalAlpha = 0.25 * flick;
    ctx.fillRect(-6, -220, 12, 440);
    ctx.globalAlpha = 1;
    ctx.restore();
  }
  ctx.restore();
}

function drawBeam(t) {
  const ctx = R.ctx;
  const b = G.beam;
  const p = G.player;
  if (!b || !p) return;
  ctx.save();
  ctx.translate(p.x, p.y);

  if (b.phase === 'charge') {
    const prog = clamp(b.t / b.chargeT, 0, 1);
    ctx.globalAlpha = 0.2 + prog * 0.5;
    ctx.drawImage(glowSprite('#fde68a', 128), -50 * prog, -50 * prog, 100 * prog, 100 * prog);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = `rgba(255,240,200,${0.4 + prog * 0.5})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 22 + prog * 22, 0, TAU);
    ctx.stroke();
    for (let k = 0; k < 4; k++) {
      const a = t * 3 + k * Math.PI / 2;
      ctx.fillStyle = `rgba(255,240,200,${0.5 + prog * 0.4})`;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * (28 + prog * 20), Math.sin(a) * (28 + prog * 20), 2.5 + prog * 1.5, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  let flick = 0.9 + Math.sin(t * 70) * 0.1;
  if (b.phase === 'fire') flick *= Math.min(1, b.t / 0.1, (b.dur - b.t) / 0.12);
  if (b.phase === 'pulse') flick *= clamp((b.pulseFlash || 0) / 0.24, 0, 1);
  const side = b.st.raySpread || 0.45;
  const angles = b.phase === 'pulse'
    ? [0, -side, side].map(off => b.baseA + off)
    : (b.cross
      ? (b.lockA !== undefined ? [b.lockA, b.lockB, b.orbitA, b.orbitA + Math.PI] : [0, 1, 2, 3].map(i => b.orbitA + i * Math.PI / 2))
      : [b.dir]);

  ctx.globalCompositeOperation = 'lighter';
  const corePulse = 15 + Math.sin(t * 6) * 3;
  ctx.drawImage(glowSprite('#9be8ff', 96), -corePulse * 2.2, -corePulse * 2.2, corePulse * 4.4, corePulse * 4.4);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(0, -corePulse);
  ctx.lineTo(corePulse * 0.72, 0);
  ctx.lineTo(0, corePulse);
  ctx.lineTo(-corePulse * 0.72, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = `rgba(155,232,255,${0.5 * flick})`;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, corePulse * 1.5, t * 2, t * 2 + TAU * 0.55);
  ctx.stroke();

  for (const a of angles) {
    ctx.save();
    ctx.rotate(a);
    const w = Math.max(6, b.st.width);
    const len = b.st.range;
    const edgeCol = b.phase === 'cross' ? '140,220,255' : '255,224,80';

    ctx.strokeStyle = `rgba(${edgeCol},${0.10 * flick})`;
    ctx.lineWidth = w * 2.6;
    ctx.setLineDash([26, 16]);
    ctx.lineDashOffset = -t * 220;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(len, 0);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = `rgba(${edgeCol},${0.26 * flick})`;
    ctx.lineWidth = w * 0.72;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(len, 0);
    ctx.stroke();

    ctx.strokeStyle = `rgba(255,255,255,${0.95 * flick})`;
    ctx.lineWidth = Math.max(2.5, w * 0.18);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(len, 0);
    ctx.stroke();

    ctx.strokeStyle = `rgba(${edgeCol},${0.55 * flick})`;
    ctx.lineWidth = Math.max(1, w * 0.07);
    ctx.beginPath();
    ctx.moveTo(0, -w * 0.46);
    ctx.lineTo(len, -w * 0.1);
    ctx.moveTo(0, w * 0.46);
    ctx.lineTo(len, w * 0.1);
    ctx.stroke();

    for (let k = 0; k < 5; k++) {
      const px = (t * (520 + k * 110) + k * (len / 5)) % (len + 120) - 60;
      ctx.fillStyle = `rgba(255,255,255,${(0.5 + 0.5 * Math.sin(t * 9 + k * 2)) * flick})`;
      ctx.beginPath();
      ctx.ellipse(px, 0, w * 0.42, Math.max(1.4, w * 0.09), 0, 0, TAU);
      ctx.fill();
    }

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(len, 0, 5 + Math.sin(t * 22) * 1.5, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = `rgba(${edgeCol},${0.7 * flick})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(len + 8, -9);
    ctx.lineTo(len + 14, 9);
    ctx.moveTo(len + 8, 9);
    ctx.lineTo(len + 14, -9);
    ctx.stroke();
    ctx.restore();
  }
  ctx.globalCompositeOperation = 'source-over';
  ctx.restore();
}

function drawEffectsAir(t) {
  const ctx = R.ctx;
  if (DEV && DEV.lowQuality) return;
  for (const ef of G.effects) {
    const ex = ef.type === 'lightning' ? ef.points[0].x : ef.x;
    const ey = ef.type === 'lightning' ? ef.points[0].y : ef.y;
    if (Math.abs(ex - G.cam.x) > window.innerWidth / 2 / (R.zoom || 1) + 420 || Math.abs(ey - G.cam.y) > window.innerHeight / 2 / (R.zoom || 1) + 420) continue;
    if (ef.type === 'ring') {
      const prog = 1 - ef.t / ef.max;
      const r = lerp(ef.r0, ef.r1, prog);
      const alpha = Math.max(0, 1 - prog);
      const heavyFx = G.enemies.length > 500 || !!(DEV && DEV.lowQuality);
      ctx.globalAlpha = alpha * 0.75;
      ctx.globalCompositeOperation = 'lighter';
      if (!heavyFx) ctx.drawImage(glowSprite(ef.color, 96), ef.x - r, ef.y - r, r * 2, r * 2);
      ctx.globalCompositeOperation = 'source-over';
      softRing(ctx, ef.x, ef.y, r, ef.color, (ef.width || 5) * (0.6 + prog * 0.4), alpha);
      ctx.globalAlpha = 1;
    } else if (ef.type === 'cross') {
      const prog = 1 - ef.t / ef.max;
      const alpha = Math.max(0, 1 - prog);
      const half = (ef.len || 260) / 2;
      const w = ef.width || 60;
      ctx.save();
      ctx.translate(ef.x, ef.y);
      ctx.rotate(ef.dir || 0);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = alpha * 0.55;
      ctx.fillStyle = hexA(ef.color || '#fff7d6', alpha * 0.55);
      ctx.fillRect(-half, -w / 2, half * 2, w);
      ctx.fillRect(-w / 2, -half, w, half * 2);
      ctx.globalAlpha = alpha * 0.9;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-half, -w * 0.16, half * 2, w * 0.32);
      ctx.fillRect(-w * 0.16, -half, w * 0.32, half * 2);
      ctx.restore();
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    } else if (ef.type === 'fan') {
      const prog = 1 - ef.t / ef.max;
      const alpha = Math.max(0, 1 - prog);
      const r = (ef.len || 300) * (0.45 + 0.55 * prog);
      const half = (ef.angle || 1.2) / 2;
      ctx.save();
      ctx.translate(ef.x, ef.y);
      ctx.rotate(ef.dir || 0);
      ctx.globalCompositeOperation = 'lighter';
      const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, r);
      grad.addColorStop(0, hexA(ef.color || '#f97316', 0.85 * alpha));
      grad.addColorStop(0.55, hexA(ef.color || '#f97316', 0.35 * alpha));
      grad.addColorStop(1, 'rgba(249,115,22,0)');
      ctx.globalAlpha = alpha;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r, -half, half);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = hexA('#fff7d6', alpha * 0.35);
      for (let i = 0; i < 3; i++) {
        const ta = -half + half * i;
        const tr = r * (0.7 + (i % 2) * 0.12);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(ta - 0.16) * tr * 0.9, Math.sin(ta - 0.16) * tr * 0.9);
        ctx.lineTo(Math.cos(ta + 0.16) * tr * 0.9, Math.sin(ta + 0.16) * tr * 0.9);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    } else if (ef.type === 'lightning') {
      const pts = ef.points;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.32;
      ctx.strokeStyle = ef.color;
      ctx.lineWidth = 13;
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const pt = pts[i];
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x + rand(-7, 7), pt.y + rand(-7, 7));
      }
      ctx.stroke();
      ctx.globalAlpha = 0.95;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3.2;
      ctx.stroke();
      for (let i = 1; i < pts.length; i++) {
        const mx = (pts[i - 1].x + pts[i].x) / 2;
        const my = (pts[i - 1].y + pts[i].y) / 2;
        ctx.globalAlpha = 0.5;
        ctx.drawImage(glowSprite(ef.color, 48), mx - 10, my - 10, 20, 20);
      }
      ctx.restore();
    } else if (ef.type === 'meteor') {
      const prog = 1 - ef.t / ef.max;
      const y = ef.y - (ef.t / ef.max) * 520;
      const ac = G.levelTheme === 'volcano' ? '#fb923c' : G.levelTheme === 'ice' ? '#7dd3fc' : G.levelTheme === 'corrupt' ? '#a855f7' : G.levelTheme === 'sanctum' ? '#fde68a' : '#37e0ff';
      const rr = 22 + prog * 10;
      // 飞船尾焰同款：锥形渐变火焰 + 粒子（黄色，朝下落反方向）
      const fl = 30 + Math.sin(t * 19 + ef.x * 0.01) * 6 + Math.sin(t * 43 + ef.y * 0.01) * 4;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const fg = ctx.createLinearGradient(ef.x, y - rr * 0.7, ef.x, y - rr * 0.7 - fl - 26);
      fg.addColorStop(0, 'rgba(252,211,77,0.95)');
      fg.addColorStop(0.45, 'rgba(251,146,60,0.5)');
      fg.addColorStop(1, 'rgba(251,146,60,0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(ef.x - rr * 0.62, y - rr * 0.72);
      ctx.lineTo(ef.x, y - rr * 0.7 - fl - 26);
      ctx.lineTo(ef.x + rr * 0.62, y - rr * 0.72);
      ctx.closePath();
      ctx.fill();
      for (let i = 0; i < 6; i++) {
        const tt = 0.18 + i * 0.13;
        const fade = Math.max(0, 1 - tt);
        const px = ef.x + Math.sin(t * 9 - i * 1.1) * 5 * tt;
        const py = y - rr * 0.72 - (fl + 26) * tt;
        ctx.globalAlpha = fade * 0.55;
        ctx.drawImage(glowSprite('#fcd34d', 32), px - 7, py - 7, 14, 14);
      }
      ctx.restore();
      // 陨石本体：Kenney 中号灰陨石（未加载时回退六边形岩石）
      const mSpr = typeof Image !== 'undefined' ? getShipSprite('meteorGrey_med1') : null;
      if (mSpr && mSpr.complete && mSpr.naturalWidth > 0) {
        const w = rr * 2.1, h = w * mSpr.naturalHeight / mSpr.naturalWidth;
        ctx.drawImage(mSpr, ef.x - w / 2, y - h / 2, w, h);
      } else {
        ctx.save();
        ctx.translate(ef.x, y);
        ctx.rotate(t * 3 + ef.x * 0.02);
        ctx.fillStyle = '#0b1020';
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = k * TAU / 6;
          const rk = rr * (0.78 + seeded(ef.x + ef.y + k) * 0.28);
          if (k === 0) ctx.moveTo(Math.cos(a) * rk, Math.sin(a) * rk);
          else ctx.lineTo(Math.cos(a) * rk, Math.sin(a) * rk);
        }
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = hexA(ac, 0.75);
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = hexA('#ffffff', 0.9);
        ctx.beginPath();
        ctx.arc(rr * 0.2, -rr * 0.2, 2.5, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }
  }
}

function drawParticles(t) {
  const ctx = R.ctx;
  if (DEV && DEV.lowQuality) return;
  const cam = G.cam;
  const vw = window.innerWidth, vh = window.innerHeight;
  const x0 = cam.x - vw / 2 / (R.zoom || 1) - 70, x1 = cam.x + vw / 2 / (R.zoom || 1) + 70;
  const y0 = cam.y - vh / 2 / (R.zoom || 1) - 70, y1 = cam.y + vh / 2 / (R.zoom || 1) + 70;
  for (const p of G.particles) {
    if (p.x < x0 || p.x > x1 || p.y < y0 || p.y > y1) continue;
    const prog = p.t / p.life;
    const alpha = 1 - prog;
    const heavyFx = G.enemies.length > 500 || !!(DEV && DEV.lowQuality);
    if (p.type === 'after') continue;
    if (p.type === 'ring') {
      const r = lerp(p.r0, p.r1, prog);
      softRing(ctx, p.x, p.y, r, p.color, p.width || 3, alpha * 0.85);
    } else if (p.type === 'spark') {
      ctx.globalAlpha = alpha;
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = p.color;
      ctx.lineWidth = p.size;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - p.vx * 0.045, p.y - p.vy * 0.045);
      ctx.stroke();
      if (!heavyFx) ctx.drawImage(glowSprite(p.color, 48), p.x - p.size * 3, p.y - p.size * 3, p.size * 6, p.size * 6);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(1, p.size * 0.7), 0, TAU);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    } else if (p.type === 'ice') {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = alpha;
      const grad = ctx.createLinearGradient(0, -p.size, 0, p.size);
      grad.addColorStop(0, 'rgba(255,255,255,0.95)');
      grad.addColorStop(1, p.color);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, -p.size);
      ctx.lineTo(p.size * 0.8, p.size * 0.7);
      ctx.lineTo(-p.size * 0.8, p.size * 0.7);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else if (p.type === 'ember') {
      ctx.globalAlpha = alpha * 0.9;
      ctx.globalCompositeOperation = 'lighter';
      if (!heavyFx) ctx.drawImage(glowSprite(p.color, 48), p.x - p.size * 2, p.y - p.size * 2, p.size * 4, p.size * 4);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (1 - prog * 0.5), 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#fff7d6';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 0.35, 0, TAU);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    } else if (p.type === 'star') {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot + p.vx * 0.001);
      ctx.globalAlpha = alpha;
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = p.color;
      ctx.lineWidth = p.size * 0.7;
      ctx.beginPath();
      ctx.moveTo(-p.size * 1.6, 0);
      ctx.lineTo(p.size * 1.6, 0);
      ctx.moveTo(0, -p.size * 1.6);
      ctx.lineTo(0, p.size * 1.6);
      ctx.stroke();
      if (!heavyFx) ctx.drawImage(glowSprite(p.color, 48), -p.size * 2, -p.size * 2, p.size * 4, p.size * 4);
      ctx.globalCompositeOperation = 'source-over';
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
  for (const p of G.particles) {
    if (p.type !== 'after') continue;
    if (p.x < x0 || p.x > x1 || p.y < y0 || p.y > y1) continue;
    const prog = p.t / p.life;
    ctx.globalAlpha = (1 - prog) * 0.55;
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, Math.max(1, p.size * (1 - prog * 0.55)), 0, TAU);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  }
  ctx.globalAlpha = 1;
}

function drawFloats() {
  const ctx = R.ctx;
  const cam = G.cam;
  const vw = window.innerWidth, vh = window.innerHeight;
  const x0 = cam.x - vw / 2 / (R.zoom || 1) - 60, x1 = cam.x + vw / 2 / (R.zoom || 1) + 60;
  const y0 = cam.y - vh / 2 / (R.zoom || 1) - 60, y1 = cam.y + vh / 2 / (R.zoom || 1) + 60;
  for (const f of G.floats) {
    if (f.x < x0 || f.x > x1 || f.y < y0 || f.y > y1) continue;
    const prog = f.t / f.life;
    const pop = f.t < 0.12 ? f.t / 0.12 : 1;
    ctx.globalAlpha = 1 - prog;
    ctx.font = `400 ${f.size * pop}px "FusionPixel10", "Microsoft YaHei", sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(4,6,14,0.9)';
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}

function lightSprite(low, vw, vh) {
  const key = (low ? 'low|' : 'hi|') + vw + 'x' + vh;
  if (R.lightKey === key && R.lightSprite) return R.lightSprite;
  R.lightKey = key;
  const rr = Math.max(vw, vh) * 0.72;
  const size = Math.min(1024, Math.ceil(rr * 2));
  if (!R.lightSprite || R.lightSprite.width !== size || R.lightSprite.height !== size) R.lightSprite = makeCanvas(size, size);
  const g = R.lightSprite.getContext('2d');
  g.clearRect(0, 0, size, size);
  const grad = g.createRadialGradient(size / 2, size / 2, low ? 60 : 40, size / 2, size / 2, rr);
  if (low) {
    grad.addColorStop(0, 'rgba(5,7,15,0)');
    grad.addColorStop(0.45, 'rgba(5,7,15,0.12)');
    grad.addColorStop(1, 'rgba(5,7,15,0.45)');
  } else {
    grad.addColorStop(0, 'rgba(5,7,15,0)');
    grad.addColorStop(0.3, 'rgba(5,7,15,0.22)');
    grad.addColorStop(1, 'rgba(5,7,15,0.66)');
  }
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return R.lightSprite;
}

function drawLight() {
  const ctx = R.ctx;
  const p = G.player;
  if (!p) return;
  const vw = window.innerWidth, vh = window.innerHeight;
  const sx = vw / 2 + (p.x - G.cam.x + G.cam.sx) * (R.zoom || 1);
  const sy = vh / 2 + (p.y - G.cam.y + G.cam.sy) * (R.zoom || 1);
  const rr = Math.max(vw, vh) * 0.72;
  const low = !!(DEV && DEV.lowQuality);
  ctx.drawImage(lightSprite(low, vw, vh), sx - rr, sy - rr, rr * 2, rr * 2);
  if (low) return;
  const tkey = 'tint|' + (G.char ? G.char.color : '') + '|' + vw + 'x' + vh;
  if (R.tintKey !== tkey || !R.tintSprite) {
    R.tintKey = tkey;
    if (!R.tintSprite || R.tintSprite.width !== 640) R.tintSprite = makeCanvas(640, 640);
    const g = R.tintSprite.getContext('2d');
    g.clearRect(0, 0, 640, 640);
    const tint = g.createRadialGradient(320, 320, 20, 320, 320, 320);
    tint.addColorStop(0, hexA(G.char.color, 0.1));
    tint.addColorStop(1, hexA(G.char.color, 0));
    g.fillStyle = tint;
    g.fillRect(0, 0, 640, 640);
  }
  ctx.drawImage(R.tintSprite, sx - 320, sy - 320, 640, 640);
}
