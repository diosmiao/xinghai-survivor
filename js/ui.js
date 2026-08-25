const UI = {
  selectedChar: 'char_scout',
  wslotEls: {},
  lastHud: {},
  dashAnimating: false,
  hudEls: null,
  isTouch: ('ontouchstart' in window) || (navigator.maxTouchPoints || 0) > 0
};

function $(id) { return document.getElementById(id); }

function showFatal(err) {
  let el = document.getElementById('fatalBox');
  if (!el) {
    el = document.createElement('div');
    el.id = 'fatalBox';
    el.style.cssText = 'position:fixed;left:10px;top:10px;z-index:99999;background:#111;color:#ff6b6b;padding:12px;font:12px monospace;max-width:92vw;max-height:80vh;overflow:auto;white-space:pre-wrap;border:1px solid #ff6b6b';
    document.body.appendChild(el);
  }
  el.textContent = '捕获到错误：\n' + (err && err.stack ? err.stack : err);
}

function drawIconBg(g, color, size) {
  g.fillStyle = 'rgba(7,11,24,0.92)';
  g.fillRect(0, 0, size, size);
  const grad = g.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  grad.addColorStop(0, hexA(color, 0.20));
  grad.addColorStop(1, hexA(color, 0.04));
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  g.strokeStyle = hexA(color, 0.85);
  g.lineWidth = 2.5;
  g.strokeRect(1.25, 1.25, size - 2.5, size - 2.5);
}

function drawIconShape(g, id, s) {
  const mid = s / 2;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  switch (id) {
    case 'weapon_laser':
      {
        const lg = g.createLinearGradient(mid - 30, 0, mid + 18, 0);
        lg.addColorStop(0, 'rgba(110,231,255,0)');
        lg.addColorStop(0.7, '#6ee7ff');
        lg.addColorStop(1, '#e0faff');
        g.fillStyle = lg;
        g.beginPath();
        g.moveTo(mid - 30, mid - 5);
        g.lineTo(mid + 18, mid - 5);
        g.lineTo(mid + 24, mid);
        g.lineTo(mid + 18, mid + 5);
        g.lineTo(mid - 30, mid + 5);
        g.closePath();
        g.fill();
        g.fillStyle = '#ffffff';
        g.fillRect(mid + 16, mid - 2, 6, 4);
      }
      break;
    case 'weapon_saber':
      g.fillStyle = '#c7d2fe';
      g.beginPath();
      g.arc(mid, mid, 26, -0.9, 0.9);
      g.arc(mid, mid, 14, 0.9, -0.9, true);
      g.closePath();
      g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.arc(mid + 8, mid - 8, 4, 0, TAU);
      g.fill();
      break;
    case 'weapon_arc':
      g.fillStyle = '#7ef0ff';
      g.beginPath();
      g.moveTo(mid + 6, mid - 30);
      g.lineTo(mid - 16, mid + 2);
      g.lineTo(mid - 2, mid + 2);
      g.lineTo(mid - 6, mid + 30);
      g.lineTo(mid + 18, mid - 4);
      g.lineTo(mid + 4, mid - 4);
      g.closePath();
      g.fill();
      g.fillStyle = '#e0faff';
      g.beginPath();
      g.arc(mid + 10, mid - 24, 3, 0, TAU);
      g.fill();
      break;
    case 'passive_coolant':
      g.strokeStyle = '#4ade80';
      g.lineWidth = 6;
      g.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const yy = mid - 18 + i * 16;
        g.beginPath();
        g.moveTo(mid - 16, yy);
        g.lineTo(mid, yy + 9);
        g.lineTo(mid + 16, yy);
        g.stroke();
      }
      break;
    case 'weapon_plasma':
    case 'weapon_supernova':
      {
        const fl = id === 'weapon_supernova' ? '#f97316' : '#fb923c';
        g.strokeStyle = fl;
        g.lineWidth = 5;
        g.beginPath();
        g.arc(mid, mid, 24, 0, TAU);
        g.stroke();
        g.beginPath();
        g.arc(mid, mid, 17, 0.5, 2.6);
        g.stroke();
        g.fillStyle = '#fff7ed';
        g.beginPath();
        g.arc(mid, mid, 9, 0, TAU);
        g.fill();
        g.fillStyle = fl;
        g.beginPath();
        g.arc(mid, mid, 4, 0, TAU);
        g.fill();
      }
      break;
    case 'weapon_cryo':
    case 'weapon_zero':
      g.strokeStyle = '#a5f3fc';
      g.lineWidth = 5;
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        g.beginPath();
        g.moveTo(mid + Math.cos(a) * 10, mid + Math.sin(a) * 10);
        g.lineTo(mid + Math.cos(a) * 30, mid + Math.sin(a) * 30);
        g.stroke();
        g.beginPath();
        g.moveTo(mid + Math.cos(a + 0.4) * 18, mid + Math.sin(a + 0.4) * 18);
        g.lineTo(mid + Math.cos(a - 0.4) * 26, mid + Math.sin(a - 0.4) * 26);
        g.stroke();
      }
      g.fillStyle = '#e0faff';
      g.beginPath();
      g.arc(mid, mid, 8, 0, TAU);
      g.fill();
      break;
    case 'weapon_rail':
    case 'weapon_deathray':
      {
        const rc = id === 'weapon_deathray' ? '#fff7d6' : '#fde68a';
        g.fillStyle = rc;
        g.fillRect(mid - 30, mid - 7, 60, 14);
        g.fillStyle = '#ffffff';
        g.fillRect(mid - 30, mid - 2, 60, 4);
        g.strokeStyle = hexA(rc, 0.5);
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(mid - 30, mid - 14);
        g.lineTo(mid - 30, mid + 14);
        g.moveTo(mid + 30, mid - 14);
        g.lineTo(mid + 30, mid + 14);
        g.stroke();
      }
      break;
    case 'weapon_swarm':
      {
        g.fillStyle = '#0b1020';
        g.beginPath();
        g.moveTo(mid + 20, mid);
        g.lineTo(mid - 8, mid - 10);
        g.lineTo(mid - 4, mid);
        g.lineTo(mid - 8, mid + 10);
        g.closePath();
        g.fill();
        g.strokeStyle = '#f472b6';
        g.lineWidth = 2.5;
        g.stroke();
        g.fillStyle = '#f472b6';
        g.fillRect(mid - 16, mid - 3, 9, 6);
        g.fillStyle = '#ffffff';
        g.beginPath();
        g.arc(mid + 10, mid, 3, 0, TAU);
        g.fill();
      }
      break;
    case 'weapon_gyro':
    case 'weapon_crimson':
      {
        const ax = id === 'weapon_crimson' ? '#ff6b6b' : '#d9a066';
        g.strokeStyle = ax;
        g.lineWidth = 6;
        g.lineCap = 'round';
        g.beginPath();
        g.arc(mid, mid, 22, -0.8, 0.8);
        g.stroke();
        g.beginPath();
        g.arc(mid, mid, 22, Math.PI - 0.8, Math.PI + 0.8);
        g.stroke();
        g.fillStyle = '#ffffff';
        g.beginPath();
        g.arc(mid, mid, 6, 0, TAU);
        g.fill();
      }
      break;
    case 'weapon_grav':
    case 'weapon_singularity':
      g.fillStyle = '#1b0733';
      g.beginPath();
      g.arc(mid, mid, 24, 0, TAU);
      g.fill();
      g.strokeStyle = id === 'weapon_singularity' ? '#e879f9' : '#c084fc';
      g.lineWidth = 5;
      g.beginPath();
      g.arc(mid, mid, 30, 0.4, 4.2);
      g.stroke();
      g.beginPath();
      g.arc(mid, mid, 16, 3, 6.2);
      g.stroke();
      break;
    case 'weapon_starrain':
      {
        g.fillStyle = '#fcd34d';
        g.beginPath();
        g.moveTo(mid - 16, mid - 7);
        g.lineTo(mid + 6, mid - 7);
        g.lineTo(mid + 16, mid);
        g.lineTo(mid + 6, mid + 7);
        g.lineTo(mid - 16, mid + 7);
        g.closePath();
        g.fill();
        g.fillStyle = '#b45309';
        g.beginPath();
        g.moveTo(mid - 16, mid - 7);
        g.lineTo(mid - 8, mid - 14);
        g.lineTo(mid - 8, mid - 7);
        g.closePath();
        g.fill();
        g.fillStyle = '#fff7d6';
        g.beginPath();
        g.arc(mid + 8, mid, 3, 0, TAU);
        g.fill();
      }
      break;
    case 'weapon_solar':
      g.strokeStyle = '#fbbf24';
      g.lineWidth = 5;
      g.beginPath();
      g.arc(mid, mid, 22, 0, TAU);
      g.stroke();
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        g.beginPath();
        g.moveTo(mid + Math.cos(a) * 27, mid + Math.sin(a) * 27);
        g.lineTo(mid + Math.cos(a) * 38, mid + Math.sin(a) * 38);
        g.stroke();
      }
      g.fillStyle = '#fff7d6';
      g.beginPath();
      g.arc(mid, mid, 9, 0, TAU);
      g.fill();
      break;
    case 'weapon_stormgrid':
      g.strokeStyle = '#8b5cf6';
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(mid + 18, mid - 32);
      g.lineTo(mid - 4, mid + 2);
      g.lineTo(mid + 12, mid + 2);
      g.lineTo(mid - 18, mid + 32);
      g.stroke();
      g.fillStyle = '#c4b5fd';
      g.beginPath();
      g.arc(mid - 24, mid - 20, 5, 0, TAU);
      g.arc(mid + 24, mid + 24, 5, 0, TAU);
      g.fill();
      break;
    case 'weapon_blight':
      {
        g.fillStyle = '#0d1226';
        g.beginPath();
        g.arc(mid, mid, 24, 0, TAU);
        g.fill();
        g.strokeStyle = '#fb7185';
        g.lineWidth = 3;
        g.stroke();
        g.fillStyle = '#fb7185';
        for (let i = 0; i < 3; i++) {
          const a = -1 + i;
          g.beginPath();
          g.arc(mid + Math.cos(a) * 12, mid + Math.sin(a) * 12, 4, 0, TAU);
          g.fill();
        }
        g.fillStyle = '#ffffff';
        g.beginPath();
        g.arc(mid, mid, 5, 0, TAU);
        g.fill();
      }
      break;
    case 'passive_lockon':
      g.strokeStyle = '#fbbf24';
      g.lineWidth = 5;
      g.beginPath();
      g.arc(mid, mid, 22, 0, TAU);
      g.stroke();
      g.beginPath();
      g.moveTo(mid, mid - 30);
      g.lineTo(mid, mid + 30);
      g.moveTo(mid - 30, mid);
      g.lineTo(mid + 30, mid);
      g.stroke();
      g.fillStyle = '#fff7d6';
      g.beginPath();
      g.arc(mid, mid, 7, 0, TAU);
      g.fill();
      break;
    case 'passive_coil':
      g.strokeStyle = '#f472b6';
      g.lineWidth = 6;
      g.beginPath();
      g.arc(mid, mid + 16, 22, Math.PI, 0);
      g.stroke();
      g.fillStyle = '#f472b6';
      g.fillRect(mid - 26, mid - 4, 8, 18);
      g.fillRect(mid + 18, mid - 4, 8, 18);
      break;
    case 'passive_analyser':
      {
        g.fillStyle = '#c084fc';
        g.beginPath();
        g.moveTo(mid, mid - 30);
        g.lineTo(mid + 18, mid - 8);
        g.lineTo(mid + 8, mid + 24);
        g.lineTo(mid - 8, mid + 24);
        g.lineTo(mid - 18, mid - 8);
        g.closePath();
        g.fill();
        g.strokeStyle = '#f3e8ff';
        g.lineWidth = 2.5;
        g.beginPath();
        g.moveTo(mid, mid - 30);
        g.lineTo(mid, mid + 24);
        g.stroke();
        g.fillStyle = '#ffffff';
        g.beginPath();
        g.arc(mid, mid - 2, 5, 0, TAU);
        g.fill();
      }
      break;
    case 'passive_plating':
      g.fillStyle = '#94a3b8';
      g.beginPath();
      g.moveTo(mid, mid - 32);
      g.quadraticCurveTo(mid + 30, mid - 16, mid + 24, mid + 12);
      g.quadraticCurveTo(mid + 10, mid + 30, mid, mid + 34);
      g.quadraticCurveTo(mid - 10, mid + 30, mid - 24, mid + 12);
      g.quadraticCurveTo(mid - 30, mid - 16, mid, mid - 32);
      g.closePath();
      g.fill();
      g.strokeStyle = '#e2e8f0';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(mid, mid - 20);
      g.lineTo(mid, mid + 14);
      g.stroke();
      break;
    case 'passive_nano':
      g.strokeStyle = '#2dd4bf';
      g.lineWidth = 7;
      g.beginPath();
      g.arc(mid, mid, 22, 0, TAU);
      g.stroke();
      g.strokeStyle = '#ccfbf1';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(mid - 12, mid);
      g.lineTo(mid + 12, mid);
      g.moveTo(mid, mid - 12);
      g.lineTo(mid, mid + 12);
      g.stroke();
      break;
    case 'passive_bulk':
      {
        g.fillStyle = '#0d1226';
        g.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = i * Math.PI / 3;
          if (i === 0) g.moveTo(mid + Math.cos(a) * 22, mid + Math.sin(a) * 22);
          else g.lineTo(mid + Math.cos(a) * 22, mid + Math.sin(a) * 22);
        }
        g.closePath();
        g.fill();
        g.strokeStyle = '#fb7185';
        g.lineWidth = 3.5;
        g.stroke();
        g.strokeStyle = '#ffffff';
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(mid - 9, mid);
        g.lineTo(mid + 9, mid);
        g.moveTo(mid, mid - 9);
        g.lineTo(mid, mid + 9);
        g.stroke();
      }
      break;
    case 'passive_thrust':
      {
        g.fillStyle = '#7dd3fc';
        g.beginPath();
        g.moveTo(mid, mid - 30);
        g.lineTo(mid + 16, mid + 8);
        g.lineTo(mid, mid + 2);
        g.lineTo(mid - 16, mid + 8);
        g.closePath();
        g.fill();
        g.fillStyle = '#ffffff';
        g.beginPath();
        g.moveTo(mid, mid - 18);
        g.lineTo(mid + 7, mid + 2);
        g.lineTo(mid, mid - 2);
        g.lineTo(mid - 7, mid + 2);
        g.closePath();
        g.fill();
      }
      break;
    case 'passive_multishot':
      g.strokeStyle = '#a78bfa';
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(mid - 24, mid);
      g.lineTo(mid + 24, mid);
      g.moveTo(mid, mid - 24);
      g.lineTo(mid, mid + 24);
      g.moveTo(mid - 16, mid - 16);
      g.lineTo(mid + 16, mid + 16);
      g.moveTo(mid + 16, mid - 16);
      g.lineTo(mid - 16, mid + 16);
      g.stroke();
      break;
    case 'stat_dmg':
      g.strokeStyle = '#ff5f8f';
      g.lineWidth = 8;
      g.beginPath();
      g.moveTo(mid - 22, mid + 14);
      g.lineTo(mid - 4, mid - 4);
      g.lineTo(mid - 14, mid - 4);
      g.lineTo(mid + 4, mid - 26);
      g.lineTo(mid + 12, mid - 12);
      g.lineTo(mid + 24, mid - 12);
      g.lineTo(mid + 6, mid + 8);
      g.lineTo(mid - 4, mid + 8);
      g.closePath();
      g.stroke();
      break;
    case 'stat_hp':
      g.fillStyle = '#53f0a1';
      g.beginPath();
      g.arc(mid, mid, 20, 0, TAU);
      g.fill();
      g.fillStyle = '#04140c';
      g.beginPath();
      g.arc(mid, mid, 9, 0, TAU);
      g.fill();
      break;
    case 'stat_speed':
      g.strokeStyle = '#37e0ff';
      g.lineWidth = 6;
      g.beginPath();
      g.arc(mid, mid, 24, 0.3, 5.6);
      g.stroke();
      g.fillStyle = '#37e0ff';
      g.beginPath();
      g.moveTo(mid + 14, mid - 16);
      g.lineTo(mid + 26, mid - 8);
      g.lineTo(mid + 8, mid - 6);
      g.closePath();
      g.fill();
      break;
    case 'luck':
      {
        g.strokeStyle = '#ffcf5c';
        g.lineWidth = 4;
        for (let i = 0; i < 3; i++) {
          const rr = 8 + i * 7;
          g.beginPath();
          g.arc(mid, mid, rr, -0.9, 0.9);
          g.stroke();
        }
        g.fillStyle = '#ffcf5c';
        g.beginPath();
        g.arc(mid, mid, 4, 0, TAU);
        g.fill();
      }
      break;
    case 'passive_salvage':
      {
        g.fillStyle = '#fb7185';
        g.beginPath();
        g.arc(mid, mid, 20, 0, TAU);
        g.fill();
        g.fillStyle = '#0d1226';
        for (let i = 0; i < 6; i++) {
          const a = i * Math.PI / 3;
          g.beginPath();
          g.arc(mid + Math.cos(a) * 11, mid + Math.sin(a) * 11, 4, 0, TAU);
          g.fill();
        }
      }
      break;
    case 'stat_pickup':
      g.strokeStyle = '#f472b6';
      g.lineWidth = 4;
      g.beginPath();
      g.arc(mid, mid, 12, 0, TAU);
      g.stroke();
      g.beginPath();
      g.arc(mid, mid, 22, 0, TAU);
      g.stroke();
      g.beginPath();
      g.arc(mid, mid, 30, 0, TAU);
      g.stroke();
      break;
    case 'weapon_spear':
    case 'weapon_javelin':
      {
        const sp = id === 'weapon_javelin' ? '#fff7d6' : '#fde68a';
        const shaft = g.createLinearGradient(mid - 28, 0, mid + 22, 0);
        shaft.addColorStop(0, '#8a5a12');
        shaft.addColorStop(0.5, sp);
        shaft.addColorStop(1, '#fff7d6');
        g.fillStyle = shaft;
        g.fillRect(mid - 28, mid - 3, 50, 6);
        g.fillStyle = sp;
        g.beginPath();
        g.moveTo(mid + 22, mid - 8);
        g.lineTo(mid + 34, mid);
        g.lineTo(mid + 22, mid + 8);
        g.closePath();
        g.fill();
        g.fillStyle = '#ffffff';
        g.fillRect(mid - 28, mid - 1, 50, 2);
      }
      break;
    case 'weapon_tox':
    case 'weapon_nebula':
      g.fillStyle = id === 'weapon_nebula' ? '#86efac' : '#4ade80';
      g.beginPath();
      g.arc(mid - 12, mid, 14, 0, TAU);
      g.arc(mid + 10, mid - 4, 12, 0, TAU);
      g.arc(mid + 14, mid + 10, 10, 0, TAU);
      g.arc(mid - 2, mid + 12, 11, 0, TAU);
      g.fill();
      g.fillStyle = '#f0fdf4';
      g.beginPath();
      g.arc(mid - 6, mid + 2, 4, 0, TAU);
      g.arc(mid + 8, mid - 8, 3, 0, TAU);
      g.fill();
      break;
    case 'weapon_ice':
    case 'weapon_icepike':
      g.fillStyle = id === 'weapon_icepike' ? '#d9f7ff' : '#e0faff';
      g.beginPath();
      g.moveTo(mid, mid - 36);
      g.lineTo(mid + 15, mid - 6);
      g.lineTo(mid + 8, mid + 26);
      g.lineTo(mid, mid + 16);
      g.lineTo(mid - 8, mid + 26);
      g.lineTo(mid - 15, mid - 6);
      g.closePath();
      g.fill();
      g.strokeStyle = '#7dd3fc';
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(mid, mid - 36);
      g.lineTo(mid, mid + 16);
      g.stroke();
      g.beginPath();
      g.moveTo(mid, mid - 8);
      g.lineTo(mid + 15, mid - 6);
      g.moveTo(mid, mid - 8);
      g.lineTo(mid - 15, mid - 6);
      g.stroke();
      g.strokeStyle = 'rgba(255,255,255,0.9)';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(mid - 6, mid + 18);
      g.lineTo(mid - 3, mid - 2);
      g.stroke();
      break;
    case 'weapon_dart':
    case 'weapon_eclipse':
      g.fillStyle = id === 'weapon_eclipse' ? '#d8b4fe' : '#c4b5fd';
      g.beginPath();
      g.moveTo(mid + 26, mid);
      g.lineTo(mid + 4, mid - 6);
      g.lineTo(mid - 16, mid - 4);
      g.lineTo(mid - 16, mid + 4);
      g.lineTo(mid + 4, mid + 6);
      g.closePath();
      g.fill();
      g.fillStyle = '#3b0764';
      g.fillRect(mid - 26, mid - 5, 10, 10);
      break;
    case 'meta_revive':
      {
        g.strokeStyle = '#53f0a1';
        g.lineWidth = 4;
        g.beginPath();
        g.arc(mid, mid, 22, 0.4, 5.9);
        g.stroke();
        g.fillStyle = '#53f0a1';
        g.beginPath();
        g.moveTo(mid + 16, mid - 10);
        g.lineTo(mid + 28, mid - 6);
        g.lineTo(mid + 12, mid + 2);
        g.closePath();
        g.fill();
        g.strokeStyle = '#ffffff';
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(mid - 9, mid);
        g.lineTo(mid + 9, mid);
        g.moveTo(mid, mid - 9);
        g.lineTo(mid, mid + 9);
        g.stroke();
      }
      break;
    case 'weapon_sentry':
    case 'weapon_howitzer':
      {
        const bc = id === 'weapon_howitzer' ? '#f59e0b' : '#3b82f6';
        const bl = id === 'weapon_howitzer' ? '#fde68a' : '#bfdbfe';
        g.fillStyle = bc;
        g.beginPath();
        g.moveTo(mid - 24, mid - 7);
        g.lineTo(mid + 8, mid - 7);
        g.lineTo(mid + 18, mid);
        g.lineTo(mid + 8, mid + 7);
        g.lineTo(mid - 24, mid + 7);
        g.closePath();
        g.fill();
        g.fillStyle = bl;
        g.fillRect(mid - 24, mid - 2, 32, 4);
      }
      break;
    case 'weapon_wing':
    case 'weapon_aces':
      g.fillStyle = id === 'weapon_aces' ? '#fef9c3' : '#ffffff';
      g.beginPath();
      g.moveTo(mid + 22, mid);
      g.lineTo(mid - 14, mid - 18);
      g.lineTo(mid - 14, mid + 18);
      g.closePath();
      g.fill();
      if (id === 'weapon_aces') {
        g.beginPath();
        g.moveTo(mid - 8, mid - 16);
        g.lineTo(mid - 30, mid - 22);
        g.lineTo(mid - 14, mid);
        g.closePath();
        g.fill();
      }
      break;
    case 'passive_corrode':
      g.fillStyle = '#84cc16';
      g.beginPath();
      g.arc(mid - 8, mid + 10, 8, 0, TAU);
      g.arc(mid + 8, mid + 8, 7, 0, TAU);
      g.arc(mid + 4, mid - 14, 6, 0, TAU);
      g.fill();
      break;
    case 'passive_ballistics':
      g.strokeStyle = '#38bdf8';
      g.lineWidth = 6;
      g.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const x = mid - 14 + i * 12;
        g.beginPath();
        g.moveTo(x, mid + 12 - i * 8);
        g.lineTo(x + 18, mid - 6 - i * 4);
        g.stroke();
      }
      break;
    default:
      g.fillStyle = '#e2e8f0';
      g.beginPath();
      g.arc(mid, mid, 18, 0, TAU);
      g.fill();
  }
}

function iconCanvas(id, size = 96) {
  const c = makeCanvas(size, size);
  const g = c.getContext('2d');
  const color = (WEAPONS[id] && WEAPONS[id].color) || (EVO_WEAPONS[id] && EVO_WEAPONS[id].color) ||
    (PASSIVES[id] && PASSIVES[id].color) || (STAT_BOOSTS[id] && STAT_BOOSTS[id].color) || '#7dd3fc';
  drawIconBg(g, color, size);
  g.save();
  g.shadowColor = color;
  g.shadowBlur = 8;
  drawIconShape(g, id, size);
  g.restore();
  return c;
}

function charIconCanvas(ch, size = 96) {
  const c = makeCanvas(size, size);
  const g = c.getContext('2d');
  drawIconBg(g, ch.color, size);
  g.save();
  g.translate(size / 2, size / 2 + 2);
  g.scale(1.45, 1.45);
  drawCharFigure(g, ch, 0);
  g.restore();
  return c;
}

function refreshMuteLabels() {
  const txt = `音效：${AudioSys.muted ? '关' : '开'}`;
  const a = $('muteBtn'), b = $('pauseMuteBtn');
  if (a) a.textContent = txt;
  if (b) b.textContent = txt;
}

function toggleMute() {
  AudioSys.ensure();
  AudioSys.setMuted(!AudioSys.muted);
  refreshMuteLabels();
}

function refreshDmgLabel() {
  const el = $('dmgBtn');
  if (el) el.textContent = `伤害数字：${G.save.dmg ? '开' : '关'}`;
}

function refreshFxLabel() {
  const el = $('fxBtn');
  if (el) el.textContent = `特效：${G.save.fx !== false ? '开' : '关'}`;
}

function refreshSettings() {
  refreshMuteLabels();
  refreshFxLabel();
  refreshDevButton();
  refreshVolSliders();
  const lq = $('settingsLowq');
  if (lq) lq.textContent = `性能模式：${perfLabel()}`;
  const fb = $('fpsBtn');
  if (fb) fb.textContent = `帧数：${G.save.fpsLimit || 120}`;
  const rb = $('resBtn');
  if (rb) rb.textContent = `渲染分辨率：${(G.save.resScale || 2)}x`;
}

function refreshVolSliders() {
  const m = $('musicVol'), s = $('sfxVol');
  if (m) m.value = Math.round(G.save.musicVol * 100);
  if (s) s.value = Math.round(G.save.sfxVol * 100);
}

function initVolSliders() {
  const m = $('musicVol'), s = $('sfxVol');
  if (m) {
    m.addEventListener('input', () => {
      const v = Math.max(0, Math.min(1, parseFloat(m.value) / 100 || 0));
      G.save.musicVol = v;
      AudioSys.setMusicVol(v);
      persistSave();
    });
  }
  if (s) {
    s.addEventListener('input', () => {
      const v = Math.max(0, Math.min(1, parseFloat(s.value) / 100 || 0));
      G.save.sfxVol = v;
      AudioSys.setSfxVol(v);
      persistSave();
    });
  }
}

function toggleDmg() {
  G.save.dmg = !G.save.dmg;
  persistSave();
  refreshDmgLabel();
  AudioSys.sfx('click');
}

function toggleFx() {
  G.save.fx = G.save.fx !== false ? false : true;
  persistSave();
  refreshFxLabel();
  AudioSys.sfx('click');
}

const DEV = { on: false, invincible: false, lockLevel: false, skipUpgrades: false, lowQuality: false, fps: 0, fpsAvg: 60, autoLow: false, autoLowT: 0, autoRestoreT: 0, perfMode: 'off', locked: new Set() };
window.DEV = DEV;

function syncLowQuality() {
  DEV.lowQuality = DEV.perfMode === 'on' || (DEV.perfMode === 'auto' && DEV.autoLow);
  return DEV.lowQuality;
}

function perfLabel() {
  if (DEV.perfMode === 'on') return '开';
  if (DEV.perfMode === 'auto') return DEV.autoLow ? '自动(降质中)' : '自动';
  return '关';
}

function updatePerfAuto(raw) {
  if (DEV.perfMode !== 'auto') return;
  DEV.fpsAvg = DEV.fpsAvg * 0.94 + DEV.fps * 0.06;
  if (DEV.autoLow) {
    if (DEV.fpsAvg > 55) DEV.autoRestoreT += raw;
    else DEV.autoRestoreT = 0;
    if (DEV.autoRestoreT >= 4) {
      DEV.autoLow = false;
      DEV.autoRestoreT = 0;
      syncLowQuality();
      document.body.classList.toggle('lowq', DEV.lowQuality);
      resizeRenderer();
      if (G.save) { G.save.lowq = DEV.lowQuality; persistSave(); }
      toast('性能模式', '帧率已恢复，自动关闭降质');
    }
  } else if (DEV.fpsAvg < 30) {
    DEV.autoLowT += raw;
    if (DEV.autoLowT >= 2) {
      DEV.autoLow = true;
      DEV.autoLowT = 0;
      syncLowQuality();
      document.body.classList.toggle('lowq', DEV.lowQuality);
      resizeRenderer();
      if (G.save) { G.save.lowq = DEV.lowQuality; persistSave(); }
      toast('性能模式', '帧率偏低，已自动开启降质');
    }
  } else {
    DEV.autoLowT = 0;
  }
}

function refreshDevButton() {
  const b = $('devBtn');
  if (b) b.textContent = `开发者模式：${DEV.on ? '开' : '关'}`;
  const m = $('menuDevBtn');
  if (m) m.textContent = `开发者模式：${DEV.on ? '开' : '关'}`;
}

function refreshDevStats() {
  const el = $('devStats');
  if (!el) return;
  el.textContent = [
    `FPS ${DEV.fps} · 时间 ${fmtTime(G.time)}`,
    `等级 ${G.level} · 击坠 ${G.kills} · 免选 ${DEV.skipUpgrades ? '开' : '关'}`,
    `敌人 ${G.enemies.length} · 投射物 ${G.projectiles.length}`,
    `粒子 ${G.particles.length} · 拾取 ${G.pickups.length}`,
    `星币 ${Math.floor(G.coins)} · 位置 ${Math.round(G.player ? G.player.x : 0)},${Math.round(G.player ? G.player.y : 0)}`,
    `无敌 ${DEV.invincible ? '开' : '关'} · 等级锁 ${DEV.lockLevel ? '开' : '关'}`,
    `锁定 ${DEV.locked.size} 项`
  ].join('\n');
  const f = $('devFps');
  if (f) f.textContent = `${DEV.fps} FPS`;
  refreshDevButtons();
}

function refreshDevButtons() {
  const wsel = $('devWeaponSel');
  const psel = $('devPassiveSel');
  const wId = wsel ? wsel.value : '';
  const pId = psel ? psel.value : '';
  const labels = {
    heal: `无敌：${DEV.invincible ? '开' : '关'}`,
    lvlock: `等级锁：${DEV.lockLevel ? '开' : '关'}`,
    skipup: `升级免选：${DEV.skipUpgrades ? '开' : '关'}`,
    lowq: `性能模式：${perfLabel()}`,
    wlock: `锁定：${DEV.locked.has('w:' + wId) ? '开' : '关'}`,
    plock: `锁定：${DEV.locked.has('p:' + pId) ? '开' : '关'}`
  };
  const on = {
    heal: DEV.invincible,
    lvlock: DEV.lockLevel,
    skipup: DEV.skipUpgrades,
    lowq: DEV.lowQuality,
    wlock: DEV.locked.has('w:' + wId),
    plock: DEV.locked.has('p:' + pId)
  };
  for (const key in labels) {
    const btn = document.querySelector(`[data-dev="${key}"]`);
    if (btn) {
      btn.textContent = labels[key];
      btn.classList.toggle('on', on[key]);
    }
  }
}

function toggleDevPanel() {
  if (!DEV.on) return;
  const panel = $('devPanel');
  if (panel) {
    panel.classList.toggle('hidden');
    if (!panel.classList.contains('hidden')) refreshDevStats();
  }
}

function toggleDevCollapse() {
  const panel = $('devPanel');
  const btn = $('devCollapseBtn');
  if (!panel || !btn) return;
  const collapsed = panel.classList.toggle('collapsed');
  btn.textContent = collapsed ? '展开' : '收起';
}

function toggleDevMode() {
  DEV.on = !DEV.on;
  const panel = $('devPanel');
  if (panel) {
    panel.classList.toggle('hidden', !DEV.on);
    panel.classList.remove('collapsed');
  }
  const cbtn = $('devCollapseBtn');
  if (cbtn) cbtn.textContent = '收起';
  const hud = $('devHudBtn');
  if (hud) hud.classList.toggle('hidden', !DEV.on);
  refreshDevButton();
  if (DEV.on) refreshDevStats();
  AudioSys.sfx('click');
}

function devAction(action) {
  if (action === 'char') {
    const sel = $('devCharSel');
    if (!sel) return;
    const ch = CHARACTERS.find(c => c.id === sel.value);
    if (!ch) return;
    UI.selectedChar = ch.id;
    if (G.player && G.char) {
      G.char = ch;
      G.boltBurst = null;
      G.player.regen = ch.stats.regen || 0;
      G.player.maxHp = 150 + (ch.stats.hp || 0) + (12 + G.save.meta.meta_vigor * 6);
      G.player.hp = Math.min(G.player.hp, G.player.maxHp);
      G.weapons = [ch.start];
      G.weaponLv = { [ch.start]: 1 };
      G.wcd = { [ch.start]: 0 };
      G.passiveLv = {};
      G.boosts = {};
      G.rebuildOrbitals();
      UI.refreshWeaponStrip();
      UI.refreshPassiveStrip();
    }
    buildCharacterCards();
    toast(`切换到 ${ch.name}`, `初始武器：${WEAPONS[ch.start].name}`);
    AudioSys.sfx('click');
    return;
  }
  if (action === 'lowq') {
    const order = ['off', 'on', 'auto'];
    DEV.perfMode = order[(order.indexOf(DEV.perfMode) + 1) % order.length];
    if (DEV.perfMode !== 'auto') DEV.autoLow = false;
    syncLowQuality();
    if (G.save) {
      G.save.perf = DEV.perfMode;
      G.save.lowq = DEV.lowQuality;
      persistSave();
    }
    document.body.classList.toggle('lowq', DEV.lowQuality);
    resizeRenderer();
    refreshDevButtons();
    return;
  }
  if (!G.player) return;
  const p = G.player;
  switch (action) {
    case 'weapon': {
      const sel = $('devWeaponSel');
      if (sel) devForceWeapon(sel.value);
      break;
    }
    case 'wremove': {
      const sel = $('devWeaponSel');
      if (sel) devRemoveWeapon(sel.value);
      break;
    }
    case 'wminus': {
      const sel = $('devWeaponSel');
      if (sel) devChangeWeapon(sel.value, -1);
      break;
    }
    case 'wplus': {
      const sel = $('devWeaponSel');
      if (sel) devChangeWeapon(sel.value, 1);
      break;
    }
    case 'wlock': {
      const sel = $('devWeaponSel');
      if (sel) devToggleLock('w', sel.value);
      break;
    }
    case 'pminus': {
      const sel = $('devPassiveSel');
      if (sel) devChangePassive(sel.value, -1);
      break;
    }
    case 'pplus': {
      const sel = $('devPassiveSel');
      if (sel) devChangePassive(sel.value, 1);
      break;
    }
    case 'plock': {
      const sel = $('devPassiveSel');
      if (sel) devToggleLock('p', sel.value);
      break;
    }
    case 'lvdown':
      if (G.level > 1) {
        G.level--;
        G.xp = 0;
        G.xpNext = G.xpFor(G.level);
      }
      break;
    case 'lvup':
      if (G.level < MAX_LEVEL) {
        G.level++;
        G.xp = 0;
        G.xpNext = G.xpFor(G.level);
        if (window.DEV && window.DEV.skipUpgrades) {
          G.levelsPending = 0;
        } else {
          G.levelsPending++;
          if (G.state === 'game') {
            G.state = 'levelup';
            G.buildChoices();
            UI.showLevelUp();
          }
        }
      }
      break;
    case 'lvlock':
      DEV.lockLevel = !DEV.lockLevel;
      break;
    case 'skipup':
      DEV.skipUpgrades = !DEV.skipUpgrades;
      if (DEV.skipUpgrades && G.state === 'levelup') {
        G.levelsPending = 0;
        G.state = 'game';
        UI.hideLevelUp();
      }
      break;
    case 'min5':
      devJumpMinute(5);
      break;
    case 'min10':
      devJumpMinute(10);
      break;
    case 'min15':
      devJumpMinute(15);
      break;
    case 'allbuild': {
      for (const id in WEAPONS) {
        const evoId = WEAPONS[id].evo ? WEAPONS[id].evo.id : null;
        if (evoId && G.weapons.includes(evoId)) {
          const ei = G.weapons.indexOf(evoId);
          G.weapons.splice(ei, 1);
          delete G.weaponLv[evoId];
          delete G.wcd[evoId];
        }
        if (!G.weapons.includes(id)) G.weapons.push(id);
        G.weaponLv[id] = 6;
        G.wcd[id] = 0;
      }
      for (const id in PASSIVES) G.passiveLv[id] = 6;
      for (const id of G.weapons.slice()) {
        const w = WEAPONS[id];
        if (w && w.evo && (G.passiveLv[w.evo.passive] || 0) >= w.evo.req) G.checkEvolution(id);
      }
      G.rebuildOrbitals();
      UI.refreshWeaponStrip();
      UI.refreshPassiveStrip();
      // 全解锁：飞船 / 星域 / 局外成长
      for (const c of CHARACTERS) if (!G.save.chars.includes(c.id)) G.save.chars.push(c.id);
      for (const lv of LEVELS) if (!G.save.cleared.includes(lv.id)) G.save.cleared.push(lv.id);
      for (const u of META_UPGRADES) G.save.meta[u.id] = u.max;
      G.save.coins = Math.max(G.save.coins, 999999);
      persistSave();
      buildCharacterCards();
      toast('全解锁', '飞船 / 星域 / 局外成长已全部解锁');
      break;
    }
    case 'kill':
      for (const e of G.enemies.slice()) if (!e.dead) G.killEnemy(e);
      break;
    case 'heal':
      DEV.invincible = !DEV.invincible;
      p.hp = p.maxHp;
      p.invuln = DEV.invincible ? 999 : 0;
      break;
    case 'xp':
      G.gainXp(500);
      break;
    case 'spawn':
      for (let i = 0; i < 20; i++) G.spawnEnemy(G.pickType(), { spawnT: 0.3 });
      break;
    case 'boss':
      G.spawnBoss(LEVELS.find(l => l.id === G.levelId).boss);
      break;
    case 'death':
      G.spawnDeath();
      break;
    case 'coins':
      G.save.coins += 10000;
      G.runCoins += 10000;
      G.coins += 10000;
      persistSave();
      break;
    case 'clear':
      for (const e of G.enemies) e.impaledBy = null;
      G.mistFields = 0;
      G.enemies = [];
      G.enemyById.clear();
      G.projectiles = [];
      G.particles = [];
      G.floats = [];
      G.effects = [];
      G.pickups = [];
      G.enemyBolts = [];
      G.enemyBeams = [];
      break;
  }
  AudioSys.sfx('click');
  refreshDevStats();
}

function baseWeaponForEvo(id) {
  for (const k in WEAPONS) {
    if (WEAPONS[k].evo && WEAPONS[k].evo.id === id) return k;
  }
  return null;
}

function clearEvoRuntime(id) {
  if (id === 'weapon_deathray') G.beam = null;
  if (id === 'weapon_starrain') G.boltBurst = null;
  if (id === 'weapon_nebula' || id === 'weapon_tox') {
    G.mistFields = 0;
    G.effects = G.effects.filter(e => !(e.type === 'field' && e.kind === 'weapon_tox'));
  }
  if (id === 'weapon_singularity') {
    G.effects = G.effects.filter(e => !(e.type === 'field' && e.kind === 'weapon_singularity'));
  }
  if (id === 'weapon_blight') {
    G.effects = G.effects.filter(e => !(e.type === 'field' && e.kind === 'nest'));
  }
  if (id === 'weapon_supernova' || id === 'weapon_zero' || id === 'weapon_stormgrid') {
    G.effects = G.effects.filter(e => !(e.type === 'field' && (e.kind === 'weapon_supernova' || e.kind === 'weapon_zero' || e.kind === 'cold' || e.kind === 'stormField' || e.kind === 'static')));
  }
}

function devForceWeapon(id) {
  if (!WEAPONS[id] && !EVO_WEAPONS[id]) return;
  if (DEV.locked.has('w:' + id)) return;
  G.boltBurst = null;
  G.beam = null;
  if (WEAPONS[id]) {
    const evoId = WEAPONS[id].evo ? WEAPONS[id].evo.id : null;
    if (evoId && G.weapons.includes(evoId)) {
      const ei = G.weapons.indexOf(evoId);
      clearEvoRuntime(evoId);
      G.weapons[ei] = id;
      delete G.weaponLv[evoId];
      delete G.wcd[evoId];
    } else if (!G.weapons.includes(id)) {
      G.weapons.push(id);
    }
  } else if (EVO_WEAPONS[id]) {
    const baseId = baseWeaponForEvo(id);
    if (baseId && G.weapons.includes(baseId)) {
      const bi = G.weapons.indexOf(baseId);
      G.weapons[bi] = id;
      delete G.weaponLv[baseId];
      delete G.wcd[baseId];
    } else if (!G.weapons.includes(id)) {
      G.weapons.push(id);
    }
  }
  G.weaponLv[id] = 1;
  G.wcd[id] = 0;
  G.rebuildOrbitals();
  UI.refreshWeaponStrip();
}

function devRemoveWeapon(id) {
  const idx = G.weapons.indexOf(id);
  if (idx < 0) {
    const evoId = WEAPONS[id] && WEAPONS[id].evo ? WEAPONS[id].evo.id : null;
    if (!evoId || !G.weapons.includes(evoId)) return;
    id = evoId;
    idx = G.weapons.indexOf(id);
  }
  G.boltBurst = null;
  G.beam = null;
  clearEvoRuntime(id);
  G.weapons.splice(idx, 1);
  delete G.weaponLv[id];
  delete G.wcd[id];
  DEV.locked.delete('w:' + id);
  G.rebuildOrbitals();
  UI.refreshWeaponStrip();
}

function devChangeWeapon(id, delta) {
  if (EVO_WEAPONS[id]) {
    const baseId = baseWeaponForEvo(id);
    if (delta < 0 && baseId) {
      const idx = G.weapons.indexOf(id);
      if (idx >= 0) {
        G.weapons[idx] = baseId;
        delete G.weaponLv[id];
        delete G.wcd[id];
        G.weaponLv[baseId] = WEAPONS[baseId].max;
        G.wcd[baseId] = 0;
        clearEvoRuntime(id);
        G.rebuildOrbitals();
        UI.refreshWeaponStrip();
        toast('已降回', `${WEAPONS[baseId].name} 满级`);
      }
    } else {
      toast('已超载', `${EVO_WEAPONS[id].name} 已超载`);
    }
    return;
  }
  if (!G.weapons.includes(id) && WEAPONS[id] && WEAPONS[id].evo && G.weapons.includes(WEAPONS[id].evo.id)) {
    devChangeWeapon(WEAPONS[id].evo.id, delta);
    return;
  }
  if (!G.weapons.includes(id) || !WEAPONS[id]) return;
  const cur = G.weaponLv[id] || 1;
  const wasMaxed = cur >= WEAPONS[id].max;
  const next = Math.max(1, cur + delta);
  G.weaponLv[id] = Math.min(WEAPONS[id].max, next);
  G.rebuildOrbitals();
  UI.refreshWeaponStrip();
  const evo = WEAPONS[id].evo;
  if (id === 'weapon_rail') G.beam = null;
  if (delta > 0 && evo && wasMaxed && !DEV.locked.has('w:' + id)) {
    G.checkEvolution(id);
  }
}

function devChangePassive(id, delta) {
  if (!PASSIVES[id]) return;
  const cur = G.passiveLv[id] || 0;
  if (cur === 0 && delta < 0) return;
  const next = clamp(cur + delta, 1, PASSIVES[id].max);
  G.passiveLv[id] = next;
  UI.refreshPassiveStrip();
  for (const wid of G.weapons.slice()) {
    const w = WEAPONS[wid];
    if (w && w.evo && w.evo.passive === id && (G.weaponLv[wid] || 0) >= w.max && !DEV.locked.has('w:' + wid)) {
      G.checkEvolution(wid);
    }
  }
}

function devJumpMinute(mins) {
  const t = mins * 60;
  G.time = t;
  G.elapsed = t;
  G.levelsPending = 0;
  for (const e of G.enemies) e.impaledBy = null;
  G.enemies = [];
  G.enemyById.clear();
  G.projectiles = [];
  G.pickups = [];
  G.particles = [];
  G.floats = [];
  G.effects = [];
  G.enemyBolts = [];
  G.enemyBeams = [];
  G.beam = null;
  G.boltBurst = null;
  G.axeStorm = { angle: 0, radius: 76 };
  G.boss = null;
  G.turrets = [];
  G.doves = [];
  G.feathers = [];
  G.mistFields = 0;
  G.bossT = t >= 240 ? 0 : 240 - t;
  G.bossIndex = t >= 720 ? 3 : t >= 600 ? 1 : t >= 300 ? 0 : 0;
  G.deathNext = 900;
  G.milestone = t + 300;
  G.spawnWait = 0;
  UI.hideBossBar();
  toast(`跳到 ${mins} 分钟`, '敌舰强度已同步');
}

function devToggleLock(kind, id) {
  const key = kind + ':' + id;
  if (DEV.locked.has(key)) DEV.locked.delete(key);
  else DEV.locked.add(key);
}

function togglePause() {
  if (G.state === 'game') {
    G.state = 'paused';
    $('pauseScreen').classList.remove('hidden');
    renderBuildList($('buildList'));
    renderEvoGuide();
    refreshMuteLabels();
  } else if (G.state === 'paused') {
    G.state = 'game';
    $('pauseScreen').classList.add('hidden');
  }
}

function openShipSelect(mode) {
  UI._pendingMode = 'campaign';
  const t = $('shipSelectTitle');
  if (t) t.textContent = '选择飞船 · 战役模式';
  buildCharacterCards();
  $('shipSelectScreen').classList.remove('hidden');
}

function buildCharacterCards() {
  const row = $('shipSelectRow');
  row.innerHTML = '';
  for (const ch of CHARACTERS) {
    const unlocked = DEV.on || (G.save.chars || ['char_scout']).includes(ch.id);
    const card = document.createElement('div');
    card.className = 'char-card' + (ch.id === UI.selectedChar ? ' selected' : '') + (unlocked ? '' : ' locked');
    card.dataset.id = ch.id;
    card.innerHTML = '';
    card.appendChild(charIconCanvas(ch, 96));
    const h3 = document.createElement('h3');
    h3.textContent = ch.name;
    const tag = document.createElement('div');
    tag.className = 'tag';
    tag.textContent = ch.tag;
    const p = document.createElement('p');
    p.textContent = ch.desc;
    const bonus = document.createElement('div');
    bonus.className = 'bonus';
    bonus.textContent = ch.bonus;
    card.append(h3, tag, p, bonus);
    if (unlocked) {
      card.addEventListener('click', () => {
        UI.selectedChar = ch.id;
        for (const c of row.children) c.classList.toggle('selected', c.dataset.id === ch.id);
        const nx = $('shipNextBtn');
        if (nx) nx.disabled = false;
        AudioSys.sfx('click');
      });
    } else {
      const lock = document.createElement('div');
      lock.className = 'char-lock';
      lock.textContent = '未解锁';
      const buy = document.createElement('button');
      buy.className = 'buy-char';
      buy.textContent = `购买 ${ch.cost} 星币`;
      buy.disabled = G.save.coins < ch.cost;
      buy.addEventListener('click', e => {
        e.stopPropagation();
        if (G.save.coins < ch.cost) {
          toast('星币不足', `还差 ${ch.cost - Math.floor(G.save.coins)} 星币`);
          return;
        }
        G.save.coins -= ch.cost;
        G.save.chars.push(ch.id);
        persistSave();
        UI.selectedChar = ch.id;
        buildCharacterCards();
        const nx = $('shipNextBtn');
        if (nx) nx.disabled = false;
        if ($('menuCoins')) $('menuCoins').textContent = Math.floor(G.save.coins);
        AudioSys.sfx('coin');
        toast(`解锁 ${ch.name}`, '已自动选择');
      });
      card.append(lock, buy);
    }
    row.appendChild(card);
  }
  const nx = $('shipNextBtn');
  if (nx) nx.disabled = !(DEV.on || (G.save.chars || ['char_scout']).includes(UI.selectedChar));
}

function renderShop() {
  $('shopCoins').textContent = Math.floor(G.save.coins);
  const list = $('shopList');
  list.innerHTML = '';
  for (const u of META_UPGRADES) {
    const lv = G.save.meta[u.id] || 0;
    const row = document.createElement('div');
    row.className = 'shop-row' + (lv >= u.max ? ' maxed' : '');
    row.appendChild(iconCanvas(u.id, 44));
    const info = document.createElement('div');
    const name = document.createElement('div');
    name.className = 'shop-name';
    name.textContent = `${u.name} ${lv}/${u.max}`;
    const desc = document.createElement('div');
    desc.className = 'shop-desc';
    desc.textContent = lv >= u.max ? '已强化至最高等级' : u.desc(lv);
    info.append(name, desc);
    const cost = document.createElement('div');
    cost.className = 'shop-cost';
    const btn = document.createElement('button');
    btn.className = 'buy-btn';
    if (lv >= u.max) {
      btn.textContent = '已满级';
      btn.disabled = true;
    } else {
      const c = u.cost(lv);
      btn.textContent = `升级 ${c} 星币`;
      btn.disabled = G.save.coins < c;
      btn.addEventListener('click', () => {
        if (G.save.coins < c) return;
        disarmReset();
        G.save.coins -= c;
        G.save.meta[u.id] = lv + 1;
        persistSave();
        AudioSys.sfx('coin');
        renderShop();
        if ($('menuCoins')) $('menuCoins').textContent = Math.floor(G.save.coins);
      });
    }
    cost.appendChild(btn);
    row.append(info, cost);
    list.appendChild(row);
  }
}

let resetArmed = false;
let resetTimer = null;

function resetRefund() {
  let total = 0;
  for (const u of META_UPGRADES) {
    const lv = G.save.meta[u.id] || 0;
    for (let l = 0; l < lv; l++) total += u.cost(l);
  }
  return total;
}

function disarmReset() {
  resetArmed = false;
  const btn = $('resetBtn');
  if (btn) { btn.textContent = '重置改造'; btn.classList.remove('armed'); }
  const h = $('resetHint');
  if (h) h.textContent = '';
  if (resetTimer) clearTimeout(resetTimer);
}

function toggleReset() {
  if (!resetArmed) {
    resetArmed = true;
    const btn = $('resetBtn');
    btn.textContent = '确认重置？';
    btn.classList.add('armed');
    $('resetHint').textContent = `将返还 ${resetRefund()} 星币，并清空全部强化`;
    resetTimer = setTimeout(disarmReset, 3000);
    AudioSys.sfx('click');
  } else {
    const refund = resetRefund();
    G.save.coins += refund;
    for (const u of META_UPGRADES) G.save.meta[u.id] = 0;
    persistSave();
    disarmReset();
    renderShop();
    AudioSys.sfx('coin');
  }
}

let deleteArm = {};

function renderSaveScreen() {
  const list = $('saveList');
  if (!list) return;
  list.innerHTML = '';
  const slots = slotsArray();
  for (let i = 0; i < 3; i++) {
    const s = slots[i];
    const card = document.createElement('div');
    card.className = 'save-card';
    const info = document.createElement('div');
    const name = document.createElement('div');
    name.className = 'save-name';
    name.textContent = `${s.name}${i === G.slotIndex ? '（当前）' : ''}`;
    const meta = document.createElement('div');
    meta.className = 'save-meta';
    const metaCount = Object.values(s.meta).reduce((a, b) => a + b, 0);
    const runInfo = s.run && s.run.charId ? ` · 进行中 ${fmtTime(s.run.time)}` : ' · 无进行中存档';
    meta.innerHTML = `星币 <b>${Math.floor(s.coins)}</b> · 最佳 <b>${s.best ? fmtTime(s.best) : '0:00'}</b> · 强化 ${metaCount} 级${runInfo}`;
    info.append(name, meta);
    const actions = document.createElement('div');
    actions.className = 'save-actions';
    const saveBtn = document.createElement('button');
    saveBtn.textContent = '保存到此';
    saveBtn.addEventListener('click', () => saveToSlot(i));
    const loadBtn = document.createElement('button');
    loadBtn.textContent = '读取';
    loadBtn.addEventListener('click', () => loadSlot(i));
    const delBtn = document.createElement('button');
    delBtn.textContent = '删除';
    delBtn.addEventListener('click', () => deleteSlot(i));
    actions.append(saveBtn, loadBtn, delBtn);
    card.append(info, actions);
    list.appendChild(card);
  }
}

function saveToSlot(i) {
  const snap = (G.state === 'game' || G.state === 'paused' || G.state === 'levelup') ? makeRunSnapshot() : null;
  G.save.run = snap;
  G.slotIndex = i;
  persistSave();
  deleteArm = {};
  renderSaveScreen();
  AudioSys.sfx('coin');
  toast(`已保存到 ${G.save.name}`, snap ? '含进行中的对局' : '局外进度');
}

function loadSlot(i) {
  const slot = normalizeSlot(slotsArray()[i], i);
  G.save = JSON.parse(JSON.stringify(slot));
  G.slotIndex = i;
  persistSave();
  deleteArm = {};
  $('saveScreen').classList.add('hidden');
  if (slot.run && slot.run.charId) {
    G.restoreRun(slot.run);
    toast(`读取 ${slot.name}`, '继续进行中的对局');
  } else {
    AudioSys.stopMusic();
    UI.showMenu();
    toast(`读取 ${slot.name}`, '局外进度');
  }
}

function deleteSlot(i) {
  if (!deleteArm[i]) {
    deleteArm[i] = true;
    renderSaveScreen();
    const btns = $('saveList').children[i].querySelectorAll('.save-actions button');
    btns[2].textContent = '确认删除？';
    btns[2].classList.add('armed');
    setTimeout(() => { deleteArm[i] = false; renderSaveScreen(); }, 3000);
    return;
  }
  const slots = slotsArray();
  slots[i] = defaultSlot(i);
  try { localStorage.setItem(SLOTS_KEY, JSON.stringify(slots)); } catch (e) {}
  deleteArm[i] = false;
  if (i === G.slotIndex) {
    G.save = normalizeSlot(slots[i], i);
    persistSave();
  }
  renderSaveScreen();
  AudioSys.sfx('coin');
  toast('存档已删除', slots[i].name);
}

function renderEvoGuide() {
  const el = $('evoGuide');
  if (!el) return;
  el.innerHTML = '';
  const title = document.createElement('div');
  title.innerHTML = '<b>超载条件：武器满级 + 对应模块 3 级</b>';
  el.appendChild(title);
  for (const id in WEAPONS) {
    const w = WEAPONS[id];
    if (!w.evo) continue;
    const p = PASSIVES[w.evo.passive];
    const met = (G.weaponLv[id] || 0) >= w.max && (G.passiveLv[w.evo.passive] || 0) >= w.evo.req;
    const line = document.createElement('div');
    line.className = met ? 'ready' : '';
    line.innerHTML = `${w.name} → <b>${w.evo.name}</b>：${p.name} Lv.${w.evo.req}${met ? '（已满足）' : ''}`;
    el.appendChild(line);
  }
}

function renderBuildList(el) {
  el.innerHTML = '';
  for (const id of G.weapons) {
    const def = WEAPONS[id] || EVO_WEAPONS[id];
    const row = document.createElement('div');
    row.className = 'build-row' + (EVO_WEAPONS[id] ? ' evo' : '');
    const n = document.createElement('b');
    n.textContent = def.name;
    const lv = document.createElement('span');
    lv.textContent = EVO_WEAPONS[id] ? '超载' : `Lv.${G.weaponLv[id]}${G.isBaseWeaponMaxed(id) ? ` ★ ${WEAPONS[id].maxBonus.name}` : ''}`;
    row.append(n, lv);
    el.appendChild(row);
  }
  for (const id in PASSIVES) {
    const lv = G.passiveLv[id] || 0;
    if (!lv) continue;
    const row = document.createElement('div');
    row.className = 'build-row';
    const n = document.createElement('b');
    n.textContent = PASSIVES[id].name;
    const l = document.createElement('span');
    l.textContent = `Lv.${lv}`;
    row.append(n, l);
    el.appendChild(row);
  }
}

const STAT_ORDER = ['dmg', 'cd', 'count', 'hitCd', 'crit', 'pierce', 'speed', 'size', 'radius', 'jumps', 'range', 'ticks', 'width', 'freeze'];
const STAT_LABELS = {
  dmg: '伤害', cd: '冷却', count: '数量', hitCd: '命中间隔', crit: '暴击', pierce: '穿透', speed: '速度', size: '体型',
  radius: '范围', jumps: '跳跃', range: '射程', ticks: '段数', width: '宽度',
  freeze: '冰冻', burn: '点燃', heal: '治疗', poison: '毒蚀', kb: '强击退', stun: '麻痹'
};

function fmtStat(key, val) {
  if (key === 'cd' || key === 'freeze' || key === 'hitCd') return `${+val.toFixed(2)}s`;
  if (key === 'crit') return `${Math.round(val * 100)}%`;
  if (key === 'size') return `x${+val.toFixed(2)}`;
  return `${val}`;
}

function weaponStatLines(def, fromLv, toLv) {
  const from = def.levels[fromLv - 1];
  const to = def.levels[toLv - 1];
  const lines = [];
  for (const key of STAT_ORDER) {
    if (from[key] !== undefined && from[key] !== to[key]) {
      lines.push(`${STAT_LABELS[key]} ${fmtStat(key, from[key])} → ${fmtStat(key, to[key])}`);
    }
  }
  for (const key of ['burn', 'heal', 'poison', 'kb', 'stun']) {
    if (!from[key] && to[key]) lines.push(`新增 ${STAT_LABELS[key]}`);
  }
  return lines;
}

function weaponBaseLines(def) {
  const s = def.levels[0];
  const lines = [];
  for (const key of STAT_ORDER) {
    if (s[key] !== undefined) lines.push(`${STAT_LABELS[key]} ${fmtStat(key, s[key])}`);
  }
  return lines;
}

UI.showGame = function () {
  $('menuScreen').classList.add('hidden');
  $('overScreen').classList.add('hidden');
  $('shopScreen').classList.add('hidden');
  $('saveScreen').classList.add('hidden');
  $('pauseScreen').classList.add('hidden');
  $('settingsScreen').classList.add('hidden');
  $('levelSelectScreen').classList.add('hidden');
  $('guideScreen').classList.add('hidden');
  $('monsterGuideScreen').classList.add('hidden');
  $('hud').classList.remove('hidden');
  $('bossBar').classList.add('hidden');
  $('toastWrap').innerHTML = '';
  UI.refreshWeaponStrip();
  UI.refreshPassiveStrip();
  const hud = $('devHudBtn');
  if (hud) hud.classList.toggle('hidden', !DEV.on);
  $('touchControls').classList.toggle('hidden', !UI.isTouch);
};

UI.showMenu = function () {
  $('hud').classList.add('hidden');
  $('levelupScreen').classList.add('hidden');
  $('pauseScreen').classList.add('hidden');
  $('overScreen').classList.add('hidden');
  $('shopScreen').classList.add('hidden');
  $('saveScreen').classList.add('hidden');
  $('settingsScreen').classList.add('hidden');
  $('levelSelectScreen').classList.add('hidden');
  $('guideScreen').classList.add('hidden');
  $('monsterGuideScreen').classList.add('hidden');
  $('touchControls').classList.add('hidden');
  $('bossBar').classList.add('hidden');
  const hud = $('devHudBtn');
  if (hud) hud.classList.add('hidden');
  buildCharacterCards();
  $('menuScreen').classList.remove('hidden');
  AudioSys.startMusic('menu');
  $('menuCoins').textContent = Math.floor(G.save.coins);
  $('menuBest').textContent = G.save.best ? fmtTime(G.save.best) : '0:00';
  $('menuBuild').textContent = G.save.bestBuild || '无';
  refreshContinueBtn();
  refreshMuteLabels();
  refreshDmgLabel();
  refreshDevButton();
  G.state = 'menu';
};

UI.showLevelUp = function () {
  G.pendingChoice = null;
  const confirmBtn = $('confirmUpgradeBtn');
  if (confirmBtn) {
    confirmBtn.classList.add('hidden');
    confirmBtn.textContent = '确定选择';
  }
  const row = $('cardRow');
  row.innerHTML = '';
  G.choices.forEach((c, i) => {
    let name = '', desc = '', color = '', max = 1, lv = 1, type = '印记', sub = '', statsText = '';
    if (c.kind === 'weapon') {
      const w = WEAPONS[c.id];
      const owned = G.weapons.includes(c.id);
      const cur = owned ? (G.weaponLv[c.id] || 0) : 0;
      name = w.name;
      desc = w.desc;
      color = w.color;
      max = w.max;
      lv = cur + 1;
      type = owned ? '武器升级' : '新武器';
      if (!owned) {
        statsText = weaponBaseLines(w).join(' · ');
      } else if (cur < w.max) {
        statsText = weaponStatLines(w, cur, cur + 1).join(' · ');
        if (cur + 1 === w.max && w.maxBonus) {
          statsText += (statsText ? ' · ' : '') + `满级特效 ${w.maxBonus.name}`;
        }
      }
      if (owned && w.evo && cur + 1 >= w.max && (G.passiveLv[w.evo.passive] || 0) >= w.evo.req) sub = '满级后将超载进化！';
    } else if (c.kind === 'passive') {
      const p = PASSIVES[c.id];
      name = p.name;
      desc = p.desc((G.passiveLv[c.id] || 0) + 1);
      color = p.color;
      max = p.max;
      lv = (G.passiveLv[c.id] || 0) + 1;
      type = '模块强化';
    } else {
      const b = STAT_BOOSTS[c.stat];
      name = b.name;
      desc = b.desc;
      color = b.color;
      max = 1;
      lv = 1;
      type = '火力印记';
    }
    const card = document.createElement('div');
    card.className = `up-card ${c.kind}`;
    card.style.color = color;
    card.appendChild(iconCanvas(c.kind === 'stat' ? c.stat : c.id, 96));
    const h3 = document.createElement('h3');
    h3.textContent = name;
    const t = document.createElement('div');
    t.className = 'up-type';
    t.textContent = type + (sub ? ` · ${sub}` : '');
    const d = document.createElement('div');
    d.className = 'up-desc';
    d.textContent = desc;
    if (statsText) {
      const st = document.createElement('div');
      st.className = 'up-stats' + (statsText.indexOf('满级特效') >= 0 ? ' maxed' : '');
      st.textContent = statsText;
      card.appendChild(st);
    }
    const pips = document.createElement('div');
    pips.className = 'pips';
    for (let k = 0; k < max; k++) {
      const pip = document.createElement('div');
      pip.className = 'pip' + (k < lv ? ' on' : '');
      pips.appendChild(pip);
    }
    const hint = document.createElement('div');
    hint.className = 'key-hint';
    hint.textContent = i + 1;
    card.append(h3, t, d, pips, hint);
    card.addEventListener('click', () => UI.pickUpgrade(i));
    card.addEventListener('mouseenter', () => {
      for (const cc of row.children) cc.classList.remove('selected');
      card.classList.add('selected');
    });
    row.appendChild(card);
  });
  const rb = $('refreshBtn');
  if (rb) {
    rb.textContent = `刷新选项（剩余 ${G.refreshes}）`;
    rb.disabled = G.refreshes <= 0;
  }
  $('levelupScreen').classList.remove('hidden');
};

UI.hideLevelUp = function () {
  $('levelupScreen').classList.add('hidden');
};

UI.pickUpgrade = function (i) {
  if (G.state !== 'levelup') return;
  AudioSys.sfx('click');
  G.pendingChoice = i;
  const cards = $('cardRow').children;
  for (let k = 0; k < cards.length; k++) {
    cards[k].classList.toggle('preview', k === i);
  }
  const cb = $('confirmUpgradeBtn');
  const c = G.choices[i];
  const cname = c ? (c.kind === 'weapon' ? WEAPONS[c.id].name : c.kind === 'passive' ? PASSIVES[c.id].name : STAT_BOOSTS[c.stat].name) : '';
  cb.classList.remove('hidden');
  cb.textContent = `确定选择：${cname}`;
};

UI.confirmUpgrade = function () {
  if (G.state !== 'levelup' || G.pendingChoice === null || G.pendingChoice === undefined) return;
  const i = G.pendingChoice;
  G.pendingChoice = null;
  const cb = $('confirmUpgradeBtn');
  if (cb) {
    cb.classList.add('hidden');
    cb.textContent = '确定选择';
  }
  G.chooseUpgrade(i);
};

UI.showOver = function () {
  $('overTime').textContent = fmtTime(G.time);
  $('overKills').textContent = G.kills;
  $('overLevel').textContent = G.level;
  $('overCoins').textContent = Math.floor(G.runCoins);
  renderOverStats();
  renderBuildList($('overBuild'));
  $('overScreen').classList.remove('hidden');
  $('hud').classList.add('hidden');
  $('bossBar').classList.add('hidden');
};

function refreshContinueBtn() {
  const b = $('continueRunBtn');
  if (!b) return;
  const run = G.save && G.save.run;
  if (run && run.charId && run.player && Array.isArray(run.weapons)) {
    b.classList.remove('hidden');
    b.textContent = '继续游戏';
  } else {
    b.classList.add('hidden');
  }
}

function sourceName(id) {
  if (WEAPONS[id]) return WEAPONS[id].name;
  if (EVO_WEAPONS[id]) return EVO_WEAPONS[id].name;
  if (PASSIVES[id]) return PASSIVES[id].name;
  if (id === 'passive_spikes') return '反应装甲反伤';
  if (id === 'env') return '环境';
  return id;
}

function renderOverStats() {
  const el = $('overDetailed');
  if (!el) return;
  el.innerHTML = '';
  const st = G.stats || {};
  const block = (title, lines) => {
    if (!lines.length) return;
    const div = document.createElement('div');
    div.className = 'over-block';
    const h = document.createElement('h4');
    h.textContent = title;
    div.appendChild(h);
    for (const line of lines) {
      const d = document.createElement('div');
      d.innerHTML = line;
      div.appendChild(d);
    }
    el.appendChild(div);
  };
  const damage = Object.entries(st.damage || {}).sort((a, b) => b[1] - a[1]).slice(0, 5);
  block('伤害来源 Top 5', damage.map(([id, dmg]) => `${sourceName(id)}：${Math.floor(dmg)}`));
  const kills = Object.entries(st.killsByType || {}).sort((a, b) => b[1] - a[1]).slice(0, 5);
  block('击坠构成 Top 5', kills.map(([name, n]) => `${name}：${n}`));
  block('本局数据', [
    `精英 <b>${st.elites || 0}</b> · Boss <b>${st.bosses || 0}</b> · 最高连击 <b>${st.maxCombo || 0}</b>`,
    `能量核心 <b>${st.gems || 0}</b> · 货舱 <b>${st.chests || 0}</b>`
  ]);
}

const GUIDE_MONSTER_POOLS = MONSTER_POOLS;

function guideStatsSummary(def) {
  const parts = [];
  for (const key of Object.keys(STAT_LABELS)) {
    if (def[key] !== undefined) parts.push(`${STAT_LABELS[key]} ${fmtStat(key, def[key])}`);
  }
  return parts.join(' · ');
}

function guideTraitList(typeId) {
  const t = ENEMY_TYPES[typeId];
  if (!t) return [];
  const traits = [];
  if (t.ranged) traits.push('远程');
  if (t.split) traits.push('分裂');
  if (t.boom) traits.push('自爆');
  if (t.melt) traits.push('熔蚀');
  if (t.shatter) traits.push('碎裂');
  if (t.phase) traits.push('相位');
  if (t.toxic) traits.push('毒系');
  return traits;
}

function enemyIconCanvas(typeId, size = 96) {
  const t = ENEMY_TYPES[typeId];
  if (!t) return null;
  const c = makeCanvas(size, size);
  const g = c.getContext('2d');
  g.translate(size / 2, size / 2);
  const span = Math.max(20, (t.radius || 12)) * 2.6;
  g.scale(size * 0.8 / span, size * 0.8 / span);
  const mock = { typeId, color: t.color, r: t.radius || 12, x: 0, y: 0, vx: 0, vy: 0, primed: false, primeT: 0.85, hitT: 0, dead: false };
  const sprName = ENEMY_SPRITE[typeId];
  if (sprName && typeof Image !== 'undefined') {
    const tspr = getTintedShip(sprName, t.color);
    if (tspr) {
      const asp = tspr.width / tspr.height;
      const h = mock.r * 2.8, w = h * asp;
      g.save();
      g.rotate(Math.PI / 2);
      g.drawImage(tspr, -w / 2, -h / 2, w, h);
      g.restore();
      return c;
    }
  }
  drawEnemyShape(mock, 0, g);
  return c;
}

function bossIconCanvas(typeId, size = 220) {
  const def = BOSS_DEFS[typeId];
  if (!def) return null;
  const c = makeCanvas(size, size);
  const g = c.getContext('2d');
  g.translate(size / 2, size / 2);
  const span = (def.radius || 46) * 2.6;
  g.scale(size * 0.92 / span, size * 0.92 / span);
  const mock = { typeId: 'boss', color: def.color, r: def.radius || 46, x: 0, y: 0, vx: 0, vy: 0, primed: false, primeT: 0.85, hitT: 0, dead: false, bossKind: typeId, theme: 'night' };
  drawEnemyShape(mock, 0, g);
  return c;
}

function renderGuide(tab, target) {
  const list = target || $('guideList');
  if (!list) return;
  list.innerHTML = '';
  for (const b of document.querySelectorAll('.guide-tab')) {
    b.classList.toggle('active', b.dataset.guide === tab);
  }

  const section = (title, append) => {
    const sec = document.createElement('div');
    sec.className = 'guide-section';
    const h = document.createElement('h3');
    h.textContent = title;
    sec.appendChild(h);
    append(sec);
    list.appendChild(sec);
  };

  if (tab === 'weapons') {
    section('武器图鉴', sec => {
      const grid = document.createElement('div');
      grid.className = 'guide-grid';
      for (const id in WEAPONS) {
        const w = WEAPONS[id];
        const card = document.createElement('div');
        card.className = 'guide-card';
        const h = document.createElement('h4');
        h.textContent = w.name;
        const meta = document.createElement('div');
        meta.className = 'guide-meta';
        meta.appendChild(iconCanvas(id, 44));
        const lines = [`<b>${w.desc}</b>`];
        for (let lv = 1; lv <= w.max; lv++) {
          const linesText = lv === 1 ? weaponBaseLines(w) : weaponStatLines(w, lv - 1, lv);
          lines.push(`Lv.${lv} ${linesText.join(' · ')}`);
        }
        if (w.maxBonus) lines.push(`满级特效：<b>${w.maxBonus.name}</b> ${w.maxBonus.desc}`);
        if (w.evo) {
          const p = PASSIVES[w.evo.passive];
          lines.push(`超载：<b>${w.evo.name}</b>（${p.name} Lv.${w.evo.req}）`);
        }
        const text = document.createElement('div');
        text.innerHTML = '<br>' + lines.join('<br>');
        meta.appendChild(text);
        card.append(h, meta);
        grid.appendChild(card);
      }
      sec.appendChild(grid);
    });
  } else if (tab === 'passives') {
    section('模块图鉴', sec => {
      const grid = document.createElement('div');
      grid.className = 'guide-grid';
      for (const id in PASSIVES) {
        const p = PASSIVES[id];
        const card = document.createElement('div');
        card.className = 'guide-card';
        const h = document.createElement('h4');
        h.textContent = `${p.name} Lv.${p.max}`;
        const meta = document.createElement('div');
        meta.className = 'guide-meta';
        const lines = [];
        for (let lv = 1; lv <= p.max; lv++) lines.push(`Lv.${lv} ${p.desc(lv)}`);
        meta.innerHTML = lines.join('<br>');
        card.append(h, meta);
        grid.appendChild(card);
      }
      sec.appendChild(grid);
    });
  } else if (tab === 'evolve') {
    section('超载组合', sec => {
      const grid = document.createElement('div');
      grid.className = 'guide-grid';
      for (const id in WEAPONS) {
        const w = WEAPONS[id];
        if (!w.evo) continue;
        const ev = w.evo;
        const p = PASSIVES[ev.passive];
        const evoDef = EVO_WEAPONS[ev.id];
        const card = document.createElement('div');
        card.className = 'guide-card evo';
        const h = document.createElement('h4');
        h.textContent = `${w.name} → ${ev.name}`;
        const meta = document.createElement('div');
        meta.className = 'guide-meta';
        meta.appendChild(iconCanvas(ev.id, 44));
        const text = document.createElement('div');
        text.innerHTML = `<br><b>${w.name} Lv.${w.max}</b> + <b>${p.name} Lv.${ev.req}</b> = ${ev.name}<br>${ev.desc}`;
        if (evoDef) text.innerHTML += `<br>${guideStatsSummary(evoDef.stats)}`;
        meta.appendChild(text);
        card.append(h, meta);
        grid.appendChild(card);
      }
      sec.appendChild(grid);
    });
  } else {
    section('敌舰图鉴', sec => {
      for (const level of LEVELS) {
        const h = document.createElement('h3');
        h.textContent = level.name;
        sec.appendChild(h);
        const grid = document.createElement('div');
        grid.className = 'guide-grid';
        const pool = GUIDE_MONSTER_POOLS[level.theme] || [];
        for (let pi = 0; pi < pool.length; pi++) {
          const tid = pool[pi];
          const t = ENEMY_TYPES[tid];
          if (!t) continue;
          const card = document.createElement('div');
          card.className = 'guide-card enemy-card';
          const hh = document.createElement('h4');
          hh.textContent = t.name;
          const meta = document.createElement('div');
          meta.className = 'guide-meta';
          const fig = document.createElement('div');
          fig.className = 'enemy-figure';
          const ic = enemyIconCanvas(tid);
          if (ic) {
            ic.style.width = '100%';
            ic.style.height = '100%';
            fig.appendChild(ic);
          }
          const text = document.createElement('div');
          const traits = guideTraitList(tid);
          text.innerHTML = `第 ${pi + 1} 分钟解锁<br>船体 <b>${t.hp}</b> · 伤害 <b>${t.dmg}</b> · 能量 <b>${t.xp}</b> · 速度 <b>${t.speed}</b>${traits.length ? `<br>特性：${traits.join(' / ')}` : ''}`;
          meta.append(fig, text);
          card.append(hh, meta);
          grid.appendChild(card);
        }
        const bossDef = BOSS_DEFS[level.boss];
        if (bossDef) {
          const bcard = document.createElement('div');
          bcard.className = 'guide-card enemy-card boss-card';
          const bh = document.createElement('h4');
          bh.textContent = `首领 · ${bossDef.name}`;
          const bmeta = document.createElement('div');
          bmeta.className = 'guide-meta';
          const bfig = document.createElement('div');
          bfig.className = 'boss-figure';
          const bic = bossIconCanvas(level.boss);
          if (bic) {
            bic.style.width = '100%';
            bic.style.height = '100%';
            bfig.appendChild(bic);
          }
          const btext = document.createElement('div');
          btext.innerHTML = `巨舰级目标<br>伤害 <b>${bossDef.dmg}</b> · 移速 <b>${bossDef.speed}</b><br>击败后掉落大量能量与星币`;
          bmeta.append(bfig, btext);
          bcard.append(bh, bmeta);
          grid.appendChild(bcard);
        }
        sec.appendChild(grid);
      }
      const note = document.createElement('div');
      note.className = 'guide-note';
      note.innerHTML = '能量掉落：所有星域共用第一域的全局能量曲线，2-5 域不受星域加成影响；普通敌舰能量核心掉率 65%。';
      sec.appendChild(note);
    });
  }
}

function showGuide() {
  renderGuide('weapons');
  $('guideScreen').classList.remove('hidden');
}

function hideGuide() {
  $('guideScreen').classList.add('hidden');
}

function renderMonsterGuide() {
  renderGuide('monsters', $('monsterGuideList'));
}

function showMonsterGuide() {
  renderMonsterGuide();
  $('monsterGuideScreen').classList.remove('hidden');
}

function hideMonsterGuide() {
  $('monsterGuideScreen').classList.add('hidden');
}

UI.showShop = function () {
  renderShop();
  $('shopScreen').classList.remove('hidden');
};

UI.showBossBar = function () {
  $('bossBar').classList.remove('hidden');
  $('bossName').textContent = G.boss ? G.boss.typeDef.name : '湮灭虫后';
};

UI.hideBossBar = function () {
  $('bossBar').classList.add('hidden');
};

const LEVEL_PREVIEW = {
  night: 'linear-gradient(135deg,#0f172a,#1e3a8a)',
  volcano: 'linear-gradient(135deg,#431407,#ea580c)',
  ice: 'linear-gradient(135deg,#0c4a6e,#bae6fd)',
  corrupt: 'linear-gradient(135deg,#3b0764,#a855f7)',
  sanctum: 'linear-gradient(135deg,#78350f,#fde68a)'
};

UI.showLevelSelect = function (mode) {
  $('levelSelectTitle').textContent = '战役模式 · 选择星域';
  const row = $('levelRow');
  row.innerHTML = '';
  LEVELS.forEach((level, idx) => {
    const cleared = (G.save.cleared || []).includes(level.id);
    const unlocked = DEV.on ? true : (mode === 'campaign' ? (idx === 0 || (G.save.cleared || []).includes(LEVELS[idx - 1].id)) : cleared);
    const card = document.createElement('div');
    card.className = 'level-card' + (unlocked ? '' : ' locked');
    const prev = document.createElement('div');
    prev.className = 'level-preview';
    prev.style.background = LEVEL_PREVIEW[level.theme] || '#1e293b';
    const h = document.createElement('h3');
    h.textContent = level.name;
    const p = document.createElement('p');
    p.textContent = level.desc;
    const mods = level.mods || {};
    const modEl = document.createElement('div');
    modEl.className = 'level-mods';
    const modsText = [];
    if (mods.speed && mods.speed !== 1) modsText.push(`移速 ${mods.speed > 1 ? '+' : ''}${Math.round((mods.speed - 1) * 100)}%`);
    if (mods.hp && mods.hp !== 1) modsText.push(`敌人船体 ${mods.hp > 1 ? '+' : ''}${Math.round((mods.hp - 1) * 100)}%`);
    if (mods.gold && mods.gold !== 1) modsText.push(`星币 ${mods.gold > 1 ? '+' : ''}${Math.round((mods.gold - 1) * 100)}%`);
    modEl.textContent = modsText.length ? modsText.join(' · ') : '标准战场';
    card.append(prev, h, p, modEl);
    if (unlocked) {
      card.addEventListener('click', () => {
        AudioSys.ensure();
        AudioSys.sfx('click');
        G.newRun(UI.selectedChar, mode, level.id);
      });
    } else {
      const lock = document.createElement('div');
      lock.className = 'level-chain';
      lock.textContent = '未撑到 15 分钟 · 航线封锁';
      card.appendChild(lock);
    }
    row.appendChild(card);
  });
  $('levelSelectScreen').classList.remove('hidden');
};

UI.showToast = function (title, sub) {
  const wrap = $('toastWrap');
  const el = document.createElement('div');
  el.className = 'toast';
  el.style.color = pick(['#37e0ff', '#ffcf5c', '#b78bff', '#53f0a1']);
  el.textContent = title;
  if (sub) {
    const s = document.createElement('span');
    s.className = 'toast-sub';
    s.textContent = sub;
    el.appendChild(s);
  }
  wrap.appendChild(el);
  setTimeout(() => {
    el.classList.add('leave');
    setTimeout(() => el.remove(), 320);
  }, 900);
  while (wrap.children.length > 3) wrap.firstChild.remove();
};

UI.refreshWeaponStrip = function () {
  const strip = $('weaponStrip');
  strip.innerHTML = '';
  UI.wslotEls = {};
  for (const id of G.weapons) {
    const def = WEAPONS[id] || EVO_WEAPONS[id];
    const slot = document.createElement('div');
    slot.className = 'wslot';
    if (WEAPONS[id] && G.isBaseWeaponMaxed(id)) slot.classList.add('maxed');
    const icon = iconCanvas(id, 46);
    const cd = document.createElement('div');
    cd.className = 'cd';
    const lv = document.createElement('div');
    lv.className = 'lv';
    lv.textContent = EVO_WEAPONS[id] ? '醒' : (G.isBaseWeaponMaxed(id) ? `★${G.weaponLv[id]}` : G.weaponLv[id]);
    const ring = document.createElement('div');
    ring.className = 'ring';
    slot.append(icon, cd, lv, ring);
    strip.appendChild(slot);
    UI.wslotEls[id] = cd;
  }
};

UI.refreshPassiveStrip = function () {
  const strip = $('passiveStrip');
  if (!strip) return;
  strip.innerHTML = '';
  for (const id in G.passiveLv) {
    const p = PASSIVES[id];
    if (!p || !G.passiveLv[id]) continue;
    const slot = document.createElement('div');
    slot.className = 'wslot pslot';
    if (G.passiveLv[id] >= p.max) slot.classList.add('maxed');
    const icon = iconCanvas(id, 46);
    const lv = document.createElement('div');
    lv.className = 'lv';
    lv.textContent = G.passiveLv[id] >= p.max ? `★${G.passiveLv[id]}` : `Lv${G.passiveLv[id]}`;
    const ring = document.createElement('div');
    ring.className = 'ring';
    slot.append(icon, lv, ring);
    strip.appendChild(slot);
  }
};

UI.updateHUD = function () {
  const p = G.player;
  if (!p) return;
  if (!UI.hudEls) {
    UI.hudEls = {
      hpFill: $('hpFill'), hpText: $('hpText'), xpFill: $('xpFill'), xpText: $('xpText'),
      timer: $('timer'), kills: $('kills'), coins: $('coins'), combo: $('combo'),
      dashFill: $('dashFill'), dashText: $('dashText'),
      weaponCount: $('weaponCount'), passiveCount: $('passiveCount'), bossFill: $('bossFill')
    };
  }
  const E = UI.hudEls;
  const hpShown = Math.max(0, Math.ceil(p.hp));
  E.hpFill.style.width = (hpShown / p.maxHp * 100) + '%';
  E.hpText.textContent = `${hpShown}/${Math.ceil(p.maxHp)}`;
  E.xpFill.style.width = (G.xp / G.xpNext * 100) + '%';
  E.xpText.textContent = `${G.level}级`;
  const hudSet = (k, el, v) => {
    if (UI.lastHud[k] !== v) {
      UI.lastHud[k] = v;
      el.textContent = v;
    }
  };
  // 顶部时间：15分钟倒计时（900秒递减，到 0 为止）
  hudSet('timer', E.timer, fmtTime(Math.max(0, 900 - G.time)));
  hudSet('kills', E.kills, G.kills);
  hudSet('coins', E.coins, Math.floor(G.coins));
  const combo = E.combo;
  if (G.combo >= 5) {
    combo.classList.remove('hidden');
    combo.textContent = `${G.combo} 连击 x${(1 + G.combo * 0.012).toFixed(1)}`;
    combo.style.animation = 'none';
    void combo.offsetWidth;
    combo.style.animation = '';
  } else {
    combo.classList.add('hidden');
  }
  const dashMax = Number.isFinite(p.dashMax) && p.dashMax > 0 ? p.dashMax : 2.2;
  const dashFill = E.dashFill;
  const dashPct = p.dashCd > 0 ? Math.max(0, Math.min(100, (1 - p.dashCd / dashMax) * 100)) : 100;
  if (Math.abs(parseFloat(dashFill.style.width || '100') - dashPct) > 0.2) {
    dashFill.style.transition = 'none';
    dashFill.style.width = dashPct + '%';
  }
  hudSet('dash', E.dashText, p.dashCd > 0 ? `${p.dashCd.toFixed(1)}s` : '就绪');
  for (const id in UI.wslotEls) {
    const def = EVO_WEAPONS[id] || WEAPONS[id];
    const st = EVO_WEAPONS[id] ? EVO_WEAPONS[id].stats : WEAPONS[id].levels[(G.weaponLv[id] || 1) - 1];
    const cd = G.wcd[id] || 0;
    const max = st.cd || 0;
    const pct = max > 0 ? clamp(1 - cd / max, 0, 1) * 360 : 360;
    UI.wslotEls[id].style.background = `conic-gradient(rgba(4,6,14,0.72) ${pct}deg, transparent 0deg)`;
  }
  const wc = E.weaponCount;
  if (wc) wc.textContent = `武器 ${G.weapons.length}/6`;
  const pc = E.passiveCount;
  if (pc) pc.textContent = `模块 ${Object.keys(G.passiveLv).length}/6`;
  if (G.boss) {
    E.bossFill.style.width = (G.boss.hp / G.boss.maxHp * 100) + '%';
  }
  if (DEV.on) refreshDevStats();
};

function initTouch() {
  const base = $('joyBase'), knob = $('joyKnob'), dash = $('touchDash');
  const onStart = e => {
    e.preventDefault();
    Input.joy.active = true;
    Input.joy.id = e.pointerId;
    base.setPointerCapture(e.pointerId);
  };
  const onMove = e => {
    if (!Input.joy.active || e.pointerId !== Input.joy.id) return;
    const rect = base.getBoundingClientRect();
    const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
    let dx = e.clientX - cx, dy = e.clientY - cy;
    const len = Math.hypot(dx, dy);
    const max = rect.width * 0.34;
    if (len > max) { dx = dx / len * max; dy = dy / len * max; }
    Input.joy.dx = dx / max;
    Input.joy.dy = dy / max;
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
  };
  const onEnd = e => {
    if (e.pointerId !== Input.joy.id) return;
    Input.joy.active = false;
    Input.joy.dx = 0; Input.joy.dy = 0;
    Input.joy.id = null;
    knob.style.transform = 'translate(0,0)';
  };
  base.addEventListener('pointerdown', onStart);
  base.addEventListener('pointermove', onMove);
  base.addEventListener('pointerup', onEnd);
  base.addEventListener('pointercancel', onEnd);
  dash.addEventListener('pointerdown', e => {
    e.preventDefault();
    Input.pressed['Space'] = true;
  });
}

function wireUI() {
  $('fxBtn').addEventListener('click', toggleFx);
  $('devBtn').addEventListener('click', toggleDevMode);
  $('devHudBtn').addEventListener('click', toggleDevPanel);
  $('devCollapseBtn').addEventListener('click', e => { e.stopPropagation(); toggleDevCollapse(); });
  $('devHead').addEventListener('click', toggleDevCollapse);
  $('devWeaponSel').addEventListener('change', refreshDevButtons);
  $('devPassiveSel').addEventListener('change', refreshDevButtons);
  document.querySelectorAll('.dev-row button, .dev-build-btn').forEach(b => b.addEventListener('click', () => {
    try { devAction(b.dataset.dev); } catch (err) { showFatal(err); }
  }));
  $('continueRunBtn').addEventListener('click', () => {
    if (!G.save || !G.save.run || !G.save.run.charId) return;
    AudioSys.ensure();
    AudioSys.sfx('click');
    G.restoreRun(G.save.run);
  });
  $('startBtn').addEventListener('click', () => {
    AudioSys.ensure();
    AudioSys.sfx('click');
    openShipSelect('campaign');
  });
  $('shipBackBtn').addEventListener('click', () => {
    AudioSys.sfx('click');
    $('shipSelectScreen').classList.add('hidden');
  });
  $('shipNextBtn').addEventListener('click', () => {
    AudioSys.sfx('click');
    $('shipSelectScreen').classList.add('hidden');
    UI.showLevelSelect(UI._pendingMode || 'campaign');
  });
  $('levelBackBtn').addEventListener('click', () => {
    AudioSys.sfx('click');
    $('levelSelectScreen').classList.add('hidden');
    $('shipSelectScreen').classList.remove('hidden');
  });
  $('shopBtn').addEventListener('click', () => { AudioSys.sfx('click'); UI.showShop(); });
  $('saveBtn').addEventListener('click', () => { AudioSys.sfx('click'); renderSaveScreen(); $('saveScreen').classList.remove('hidden'); });
  $('guideBtn').addEventListener('click', () => { AudioSys.sfx('click'); showGuide(); });
  $('guideCloseBtn').addEventListener('click', () => { AudioSys.sfx('click'); hideGuide(); });
  $('monsterGuideCloseBtn').addEventListener('click', () => { AudioSys.sfx('click'); hideMonsterGuide(); });
  document.querySelectorAll('.guide-tab').forEach(b => b.addEventListener('click', () => { AudioSys.sfx('click'); renderGuide(b.dataset.guide); }));
  $('settingsBtn').addEventListener('click', () => { AudioSys.sfx('click'); refreshSettings(); $('settingsScreen').classList.remove('hidden'); });
  $('menuDevBtn').addEventListener('click', () => { AudioSys.ensure(); toggleDevMode(); refreshDevButton(); });
  $('settingsCloseBtn').addEventListener('click', () => { AudioSys.sfx('click'); $('settingsScreen').classList.add('hidden'); });
  $('pauseSettingsBtn').addEventListener('click', () => {
    AudioSys.sfx('click');
    refreshSettings();
    $('settingsScreen').classList.remove('hidden');
  });
  $('settingsLowq').addEventListener('click', () => { devAction('lowq'); refreshSettings(); });
  $('fpsBtn').addEventListener('click', () => {
    AudioSys.sfx('click');
    const order = [60, 90, 120];
    const cur = G.save.fpsLimit || 120;
    G.save.fpsLimit = order[(order.indexOf(cur) + 1) % order.length];
    persistSave();
    refreshSettings();
  });
  $('resBtn').addEventListener('click', () => {
    AudioSys.sfx('click');
    const order = [2, 1.5, 1];
    const cur = G.save.resScale || 2;
    G.save.resScale = order[(order.indexOf(cur) + 1) % order.length];
    persistSave();
    resizeRenderer();
    refreshSettings();
  });
  $('saveCloseBtn').addEventListener('click', () => { AudioSys.sfx('click'); $('saveScreen').classList.add('hidden'); });
  $('pauseSaveBtn').addEventListener('click', () => saveToSlot(G.slotIndex));
  $('shopCloseBtn').addEventListener('click', () => {
    AudioSys.sfx('click');
    disarmReset();
    $('shopScreen').classList.add('hidden');
    if ($('menuCoins')) $('menuCoins').textContent = Math.floor(G.save.coins);
  });
  $('resetBtn').addEventListener('click', toggleReset);
  $('muteBtn').addEventListener('click', toggleMute);
  $('pauseBtn').addEventListener('click', togglePause);
  $('resumeBtn').addEventListener('click', togglePause);
  $('confirmUpgradeBtn').addEventListener('click', () => UI.confirmUpgrade());
  $('refreshBtn').addEventListener('click', () => {
    if (G.state !== 'levelup' || G.refreshes <= 0) return;
    AudioSys.sfx('click');
    G.refreshes--;
    G.save.meta.meta_refresh = Math.max(0, (G.save.meta.meta_refresh || 0) - 1);
    persistSave();
    G.buildChoices();
    UI.showLevelUp();
  });
  $('quitBtn').addEventListener('click', () => { AudioSys.sfx('click'); G.quitRun(); });
  $('retryBtn').addEventListener('click', () => { AudioSys.sfx('click'); G.newRun(UI.selectedChar, G.mode); });
  $('menuBtn').addEventListener('click', () => { AudioSys.sfx('click'); UI.showMenu(); });
  $('overShopBtn').addEventListener('click', () => { AudioSys.sfx('click'); UI.showShop(); });
  initTouch();
  refreshFxLabel();
}

function boot() {
  // 主界面左下角版本号：自动读取 index.html 脚本的 ?v= 缓存版本
  const _vSrc = (document.querySelector('script[src*="?v="]') || {}).src || '';
  const _vm = _vSrc.match(/[?&]v=([^&]+)/);
  const _mvEl = document.getElementById('menuVersion');
  if (_mvEl) _mvEl.textContent = _vm ? ('v=' + _vm[1]) : '';
  const savedPerf = G.save && ['off', 'on', 'auto'].includes(G.save.perf) ? G.save.perf : (G.save && G.save.lowq ? 'on' : 'off');
  DEV.perfMode = savedPerf;
  DEV.autoLow = false;
  syncLowQuality();
  document.body.classList.toggle('lowq', DEV.lowQuality);
  try { AudioSys.setMuted(localStorage.getItem('ns-muted') === '1'); } catch (e) {}
  AudioSys.setMusicVol((G.save && typeof G.save.musicVol === 'number') ? G.save.musicVol : 0.7);
  AudioSys.setSfxVol((G.save && typeof G.save.sfxVol === 'number') ? G.save.sfxVol : 0.9);
  // 浏览器自动播放限制：首次点击/触摸/按键后解锁音频，主界面音乐随之开始
  const unlockAudio = () => {
    AudioSys.ensure();
    window.removeEventListener('pointerdown', unlockAudio);
    window.removeEventListener('keydown', unlockAudio);
    window.removeEventListener('touchstart', unlockAudio);
  };
  window.addEventListener('pointerdown', unlockAudio);
  window.addEventListener('keydown', unlockAudio);
  window.addEventListener('touchstart', unlockAudio);
  initVolSliders();
  initRenderer();
  // 懒加载：启动不再拉取全部贴图，只预热主界面飞船，其余交空闲批次加载
  warmSpriteCache();
  warmMenuShip();
  const spriteLq = DEV.lowQuality;
  DEV.lowQuality = true;
  for (const id in ENEMY_TYPES) {
    enemySprite(id, 0);
    enemySprite(id, 1);
  }
  DEV.lowQuality = false;
  for (const id in ENEMY_TYPES) {
    enemySprite(id, 0);
    enemySprite(id, 1);
  }
  const colors = new Set([
    '#6ee7ff', '#a5b4fc', '#7ef0ff', '#fb923c', '#7dd3fc', '#fde68a', '#f472b6', '#d9a066',
    '#c084fc', '#fcd34d', '#fbbf24', '#8b5cf6', '#f97316', '#a5f3fc', '#fff7d6', '#fb7185',
    '#ff6b6b', '#e879f9', '#c7d2fe', '#e0e7ff', '#e0faff', '#a78bfa', '#4ade80', '#86efac',
    '#ff4d6d', '#b91c1c', '#37e0ff', '#b78bff', '#ffcf5c', '#53f0a1', '#2dd4bf', '#38bdf8',
    '#84cc16', '#94a3b8', '#ff9a76'
  ]);
  for (const id in WEAPONS) colors.add(WEAPONS[id].color);
  for (const id in EVO_WEAPONS) colors.add(EVO_WEAPONS[id].color);
  for (const id in PASSIVES) colors.add(PASSIVES[id].color);
  for (const ch of CHARACTERS) colors.add(ch.color);
  for (const id in ENEMY_TYPES) colors.add(ENEMY_TYPES[id].color);
  for (const col of colors) {
    glowSprite(col, 48);
    glowSprite(col, 64);
    glowSprite(col, 96);
    glowSprite(col, 128);
  }
  DEV.lowQuality = spriteLq;
  Input.init();
  const sel = $('devWeaponSel');
  for (const id in WEAPONS) {
    const opt = document.createElement('option');
    opt.value = id;
    opt.textContent = WEAPONS[id].name;
    sel.appendChild(opt);
  }
  for (const id in EVO_WEAPONS) {
    const opt = document.createElement('option');
    opt.value = id;
    opt.textContent = EVO_WEAPONS[id].name + '（超载）';
    sel.appendChild(opt);
  }
  const psel = $('devPassiveSel');
  for (const id in PASSIVES) {
    const opt = document.createElement('option');
    opt.value = id;
    opt.textContent = PASSIVES[id].name;
    psel.appendChild(opt);
  }
  const csel = $('devCharSel');
  for (const ch of CHARACTERS) {
    const opt = document.createElement('option');
    opt.value = ch.id;
    opt.textContent = ch.name;
    csel.appendChild(opt);
  }
  [sel, psel].forEach(s => {
    s.addEventListener('change', () => { Input.keys = {}; });
    s.addEventListener('blur', () => { Input.keys = {}; });
  });
  buildCharacterCards();
  wireUI();
  UI.showMenu();
  window.addEventListener('keydown', e => {
    if (e.code === 'F1') toggleDevMode();
    if (DEV.on) {
      if (e.code === 'F2') devAction('kill');
      if (e.code === 'F3') devAction('heal');
      if (e.code === 'F4') devAction('xp');
      if (e.code === 'F5') devAction('spawn');
      if (e.code === 'F6') devAction('boss');
      if (e.code === 'F7') devAction('death');
      if (e.code === 'F8') toggleDmg();
      if (e.code === 'F9') devAction('coins');
      if (e.code === 'F10') devAction('clear');
    }
    if (e.code === 'KeyM') toggleMute();
    if (e.code === 'KeyR') G.recycleTurrets();
    if (e.code === 'Escape' || e.code === 'KeyP') {
      if (G.state === 'game' || G.state === 'paused') togglePause();
    }
    if (G.state === 'levelup') {
      if (e.code === 'Digit1') UI.pickUpgrade(0);
      if (e.code === 'Digit2') UI.pickUpgrade(1);
      if (e.code === 'Digit3') UI.pickUpgrade(2);
      if (e.code === 'Enter' || e.code === 'NumpadEnter') UI.confirmUpgrade();
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) AudioSys.ensure();
    if (document.hidden && G.state === 'game') togglePause();
  });
  let last = performance.now();
  function frame(now) {
    try {
      const raw = (now - last) / 1000;
      const limit = (G.save && [60, 90, 120].includes(G.save.fpsLimit)) ? G.save.fpsLimit : 120;
      if (raw < (1 / limit) * 0.95) {
        requestAnimationFrame(frame);
        return;
      }
      DEV.fps = Math.round(1 / Math.max(0.001, raw));
      const dt = Math.min(0.033, raw);
      last = now;
      if (DEV.perfMode === 'auto') updatePerfAuto(raw);
      if (G.state === 'game' || G.state === 'dying' || G.state === 'levelup' || G.state === 'paused') {
        if (G.state === 'game' || G.state === 'dying') G.update(dt);
      }
      G.render();
    } catch (err) {
      showFatal(err);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

document.addEventListener('DOMContentLoaded', boot);
