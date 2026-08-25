const SAVE_KEY = 'ns-save-v1';
const SLOTS_KEY = 'ns-saves-v1';
const MAX_LEVEL = 100;
const COIN_MULT = 0.35;
const BOSS_TIMES = [180, 360, 540, 720, 840];
const METEOR_TIMES = [300, 600, 840];

for (const id in WEAPONS) {
  const w = WEAPONS[id];
  if (w && w.max >= 6 && Array.isArray(w.levels) && w.levels.length < 6) {
    const last = w.levels[w.levels.length - 1];
    const lv6 = Object.assign({}, last);
    if (typeof lv6.dmg === 'number') lv6.dmg = Math.round(lv6.dmg * 1.15 * 10) / 10;
    if (typeof lv6.count === 'number') lv6.count += 1;
    if (id === 'weapon_laser') lv6.pierce = 6;
    w.levels.push(lv6);
  }
}

function phaseLerp(t, cuts) {
  if (t <= cuts[0][0]) return cuts[0][1];
  for (let i = 0; i < cuts.length - 1; i++) {
    const start = cuts[i][0];
    const nextStart = cuts[i + 1][0];
    if (t <= nextStart) {
      const p = (t - start) / (nextStart - start);
      return cuts[i][1] + (cuts[i + 1][1] - cuts[i][1]) * p;
    }
  }
  return cuts[cuts.length - 1][1];
}

const SPAWN_WAIT_CUTS = [[0, 1.0], [60, 0.5], [120, 0.3], [180, 0.2], [240, 0.14], [300, 0.12], [360, 0.11], [480, 0.1], [600, 0.09], [780, 0.08], [840, 0.08], [900, 0.08]];
const SPAWN_BATCH_CUTS = [[0, 1], [60, 3], [120, 5], [180, 8], [240, 14], [300, 18], [360, 24], [480, 32], [600, 40], [780, 46], [840, 50], [900, 52]];
const SPAWN_CAP_CUTS = [[0, 300], [60, 450], [120, 700], [180, 1000], [240, 1400], [300, 1800], [360, 2100], [480, 2400], [600, 2700], [780, 2900], [840, 3000], [900, 3000]];
const HP_CUTS = [[0, 1], [180, 1], [240, 2.5], [300, 4], [360, 7], [480, 12], [600, 17], [780, 24], [840, 30], [900, 38]];
const DMG_CUTS = [[0, 1.0], [60, 0.9], [120, 0.95], [180, 1.2], [240, 2.5], [300, 3.8], [360, 4.8], [480, 5.5], [600, 6.5], [780, 7.5], [840, 6.8], [900, 6.0]];
const DMG_CAP_CUTS = [[0, 0.10], [180, 0.10], [240, 0.10], [300, 0.11], [360, 0.11], [480, 0.12], [600, 0.12], [780, 0.12], [840, 0.11], [900, 0.10]];
const BOSS_CAP_CUTS = [[0, 0.10], [180, 0.10], [240, 0.11], [300, 0.12], [360, 0.12], [480, 0.12], [600, 0.12], [780, 0.12], [840, 0.11], [900, 0.10]];
const SPD_CUTS = [[0, 1.0], [60, 1.21], [120, 1.42], [180, 1.63], [240, 1.8], [300, 1.8], [360, 1.8], [480, 1.8], [600, 1.8], [780, 1.8], [840, 1.8], [900, 1.8]];
const ELITE_CUTS = [[0, 0], [180, 0], [300, 0.0035], [900, 0.0035]];

const META_DEFAULTS = { meta_power: 0, meta_vigor: 0, meta_speed: 0, meta_luck: 0, meta_wisdom: 0, meta_crit: 0, meta_haste: 0, meta_magnet: 0, meta_regen: 0, meta_armor: 0, meta_leech: 0, meta_revive: 0, meta_refresh: 0 };

function defaultSlot(i) {
  return {
    name: `存档 ${i + 1}`,
    coins: 0,
    coinReset: true,
    best: 0,
    dmg: true,
    fx: true,
    perf: 'off',
    fpsLimit: 120,
    resScale: 2,
    musicVol: 0.7,
    sfxVol: 0.9,
    meta: Object.assign({}, META_DEFAULTS),
    bestBuild: '',
    chars: ['char_scout'],
    cleared: [],
    unlockV: 3,
    run: null
  };
}

const CHAR_MIGRATION = {
  mage: 'char_scout', knight: 'char_sentinel', warlock: 'char_brood', hunter: 'char_viper',
  paladin: 'char_bulwark', plague: 'char_blight', frost: 'char_glacier', assassin: 'char_wraith',
  scout: 'char_scout', sentinel: 'char_sentinel', brood: 'char_brood', viper: 'char_viper',
  bulwark: 'char_bulwark', blight: 'char_blight', glacier: 'char_glacier', wraith: 'char_wraith'
};
const WEAPON_MIGRATION = {
  bolt: 'weapon_laser', blade: 'weapon_saber', chain: 'weapon_arc', flame: 'weapon_plasma', nova: 'weapon_cryo',
  beam: 'weapon_rail', bat: 'weapon_swarm', axe: 'weapon_gyro', hole: 'weapon_grav', lance: 'weapon_spear',
  mist: 'weapon_tox', shard: 'weapon_ice', dagger: 'weapon_dart', turret: 'weapon_sentry', doves: 'weapon_wing',
  starfall: 'weapon_starrain', sunblade: 'weapon_solar', storm: 'weapon_stormgrid', inferno: 'weapon_supernova',
  winter: 'weapon_zero', heaven: 'weapon_deathray', bloodaxe: 'weapon_crimson', longinus: 'weapon_javelin',
  plaguelord: 'weapon_nebula', frostspire: 'weapon_icepike', shadowstorm: 'weapon_eclipse',
  highboom: 'weapon_howitzer', holydoves: 'weapon_aces',
  laser: 'weapon_laser', saber: 'weapon_saber', arc: 'weapon_arc', plasma: 'weapon_plasma', cryo: 'weapon_cryo',
  rail: 'weapon_rail', swarm: 'weapon_swarm', gyro: 'weapon_gyro', grav: 'weapon_grav', spear: 'weapon_spear',
  tox: 'weapon_tox', ice: 'weapon_ice', dart: 'weapon_dart', sentry: 'weapon_sentry', wing: 'weapon_wing',
  starrain: 'weapon_starrain', solar: 'weapon_solar', stormgrid: 'weapon_stormgrid', supernova: 'weapon_supernova',
  zero: 'weapon_zero', deathray: 'weapon_deathray', blight: 'weapon_blight', crimson: 'weapon_crimson',
  singularity: 'weapon_singularity', javelin: 'weapon_javelin', nebula: 'weapon_nebula', icepike: 'weapon_icepike',
  eclipse: 'weapon_eclipse', howitzer: 'weapon_howitzer', aces: 'weapon_aces'
};
const PASSIVE_MIGRATION = {
  haste: 'passive_coolant', crit: 'passive_lockon', magnet: 'passive_coil', wisdom: 'passive_analyser',
  armor: 'passive_plating', regen: 'passive_nano', vigor: 'passive_bulk', boots: 'passive_thrust',
  split: 'passive_multishot', thorns: 'passive_spikes', blast: 'passive_burst', leech: 'passive_salvage',
  dodge: 'passive_phase', lucky: 'passive_scanner', giant: 'passive_caliber', corrosion: 'passive_corrode',
  agility: 'passive_ballistics',
  coolant: 'passive_coolant', lockon: 'passive_lockon', coil: 'passive_coil', analyser: 'passive_analyser',
  plating: 'passive_plating', nano: 'passive_nano', bulk: 'passive_bulk', thrust: 'passive_thrust',
  multishot: 'passive_multishot', spikes: 'passive_spikes', burst: 'passive_burst', salvage: 'passive_salvage',
  phase: 'passive_phase', scanner: 'passive_scanner', caliber: 'passive_caliber', corrode: 'passive_corrode',
  ballistics: 'passive_ballistics'
};
const LEVEL_MIGRATION = { l1: 'level_s1', l2: 'level_s2', l3: 'level_s3', l4: 'level_s4', l5: 'level_s5', s1: 'level_s1', s2: 'level_s2', s3: 'level_s3', s4: 'level_s4', s5: 'level_s5' };
const META_MIGRATION = { power: 'meta_power', vigor: 'meta_vigor', speed: 'meta_speed', luck: 'meta_luck', wisdom: 'meta_wisdom', crit: 'meta_crit', haste: 'meta_haste', magnet: 'meta_magnet', regen: 'meta_regen', armor: 'meta_armor', leech: 'meta_leech', revive: 'meta_revive', refresh: 'meta_refresh' };
const STAT_MIGRATION = { dmg: 'stat_dmg', hp: 'stat_hp', speed: 'stat_speed', crit: 'stat_crit', haste: 'stat_haste', pickup: 'stat_pickup' };

function migrateIds(s) {
  if (!s) return s;
  const remap = (obj, map) => {
    const out = {};
    for (const k in obj) out[map[k] || k] = obj[k];
    return out;
  };
  if (Array.isArray(s.chars)) s.chars = s.chars.map(x => CHAR_MIGRATION[x] || x);
  if (Array.isArray(s.cleared)) s.cleared = s.cleared.map(x => LEVEL_MIGRATION[x] || x);
  if (s.meta && typeof s.meta === 'object') s.meta = remap(s.meta, META_MIGRATION);
  const r = s.run;
  if (r && typeof r === 'object') {
    if (typeof r.charId === 'string') r.charId = CHAR_MIGRATION[r.charId] || r.charId;
    if (typeof r.levelId === 'string') r.levelId = LEVEL_MIGRATION[r.levelId] || r.levelId;
    if (Array.isArray(r.weapons)) r.weapons = r.weapons.map(x => WEAPON_MIGRATION[x] || x);
    if (r.weaponLv && typeof r.weaponLv === 'object') r.weaponLv = remap(r.weaponLv, WEAPON_MIGRATION);
    if (r.passiveLv && typeof r.passiveLv === 'object') r.passiveLv = remap(r.passiveLv, PASSIVE_MIGRATION);
    if (r.boosts && typeof r.boosts === 'object') r.boosts = remap(r.boosts, STAT_MIGRATION);
  }
  return s;
}

function normalizeSlot(s, i) {
  const d = defaultSlot(i);
  const slot = Object.assign({}, d, s || {});
  migrateIds(slot);
  slot.name = slot.name || d.name;
  slot.fx = slot.fx !== false;
  slot.lowq = !!slot.lowq;
  slot.perf = (s && typeof s.perf === 'string' && ['off', 'on', 'auto'].includes(s.perf)) ? s.perf : (slot.lowq ? 'on' : 'off');
  slot.fpsLimit = [60, 90, 120].includes(slot.fpsLimit) ? slot.fpsLimit : 120;
  slot.resScale = [1, 1.5, 2].includes(slot.resScale) ? slot.resScale : 2;
  slot.musicVol = typeof slot.musicVol === 'number' ? Math.max(0, Math.min(1, slot.musicVol)) : 0.7;
  slot.sfxVol = typeof slot.sfxVol === 'number' ? Math.max(0, Math.min(1, slot.sfxVol)) : 0.9;
  slot.meta = Object.assign({}, META_DEFAULTS, slot.meta || {});
  for (const u of META_UPGRADES) slot.meta[u.id] = Math.min(slot.meta[u.id] || 0, u.max);
  slot.chars = Array.isArray(slot.chars) ? slot.chars.filter(id => CHARACTERS.some(c => c.id === id)) : ['char_scout'];
  if (!slot.chars.includes('char_scout')) slot.chars.push('char_scout');
  if (slot.unlockV !== 3) {
    slot.cleared = [];
    slot.unlockV = 3;
  }
  slot.cleared = Array.isArray(slot.cleared) ? slot.cleared.filter(id => LEVELS.some(l => l.id === id)) : [];
  return slot;
}

function slotsArray() {
  try {
    const raw = localStorage.getItem(SLOTS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    const slots = Array.isArray(parsed) ? parsed : [];
    for (let i = 0; i < 3; i++) slots[i] = normalizeSlot(slots[i], i);
    return slots;
  } catch (e) {}
  return [defaultSlot(0), defaultSlot(1), defaultSlot(2)];
}

function persistSave() {
  try {
    const slots = slotsArray();
    slots[G.slotIndex] = normalizeSlot(JSON.parse(JSON.stringify(G.save)), G.slotIndex);
    localStorage.setItem(SLOTS_KEY, JSON.stringify(slots));
  } catch (e) {}
}

function loadSave() {
  const slots = slotsArray();
  try { localStorage.setItem(SLOTS_KEY, JSON.stringify(slots)); } catch (e) {}
  const old = localStorage.getItem(SAVE_KEY);
  if (old && !slots[0].migrated) {
    try {
      const s = JSON.parse(old);
      if (!s.coinReset) s.coins = 0;
      slots[0] = normalizeSlot({
        coins: s.coins || 0,
        coinReset: true,
        best: s.best || 0,
        dmg: s.dmg !== 0,
        meta: s.meta || {},
        bestBuild: s.bestBuild || '',
        migrated: true
      }, 0);
      localStorage.setItem(SLOTS_KEY, JSON.stringify(slots));
    } catch (e) {}
  }
  return normalizeSlot(slots[0], 0);
}

const G = {
  state: 'menu',
  mode: 'campaign',
  levelId: 'level_s1',
  levelTheme: 'night',
  levelMod: null,
  obstacles: [],
  obstacleCache: new Map(),
  obstacleSyncT: 0,
  save: loadSave(),
  slotIndex: 0,
  char: null,
  player: null,
  time: 0,
  elapsed: 0,
  level: 1,
  xp: 0,
  xpNext: 12,
  levelsPending: 0,
  upgradesPicked: 0,
  kills: 0,
  coins: 0,
  combo: 0,
  comboT: 0,
  weapons: [],
  weaponLv: {},
  passiveLv: {},
  wcd: {},
  orbitals: [],
  boosts: {},
  enemies: [],
  enemyById: new Map(),
  projectiles: [],
  pickups: [],
  particles: [],
  floats: [],
  effects: [],
  grid: null,
  viewR: Math.hypot(window.innerWidth / 2, window.innerHeight / 2) + 160,
  cam: { x: ARENA.w / 2, y: ARENA.h / 2, shake: 0, sx: 0, sy: 0 },
  spawnWait: 0.8,
  bossT: 240,
  bossIndex: 0,
  deathNext: 900,
  boss: null,
  milestone: 300,
  slowmo: 0,
  flash: 0,
  flashColor: '#fff',
  toastQ: [],
  toastT: 0,
  runCoins: 0,
  reviveUsed: 0,
  deathT: 0,
  beam: null,
  enemyBeams: [],
  enemyBolts: [],
  boltBurst: null,
  axeStorm: null,
  mistFields: 0,
  turrets: [],
  turretPlaceT: 0,
  turretRecycleCd: 0,
  doves: [],
  feathers: [],
  refreshes: 0,
  choices: [],
  pendingChoice: null,
  _stormRippleBudget: 6,
  idSeq: 1,
  frameCount: 0,
  stats: {
    damage: {},
    killsByType: {},
    elites: 0,
    bosses: 0,
    gems: 0,
    chests: 0,
    maxCombo: 0
  },

  xpFor(level) {
    let need;
    if (level <= 12) {
      need = 18 * Math.pow(1.12, level - 1) + level * 8;
    } else {
      const base = 18 * Math.pow(1.12, 11) + 96;
      const expBase = base * Math.pow(1.144, Math.min(level, 60) - 12);
      if (level <= 60) {
        need = expBase + level * 8;
      } else {
        need = expBase * Math.pow(1.07, level - 60) + level * 8;
      }
    }
    if (level <= 30) need *= 1.3;
    if (level >= 30) need *= 0.7;
    if (level >= 50) need *= 0.85;
    if (level >= 70) need *= 0.85;
    const m = level <= 30 ? 0.7 : level <= 60 ? 1.0 : level <= 80 ? 0.35 : 0.55;
    const result = Math.floor(need * 1.215 * m);
    return Number.isFinite(result) && result > 0 ? result : 1000;
  },
  difficulty() { return 1 + G.elapsed * 0.04; },
  getCritChance() { return 0.05 + (G.char.stats.crit || 0) + (G.passiveLv.passive_lockon || 0) * 0.08 + (G.boosts.stat_crit || 0) * 0.05 + (0.02 + G.save.meta.meta_crit * 0.01); },
  getCritDmg() { return 1.5 + (G.passiveLv.passive_lockon || 0) * 0.3 + (G.boosts.stat_crit || 0) * 0.15 + (0.10 + G.save.meta.meta_crit * 0.06); },
  getHaste() { return (G.char.stats.hasteMul || 1) * (1 + (G.passiveLv.passive_coolant || 0) * 0.12 + (G.boosts.stat_haste || 0) * 0.1) * (1 + (0.04 + G.save.meta.meta_haste * 0.02)); },
  getMoveSpeed() { return 282 * (G.char.stats.speedMul || 1) * (1 + (G.passiveLv.passive_thrust || 0) * 0.08 + (G.boosts.stat_speed || 0) * 0.07) * (1 + (0.03 + G.save.meta.meta_speed * 0.02)) * G.levelMods().speed; },
  getMagnet() { return 160 + (G.passiveLv.passive_coil || 0) * 75 + (G.boosts.stat_pickup || 0) * 34 + (25 + G.save.meta.meta_magnet * 15); },
  getGiant() { return 1 + (0.12 + (G.passiveLv.passive_caliber || 0) * 0.08); },
  levelMods() {
    if (!G.levelMod) {
      const lv = LEVELS.find(l => l.id === G.levelId);
      const m = lv && lv.mods ? lv.mods : {};
      G.levelMod = { gold: m.gold || 1, hp: m.hp || 1, speed: m.speed || 1 };
    }
    return G.levelMod;
  },
  isBaseWeaponMaxed(id) {
    const w = WEAPONS[id];
    return !!(w && (G.weaponLv[id] || 0) >= w.max);
  },
  agilityBonus(kind) {
    if (kind === 'weapon_laser') return 3;
    const lv = G.passiveLv.passive_ballistics || 0;
    let n = Math.floor(0.6 * lv);
    if (kind === 'weapon_arc') n += 2;
    else if (kind === 'weapon_gyro') n += 2;
    return n;
  },
  corrosionDur() {
    return 1 + (G.passiveLv.passive_corrode || 0) * 0.08;
  },
  corrosionSlowMul() {
    return 1 + (G.passiveLv.passive_corrode || 0) * 0.05;
  },
  recycleTurrets() {
    if (G.turretRecycleCd > 0 || !G.turrets.length) return;
    G.turrets = [];
    G.turretRecycleCd = 3;
    toast('回收炮台', '3 秒后可再次部署');
  }
};

function fxDensity() {
  const n = G.enemies.length;
  let d = n > 900 ? 0.25 : n > 500 ? 0.45 : n > 250 ? 0.7 : 1;
  if (G.save && G.save.fx === false) d = 0.12;
  if (window.DEV && window.DEV.lowQuality) d = Math.min(d, 0.45);
  return d;
}

function addParticle(o) {
  if (window.DEV && window.DEV.lowQuality) return;
  const cap = Math.max(70, Math.round((window.DEV && window.DEV.lowQuality ? 320 : 650) * fxDensity()));
  if (G.particles.length >= cap) return;
  G.particles.push(Object.assign({
    t: 0, life: 0.5, drag: 0.9, grav: 0, size: 3, color: '#fff',
    type: 'spark', vx: 0, vy: 0, x: 0, y: 0, rot: 0, vr: 0
  }, o));
}

function addFloat(x, y, text, color, size) {
  if (!G.save.dmg) return;
  if (window.DEV && window.DEV.lowQuality) return;
  if (G.floats.length >= 130) return;
  G.floats.push({ x, y, text, color: color || '#fff', size: size || 15, t: 0, life: 0.85 });
}

function addShake(amount) {
  // Screen shake removed for comfort; keep the hook for future tuning.
}

function toast(title, sub) {
  G.toastQ.push({ title, sub });
}

let QUERY_SCRATCH = [];
function queryNear(x, y, r) {
  QUERY_SCRATCH.length = 0;
  if (G.grid) G.grid.queryFast(x, y, r, QUERY_SCRATCH);
  return QUERY_SCRATCH;
}

function buildObstacles(level) {
  let seed = 12345 + level.id.charCodeAt(1) * 7 + level.id.charCodeAt(0) * 31;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const count = 9 + Math.floor(rnd() * 5);
  const obs = [];
  let guard = 0;
  while (obs.length < count && guard < 240) {
    guard++;
    const x = (rnd() - 0.5) * 2600;
    const y = (rnd() - 0.5) * 2600;
    const r = 38 + rnd() * 48;
    if (Math.hypot(x, y) < 300 + r) continue;
    let overlap = false;
    for (const o of obs) {
      if (Math.hypot(x - o.x, y - o.y) < r + o.r + 70) { overlap = true; break; }
    }
    if (overlap) continue;
    obs.push({ x, y, r, type: level.theme });
  }
  return obs;
}

function hash2(a, b) {
  let h = (a * 374761393 + b * 668265263) | 0;
  h = ((h ^ (h >>> 13)) * 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function buildSector(sx, sy, theme) {
  const baseX = sx * 1600, baseY = sy * 1600;
  const tx = ((sx % 2) + 2) % 2;
  const ty = ((sy % 2) + 2) % 2;
  const r1 = hash2(tx * 3 + 1, ty * 7 + 2);
  const r2 = hash2(tx * 11 + 3, ty * 5 + 4);
  const r3 = hash2(tx * 17 + 5, ty * 13 + 6);
  const arr = [];
  const ruin = (x, y, r, extra) => arr.push(Object.assign({ x, y, r, type: 'ruin', theme }, extra || {}));
  const hazard = (x, y, w, h, dps, extra) => arr.push(Object.assign({ x, y, w, h, type: 'hazard', hazard: true, dps, theme }, extra || {}));
  if (sx === 0 && sy === 0) {
    ruin(baseX - 430, baseY + 260, 66, {});
    ruin(baseX + 660, baseY + 170, 54, {});
    if (theme === 'volcano') {
      hazard(baseX - 220, baseY + 350, 300, 44, 7, { lava: true });
      hazard(baseX + 520, baseY - 460, 260, 40, 7, { lava: true });
    } else if (theme === 'ice') {
      ruin(baseX - 600, baseY - 460, 58, {});
      ruin(baseX + 520, baseY + 430, 62, {});
    } else if (theme === 'corrupt') {
      hazard(baseX - 260, baseY + 420, 280, 42, 8, {});
      ruin(baseX + 520, baseY - 430, 58, { type: 'tentacle' });
    } else if (theme === 'sanctum') {
      ruin(baseX + 580, baseY + 380, 62, {});
    } else {
      ruin(baseX - 520, baseY - 430, 46, { type: 'grave' });
      ruin(baseX + 600, baseY + 420, 50, { type: 'grave' });
    }
    return arr;
  }

  if (theme === 'night') {
    const graves = 4 + Math.floor(r1 * 5);
    for (let i = 0; i < graves; i++) {
      const x = baseX + 140 + hash2(tx + i, ty * 3 + i) * 1320;
      const y = baseY + 140 + hash2(tx * 5 + i, ty + i) * 1320;
      if (Math.hypot(x - baseX - 800, y - baseY - 800) < 150) continue;
      ruin(x, y, 22 + hash2(tx + i * 2, ty + i * 3) * 18, { type: 'grave' });
    }
    for (let i = 0; i < 3; i++) {
      const x = baseX + 180 + hash2(tx * 3 + i, ty * 7 + i) * 1240;
      const y = baseY + 180 + hash2(tx * 9 + i, ty * 5 + i) * 1240;
      if (Math.hypot(x - baseX - 800, y - baseY - 800) < 180) continue;
      ruin(x, y, 34 + hash2(tx + i * 4, ty + i * 5) * 22, { type: 'tree' });
    }
  } else if (theme === 'volcano') {
    const riverY = baseY + (ty ? 1180 : 520);
    hazard(baseX + 800, riverY, 1560, 48, 7, { lava: true });
    if (r2 < 0.55) {
      const riverX = baseX + 700;
      hazard(riverX, baseY + 800, 46, 1460, 7, { lava: true });
    }
    for (let i = 0; i < 3; i++) {
      const x = baseX + 250 + hash2(tx + i, ty * 4 + i) * 1100;
      const y = baseY + 250 + hash2(tx * 7 + i, ty + i * 2) * 1100;
      if (Math.abs(y - riverY) < 90) continue;
      hazard(x, y, 120 + hash2(tx + i * 3, ty + i * 5) * 90, 40, 7, { lava: true });
    }
  } else if (theme === 'ice') {
    for (let i = 0; i < 5; i++) {
      const x = baseX + 180 + hash2(tx * 5 + i, ty * 7 + i) * 1240;
      const y = baseY + 180 + hash2(tx * 11 + i, ty * 3 + i) * 1240;
      if (Math.hypot(x - baseX - 800, y - baseY - 800) < 140) continue;
      ruin(x, y, 42 + hash2(tx + i * 3, ty + i * 5) * 30, {});
    }
  } else if (theme === 'corrupt') {
    for (let i = 0; i < 3; i++) {
      const x = baseX + 300 + hash2(tx + i, ty * 5 + i) * 1000;
      const y = baseY + 300 + hash2(tx * 9 + i, ty + i * 3) * 1000;
      if (Math.hypot(x - baseX - 800, y - baseY - 800) < 170) continue;
      hazard(x, y, 150 + hash2(tx + i * 4, ty + i * 6) * 100, 46, 8, {});
    }
    for (let i = 0; i < 3; i++) {
      const x = baseX + 240 + hash2(tx * 13 + i, ty * 17 + i) * 1120;
      const y = baseY + 240 + hash2(tx * 19 + i, ty * 11 + i) * 1120;
      if (Math.hypot(x - baseX - 800, y - baseY - 800) < 150) continue;
      ruin(x, y, 46 + hash2(tx + i * 7, ty + i * 9) * 22, { type: 'tentacle' });
    }
  } else {
    ruin(baseX + 250, baseY + 1150, 62, {});
    ruin(baseX + 1350, baseY + 360, 58, {});
    if (hash2(tx * 31 + 3, ty * 37 + 4) < 0.55) {
      ruin(baseX + 900, baseY + 980, 66, { type: 'altar' });
    }
  }
  return arr;
}

G.syncObstacles = function () {
  const p = G.player;
  if (!p) return;
  const sector = 1600;
  const radius = 1500;
  const sx0 = Math.floor((p.x - radius) / sector);
  const sx1 = Math.ceil((p.x + radius) / sector);
  const sy0 = Math.floor((p.y - radius) / sector);
  const sy1 = Math.ceil((p.y + radius) / sector);
  const list = [];
  for (let sx = sx0; sx <= sx1; sx++) {
    for (let sy = sy0; sy <= sy1; sy++) {
      const key = sx + '_' + sy;
      let arr = G.obstacleCache.get(key);
      if (!arr) {
        arr = buildSector(sx, sy, G.levelTheme);
        G.obstacleCache.set(key, arr);
      }
      for (const o of arr) list.push(o);
    }
  }
  const keepR = 1750 * 1750;
  G.obstacles = list.filter(o => dist2(o.x, o.y, p.x, p.y) < keepR);
  G.obstacleGrid = new SpatialGrid(200);
  for (const ob of G.obstacles) {
    const half = ob.w ? Math.max(ob.w / 2, ob.h / 2) : (ob.r || 0);
    const c0x = Math.floor((ob.x - half) / 200);
    const c1x = Math.floor((ob.x + half) / 200);
    const c0y = Math.floor((ob.y - half) / 200);
    const c1y = Math.floor((ob.y + half) / 200);
    for (let cx = c0x; cx <= c1x; cx++) {
      for (let cy = c0y; cy <= c1y; cy++) {
        G.obstacleGrid.insert(ob.x, ob.y, ob);
      }
    }
  }
  for (const [key, arr] of G.obstacleCache) {
    if (arr.length && dist2(arr[0].x, arr[0].y, p.x, p.y) > 2800 * 2800) G.obstacleCache.delete(key);
  }
};

const OBSTACLE_QUERY = [];
function collideObstacles(o, r) {
  OBSTACLE_QUERY.length = 0;
  let near;
  if (G.obstacleGrid) {
    G.obstacleGrid.query(o.x, o.y, r + 60, OBSTACLE_QUERY);
    near = OBSTACLE_QUERY;
  } else {
    near = G.obstacles;
  }
  const frame = G.frameCount || 0;
  for (const ob of near) {
    if (ob.hazard) continue;
    if (ob._c === frame) continue;
    ob._c = frame;
    const dx = o.x - ob.x, dy = o.y - ob.y;
    const min = ob.r + r;
    if (ob.w && ob.h) {
      const hw = ob.w / 2, hh = ob.h / 2;
      const cx = Math.max(ob.x - hw, Math.min(ob.x + hw, o.x));
      const cy = Math.max(ob.y - hh, Math.min(ob.y + hh, o.y));
      const rx = o.x - cx, ry = o.y - cy;
      const d2 = rx * rx + ry * ry;
      if (d2 < r * r) {
        if (d2 > 0.0001) {
          const d = Math.sqrt(d2);
          const push = r - d;
          o.x += rx / d * push;
          o.y += ry / d * push;
        } else {
          const left = o.x - (ob.x - hw);
          const right = (ob.x + hw) - o.x;
          const top = o.y - (ob.y - hh);
          const bottom = (ob.y + hh) - o.y;
          const m = Math.min(left, right, top, bottom);
          if (m === left) o.x = ob.x - hw - r;
          else if (m === right) o.x = ob.x + hw + r;
          else if (m === top) o.y = ob.y - hh - r;
          else o.y = ob.y + hh + r;
        }
      }
    } else {
      const d2 = dx * dx + dy * dy;
      if (d2 < min * min && d2 > 0.0001) {
        const d = Math.sqrt(d2);
        const push = min - d;
        o.x += dx / d * push;
        o.y += dy / d * push;
      } else if (d2 <= 0.0001) {
        o.x += 0.01;
      }
    }
  }
}

G.newRun = function (charId, mode, levelId) {
  const ch = CHARACTERS.find(c => c.id === charId);
  if (!ch) return;
  const level = LEVELS.find(l => l.id === levelId) || LEVELS[0];
  G.char = ch;
  G.mode = 'campaign';
  G.levelId = level.id;
  G.levelTheme = level.theme;
  G.levelMod = Object.assign({ gold: 1, hp: 1, speed: 1 }, level.mods || {});
  G.obstacles = [];
  G.obstacleCache = new Map();
  G.state = 'game';
  G.save.run = null;
  persistSave();
  G.time = 0;
  G.elapsed = 0;
  G.tempBuffs = { speed: 0, dmg: 0 };
  G.lootSpawnedUpTo = 0;
  G.level = 1;
  G.xp = 0;
  G.xpNext = G.xpFor(1);
  G.levelsPending = 0;
  G.upgradesPicked = 0;
  G.kills = 0;
  G.coins = 0;
  G.runCoins = 0;
  G.reviveUsed = 0;
  G.combo = 0;
  G.comboT = 0;
  G.weapons = [];
  G.weaponLv = {};
  G.passiveLv = {};
  G.wcd = {};
  G.orbitals = [];
  G.boosts = {};
  G.enemies = [];
  G.enemyById = new Map();
  G.projectiles = [];
  G.pickups = [];
  G.particles = [];
  G.floats = [];
  G.effects = [];
  G.beam = null;
  G.enemyBeams = [];
  G.enemyBolts = [];
  G.boltBurst = null;
  G.axeStorm = { angle: 0, radius: 76 };
  G.mistFields = 0;
  G.turrets = [];
  G.turretPlaceT = 0;
  G.turretRecycleCd = 0;
  G.doves = [];
  G.feathers = [];
  G.refreshes = G.save.meta.meta_refresh || 0;
  G.boss = null;
  G.spawnWait = 1.2;
  G.bossT = 240;
  G.bossIndex = 0;
  G.deathNext = 900;
  G.milestone = 300;
  G.meteorNext = 300;
  G.meteorRain = null;
  G.slowmo = 0;
  G.flash = 0;
  G.toastQ = [];
  G.deathT = 0;
  G.pendingChoice = null;
  G.stats = { damage: {}, killsByType: {}, elites: 0, bosses: 0, gems: 0, chests: 0, maxCombo: 0 };
  const maxHp = 150 + (ch.stats.hp || 0) + (12 + G.save.meta.meta_vigor * 6);
  G.player = {
    x: 0, y: 0, r: 18,
    hp: maxHp, maxHp,
    regen: ch.stats.regen || 0,
    shield: 0,
    invuln: 0, hurtT: 0, dashT: 0, dashCd: 0, dashMax: 2.2, dashTrailT: 0, face: 0
  };
  G.cam = { x: 0, y: 0, shake: 0, sx: 0, sy: 0 };
  G.syncObstacles();
  if (typeof resetBalance === 'function') resetBalance();
  G.addWeapon(ch.start);
  for (let i = 0; i < 6; i++) {
    const a = rand(0, TAU);
    const rr = rand(420, 560);
    G.spawnEnemy(G.pickType(), {
      x: G.player.x + Math.cos(a) * rr,
      y: G.player.y + Math.sin(a) * rr,
      spawnT: 0.3
    });
  }
  UI.showGame();
  AudioSys.startMusic();
  toast('战役模式 · ' + level.name, '守住这条航线，构筑你的火力');
};

function makeRunSnapshot() {
  if (!G.player || !G.char) return null;
  return {
    mode: G.mode,
    levelId: G.levelId,
    charId: G.char.id,
    time: G.time,
    elapsed: G.elapsed,
    level: G.level,
    xp: G.xp,
    xpNext: G.xpNext,
    kills: G.kills,
    coins: G.coins,
    runCoins: G.runCoins,
    combo: G.combo,
    reviveUsed: G.reviveUsed,
    weapons: G.weapons.slice(),
    weaponLv: Object.assign({}, G.weaponLv),
    passiveLv: Object.assign({}, G.passiveLv),
    boosts: Object.assign({}, G.boosts),
    refreshes: G.refreshes,
    player: {
      x: G.player.x, y: G.player.y, hp: G.player.hp, maxHp: G.player.maxHp,
      dashCd: G.player.dashCd, regen: G.player.regen
    },
    bossT: G.bossT,
    bossIndex: G.bossIndex,
    deathNext: G.deathNext,
    milestone: G.milestone
  };
}

G.restoreRun = function (snap) {
  if (!snap || !snap.charId || !snap.player || !Array.isArray(snap.weapons)) {
    toast('存档不完整', '无法继续该对局');
    UI.showMenu();
    return;
  }
  const ch = CHARACTERS.find(c => c.id === snap.charId) || CHARACTERS[0];
  const level = LEVELS.find(l => l.id === snap.levelId) || LEVELS[0];
  G.char = ch;
  G.mode = snap.mode || 'campaign';
  G.levelId = level.id;
  G.levelTheme = level.theme;
  G.levelMod = Object.assign({ gold: 1, hp: 1, speed: 1 }, level.mods || {});
  G.obstacles = [];
  G.obstacleCache = new Map();
  G.state = 'game';
  G.time = snap.time;
  G.elapsed = snap.elapsed;
  G.tempBuffs = { speed: 0, dmg: 0 };
  G.lootSpawnedUpTo = 0;
  G.level = snap.level;
  G.xp = snap.xp;
  G.xpNext = snap.xpNext || G.xpFor(snap.level);
  G.levelsPending = 0;
  G.upgradesPicked = 0;
  G.kills = snap.kills;
  G.coins = snap.coins;
  G.runCoins = snap.runCoins;
  G.combo = snap.combo;
  G.comboT = 3;
  G.reviveUsed = snap.reviveUsed || 0;
  G.weapons = snap.weapons.slice();
  G.weaponLv = Object.assign({}, snap.weaponLv);
  G.passiveLv = Object.assign({}, snap.passiveLv);
  G.boosts = Object.assign({}, snap.boosts);
  G.wcd = {};
  for (const id of G.weapons) G.wcd[id] = 0;
  G.orbitals = [];
  G.enemies = [];
  G.enemyById = new Map();
  G.projectiles = [];
  G.pickups = [];
  G.particles = [];
  G.floats = [];
  G.effects = [];
  G.beam = null;
  G.enemyBeams = [];
  G.enemyBolts = [];
  G.boltBurst = null;
  G.axeStorm = { angle: 0, radius: 76 };
  G.mistFields = 0;
  G.turrets = [];
  G.turretPlaceT = 0;
  G.turretRecycleCd = 0;
  G.doves = [];
  G.feathers = [];
  G.refreshes = snap.refreshes !== undefined ? snap.refreshes : (G.save.meta.meta_refresh || 0);
  G.boss = null;
  G.spawnWait = 0.3;
  G.bossT = snap.bossT || 240;
  G.bossIndex = snap.bossIndex || 0;
  G.deathNext = snap.deathNext || 900;
  G.milestone = snap.milestone || 300;
  G.meteorNext = METEOR_TIMES.find(t => t > (snap.elapsed || 0)) || null;
  G.meteorRain = null;
  G.slowmo = 0;
  G.flash = 0;
  G.toastQ = [];
  G.deathT = 0;
  G.pendingChoice = null;
  G.stats = { damage: {}, killsByType: {}, elites: 0, bosses: 0, gems: 0, chests: 0, maxCombo: 0 };
  G.player = {
    x: snap.player.x, y: snap.player.y, r: 18,
    hp: snap.player.hp, maxHp: snap.player.maxHp,
    regen: ch.stats.regen || 0,
    shield: 0,
    invuln: 1, hurtT: 0, dashT: 0, dashCd: snap.player.dashCd || 0, dashMax: 2.2, dashTrailT: 0, face: 0
  };
  G.cam = { x: snap.player.x, y: snap.player.y, shake: 0, sx: 0, sy: 0 };
  G.syncObstacles();
  if (typeof resetBalance === 'function') resetBalance();
  G.rebuildOrbitals();
  UI.refreshWeaponStrip();
  UI.showGame();
  AudioSys.startMusic();
  toast('读取存档', '继续出击');
};

G.addWeapon = function (id) {
  if (!G.weapons.includes(id)) {
    G.weapons.push(id);
    G.weaponLv[id] = 1;
    G.wcd[id] = 0;
    G.rebuildOrbitals();
    UI.refreshWeaponStrip();
  }
};

G.weaponUnlocked = function (id) {
  const need = WEAPON_CHARS[id];
  return !need || (G.save.chars || []).includes(need) || (window.DEV && window.DEV.on);
};

G.levelWeapon = function (id) {
  if (window.DEV && window.DEV.locked && window.DEV.locked.has('w:' + id)) return;
  G.weaponLv[id] = (G.weaponLv[id] || 0) + 1;
  G.rebuildOrbitals();
  UI.refreshWeaponStrip();
};

G.addPassive = function (id) {
  if (window.DEV && window.DEV.locked && window.DEV.locked.has('p:' + id)) return;
  G.passiveLv[id] = (G.passiveLv[id] || 0) + 1;
  if (id === 'passive_bulk') {
    G.player.maxHp += 22;
    G.player.hp = Math.min(G.player.maxHp, G.player.hp + 22);
  }
  UI.refreshPassiveStrip();
  for (const wid of G.weapons.slice()) {
    const w = WEAPONS[wid];
    if (w && w.evo && w.evo.passive === id && (G.weaponLv[wid] || 0) >= w.max) G.checkEvolution(wid);
  }
};

G.rebuildOrbitals = function () {
  G.orbitals = [];
  for (const id of G.weapons) {
    const def = EVO_WEAPONS[id] || WEAPONS[id];
    if (!def || id !== 'weapon_saber' && id !== 'weapon_solar') continue;
    const st = EVO_WEAPONS[id] ? EVO_WEAPONS[id].stats : WEAPONS[id].levels[(G.weaponLv[id] || 1) - 1];
    let count = st.count, speed = st.speed, dmg = st.dmg;
    if (id === 'weapon_saber' && G.isBaseWeaponMaxed('weapon_saber')) {
      speed *= 1.4;
      dmg *= 1.25;
    }
      for (let i = 0; i < count; i++) {
      G.orbitals.push({
        weaponId: id, angle: TAU * i / count, radius: st.radius * (1 + (G.getGiant() - 1) * 0.4),
        speed, hitCd: 0.2 + i * 0.01, interval: st.hitCd || 0.28,
        dmg, burn: st.burn || 0, crit: st.crit || 0, crescentCd: id === 'weapon_solar' ? 0.1 + i * 0.08 : 0,
        giant: G.getGiant(), lastHits: new Map()
      });
    }
  }
};

G.checkEvolution = function (id) {
  if (window.DEV && window.DEV.locked && window.DEV.locked.has('w:' + id)) return;
  const w = WEAPONS[id];
  if (!w || !w.evo) return;
  const ev = w.evo;
  if ((G.weaponLv[id] || 0) >= w.max && (G.passiveLv[ev.passive] || 0) >= ev.req) {
    const idx = G.weapons.indexOf(id);
    if (idx < 0) return;
    G.weapons[idx] = ev.id;
    delete G.weaponLv[id];
    G.weaponLv[ev.id] = 1;
    G.wcd[ev.id] = 0;
    G.rebuildOrbitals();
    UI.refreshWeaponStrip();
    G.flash = 0.5;
    G.flashColor = ev.color;
    addShake(12);
    for (let i = 0; i < 3; i++) {
      addParticle({ type: 'ring', x: G.player.x, y: G.player.y, color: ev.color, life: 0.55, r0: 30, r1: 200 + i * 60, width: 4 });
    }
    AudioSys.sfx('evolve');
    toast(`${ev.name} 超载！`, ev.desc);
  }
};

G.gainXp = function (amount) {
  if (G.level >= MAX_LEVEL || (window.DEV && window.DEV.lockLevel)) return;
  let mul = (1 + (G.passiveLv.passive_analyser || 0) * 0.18) * (1 + (0.06 + G.save.meta.meta_wisdom * 0.03)) * (G.char.stats.xpMul || 1);
  if (G.elapsed < 180) mul *= 1.2;
  else if (G.elapsed >= 780) mul *= 2.0;
  else if (G.elapsed >= 600) mul *= 1.5;
  G.xp += amount * mul;
  while (G.level < MAX_LEVEL && G.xp >= G.xpNext) {
    G.xp -= G.xpNext;
    G.level++;
    G.xpNext = G.xpFor(G.level);
    G.levelsPending++;
    G.flash = 0.25;
    G.flashColor = '#7ef0ff';
    AudioSys.sfx('level');
  }
  if (G.level >= MAX_LEVEL) G.xp = G.xpNext;
  if (G.levelsPending > 0 && G.state !== 'levelup') {
    if (window.DEV && window.DEV.skipUpgrades) {
      G.levelsPending = 0;
      return;
    }
    G.state = 'levelup';
    G.buildChoices();
    UI.showLevelUp();
  }
};

G.buildChoices = function () {
  const opts = [];
  for (const id in WEAPONS) {
    const evoId = WEAPONS[id].evo ? WEAPONS[id].evo.id : null;
    if (!G.weapons.includes(id) && G.weaponUnlocked(id) && (!evoId || !G.weapons.includes(evoId)) && G.weapons.length < 6) opts.push({ kind: 'weapon', id, weight: 3 });
  }
  for (const id of G.weapons) {
    const w = WEAPONS[id];
    if (w && (G.weaponLv[id] || 0) < w.max && !(window.DEV && window.DEV.locked && window.DEV.locked.has('w:' + id))) opts.push({ kind: 'weapon', id, weight: 2 });
  }
  const passiveCount = Object.keys(G.passiveLv).length;
  for (const id in PASSIVES) {
    const owned = (G.passiveLv[id] || 0) > 0;
    if ((G.passiveLv[id] || 0) < PASSIVES[id].max && !(window.DEV && window.DEV.locked && window.DEV.locked.has('p:' + id)) && (owned || passiveCount < 6)) opts.push({ kind: 'passive', id, weight: 1.7 });
  }
  shuffle(opts);
  const chosen = [];
  const seen = new Set();
  for (const o of opts) {
    const key = o.kind + ':' + o.id;
    if (seen.has(key)) continue;
    seen.add(key);
    chosen.push(o);
    if (chosen.length >= 3) break;
  }
  while (chosen.length < 3) {
    const stat = pick(Object.keys(STAT_BOOSTS));
    chosen.push({ kind: 'stat', stat });
  }
  const startId = G.char.start;
  const startW = WEAPONS[startId];
  const hasStart = chosen.some(c => c.kind === 'weapon' && c.id === startId);
  const hasDmg = chosen.some(c => c.kind === 'weapon' || (c.kind === 'stat' && c.stat === 'stat_dmg'));
  if (G.upgradesPicked < 3 && !hasStart && startW && (G.weaponLv[startId] || 0) < startW.max) {
    chosen[2] = { kind: 'weapon', id: startId };
  } else if (G.upgradesPicked < 5 && !hasDmg) {
    chosen[2] = { kind: 'stat', stat: 'stat_dmg' };
  }
  G.choices = chosen;
};

G.chooseUpgrade = function (index) {
  const c = G.choices[index];
  if (!c) return;
  G.upgradesPicked++;
  if (c.kind === 'weapon') {
    if (!G.weapons.includes(c.id)) {
      G.addWeapon(c.id);
      const w = WEAPONS[c.id];
      toast(`获得 ${w.name}`, w.desc);
    } else {
      G.levelWeapon(c.id);
    }
    G.checkEvolution(c.id);
  } else if (c.kind === 'passive') {
    G.addPassive(c.id);
    for (const wid of G.weapons) {
      const w = WEAPONS[wid];
      if (w && w.evo && (G.weaponLv[wid] || 0) >= w.max) G.checkEvolution(wid);
    }
  } else {
    const b = STAT_BOOSTS[c.stat];
    G.boosts[c.stat] = (G.boosts[c.stat] || 0) + 1;
    if (c.stat === 'hp') {
      G.player.maxHp += b.amount;
      G.player.hp = Math.min(G.player.maxHp, G.player.hp + b.amount);
    }
  }
  G.levelsPending = Math.max(0, G.levelsPending - 1);
  if (G.levelsPending > 0) {
    G.buildChoices();
    UI.showLevelUp();
  } else {
    G.state = 'game';
    UI.hideLevelUp();
  }
};

G.update = function (dtRaw) {
  if (G.state === 'dying') {
    G.deathT -= dtRaw;
    G.updateParticles(dtRaw * 0.7);
    G.updateFloats(dtRaw);
    G.cam.shake = Math.max(0, G.cam.shake - dtRaw * 26);
    if (G.deathT <= 0) G.endRun();
    return;
  }
  if (G.state !== 'game') return;
  if (G.slowmo > 0) {
    G.slowmo -= dtRaw;
    dtRaw *= 0.14;
  }
  const dt = dtRaw;
  G.frameCount++;
  G._stormRippleBudget = 6;
  G.time += dt;
  G.elapsed += dt;
  // 功能性掉落物：每满1分钟在周围投2个（开局不投）
  const lootStep = Math.floor(G.time / 30);
  if (lootStep >= 1 && (G.lootSpawnedUpTo || 0) < lootStep) {
    const r = Math.random();
    const n = r < 0.5 ? 1 : r < 0.8 ? 2 : 3; // 1个50% / 2个30% / 3个20%
    for (let i = 0; i < n; i++) G.spawnLoot();
    G.lootSpawnedUpTo = lootStep;
  }
  // 临时增益倒计时
  if (G.tempBuffs) for (const k in G.tempBuffs) if (G.tempBuffs[k] > 0) G.tempBuffs[k] = Math.max(0, G.tempBuffs[k] - dt);
  G.flash = Math.max(0, G.flash - dtRaw);

  if (!G.grid) G.grid = new SpatialGrid(96);
  G.grid.clear();
  for (const e of G.enemies) if (!e.dead) G.grid.insert(e.x, e.y, e);
  G.obstacleSyncT = (G.obstacleSyncT || 0) - dt;
  if (G.obstacleSyncT <= 0) {
    G.obstacleSyncT = 0.25;
    G.syncObstacles();
  }

  G.updatePlayer(dt);
  G.updateWeapons(dt);
  G.updateEnemies(dt);
  G.updateEnemyBeams(dt);
  G.updateProjectiles(dt);
  G.updatePickups(dt);
  G.updateEffects(dt);
  G.updateSpawning(dt);
  G.updateTurrets(dt);
  if (G.doves.length) G.updateDoves(dt);
  if (G.feathers.length) G.updateFeathers(dt);
  G.updateParticles(dt);
  G.updateFloats(dt);
  G.updateCamera(dt);

  if (G.comboT > 0) {
    G.comboT -= dt;
    if (G.comboT <= 0) G.combo = 0;
  }
  G.toastT -= dt;
  if (G.toastT <= 0 && G.toastQ.length) {
    const t = G.toastQ.shift();
    UI.showToast(t.title, t.sub);
    G.toastT = 0.9;
  }
  UI.updateHUD();
};

G.updatePlayer = function (dt) {
  const p = G.player;
  const mv = Input.moveVec();
  let speed = G.getMoveSpeed();
  if (Input.press('Space') || Input.press('ShiftLeft') || Input.press('ShiftRight')) {
    if (p.dashCd <= 0) {
      p.dashT = 0.17;
      p.dashCd = 2.2 * (1 - (G.passiveLv.passive_coolant || 0) * 0.06);
      p.dashMax = p.dashCd;
      p.invuln = Math.max(p.invuln, 0.24);
      p.dashDirX = mv.x || Math.cos(p.face);
      p.dashDirY = mv.y || Math.sin(p.face);
      AudioSys.sfx('dash');
      addShake(3);
    }
  }
  if (mv.len > 0) p.face = Math.atan2(mv.y, mv.x);
  if (p.dashT > 0) {
    p.dashT -= dt;
    speed *= 3.4;
    p.x += p.dashDirX * speed * dt;
    p.y += p.dashDirY * speed * dt;
    p.dashTrailT -= dt;
    if (p.dashTrailT <= 0) {
      p.dashTrailT = 0.02;
      addParticle({ type: 'after', x: p.x, y: p.y, color: G.char.color, size: 26, life: 0.3 });
    }
  } else {
    p.x += mv.x * speed * dt;
    p.y += mv.y * speed * dt;
  }
  collideObstacles(p, p.r);
  const lq = !!(window.DEV && window.DEV.lowQuality);
  p.engineT = Math.max(0, (p.engineT || 0) - dt);
  if (p.engineT <= 0) {
    p.engineT = lq ? 0.07 : 0.035;
    const boost = p.dashT > 0 ? 1.6 : 1;
    const bx = p.x - Math.cos(p.face) * 20;
    const by = p.y - Math.sin(p.face) * 20;
    addParticle({
      type: 'after',
      x: bx + rand(-3, 3),
      y: by + rand(-3, 3),
      vx: -Math.cos(p.face) * (26 + rand(0, 18)) * boost,
      vy: -Math.sin(p.face) * (26 + rand(0, 18)) * boost,
      color: G.char.color,
      size: (7 + rand(0, 5)) * boost * (lq ? 0.7 : 1),
      life: 0.32 + rand(0, 0.18)
    });
  }
  p.hazardCd = Math.max(0, (p.hazardCd || 0) - dt);
  if (p.hazardCd <= 0) {
    for (const ob of G.obstacles) {
      if (!ob.hazard) continue;
      let inHazard = false;
      if (ob.w && ob.h) {
        inHazard = Math.abs(p.x - ob.x) < ob.w / 2 && Math.abs(p.y - ob.y) < ob.h / 2;
      } else {
        inHazard = dist2(p.x, p.y, ob.x, ob.y) < (ob.r + p.r) * (ob.r + p.r);
      }
      if (inHazard) {
        G.damagePlayer(ob.dps || 6, { armorIgnore: true });
        p.hazardCd = 0.6;
        break;
      }
    }
  }
  p.invuln = Math.max(0, p.invuln - dt);
  if (window.DEV && window.DEV.invincible) p.invuln = Math.max(p.invuln, 1);
  p.hurtT = Math.max(0, p.hurtT - dt);
  p.dashCd = Math.max(0, p.dashCd - dt);
  const regen = (G.char.stats.regen || 0) + (G.passiveLv.passive_nano || 0) * (0.45 + 0.15 * (G.passiveLv.passive_nano || 0)) + (0.2 + G.save.meta.meta_regen * 0.1);
  p.hp = Math.min(p.maxHp, p.hp + regen * dt);
};

G.updatePersistentField = function (kind, st) {
  const p = G.player;
  let f = null;
  for (const ef of G.effects) {
    if (ef.type === 'field' && ef.kind === kind && ef.follow) { f = ef; break; }
  }
  if (!f) {
    f = {
      type: 'field', kind, x: p.x, y: p.y,
      r: st.radius * G.getGiant(),
      dps: kind === 'weapon_supernova' ? st.dmg * 0.28 : st.dmg * 0.18,
      burn: kind === 'weapon_supernova' ? st.dmg * 0.2 : 0,
      freeze: kind === 'weapon_zero' ? (st.freeze || 1.5) : 0,
      t: 0.5, max: 0.5, tickT: 0.15, follow: true, wid: kind
    };
    G.effects.push(f);
    AudioSys.sfx('weapon', { id: kind });
  }
  f.x = p.x;
  f.y = p.y;
  f.r = st.radius * G.getGiant();
};

G.updateStormField = function (st) {
  const p = G.player;
  let f = null;
  for (const ef of G.effects) {
    if (ef.type === 'field' && ef.kind === 'stormField' && ef.follow) { f = ef; break; }
  }
  if (!f) {
    f = {
      type: 'field', kind: 'stormField', x: p.x, y: p.y,
      r: st.range * G.getGiant(), dps: 0, t: 0.5, max: 0.5, tickT: 0.3,
      follow: true, wid: 'weapon_stormgrid'
    };
    G.effects.push(f);
    AudioSys.sfx('weapon', { id: 'weapon_stormgrid' });
  }
  f.x = p.x;
  f.y = p.y;
  f.r = st.range * G.getGiant();
};

G.updateWeapons = function (dt) {
  const haste = G.getHaste() * ((G.tempBuffs && G.tempBuffs.speed > 0) ? 2 : 1);
  const p = G.player;
  for (const id of G.weapons) {
    const def = EVO_WEAPONS[id] || WEAPONS[id];
    if (!def) continue;
    const st = EVO_WEAPONS[id] ? EVO_WEAPONS[id].stats : WEAPONS[id].levels[(G.weaponLv[id] || 1) - 1];
    let cd = G.wcd[id] || 0;
    if (!Number.isFinite(cd)) cd = 0;
    if (Number.isFinite(st.cd)) {
      cd -= dt * haste;
      G.wcd[id] = cd;
    } else {
      cd = 0;
      G.wcd[id] = 0;
    }

    if (G.boltBurst && (!Number.isFinite(G.boltBurst.timer) || !Number.isFinite(G.boltBurst.remaining))) G.boltBurst = null;

    if (id === 'weapon_laser') {
      if (G.boltBurst) {
        G.boltBurst.timer -= dt;
        while (G.boltBurst.timer <= 0 && G.boltBurst.remaining > 0) {
          G.boltBurst.timer += 0.05;
          G.fireBolt(st);
          G.boltBurst.remaining--;
        }
        if (G.boltBurst.remaining <= 0) G.boltBurst = null;
      }
      if (cd <= 0) {
        const count = st.count + (G.passiveLv.passive_multishot || 0);
        G._boltTargets = new Set();
        if (G.isBaseWeaponMaxed('weapon_laser')) {
          G.wcd[id] = st.cd;
          G.boltBurst = { remaining: count, timer: 0 };
        } else {
          G.wcd[id] = st.cd;
          for (let i = 0; i < count; i++) G.fireBolt(st, i, count);
        }
      }
    } else if (id === 'weapon_starrain') {
      if (cd <= 0) {
        G.wcd[id] = st.cd;
        G._boltTargets = new Set();
        const count = st.count + (G.passiveLv.passive_multishot || 0);
        for (let i = 0; i < count; i++) G.fireBolt(st, i, count, true);
      }
    } else if (id === 'weapon_arc' || id === 'weapon_stormgrid') {
      if (id === 'weapon_stormgrid') G.updateStormField(st);
      if (cd <= 0) {
        G.wcd[id] = st.cd;
        G.chainAttack(st);
      }
    } else if (id === 'weapon_supernova') {
      G.updatePersistentField('weapon_supernova', st);
    } else if (id === 'weapon_plasma') {
      if (cd <= 0) {
        G.wcd[id] = st.cd;
        G.ringDamage(p.x, p.y, st.radius * G.getGiant(), st.dmg, {
          burn: st.dmg * 0.35,
          kx: p.x, ky: p.y, kb: st.burn ? 60 : 30, wid: id
        });
        G.effects.push({ type: 'ring', x: p.x, y: p.y, color: '#fb923c', t: 0.4, max: 0.4, r0: 40, r1: st.radius * G.getGiant(), width: 6 });
        for (let i = 0; i < 14; i++) {
          const a = rand(0, TAU), r = rand(0, st.radius * 0.8);
          addParticle({ type: 'ember', x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r, color: pick(['#fbbf24', '#fb923c', '#f97316']), vx: Math.cos(a) * rand(30, 120), vy: Math.sin(a) * rand(30, 120) - 40, life: rand(0.3, 0.7), size: rand(2, 5) });
        }
        AudioSys.sfx('weapon', { id });
        addShake(3);
      }
    } else if (id === 'weapon_zero') {
      G.updatePersistentField('weapon_zero', st);
    } else if (id === 'weapon_cryo') {
      if (cd <= 0) {
        G.wcd[id] = st.cd;
        const novaFreeze = st.freeze + (G.isBaseWeaponMaxed('weapon_cryo') ? 0.8 : 0);
        G.ringDamage(p.x, p.y, st.radius * G.getGiant(), st.dmg, {
          freeze: (G.passiveLv.passive_corrode || 0) > 0 ? novaFreeze * 1.15 : novaFreeze, kx: p.x, ky: p.y, kb: 100, wid: id
        });
        G.effects.push({ type: 'ring', x: p.x, y: p.y, color: '#a5f3fc', t: 0.5, max: 0.5, r0: 30, r1: st.radius * G.getGiant(), width: 6 });
        for (let i = 0; i < 16; i++) {
          const a = rand(0, TAU), r = rand(0, st.radius);
          addParticle({ type: 'star', x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r, color: '#bff6ff', vx: Math.cos(a) * rand(40, 160), vy: Math.sin(a) * rand(40, 160), life: rand(0.35, 0.7), size: rand(2, 4) });
        }
        AudioSys.sfx('weapon', { id });
        addShake(6);
      }
    } else if (id === 'weapon_rail' || id === 'weapon_deathray') {
      if (cd <= 0 && !G.beam) {
        G.wcd[id] = st.cd;
        const target = G.nearestEnemy(p.x, p.y, 600);
        const dir = target ? angTo(p.x, p.y, target.x, target.y) : p.face;
        const bst = Object.assign({}, st, { width: st.width * G.getGiant() });
        const isHeaven = id === 'weapon_deathray';
        const crossMode = G.isBaseWeaponMaxed('weapon_rail') || isHeaven;
        const pulseMode = crossMode && !isHeaven;
        G.beam = {
          id, phase: 'charge', chargeT: 0.3, t: 0,
          dur: pulseMode ? (st.pulseDur || 4.2) : (crossMode ? 2.4 : 0.5), dir, st: bst, tickT: 0,
          cross: crossMode, pulse: pulseMode, orbitA: dir,
          spin: isHeaven ? (st.spin || 2.0) : 1.3,
          baseA: dir, rotAcc: 0, pulseFlash: 0,
          burstT: pulseMode ? (st.burstDur || 0.4) : 0,
          burstTimer: 0, burstStage: 0
        };
        AudioSys.sfx('weapon', { id });
        G.effects.push({ type: 'ring', x: p.x, y: p.y, color: '#fde68a', t: 0.3, max: 0.3, r0: 10, r1: 70, width: 4 });
      }
    } else if (id === 'weapon_swarm' || id === 'weapon_blight') {
      if (cd <= 0) {
        G.wcd[id] = st.cd;
        const count = st.count + (G.passiveLv.passive_multishot || 0);
        for (let i = 0; i < count; i++) G.fireBat(st, i, count);
      }
    } else if (id === 'weapon_wing' || id === 'weapon_aces') {
      if (cd <= 0) {
        G.wcd[id] = st.interval;
        G.spawnDoves(st);
      }
    } else if (id === 'weapon_crimson') {
      G.updateAxeStorm(st, dt, haste);
    } else if (id === 'weapon_gyro') {
      if (cd <= 0) {
        G.wcd[id] = st.cd;
        let count = st.count + (G.passiveLv.passive_multishot || 0);
        if (G.isBaseWeaponMaxed('weapon_gyro')) {
          count *= 2;
          const base = rand(0, TAU);
          for (let i = 0; i < count; i++) G.fireAxe(st, i, count, { dir: base + i * TAU / count });
        } else {
          if (chance(0.3)) count += 1;
          for (let i = 0; i < count; i++) G.fireAxe(st, i, count);
        }
      }
    } else if (id === 'weapon_grav' || id === 'weapon_singularity') {
      if (cd <= 0) {
        G.wcd[id] = st.cd;
        const isSing = id === 'weapon_singularity';
        const count = isSing ? 1 : (st.count || 1);
        for (let i = 0; i < count; i++) {
          const a = rand(0, TAU);
          const r = rand(80, 240);
          G.effects.push({
            type: 'field', kind: isSing ? 'weapon_singularity' : id, x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r,
            r: st.radius * G.getGiant(), pull: st.pull,
            t: st.dur + (G.isBaseWeaponMaxed('weapon_grav') ? 1 : 0),
            max: st.dur + (G.isBaseWeaponMaxed('weapon_grav') ? 1 : 0),
            dps: st.dmg, tickT: 0, singularity: isSing,
            collapseDmg: st.collapseDmg || st.dmg * 3,
            collapseR: (st.collapseR || st.radius * 1.4) * G.getGiant(), wid: isSing ? 'weapon_singularity' : 'weapon_grav'
          });
        }
        AudioSys.sfx('weapon', { id });
      }
    } else if (id === 'weapon_spear' || id === 'weapon_javelin') {
      if (cd <= 0) {
        G.wcd[id] = st.cd;
        let count = st.count + (G.passiveLv.passive_multishot || 0);
        G._lanceTargets = new Set();
        for (let i = 0; i < count; i++) G.fireLance(st, i, count, id === 'weapon_javelin');
      }
    } else if (id === 'weapon_tox' || id === 'weapon_nebula') {
      if (cd <= 0) {
        G.wcd[id] = st.cd;
        const isMaxed = G.isBaseWeaponMaxed('weapon_tox');
        const poisonDps = st.dmg * (isMaxed ? 1.0 : 0.5);
        const free = Math.max(0, 60 - G.mistFields);
        const count = Math.min(st.count, free);
        for (let i = 0; i < count; i++) {
          const a = rand(0, TAU);
          const r = rand(100, 280);
          G.effects.push({
            type: 'field', kind: 'weapon_tox', x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r,
            r: st.radius * G.getGiant(), pull: 0, t: st.dur, max: st.dur, dps: st.dmg, tickT: 0.3,
            poison: poisonDps, slow: 1, creep: st.creep || 0, wid: id
          });
          G.mistFields++;
        }
        if (count > 0) AudioSys.sfx('weapon', { id });
      }
    } else if (id === 'weapon_ice' || id === 'weapon_icepike') {
      if (cd <= 0) {
        G.wcd[id] = st.cd;
        const target = G.nearestEnemy(p.x, p.y, 700);
        const base = target ? angTo(p.x, p.y, target.x, target.y) : p.face;
        const count = st.count + (G.passiveLv.passive_multishot || 0);
        const full = id === 'weapon_icepike';
        if (full) {
          const arms = 4;
          for (let i = 0; i < count; i++) {
            const arm = i % arms;
            const turn = Math.floor(i / arms);
            const a = base + arm * TAU / arms + turn * 0.38 + (arm % 2 ? 0.18 : 0);
            G.fireShard(st, a, true);
          }
        } else {
          const spread = Math.min(1.4, 0.5 + count * 0.05);
          for (let i = 0; i < count; i++) {
            const a = base + (i - (count - 1) / 2) * (spread / Math.max(1, count - 1));
            G.fireShard(st, a);
          }
        }
      }
    } else if (id === 'weapon_dart' || id === 'weapon_eclipse') {
      if (cd <= 0) {
        G.wcd[id] = st.cd;
        const count = st.count + (G.passiveLv.passive_multishot || 0);
        for (let i = 0; i < count; i++) G.fireDagger(st, i, count, id);
      }
    }
  }

  for (const o of G.orbitals) {
    o.angle += o.speed * dt * (1 + haste * 0.25);
    o.crescentCd -= dt;
    const bx = p.x + Math.cos(o.angle) * o.radius;
    const by = p.y + Math.sin(o.angle) * o.radius;
    const hitR = 30 + 24 * (o.giant || 1);
    G.removeEnemyBoltsNear(bx, by, hitR + 10);
    const hits = queryNear(bx, by, hitR);
    for (const e of hits) {
      if (e.dead) continue;
      if (dist2(bx, by, e.x, e.y) < (30 * (o.giant || 1) + e.r) * (30 * (o.giant || 1) + e.r)) {
        const last = o.lastHits.get(e.id) || -Infinity;
        if (G.time - last < o.interval) continue;
        o.lastHits.set(e.id, G.time);
        G.damageEnemy(e, o.dmg, { kx: bx, ky: by, kb: 180, burn: o.burn ? o.dmg * 0.3 : 0, critBonus: o.crit, wid: o.weaponId });
        if (o.weaponId !== 'weapon_solar' && chance(0.22) && o.crescentCd <= 0) {
          o.crescentCd = 0.5;
          G.fireCrescent(bx, by, e, o.dmg, 0, o.weaponId);
        }
        if (G.enemies.length < 240) {
          addParticle({ type: 'spark', x: bx, y: by, color: o.weaponId === 'weapon_solar' ? '#fbbf24' : '#c7d2fe', vx: rand(-40, 40), vy: rand(-40, 40), life: 0.18, size: 2.5 });
        }
      }
    }
    if (o.weaponId === 'weapon_solar' && o.crescentCd <= 0) {
      o.crescentCd = 0.72;
      G.fireCrescent(bx, by, null, o.dmg, o.burn, o.weaponId);
    }
    if (o.lastHits.size > 400) o.lastHits.clear();
  }

  if (G.beam && (!Number.isFinite(G.beam.t) || !Number.isFinite(G.beam.dur))) G.beam = null;
  if (G.beam) {
    const b = G.beam;
    b.t += dt;
    if (b.phase === 'charge') {
      const tgt = G.nearestEnemy(p.x, p.y, b.st.range + 80);
      if (tgt) b.dir = angTo(p.x, p.y, tgt.x, tgt.y);
      if (chance(0.35)) {
        const a = rand(0, TAU);
        addParticle({ type: 'spark', x: p.x + Math.cos(a) * 32, y: p.y + Math.sin(a) * 32, color: '#fde68a', vx: Math.cos(a) * -70, vy: Math.sin(a) * -70, life: 0.25, size: 2.5 });
      }
      if (b.t >= b.chargeT) {
        b.phase = b.cross ? (b.pulse ? 'pulse' : 'cross') : 'fire';
        b.t = 0;
        AudioSys.sfx('weapon', { id: b.id });
      }
    } else if (b.phase === 'fire') {
      const tgt = G.nearestEnemy(p.x, p.y, b.st.range + 80);
      if (tgt) b.dir = angTo(p.x, p.y, tgt.x, tgt.y);
      b.tickT -= dt;
      if (b.tickT <= 0) {
        b.tickT = b.dur / b.st.ticks;
        const a = b.dir;
        const hits = G.damageLine(p.x, p.y, a, b.st.range, b.st.width, b.st.dmg, { kx: p.x + Math.cos(a) * 60, ky: p.y + Math.sin(a) * 60, kb: 40, wid: b.id });
        if (b.st.heal && chance(0.02)) p.hp = Math.min(p.maxHp, p.hp + 1);
        if (G.isBaseWeaponMaxed('weapon_rail') && hits > 0 && chance(0.01)) p.hp = Math.min(p.maxHp, p.hp + 1);
        if (hits > 0) AudioSys.sfx('beamHit');
        const tipX = p.x + Math.cos(a) * b.st.range;
        const tipY = p.y + Math.sin(a) * b.st.range;
        addParticle({ type: 'spark', x: tipX + rand(-10, 10), y: tipY + rand(-10, 10), color: '#fff7d6', vx: rand(-60, 60), vy: rand(-60, 60), life: 0.25, size: 3 });
        if (chance(0.7)) {
          const along = rand(40, b.st.range * 0.9);
          const fx = p.x + Math.cos(a) * along;
          const fy = p.y + Math.sin(a) * along;
          addParticle({ type: 'spark', x: fx, y: fy, color: '#fef9c3', vx: Math.cos(a + Math.PI / 2) * rand(-50, 50), vy: Math.sin(a + Math.PI / 2) * rand(-50, 50), life: 0.2, size: 2 });
        }
      }
      if (b.t >= b.dur) G.beam = null;
    } else if (b.phase === 'pulse') {
      b.pulseFlash = Math.max(0, (b.pulseFlash || 0) - dt);
      if (b.burstT > 0) {
        b.burstT -= dt;
        const stageCd = (b.st.burstDur || 0.4) / (b.st.burstStages || 3);
        b.burstTimer -= dt;
        if (b.burstTimer <= 0) {
          b.burstTimer = stageCd;
          b.burstStage++;
          b.pulseFlash = 0.24;
          const side = b.st.raySpread || 0.45;
          const rays = Math.min(3, b.st.rays || 3);
          let anyHit = false;
          for (let i = 0; i < rays; i++) {
            const off = i === 0 ? 0 : (i === 1 ? -side : side);
            const a = b.baseA + off;
            const dmg = i === 0 ? b.st.dmg : b.st.dmg * 0.55;
            const half = i === 0 ? 0.12 : 0.22;
            const hits = G.damageFan(p.x, p.y, a, half, b.st.range, dmg, { kx: p.x + Math.cos(a) * 60, ky: p.y + Math.sin(a) * 60, kb: 40, wid: b.id });
            if (b.st.heal && chance(0.02)) p.hp = Math.min(p.maxHp, p.hp + 1);
            if (G.isBaseWeaponMaxed('weapon_rail') && hits > 0 && chance(0.01)) p.hp = Math.min(p.maxHp, p.hp + 1);
            if (hits > 0) anyHit = true;
            const tipX = p.x + Math.cos(a) * b.st.range;
            const tipY = p.y + Math.sin(a) * b.st.range;
            addParticle({ type: 'spark', x: tipX + rand(-8, 8), y: tipY + rand(-8, 8), color: '#fff7d6', vx: rand(-50, 50), vy: rand(-50, 50), life: 0.22, size: 3 });
          }
          if (anyHit) AudioSys.sfx('beamHit');
        }
      } else {
        b.tickT -= dt;
        if (b.tickT <= 0) {
          b.tickT = b.st.pulseCd || 0.65;
          const tgt = G.nearestEnemy(p.x, p.y, 600);
          b.baseA = tgt ? angTo(p.x, p.y, tgt.x, tgt.y) : p.face;
          b.burstT = b.st.burstDur || 0.4;
          b.burstTimer = 0;
          b.burstStage = 0;
        }
      }
      if (b.t >= b.dur) G.beam = null;
    } else if (b.phase === 'cross') {
      b.spin = b.st.spin || 2.0;
      b.orbitA += b.spin * dt;
      b.tickT -= dt;
      if (b.tickT <= 0) {
        b.tickT = 0.12;
        const t1 = G.nearestEnemy(p.x, p.y, b.st.range + 80);
        let t2 = null;
        if (t1) {
          let bd = Infinity;
          const cands = queryNear(p.x, p.y, b.st.range + 80);
          for (const c of cands) {
            if (c.dead || c.spawnT > 0 || c.death || c === t1) continue;
            const dd = dist2(p.x, p.y, c.x, c.y);
            if (dd < bd) { bd = dd; t2 = c; }
          }
        }
        const lockA = t1 ? angTo(p.x, p.y, t1.x, t1.y) : b.orbitA;
        const lockB = t2 ? angTo(p.x, p.y, t2.x, t2.y) : b.orbitA + Math.PI / 2;
        b.lockA = lockA;
        b.lockB = lockB;
        const rays = [
          { a: lockA, dmg: b.st.dmg, half: 0.18 },
          { a: lockB, dmg: b.st.dmg, half: 0.18 },
          { a: b.orbitA, dmg: b.st.dmg * 0.85, half: 0.18 },
          { a: b.orbitA + Math.PI, dmg: b.st.dmg * 0.85, half: 0.18 }
        ];
        let anyHit = false;
        for (const ray of rays) {
          const hits = G.damageFan(p.x, p.y, ray.a, ray.half, b.st.range, ray.dmg, { kx: p.x + Math.cos(ray.a) * 60, ky: p.y + Math.sin(ray.a) * 60, kb: 40, wid: b.id });
          if (b.st.heal && chance(0.02)) p.hp = Math.min(p.maxHp, p.hp + 1);
          if (G.isBaseWeaponMaxed('weapon_rail') && hits > 0 && chance(0.01)) p.hp = Math.min(p.maxHp, p.hp + 1);
          if (hits > 0) anyHit = true;
          const tipX = p.x + Math.cos(ray.a) * b.st.range;
          const tipY = p.y + Math.sin(ray.a) * b.st.range;
          addParticle({ type: 'spark', x: tipX + rand(-8, 8), y: tipY + rand(-8, 8), color: '#fff7d6', vx: rand(-50, 50), vy: rand(-50, 50), life: 0.22, size: 3 });
        }
        if (anyHit) AudioSys.sfx('beamHit');
      }
    }
  }
};

G.fireBolt = function (st, i = 0, total = 1, starfall = false) {
  if (G.projectiles.length >= 320) return;
  const p = G.player;
  const used = G._boltTargets || new Set();
  let target = null, td = Infinity;
  const cands = queryNear(p.x, p.y, 900);
  for (const c of cands) {
    if (c.dead || c.spawnT > 0 || used.has(c.id)) continue;
    const dd = dist2(p.x, p.y, c.x, c.y);
    if (dd < td) { td = dd; target = c; }
  }
  if (!target) {
    const fallback = G.nearestEnemy(p.x, p.y, 900);
    if (fallback) { target = fallback; }
  }
  if (target) used.add(target.id);
  const a = target ? angTo(p.x, p.y, target.x, target.y) : rand(0, TAU);
  const sx = p.x + Math.cos(a) * 26 + rand(-10, 10);
  const sy = p.y + Math.sin(a) * 26 + rand(-10, 10);
  G.projectiles.push({
    kind: 'weapon_laser', x: sx, y: sy,
    vx: Math.cos(a) * st.speed, vy: Math.sin(a) * st.speed,
    dmg: st.dmg, life: 10, radius: (starfall ? 9 : 7) * G.getGiant(), giant: G.getGiant(), pierce: st.pierce + G.agilityBonus('weapon_laser'), hit: new Set(),
    color: starfall ? '#fcd34d' : '#6ee7ff', t: 0, homingT: 0, wid: starfall ? 'weapon_starrain' : 'weapon_laser',
    split: starfall ? st.split || 2 : (G.isBaseWeaponMaxed('weapon_laser') ? 1 : 0),
    starfall, boomRadius: (st.radius || 110) * G.getGiant(), boomDmg: st.dmg * 0.85
  });
  AudioSys.sfx('weapon', { id: starfall ? 'weapon_starrain' : 'weapon_laser' });
  addParticle({ type: 'spark', x: sx, y: sy, color: starfall ? '#fcd34d' : '#6ee7ff', vx: Math.cos(a) * 80, vy: Math.sin(a) * 80, life: 0.15, size: 3 });
};

G.fireCrescent = function (x, y, from, dmg, burn = 0, wid = 'weapon_solar') {
  if (G.projectiles.length >= 320) return;
  let target = null, td = 420 * 420;
  const cands = queryNear(x, y, 420);
  for (const c of cands) {
    if (c.dead || c.spawnT > 0 || c === from) continue;
    const dd = dist2(x, y, c.x, c.y);
    if (dd < td) { td = dd; target = c; }
  }
  const a = target ? angTo(x, y, target.x, target.y) : rand(0, TAU);
  const targetDist = target ? Math.sqrt(td) : 280;
  const life = Math.max(0.55, Math.min(1.15, targetDist / 560 + 0.2));
  G.projectiles.push({
    kind: 'crescent', x, y,
    vx: Math.cos(a) * 560, vy: Math.sin(a) * 560,
    dmg: dmg * 0.6, life, radius: 18 * G.getGiant(), giant: G.getGiant(), pierce: 2 + G.agilityBonus('crescent'),
    hit: new Set([from ? from.id : -1]), color: burn ? '#fcd34d' : '#e0e7ff', t: 0, wid,
    kb: burn ? 220 : 180, homingT: 0, burn: burn ? dmg * 0.35 : 0
  });
  AudioSys.sfx('weapon', { id: wid });
};

G.fireLance = function (st, i = 0, total = 1, longinus = false) {
  if (G.projectiles.length >= 320) return;
  const p = G.player;
  const used = G._lanceTargets || new Set();
  let target = null, td = Infinity;
  const cands = queryNear(p.x, p.y, 700);
  for (const c of cands) {
    if (c.dead || c.spawnT > 0 || used.has(c.id)) continue;
    const dd = dist2(p.x, p.y, c.x, c.y);
    if (dd < td) { td = dd; target = c; }
  }
  if (!target) {
    const fallback = G.nearestEnemy(p.x, p.y, 700);
    if (fallback) target = fallback;
  }
  if (target) used.add(target.id);
  const a = target ? angTo(p.x, p.y, target.x, target.y) : p.face;
  const sx = p.x + Math.cos(a) * 28 + rand(-6, 6);
  const sy = p.y + Math.sin(a) * 28 + rand(-6, 6);
  const isEvo = !!st.longinus || longinus;
  let pierce = isEvo ? 999 : st.pierce + G.agilityBonus('weapon_spear');
  if (!isEvo && G.isBaseWeaponMaxed('weapon_spear') && chance(0.3)) pierce += 1;
  G.projectiles.push({
    kind: 'weapon_spear', x: sx, y: sy,
    vx: Math.cos(a) * st.speed, vy: Math.sin(a) * st.speed,
    dmg: st.dmg, life: (st.range / st.speed) + (isEvo ? 4.2 : 0.55), radius: 12 * (st.size || 1) * G.getGiant(), size: st.size || 1, giant: G.getGiant(), pierce, hit: new Set(),
    color: st.heal ? '#fff7d6' : '#fde68a', t: 0, heal: st.heal || 0,
    impale: 1, impaled: [], dir: a, boomRadius: st.boomRadius || (st.heal ? 150 : 110), boomDmg: st.boomDmg || st.dmg * 1.3,
    kb: st.kb || (isEvo ? 220 : 160), longinus: isEvo, stopped: false, stopT: 0, wid: isEvo ? 'weapon_javelin' : 'weapon_spear'
  });
  AudioSys.sfx('weapon', { id: isEvo ? 'weapon_javelin' : 'weapon_spear' });
  G.effects.push({ type: 'ring', x: p.x, y: p.y, color: isEvo ? '#fff7d6' : '#fde68a', t: isEvo ? 0.3 : 0.22, max: isEvo ? 0.3 : 0.22, r0: 8, r1: isEvo ? 54 : 36, width: isEvo ? 4 : 3 });
  for (let k = 0; k < (isEvo ? 10 : 5); k++) {
    const ra = a + rand(-0.2, 0.2);
    addParticle({ type: 'spark', x: p.x + Math.cos(a) * 24, y: p.y + Math.sin(a) * 24, color: isEvo ? '#fff7d6' : '#fde68a', vx: Math.cos(ra) * rand(120, isEvo ? 380 : 260), vy: Math.sin(ra) * rand(120, isEvo ? 380 : 260), life: isEvo ? 0.34 : 0.22, size: isEvo ? 3.5 : 2.5 });
  }
};

G.fireDagger = function (st, i = 0, total = 1, wid = 'weapon_dart') {
  if (G.projectiles.length >= 320) return;
  const p = G.player;
  const target = G.nearestEnemy(p.x, p.y, 700) || { x: p.x + Math.cos(p.face) * 100, y: p.y + Math.sin(p.face) * 100 };
  const base = angTo(p.x, p.y, target.x, target.y);
  const spread = Math.min(0.4, 0.06 + total * 0.04);
  const a = base + (i - (total - 1) / 2) * spread;
  G.projectiles.push({
    kind: 'weapon_dart', x: p.x + Math.cos(a) * 22, y: p.y + Math.sin(a) * 22,
    vx: Math.cos(a) * st.speed, vy: Math.sin(a) * st.speed,
    dmg: st.dmg, life: 0.9, radius: 5 * (st.size || 1) * G.getGiant(), size: st.size || 1, giant: G.getGiant(), pierce: st.pierce, hit: new Set(),
    color: '#c4b5fd', t: 0, crit: st.crit || 0,
    poison: st.poison ? st.dmg * 0.3 : (G.isBaseWeaponMaxed('weapon_dart') ? 2 : 0), wid,
    bounce: (st.bounce || 1) + G.agilityBonus('weapon_dart'),
    shadow: st.shadow || 0
  });
  AudioSys.sfx('weapon', { id: wid });
};

G.fireShard = function (st, a, spiral = false) {
  if (G.projectiles.length >= 320) return;
  const p = G.player;
  G.projectiles.push({
    kind: 'weapon_ice', x: p.x + Math.cos(a) * 24, y: p.y + Math.sin(a) * 24,
    vx: Math.cos(a) * st.speed, vy: Math.sin(a) * st.speed,
    dmg: st.dmg, life: 0.8, radius: (st.size || 1) * 7 * G.getGiant(), size: st.size || 1, giant: G.getGiant(), pierce: st.pierce, hit: new Set(),
    color: '#a5f3fc', t: 0, freeze: st.freeze || 0, chill: 1, wid: st.spiral ? 'weapon_icepike' : 'weapon_ice',
    chillDur: G.isBaseWeaponMaxed('weapon_ice') ? 1.6 : 0.8,
    spiral, crystal: spiral && st.crystal ? 1 : 0,
    crystalDelay: st.crystalDelay || 0.55,
    crystalRadius: (st.crystalRadius || 78) * G.getGiant(),
    crystalDmg: st.crystalDmg || st.dmg * 0.7,
    crystalFreeze: st.crystalFreeze || 1.2
  });
  AudioSys.sfx('weapon', { id: st.spiral ? 'weapon_icepike' : 'weapon_ice' });
};

G.fireBat = function (st, i = 0, total = 1) {
  if (G.projectiles.length >= 320) return;
  const p = G.player;
  const a = rand(0, TAU) + (i - (total - 1) / 2) * 0.25;
  G.projectiles.push({
    kind: 'weapon_swarm', x: p.x + Math.cos(a) * 24, y: p.y + Math.sin(a) * 24,
    vx: Math.cos(a) * 240, vy: Math.sin(a) * 240,
    dmg: st.dmg, life: 4, radius: 9 * G.getGiant(), giant: G.getGiant(), pierce: 1, hit: new Set(),
    color: '#f472b6', t: 0, aoe: st.radius * G.getGiant(), heal: st.heal || 0, poison: st.poison || 0, wid: st.nest ? 'weapon_blight' : 'weapon_swarm',
    maxHeal: G.isBaseWeaponMaxed('weapon_swarm') ? 1 : 0, nest: st.nest || 0
  });
  AudioSys.sfx('weapon', { id: st.nest ? 'weapon_blight' : 'weapon_swarm' });
};

G.updateTurrets = function (dt) {
  let id = null;
  for (const wid of G.weapons) {
    if (wid === 'weapon_sentry' || wid === 'weapon_howitzer') { id = wid; break; }
  }
  if (!id) {
    G.turrets = [];
    return;
  }
  const st = EVO_WEAPONS[id] ? EVO_WEAPONS[id].stats : WEAPONS[id].levels[(G.weaponLv[id] || 1) - 1];
  G.turretPlaceT = (G.turretPlaceT || 0) - dt;
  G.turretRecycleCd = Math.max(0, (G.turretRecycleCd || 0) - dt);
  if (G.turretPlaceT <= 0 && G.turrets.length < st.cap) {
    G.turretPlaceT = 2;
    G.placeTurret(st, id);
  }
  for (let i = G.turrets.length - 1; i >= 0; i--) {
    const t = G.turrets[i];
    const tgt = G.nearestEnemy(t.x, t.y, 600);
    if (t.spin) {
      t.angle += 2.4 * dt;
    } else if (tgt) {
      const desired = angTo(t.x, t.y, tgt.x, tgt.y);
      let diff = desired - t.angle;
      while (diff > Math.PI) diff -= TAU;
      while (diff < -Math.PI) diff += TAU;
      t.angle += diff * Math.min(1, dt * 10);
    }
    t.fireT -= dt;
    if (t.fireT <= 0) {
      t.fireT = t.interval;
      G.fireTurretPellet(t);
    }
  }
};

G.placeTurret = function (st, id) {
  const p = G.player;
  const sx = p.x;
  const sy = p.y;
  G.turrets.push({
    x: sx, y: sy, angle: p.face, fireT: st.interval,
    dmg: st.dmg, pellets: st.pellets, interval: st.interval,
    pierceBase: st.pierce, spread: st.spread,
    boomR: st.boomR * G.getGiant(), kb: st.kb, wid: id, spin: id === 'weapon_howitzer'
  });
  G.effects.push({ type: 'ring', x: sx, y: sy, color: '#ffd166', t: 0.25, max: 0.25, r0: 6, r1: 34, width: 3 });
};

G.fireTurretPellet = function (t) {
  const target = G.nearestEnemy(t.x, t.y, 600);
  const base = t.spin ? t.angle : (target ? angTo(t.x, t.y, target.x, target.y) : t.angle);
  for (let i = 0; i < t.pellets; i++) {
    if (G.projectiles.length >= 320) break;
    const a = base + (i - (t.pellets - 1) / 2) * t.spread;
    G.projectiles.push({
      kind: 'turretPellet', x: t.x + Math.cos(a) * 14, y: t.y + Math.sin(a) * 14,
      vx: Math.cos(a) * 460, vy: Math.sin(a) * 460,
      dmg: t.dmg, life: 0.9, radius: 6, giant: G.getGiant(), pierce: (t.pierceBase || 1) + G.agilityBonus('weapon_sentry'), hit: new Set(),
      color: '#3b82f6', t: 0, wid: t.wid, kb: 30, rect: true, explode: true,
      boomRadius: 46 * G.getGiant(), boomDmg: t.dmg * 1.1
    });
  }
  AudioSys.sfx('weapon', { id: t.wid });
};

G.explodeTurret = function (i) {
  const t = G.turrets[i];
  G.ringDamage(t.x, t.y, t.boomR, t.dmg * 2, { kx: t.x, ky: t.y, kb: t.kb, silent: true, noFloat: true, wid: t.wid });
  G.effects.push({ type: 'ring', x: t.x, y: t.y, color: '#f59e0b', t: 0.35, max: 0.35, r0: 12, r1: t.boomR, width: 5 });
  for (let s = 0; s < 10; s++) {
    const a = rand(0, TAU);
    addParticle({ type: 'spark', x: t.x, y: t.y, color: pick(['#ffd166', '#fb923c', '#f59e0b']), vx: Math.cos(a) * rand(80, 240), vy: Math.sin(a) * rand(80, 240), life: 0.35, size: 3 });
  }
  G.turrets.splice(i, 1);
  G.turretPlaceT = Math.min(G.turretPlaceT || 0, 1.2);
  AudioSys.sfx('weapon_cryo');
};

G.spawnDoves = function (st) {
  const holy = st.count >= 40;
  const doveCap = (window.DEV && window.DEV.lowQuality) ? 100 : 160;
  if (G.doves.length >= doveCap) return;
  const p = G.player;
  const bestA = p.face;
  const viewR = G.viewR || (Math.hypot(window.innerWidth / 2, window.innerHeight / 2) + 160);
  const entryDist = viewR + 260;
  const dx = Math.cos(bestA);
  const dy = Math.sin(bestA);
  const px = -dy;
  const py = dx;
  for (let i = 0; i < st.count; i++) {
    const off = (i - (st.count - 1) / 2) * (st.spacing || 32);
    const ex = p.x - dx * entryDist + px * off;
    const ey = p.y - dy * entryDist + py * off;
    G.doves.push({
      x: ex, y: ey, dirX: dx, dirY: dy,
      speed: st.speed + (i % 3) * 8,
      dmg: st.dmg, slow: st.slow * G.corrosionSlowMul(),
      featherDmg: st.featherDmg || 4,
      hit: new Set(), hitCd: 0.3, pierceAll: holy,
      wid: holy ? 'weapon_aces' : 'weapon_wing',
      featherT: rand(0, 0.4), t: 0
    });
  }
};

G.updateDoves = function (dt) {
  const p = G.player;
  const viewR = G.viewR || (Math.hypot(window.innerWidth / 2, window.innerHeight / 2) + 160);
  for (let i = G.doves.length - 1; i >= 0; i--) {
    const d = G.doves[i];
    d.t += dt;
    d.hitCd = (d.hitCd || 0) - dt;
    if (d.hitCd <= 0) {
      d.hit.clear();
      d.hitCd = 0.3;
    }
    d.x += d.dirX * d.speed * dt;
    d.y += d.dirY * d.speed * dt;
    d.featherT -= dt;
    if (d.featherT <= 0) {
      d.featherT = 0.5;
      if (G.feathers.length < ((window.DEV && window.DEV.lowQuality) ? 60 : 120)) {
        G.feathers.push({ x: d.x, y: d.y, t: 0, life: 2, slow: d.slow, dmg: d.featherDmg, stack: 1 });
      }
    }
    d.queryT = (d.queryT || 0) - dt;
    if (d.queryT <= 0) {
      d.queryT = 0.12;
      const cands = queryNear(d.x, d.y, 20);
      for (const e of cands) {
        if (e.dead || e.spawnT > 0) continue;
        if (dist2(d.x, d.y, e.x, e.y) < (e.r + 8) * (e.r + 8)) {
          if (!d.hit.has(e.id)) {
            d.hit.add(e.id);
            G.damageEnemy(e, d.dmg, { kx: d.x, ky: d.y, kb: 20, silent: true, noFloat: true, wid: d.wid });
          }
        }
      }
    }
    if (dist2(d.x, d.y, p.x, p.y) > (viewR + 340) * (viewR + 340) || d.t > 20) {
      G.doves.splice(i, 1);
    }
  }
};

G.updateFeathers = function (dt) {
  if (!G.feathers.length) return;
  for (let i = G.feathers.length - 1; i >= 0; i--) {
    const f = G.feathers[i];
    f.t += dt;
    if (f.t >= f.life) {
      G.feathers.splice(i, 1);
      continue;
    }
    f.tickT = (f.tickT || 0) - dt;
    if (f.tickT <= 0) {
      f.tickT = 0.15;
      const cands = queryNear(f.x, f.y, 30);
      for (const e of cands) {
        if (e.dead || e.spawnT > 0) continue;
        if (dist2(f.x, f.y, e.x, e.y) < (e.r + 20) * (e.r + 20)) {
          if (f.dmg) G.damageEnemy(e, f.dmg, { kx: f.x, ky: f.y, kb: 10, silent: true, noFloat: true, wid: 'weapon_wing' });
          e.featherStack = Math.min(2, (e.featherStack || 0) + 1);
          e.featherSlow = Math.max(e.featherSlow || 0, f.slow);
          e.featherT = 1.2;
          f.t = f.life;
          break;
        }
      }
    }
  }
};

G.fireAxe = function (st, i = 0, total = 1, opts) {
  if (G.projectiles.length >= 320) return;
  const p = G.player;
  let a, startX, startY;
  if (opts && opts.dir !== undefined) {
    a = opts.dir;
    startX = opts.x !== undefined ? opts.x : p.x + Math.cos(a) * 26;
    startY = opts.y !== undefined ? opts.y : p.y + Math.sin(a) * 26;
  } else {
    const target = G.nearestEnemy(p.x, p.y, st.range + 120) || { x: p.x + Math.cos(p.face) * 100, y: p.y + Math.sin(p.face) * 100 };
    const base = angTo(p.x, p.y, target.x, target.y);
    const spread = Math.min(0.5, 0.06 + total * 0.06);
    a = base + (i - (total - 1) / 2) * spread;
    const off = (i - (total - 1) / 2) * 9;
    startX = p.x + Math.cos(a) * 26 + Math.cos(a + Math.PI / 2) * off;
    startY = p.y + Math.sin(a) * 26 + Math.sin(a + Math.PI / 2) * off;
  }
  G.projectiles.push({
    kind: 'weapon_gyro', x: startX, y: startY, startX, startY, dir: a,
    vx: Math.cos(a) * st.speed, vy: Math.sin(a) * st.speed,
    dmg: st.dmg, baseDmg: st.dmg, life: opts && opts.big ? 2.4 : 2, radius: (opts && opts.big ? 25 : 16) * G.getGiant(), giant: G.getGiant(), pierce: st.pierce + G.agilityBonus('weapon_gyro'), hit: new Set(), axeStack: 0,
    color: st.kb ? '#ff6b6b' : '#d9a066', t: 0, dur: opts && opts.big ? 2.1 : 1.5, wid: st.kb ? 'weapon_crimson' : 'weapon_gyro',
    range: st.range, speed: st.speed, kb: st.kb ? 200 : 80, big: !!(opts && opts.big), returned: false
  });
  AudioSys.sfx('weapon', { id: st.kb ? 'weapon_crimson' : 'weapon_gyro' });
};

G.updateAxeStorm = function (st, dt, haste) {
  const p = G.player;
  const storm = G.axeStorm || (G.axeStorm = { angle: 0, radius: 76 });
  if (!Number.isFinite(storm.fireAcc)) storm.fireAcc = 0;
  storm.angle += 3.6 * dt * (1 + haste * 0.2);
  storm.radius = 76 + Math.sin(storm.angle * 0.4) * 18;
  storm.fireAcc = (storm.fireAcc || 0) + dt * 16;
  if (storm.fireAcc >= 1 && G.projectiles.length < 320) {
    storm.fireAcc -= 1;
    const a = storm.angle;
    const sx = p.x + Math.cos(a) * storm.radius;
    const sy = p.y + Math.sin(a) * storm.radius;
    G.fireAxe(st, 0, 1, { x: sx, y: sy, dir: a, big: true });
  }
};

G.fireFlameFan = function (st) {
  const p = G.player;
  const dir = (G.flameFanAngle || 0) + 0.65;
  G.flameFanAngle = dir;
  const len = (st.fanLength || 340) * G.getGiant();
  const width = (st.fanWidth || 58) * G.getGiant();
  const count = 3;
  const spread = 0.7;
  const burn = st.dmg * 0.55;
  for (let i = 0; i < count; i++) {
    const a = dir + (i - (count - 1) / 2) * spread;
    G.damageLine(p.x, p.y, a, len, width, st.dmg * 0.85, {
      burn, kx: p.x, ky: p.y, kb: 90, silent: true, noFloat: true, wid: 'weapon_supernova'
    });
  }
  G.effects.push({ type: 'fan', x: p.x, y: p.y, dir, angle: spread * count, len, width, color: '#f97316', t: 0.5, max: 0.5 });
  for (let i = 0; i < Math.floor(8 * fxDensity()); i++) {
    const a = dir + (Math.random() - 0.5) * spread * count;
    const r = rand(20, len * 0.9);
    addParticle({ type: 'ember', x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r, color: pick(['#fbbf24', '#fb923c', '#f97316']), vx: Math.cos(a) * rand(50, 150), vy: Math.sin(a) * rand(50, 150) - 40, life: rand(0.28, 0.55), size: rand(2, 4) });
  }
  AudioSys.sfx('weapon', { id: 'weapon_supernova' });
};

G.stormStrike = function (x, y, st) {
  const radius = (st.strikeRadius || 120) * G.getGiant();
  G.ringDamage(x, y, radius, st.dmg * 1.15, { stun: 0.6, kx: x, ky: y, kb: 90, silent: true, noFloat: true, wid: 'weapon_stormgrid' });
  G.effects.push({ type: 'lightning', points: [{ x: x + rand(-8, 8), y: y - 180 }, { x, y }], t: 0.2, max: 0.2, color: '#8b5cf6' });
  G.effects.push({ type: 'ring', x, y, color: '#8b5cf6', t: 0.28, max: 0.28, r0: 10, r1: radius, width: 3 });
  for (let i = 0; i < Math.floor(6 * fxDensity()); i++) {
    const a = rand(0, TAU);
    addParticle({ type: 'star', x, y, color: pick(['#8b5cf6', '#c4b5fd', '#ffffff']), vx: Math.cos(a) * rand(70, 200), vy: Math.sin(a) * rand(70, 200), life: rand(0.22, 0.45), size: rand(2, 3.5) });
  }
  let staticCount = 0;
  for (const ef of G.effects) if (ef.type === 'field' && ef.kind === 'static') staticCount++;
  if (staticCount < 18) {
    const staticR = (st.staticR || 140) * G.getGiant();
    const staticT = st.staticT || 2.8;
    G.effects.push({
      type: 'field', kind: 'static', x, y, r: staticR,
      dps: st.staticDps || 24, slow: 1, t: staticT, max: staticT, tickT: 0.3, wid: 'weapon_stormgrid'
    });
  }
  AudioSys.sfx('weapon', { id: 'weapon_stormgrid' });
};

G.chainAttack = function (st) {
  const p = G.player;
  const range = st.range * G.getGiant();
  let first = null;
  if (st.storm) {
    const cands = queryNear(p.x, p.y, range).slice();
    let bestDense = -1, bestD = Infinity;
    for (const e of cands) {
      if (e.dead || e.spawnT > 0) continue;
      let dense = 0;
      const near = queryNear(e.x, e.y, 90);
      for (const o of near) {
        if (!o.dead && o !== e && o.spawnT <= 0) dense++;
      }
      const d2 = dist2(p.x, p.y, e.x, e.y);
      if (dense > bestDense || (dense === bestDense && d2 < bestD)) {
        bestDense = dense;
        bestD = d2;
        first = e;
      }
    }
  } else {
    first = G.nearestEnemy(p.x, p.y, range);
  }
  if (!first) return;
  const pts = [{ x: first.x, y: first.y }];
  const seen = new Set([first.id]);
  const stun = st.stun ? 0.8 : 0.45;
  G.damageEnemy(first, st.dmg, { stun, kx: first.x, ky: first.y, kb: 30, wid: st.storm ? 'weapon_stormgrid' : 'weapon_arc' });
  let cur = first;
  let jumps = st.jumps + G.agilityBonus('weapon_arc') + (G.isBaseWeaponMaxed('weapon_arc') && chance(0.3) ? 2 : 0);
  const chainDmg = (G.passiveLv.passive_ballistics || 0) >= 5 ? st.dmg * 1.15 : st.dmg;
  for (let i = 0; i < jumps; i++) {
    let next = null, bestScore = Infinity;
    const cands = queryNear(cur.x, cur.y, range).slice();
    for (const e of cands) {
      if (e.dead || e.spawnT > 0 || seen.has(e.id)) continue;
      const d2 = dist2(cur.x, cur.y, e.x, e.y);
      if (st.storm) {
        let dense = 0;
        const near = queryNear(e.x, e.y, 90);
        for (const o of near) {
          if (!o.dead && o !== e && !seen.has(o.id) && o.spawnT <= 0) dense++;
        }
        const score = d2 - dense * 4200;
        if (score < bestScore) { bestScore = score; next = e; }
      } else if (d2 < bestScore) {
        bestScore = d2;
        next = e;
      }
    }
    if (!next) break;
    seen.add(next.id);
    pts.push({ x: next.x, y: next.y });
    G.damageEnemy(next, chainDmg, { stun, kx: next.x, ky: next.y, kb: 30, wid: st.storm ? 'weapon_stormgrid' : 'weapon_arc' });
    if (st.storm && (i + 1) % (st.strikeEvery || 4) === 0) G.stormStrike(next.x, next.y, st);
    cur = next;
  }
  G.effects.push({ type: 'lightning', points: pts, t: 0.16, max: 0.16, color: st.storm ? '#8b5cf6' : '#7ef0ff' });
  AudioSys.sfx('weapon', { id: st.storm ? 'weapon_stormgrid' : 'weapon_arc' });
  addShake(2);
};

G.stormRipple = function (x, y, st) {
  const jumps = st.rippleJumps || 3;
  const seen = new Set();
  let curX = x, curY = y;
  const pts = [{ x, y }];
  const searchR = Math.max(120, (st.range || 380) * 0.65);
  for (let i = 0; i < jumps; i++) {
    let next = null, bd = Infinity;
    const cands = queryNear(curX, curY, searchR).slice();
    for (const e of cands) {
      if (e.dead || e.spawnT > 0 || seen.has(e.id)) continue;
      const d2 = dist2(curX, curY, e.x, e.y);
      if (d2 < bd) { bd = d2; next = e; }
    }
    if (!next) break;
    seen.add(next.id);
    pts.push({ x: next.x, y: next.y });
    G.damageEnemy(next, st.dmg * (st.rippleMul || 0.35), {
      stun: 0.3, kx: curX, ky: curY, kb: 40, silent: true, noFloat: true, wid: 'weapon_stormgrid', noRipple: true
    });
    curX = next.x;
    curY = next.y;
  }
  if (pts.length > 1) {
    G.effects.push({ type: 'lightning', points: pts, t: 0.14, max: 0.14, color: '#8b5cf6', stormRipple: true });
  }
  if (AudioSys.gate('shock', 140)) AudioSys.sfx('shock');
};

G.ringDamage = function (x, y, radius, dmg, opts) {
  const cands = queryNear(x, y, radius);
  const rr = radius * radius;
  for (const e of cands) {
    if (e.dead || e.spawnT > 0) continue;
    if (dist2(x, y, e.x, e.y) <= rr + e.r * e.r) {
      G.damageEnemy(e, dmg, Object.assign({}, opts, opts.kx === undefined ? { kx: x, ky: y } : {}));
    }
  }
};

G.damageLine = function (x, y, angle, len, width, dmg, opts) {
  const dx = Math.cos(angle), dy = Math.sin(angle);
  let hits = 0;
  const cands = queryNear(x + dx * len / 2, y + dy * len / 2, len / 2 + width / 2 + 80);
  for (const e of cands) {
    if (e.dead || e.spawnT > 0) continue;
    const ex = e.x - x, ey = e.y - y;
    const along = ex * dx + ey * dy;
    if (along < -e.r || along > len + e.r) continue;
    const perp = Math.abs(ex * dy - ey * dx);
    if (perp < width / 2 + e.r) {
      G.damageEnemy(e, dmg, Object.assign({}, opts, { kx: x + dx * along, ky: y + dy * along }));
      hits++;
    }
  }
  return hits;
};

G.damageFan = function (x, y, angle, halfAngle, len, dmg, opts) {
  const dx = Math.cos(angle), dy = Math.sin(angle);
  const cands = queryNear(x + dx * len / 2, y + dy * len / 2, len / 2 + len * halfAngle + 140);
  let hits = 0;
  for (const e of cands) {
    if (e.dead || e.spawnT > 0) continue;
    const ex = e.x - x, ey = e.y - y;
    const along = ex * dx + ey * dy;
    if (along < -e.r || along > len + e.r) continue;
    const perp = Math.abs(ex * dy - ey * dx);
    if (perp < halfAngle * Math.max(20, along) + e.r) {
      G.damageEnemy(e, dmg, Object.assign({}, opts, { kx: x + dx * along, ky: y + dy * along }));
      hits++;
    }
  }
  return hits;
};

G.damageEnemy = function (e, dmg, opts) {
  if (!e || e.dead || e.spawnT > 0) return;
  opts = opts || {};
  if (e.invulnT > 0) {
    addFloat(e.x, e.y - e.r - 22, '无敌', '#a78bfa', 15);
    return;
  }
  if (e.shieldT > 0 && e.boss) {
    const sx = opts.kx !== undefined ? opts.kx : e.x;
    const sy = opts.ky !== undefined ? opts.ky : e.y;
    let da = Math.abs(angTo(e.x, e.y, sx, sy) - (e.shieldA || 0));
    if (da > Math.PI) da = TAU - da;
    if (da < 1.15) {
      addFloat(e.x, e.y - e.r - 22, '冰墙', '#a5f3fc', 15);
      return;
    }
  }
  const mul = (G.char.stats.dmgMul || 1) * (1 + (G.boosts.stat_dmg || 0) * 0.09) * (1 + (0.06 + G.save.meta.meta_power * 0.03));
  let final = dmg * mul;
  if (G.tempBuffs && G.tempBuffs.dmg > 0) final *= 1.6;
  if (opts.purify) {
    e.purifyT = Math.max(e.purifyT || 0, opts.purifyDur || 2);
    e.purifyMul = Math.max(e.purifyMul || 0, opts.purify);
  }
  if (opts.noRipple) e.noRipple = true;
  if (e.purifyT > 0) final *= 1 + (e.purifyMul || 0.15);
  const crit = !opts.noCrit && Math.random() < (G.getCritChance() + (opts.critBonus || 0));
  if (crit) final *= G.getCritDmg();
  if (opts.wid && G.stats) {
    G.stats.damage[opts.wid] = (G.stats.damage[opts.wid] || 0) + final;
  }
  e.hp -= final;
  e.hitT = 0.09;
  const kx = opts.kx !== undefined ? opts.kx : e.x;
  const ky = opts.ky !== undefined ? opts.ky : e.y;
  const a = angTo(kx, ky, e.x, e.y);
  const kb = opts.kb || 0;
  if (!e.elite && !e.boss && !e.death) {
    e.kbx += Math.cos(a) * kb;
    e.kby += Math.sin(a) * kb;
  }
  if (opts.freeze && !e.death) e.freezeT = Math.max(e.freezeT || 0, opts.freeze);
  if (opts.stun && !e.death) e.stunT = Math.max(e.stunT || 0, opts.stun);
  if (opts.burn) {
    let burn = opts.burn;
    if ((G.passiveLv.passive_corrode || 0) > 0 && (opts.wid === 'weapon_plasma' || opts.wid === 'weapon_supernova')) burn *= 1.3;
    e.burnT = Math.max(e.burnT || 0, 2.2 * G.corrosionDur());
    e.burnDps = Math.max(e.burnDps || 0, burn);
    e.burnWid = opts.wid;
  }
  if (opts.poison) {
    e.burnT = Math.max(e.burnT || 0, 4 * G.corrosionDur());
    e.burnDps = Math.max(e.burnDps || 0, opts.poison || dmg * 0.25);
    e.poisonColor = '#7c3aed';
    e.burnWid = opts.wid;
  }
  if (opts.heal) G.player.hp = Math.min(G.player.maxHp, G.player.hp + opts.heal);
  if (crit) {
    addFloat(e.x + rand(-8, 8), e.y - e.r - 12, Math.floor(final).toString(), '#ffcf5c', 19);
    if (!opts.silent && AudioSys.gate('crit', 140)) AudioSys.sfx('crit');
    if (G.enemies.length < 180) G.slowmo = Math.max(G.slowmo, 0.02);
    addShake(2);
  } else {
    if (!opts.noFloat && !(G.enemies.length > 260 && G.floats.length > 60)) {
      addFloat(e.x + rand(-8, 8), e.y - e.r - 10, Math.floor(final).toString(), opts.noCrit ? 'rgba(255,255,255,0.75)' : '#e8f0ff', 14);
    }
    if (!opts.silent) AudioSys.sfx('hit');
  }
  const sparkCount = Math.max(0, Math.round((G.enemies.length > 220 ? 1 : 3) * fxDensity()));
  for (let i = 0; i < sparkCount; i++) {
    const pa = rand(0, TAU);
    addParticle({ type: 'spark', x: e.x, y: e.y, color: e.color, vx: Math.cos(pa) * rand(40, 160), vy: Math.sin(pa) * rand(40, 160), life: rand(0.12, 0.3), size: rand(1.5, 3.5) });
  }
  if (e.hp <= 0) G.killEnemy(e, opts.env);
};

G.killEnemy = function (e, env) {
  if (e.dead) return;
  const isEnv = !!env;
  e.dead = true;
  G.enemyById.delete(e.id);
  e.impaledBy = null;
  if (!isEnv && G.weapons.includes('weapon_stormgrid') && !e.noRipple && !e.death && G._stormRippleBudget > 0) {
    G._stormRippleBudget--;
    G.stormRipple(e.x, e.y, EVO_WEAPONS.weapon_stormgrid.stats);
  }
  if (e.death) {
    toast('虚空死神消散', '你成功击退了它');
    AudioSys.sfx('evolve');
  }
  if (!isEnv) {
    G.kills++;
    G.combo++;
    G.comboT = 3;
    const st = G.stats || {};
    const typeName = e.typeDef && e.typeDef.name ? e.typeDef.name : '未知';
    st.killsByType[typeName] = (st.killsByType[typeName] || 0) + 1;
    if (e.elite) st.elites++;
    if (e.boss) st.bosses++;
    st.maxCombo = Math.max(st.maxCombo || 0, G.combo);
    const comboMul = Math.min(2.5, 1 + G.combo * 0.012);
    const luckMul = 1 + (0.08 + G.save.meta.meta_luck * 0.05);
    let coin = (((e.typeDef.score || 10) * 0.008 * luckMul * comboMul) + (e.elite ? 3 : 0) + (e.boss ? 25 : 0)) * G.levelMods().gold * COIN_MULT;
    G.coins += coin;
    G.runCoins += coin;
    if ((G.save.meta.meta_leech || 0) > 0 && chance(0.02 + G.save.meta.meta_leech * 0.01)) {
      G.player.hp = Math.min(G.player.maxHp, G.player.hp + 1);
    }
    if ((G.passiveLv.passive_salvage || 0) > 0) {
      const lv = G.passiveLv.passive_salvage;
      if (chance(0.01 + (lv - 1) * 0.01)) {
        G.player.hp = Math.min(G.player.maxHp, G.player.hp + 1);
      }
    }
    if ((G.passiveLv.passive_burst || 0) > 0) {
      G.ringDamage(e.x, e.y, 70, 12 + (G.passiveLv.passive_burst || 0) * 5, { kx: e.x, ky: e.y, kb: 30, silent: true, noFloat: true, wid: 'passive_burst' });
      G.effects.push({ type: 'ring', x: e.x, y: e.y, color: '#fb923c', t: 0.25, max: 0.25, r0: 6, r1: 70, width: 4 });
    }
    if (!e.noSplit && !e.death && (G.weapons.includes('weapon_tox') || G.weapons.includes('weapon_nebula'))) {
      for (const ef of G.effects) {
        if (ef.type === 'field' && ef.kind === 'weapon_tox' && (G.weapons.includes('weapon_nebula') || !ef.spread) &&
          dist2(ef.x, ef.y, e.x, e.y) < (ef.r + 40) * (ef.r + 40)) {
          if (G.mistFields < 60) {
            G.effects.push({
              type: 'field', kind: 'weapon_tox', x: e.x, y: e.y,
              r: Math.min(120, ef.r * 0.45), pull: 0, t: 0.9, max: 0.9,
              dps: Math.max(4, ef.dps * 0.5), tickT: 0.35,
              poison: ef.poison * 0.6, slow: 1, spread: true, creep: 1, wid: 'weapon_nebula'
            });
            G.mistFields++;
          }
          break;
        }
      }
    }
  }

  const scale = e.elite ? 2.2 : e.boss ? 3.4 : 1;
  addParticle({ type: 'ring', x: e.x, y: e.y, color: e.color, life: 0.35, r0: 8, r1: e.r * 4 * scale * 0.8, width: 4 });
  const fxScale = fxDensity();
  for (let i = 0; i < Math.floor(8 * scale * fxScale); i++) {
    const a = rand(0, TAU), s = rand(60, 260) * scale;
    addParticle({ type: 'ice', x: e.x, y: e.y, color: pick([e.color, '#ffffff']), vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, life: rand(0.3, 0.65), size: rand(3, 6) * scale, grav: 420, vr: rand(-6, 6) });
  }
  if (!isEnv && !e.boss && !e.elite) AudioSys.sfx('kill');
  if (e.elite || e.boss) {
    AudioSys.sfx('evolve');
    addShake(e.boss ? 18 : 8);
  }
  if (e.typeId === 'boss_forge' || e.typeId === 'enemy_hound') {
    if (G.effects.length < 120) G.effects.push({ type: 'field', kind: 'lava', x: e.x, y: e.y, r: 74, dps: 8, burn: 3, t: 2.8, max: 2.8, tickT: 0.35 });
  } else if (e.typeId === 'enemy_crystal' || e.typeId === 'enemy_bone' || e.typeId === 'enemy_wisp' || e.typeId === 'enemy_tundra' || e.typeId === 'enemy_golem' || e.typeId === 'enemy_frost') {
    G.effects.push({ type: 'warn', kind: 'iceshard', x: e.x, y: e.y, radius: 58, dmg: 12, freeze: 0.9, t: 0.42, max: 0.42 });
  } else if (e.typeId === 'enemy_brute') {
    if (G.effects.length < 120) G.effects.push({ type: 'field', kind: 'curse', x: e.x, y: e.y, r: 68, dps: 6, poison: 4, t: 3, max: 3, tickT: 0.35 });
  } else if (e.typeId === 'spark' || e.typeId === 'enemy_blaze' || e.typeId === 'enemy_ash') {
    G.explodeAt(e.x, e.y, 52, 8, {});
  }

  if (e.boss || e.elite || chance(G.elapsed < 180 ? 0.75 : 0.65)) {
    G.spawnGems(e.x, e.y, e.boss ? e.xp * 8 : e.elite ? e.xp * 6 : (e.xp || 1), e.boss ? 16 : e.elite ? 8 : 1);
  }
  if (e.elite) {
    if (chance(G.elapsed >= 780 ? 0.35 : 0.2)) {
      G.spawnChest(e.x + rand(-30, 30), e.y + rand(-30, 30));
    } else if (!isEnv) {
      const bonus = 20 * G.levelMods().gold * COIN_MULT;
      G.coins += bonus;
      G.runCoins += bonus;
      addFloat(e.x, e.y - 12, `+${bonus}星币`, '#ffcf5c', 13);
    }
  }
  if (e.boss) {
    for (let i = 0; i < 3; i++) G.spawnChest(e.x + rand(-70, 70), e.y + rand(-70, 70));
    G.slowmo = Math.max(G.slowmo, 0.35);
    // BOSS 爆炸：双圈冲击波 + 四散火花（纯视觉，不造成伤害）
    const bossCol = e.color || '#ff4d6d';
    G.effects.push({ type: 'ring', x: e.x, y: e.y, color: '#ffffff', t: 0.55, max: 0.55, r0: 12, r1: Math.max(340, e.r * 10), width: 7 });
    G.effects.push({ type: 'ring', x: e.x, y: e.y, color: bossCol, t: 0.75, max: 0.75, r0: 16, r1: Math.max(220, e.r * 7), width: 4 });
    for (let i = 0; i < 48; i++) {
      const a = rand(0, TAU), s = rand(130, 540);
      addParticle({ type: 'ice', x: e.x, y: e.y, color: pick([bossCol, '#ffffff', '#ffcf5c']), vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(0.45, 1.1), size: rand(3, 7), grav: 240, vr: rand(-9, 9) });
    }
    for (let i = 0; i < 22; i++) {
      const a = rand(0, TAU), s = rand(60, 260);
      addParticle({ type: 'ember', x: e.x, y: e.y, color: pick(['#fbbf24', '#fb923c', bossCol]), vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, life: rand(0.3, 0.8), size: rand(2, 5) });
    }
    // BOSS 爆炸震屏（比陨石更强烈）
    G.cam.shake = Math.max(G.cam.shake || 0, 24);
    const lv = LEVELS.find(l => l.id === G.levelId);
    const bossName = lv && BOSS_DEFS[lv.boss] ? BOSS_DEFS[lv.boss].name : 'Boss';
    toast(`击败 ${bossName}`, '奖励已在货舱中等待');
    G.boss = null;
    UI.hideBossBar();
  }
  if (e.typeDef.split && !e.noSplit && G.enemies.length < 1400) {
    const splitType = G.levelTheme === 'volcano' ? 'enemy_magma' : G.levelTheme === 'ice' ? 'enemy_crystal' : G.levelTheme === 'corrupt' ? 'enemy_mutant' : G.levelTheme === 'sanctum' ? 'enemy_guardian' : 'enemy_gel';
    for (let i = 0; i < 2; i++) {
      G.spawnEnemy(splitType, { x: e.x + rand(-20, 20), y: e.y + rand(-20, 20), hpMul: 0.28, rMul: 0.6, speedMul: 1.25, noSplit: true });
    }
  }
  if (e.typeDef.boom && !e.exploded) {
    e.exploded = true;
    G.explodeAt(e.x, e.y, 95, 26, { friendlyFire: false });
    const d = dist(G.player.x, G.player.y, e.x, e.y);
    if (d < 95 + G.player.r) G.damagePlayer(22);
  }
};

G.explodeAt = function (x, y, radius, dmg, opts) {
  const rr = radius * G.getGiant();
  G.ringDamage(x, y, rr, dmg, { kx: x, ky: y, kb: 90, wid: opts.wid, env: opts.env });
  G.effects.push({ type: 'ring', x, y, color: '#ff9a76', t: 0.32, max: 0.32, r0: 10, r1: rr, width: 3 });
  const embers = Math.floor(9 * fxDensity());
  if (embers > 0) {
    for (let i = 0; i < embers; i++) {
      const a = rand(0, TAU), s = rand(60, 240);
      addParticle({ type: 'ember', x, y, color: pick(['#fbbf24', '#fb923c', '#f87171']), vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(0.2, 0.5), size: rand(1.5, 4) });
    }
  }
  addShake(5);
  AudioSys.sfx('weapon_cryo');
};

G.nearestEnemy = function (x, y, r) {
  const cands = queryNear(x, y, r);
  let best = null, bd = Infinity;
  for (const e of cands) {
    if (e.dead || e.spawnT > 0) continue;
    const d = dist2(x, y, e.x, e.y);
    if (d < bd) { bd = d; best = e; }
  }
  return best;
};

G.spawnGems = function (x, y, value, count) {
  count = count || Math.max(1, Math.min(12, Math.round(value / 3)));
  if (G.pickups.length >= 620) {
    G.gainXp(value);
    return;
  }
  for (let i = 0; i < count; i++) {
    if (G.pickups.length >= 620) return;
    G.pickups.push({
      kind: 'gem', x: x + rand(-80, 80), y: y + rand(-80, 80),
      xp: value / count, r: value > 12 ? 12 : 8, t: rand(0, TAU), absorb: false
    });
  }
};

G.spawnChest = function (x, y) {
  if (G.pickups.length >= 680) return;
  let chestCount = 0;
  for (const pk of G.pickups) if (pk.kind === 'chest') chestCount++;
  if (chestCount >= 20) return;
  G.pickups.push({ kind: 'chest', x, y, r: 15, t: rand(0, TAU), absorb: false });
};

function weightedLoot(pool) {
  let total = 0;
  for (const p of pool) total += p[1];
  let r = Math.random() * total;
  for (const pair of pool) { r -= pair[1]; if (r <= 0) return pair[0]; }
  return pool[pool.length - 1][0];
}
function pickLootType(minute) {
  // 所有掉落物全程可出，但越高阶随时间权重上升：
  // k = 时间/15 分钟，0→1。普通掉落基本恒定，稀有/史诗随时间放大，越到后期越好。
  const k = Math.min(1, minute / 15);
  const pool = [
    ['heal', 40],
    ['speed', 34],
    ['dmg', 26],
    ['burst', 10 * (1 + k * 3)],
    ['shield', 10 * (1 + k * 3)],
    ['magnet', 5 * (1 + k * 8)]
  ];
  return weightedLoot(pool);
}

G.spawnLoot = function (x, y) {
  const p = G.player;
  if (!p) return;
  let lootCount = 0;
  for (const pk of G.pickups) if (pk.kind === 'loot') lootCount++;
  if (lootCount >= 8) return;
  const type = pickLootType(Math.floor(G.time / 60));
  let lx = x, ly = y;
  if (lx === undefined) {
    const a = rand(0, TAU);
    const d = Math.random() < 0.35 ? rand(1750, 2800) : rand(550, 1500); // 35% 刷更远，触发罗盘贴边指示
    lx = p.x + Math.cos(a) * d;
    ly = p.y + Math.sin(a) * d;
  }
  G.pickups.push({ kind: 'loot', lootType: type, x: lx, y: ly, r: 16, t: rand(0, TAU), life: 40, absorb: false });
};

G.lootBurst = function () {
  const p = G.player;
  const radius = Math.hypot(window.innerWidth / 2, window.innerHeight / 2) + 340;
  const dmg = 500;
  G.ringDamage(p.x, p.y, radius, dmg, { kx: p.x, ky: p.y, kb: 130, wid: 'loot_burst' });
  G.effects.push({ type: 'ring', x: p.x, y: p.y, color: '#ff9a3d', t: 0.6, max: 0.6, r0: 22, r1: radius, width: 10 });
  addShake(9);
  AudioSys.sfx('shock');
};

G.applyLoot = function (type) {
  const p = G.player;
  switch (type) {
    case 'heal': {
      const heal = Math.round(p.maxHp * 0.25);
      p.hp = Math.min(p.maxHp, p.hp + heal);
      toast('急救舱', `船体 +${heal}`);
      AudioSys.sfx('level');
      break;
    }
    case 'speed': G.tempBuffs.speed = 10; toast('超载核心', '攻速 ×2.0（10秒）'); AudioSys.sfx('evolve'); break;
    case 'dmg': G.tempBuffs.dmg = 10; toast('星辉祝福', '伤害 ×1.6（10秒）'); AudioSys.sfx('evolve'); break;
    case 'shield': p.shield = (p.shield || 0) + 300; toast('相位护盾', '护盾 +300'); AudioSys.sfx('evolve'); break;
    case 'burst': G.lootBurst(); toast('清屏脉冲', '全屏冲击'); AudioSys.sfx('evolve'); break;
    case 'magnet': {
      for (const pk of G.pickups) if (pk.kind === 'gem') pk.absorb = true;
      toast('引力磁铁', '全场经验吸附');
      AudioSys.sfx('level');
      break;
    }
    default: break;
  }
  if (G.stats) G.stats.loot = (G.stats.loot || 0) + 1;
};

G.explodeLance = function (pr, heldList) {
  const kx = pr.x, ky = pr.y;
  G.explodeAt(kx, ky, pr.boomRadius, pr.boomDmg, { kx, ky, kb: pr.kb || 180, wid: pr.wid });
  for (const held of heldList) {
    held.impaledBy = null;
    held.kbx += Math.cos(pr.dir) * 320 + rand(-80, 80);
    held.kby += Math.sin(pr.dir) * 320 + rand(-80, 80);
  }
  G.effects.push({ type: 'ring', x: kx, y: ky, color: '#fff7d6', t: 0.36, max: 0.36, r0: 20, r1: pr.boomRadius, width: 3 });
  if (pr.longinus) {
    const a = pr.dir;
    const len = pr.boomRadius * 2.3;
    const w = pr.boomRadius * 0.36;
    const opts = { kx, ky, kb: 260, noFloat: true, silent: true, wid: pr.wid };
    G.damageLine(kx, ky, a, len, w, pr.dmg * 0.8, opts);
    G.damageLine(kx, ky, a + Math.PI / 2, len, w, pr.dmg * 0.8, opts);
    G.effects.push({ type: 'cross', x: kx, y: ky, dir: a, len, width: w, color: '#fff7d6', t: 0.55, max: 0.55 });
    for (let k = 0; k < Math.floor(8 * fxDensity()); k++) {
      const pa = a + rand(-0.25, 0.25);
      const sp = rand(100, 320);
      addParticle({ type: 'star', x: kx, y: ky, color: pick(['#fff7d6', '#fde68a', '#fef9c3']), vx: Math.cos(pa) * sp, vy: Math.sin(pa) * sp, life: rand(0.28, 0.6), size: rand(2, 4) });
    }
  }
};

G.removeProjectile = function (i) {
  const pr = G.projectiles[i];
  if (pr) pr.gone = true;
  const last = G.projectiles.pop();
  if (i < G.projectiles.length) G.projectiles[i] = last;
};

G.pushEnemyBolt = function (o) {
  o.kind = 'enemyBolt';
  G.projectiles.push(o);
  G.enemyBolts.push(o);
  return o;
};

G.removeEnemyBoltsNear = function (x, y, r) {
  // Ranged bolts are no longer removed by weapons.
};

G.updateEnemyBeams = function (dt) {
  const p = G.player;
  for (let i = G.enemyBeams.length - 1; i >= 0; i--) {
    const bm = G.enemyBeams[i];
    bm.life -= dt;
    if (bm.life <= 0) {
      G.enemyBeams.splice(i, 1);
      continue;
    }
    bm.tickT = (bm.tickT || 0) - dt;
    if (bm.tickT > 0) continue;
    bm.tickT = 0.22;
    const dx = p.x - bm.x, dy = p.y - bm.y;
    const along = dx * Math.cos(bm.a) + dy * Math.sin(bm.a);
    if (along < 0 || along > bm.len) continue;
    const perp = Math.abs(-dx * Math.sin(bm.a) + dy * Math.cos(bm.a));
    if (perp < bm.width + p.r) G.damagePlayer(bm.dmg, { boss: true });
  }
};

G.updateProjectiles = function (dt) {
  const p = G.player;
  const hw = window.innerWidth / 2, hh = window.innerHeight / 2;
  for (let i = G.projectiles.length - 1; i >= 0; i--) {
    const pr = G.projectiles[i];
    if (pr.gone) continue;
    pr.t += dt;
    pr.life -= dt;

    if (pr.kind === 'weapon_spear' && pr.impaled && pr.impaled.length) {
      if (!pr.stopped) {
        pr.x += pr.vx * dt;
        pr.y += pr.vy * dt;
        pr.vx *= 0.995;
        pr.vy *= 0.995;
        if (pr.longinus && chance(0.18)) {
          const ta = Math.atan2(pr.vy, pr.vx);
          addParticle({ type: 'spark', x: pr.x + rand(-8, 8), y: pr.y + rand(-8, 8), color: '#fff7d6', vx: Math.cos(ta + Math.PI / 2) * rand(-40, 40), vy: Math.sin(ta + Math.PI / 2) * rand(-40, 40), life: 0.25, size: 2.5 });
        }
        if (Math.hypot(pr.vx, pr.vy) < 100) {
          pr.stopped = true;
          pr.stopT = 0.18;
          pr.vx = 0;
          pr.vy = 0;
        }
      }
      const heldList = [];
      for (const id of pr.impaled) {
        const held = G.enemyById.get(id);
        if (held && held.dead) continue;
        if (held) {
          held.x = pr.x;
          held.y = pr.y;
          collideObstacles(held, held.r);
          heldList.push(held);
        }
      }
      if (pr.stopped) {
        pr.stopT -= dt;
        if (pr.stopT <= 0) {
          G.explodeLance(pr, heldList);
          G.removeProjectile(i);
        }
        continue;
      }
      if (pr.life <= -3) {
        G.explodeLance(pr, heldList);
        G.removeProjectile(i);
      } else {
        const cands = queryNear(pr.x, pr.y, 34 + pr.radius);
        for (const e of cands) {
          if (e.dead || e.spawnT > 0 || pr.hit.has(e.id)) continue;
          const hitR = e.r + pr.radius + (pr.kind === 'crescent' ? 5 : 0);
          if (dist2(pr.x, pr.y, e.x, e.y) < hitR * hitR) {
            pr.hit.add(e.id);
            G.damageEnemy(e, pr.dmg, { kx: pr.x, ky: pr.y, kb: pr.kb || 160, wid: pr.wid });
            if (pr.heal) G.player.hp = Math.min(G.player.maxHp, G.player.hp + 1);
            if (e.elite && !e.boss && !e.death) {
              e.kbx += Math.cos(pr.dir) * 240;
              e.kby += Math.sin(pr.dir) * 240;
            } else if (!e.boss && !e.death && pr.impaled.length < pr.pierce) {
              pr.impaled.push(e.id);
              e.impaledBy = pr;
            }
            pr.vx *= pr.longinus ? 0.985 : 0.9;
            pr.vy *= pr.longinus ? 0.985 : 0.9;
            if (Math.hypot(pr.vx, pr.vy) < 100) {
              pr.stopped = true;
              pr.stopT = 0.18;
              pr.vx = 0;
              pr.vy = 0;
            }
            G.effects.push({ type: 'ring', x: e.x, y: e.y, color: pr.longinus ? '#fff7d6' : '#fde68a', t: 0.2, max: 0.2, r0: 6, r1: pr.longinus ? 58 : 40, width: pr.longinus ? 4 : 3 });
          }
        }
      }
      continue;
    }

    if (pr.kind === 'weapon_laser') {
      pr.homingT -= dt;
      if (pr.homingT <= 0) {
        pr.homingT = 0.18;
        let t = null, td = 560 * 560;
        const cands = queryNear(pr.x, pr.y, 560);
        for (const c of cands) {
          if (c.dead || c.spawnT > 0 || pr.hit.has(c.id)) continue;
          const dd = dist2(pr.x, pr.y, c.x, c.y);
          if (dd < td) { td = dd; t = c; }
        }
        if (t) {
          const a = angTo(pr.x, pr.y, t.x, t.y);
          const sp = Math.hypot(pr.vx, pr.vy) || 560;
          pr.vx = Math.cos(a) * sp;
          pr.vy = Math.sin(a) * sp;
        }
      }
      const sx = pr.x - G.cam.x + hw;
      const sy = pr.y - G.cam.y + hh;
      if (sx < -80 || sx > window.innerWidth + 80 || sy < -80 || sy > window.innerHeight + 80) {
        G.removeProjectile(i);
        continue;
      }
    } else if (pr.kind === 'weapon_swarm') {
      const t = G.nearestEnemy(pr.x, pr.y, 620);
      if (t) {
        const a = angTo(pr.x, pr.y, t.x, t.y);
        pr.vx = lerp(pr.vx, Math.cos(a) * 330, 0.1);
        pr.vy = lerp(pr.vy, Math.sin(a) * 330, 0.1);
      }
      if (t && dist2(pr.x, pr.y, t.x, t.y) < (t.r + 10) * (t.r + 10)) {
        G.explodeBat(pr, t);
        G.removeProjectile(i);
        continue;
      }
    } else if (pr.kind === 'crescent') {
      pr.homingT -= dt;
      if (pr.homingT <= 0) {
        pr.homingT = 0.02;
        let t = null, td = 560 * 560;
        const cands = queryNear(pr.x, pr.y, 560);
        for (const c of cands) {
          if (c.dead || c.spawnT > 0 || pr.hit.has(c.id)) continue;
          const dd = dist2(pr.x, pr.y, c.x, c.y);
          if (dd < td) { td = dd; t = c; }
        }
        if (t) {
          const a = angTo(pr.x, pr.y, t.x, t.y);
          const sp = Math.hypot(pr.vx, pr.vy) || 560;
          pr.vx = Math.cos(a) * sp;
          pr.vy = Math.sin(a) * sp;
        }
      }
    } else if (pr.kind === 'weapon_gyro') {
      const half = pr.dur / 2;
      if (pr.t >= half && !pr.returned && !pr.big) {
        pr.returned = true;
        pr.vx *= -1.35;
        pr.vy *= -1.35;
      }
      if (pr.t >= pr.dur) {
        addParticle({ type: 'spark', x: pr.x, y: pr.y, color: pr.color, life: 0.15, size: 3 });
        G.removeProjectile(i);
        continue;
      }
    } else if (pr.kind === 'enemyBolt') {
      if (dist2(pr.x, pr.y, p.x, p.y) < (p.r + 7) * (p.r + 7)) {
        if (pr.fireball) {
          if (G.effects.length < 120) G.effects.push({ type: 'field', kind: 'lava', x: pr.x, y: pr.y, r: 86, dps: 11, burn: 4, t: 2.8, max: 2.8, tickT: 0.35 });
        }
        G.damagePlayer(pr.dmg, { boss: pr.boss, elite: pr.elite });
        G.removeProjectile(i);
        continue;
      }
      if (pr.life <= 0 || dist2(pr.x, pr.y, p.x, p.y) > 2600 * 2600) {
        if (pr.fireball) {
          if (G.effects.length < 120) G.effects.push({ type: 'field', kind: 'lava', x: pr.x, y: pr.y, r: 86, dps: 11, burn: 4, t: 2.8, max: 2.8, tickT: 0.35 });
        }
        G.removeProjectile(i);
        continue;
      }
    }

    if (pr.kind === 'weapon_spear' && !pr.impaled.length && pr.life <= 0) {
      G.explodeLance(pr, []);
      G.removeProjectile(i);
      continue;
    }

    if (pr.life <= 0 && pr.kind !== 'weapon_gyro' && pr.kind !== 'weapon_spear') {
      if (pr.kind === 'weapon_swarm') G.explodeBat(pr, null);
      G.removeProjectile(i);
      continue;
    }
    pr.x += pr.vx * dt;
    pr.y += pr.vy * dt;

    if (pr.kind === 'weapon_laser' || pr.kind === 'weapon_gyro' || pr.kind === 'crescent' || pr.kind === 'weapon_spear' || pr.kind === 'weapon_dart' || pr.kind === 'weapon_ice' || pr.kind === 'weapon_swarm' || pr.kind === 'turretPellet') {
      G.removeEnemyBoltsNear(pr.x, pr.y, (pr.radius || 8) + 12);
    }

    if (pr.kind === 'weapon_laser' || pr.kind === 'weapon_gyro' || pr.kind === 'crescent' || pr.kind === 'weapon_spear' || pr.kind === 'weapon_dart' || pr.kind === 'weapon_ice' || pr.kind === 'turretPellet') {
      const cands = queryNear(pr.x, pr.y, 34 + pr.radius);
      let removed = false;
      for (const e of cands) {
        if (e.dead || e.spawnT > 0 || pr.hit.has(e.id)) continue;
        let hit = false;
        if (pr.kind === 'crescent') {
          const gs = pr.giant || 1;
          const base = Math.atan2(pr.vy, pr.vx);
          const rot = pr.t * 10 + base;
          const radii = [13 * gs, 7 * gs, 10 * gs];
          for (let s = 0; s < 7 && !hit; s++) {
            const sa = rot - 1.15 + 2.3 * s / 6;
            for (const rr of radii) {
              const ax = pr.x + Math.cos(sa) * rr;
              const ay = pr.y + Math.sin(sa) * rr;
              if (dist2(ax, ay, e.x, e.y) < (e.r + 4) * (e.r + 4)) { hit = true; break; }
            }
          }
        } else {
          const hitR = e.r + pr.radius;
          hit = dist2(pr.x, pr.y, e.x, e.y) < hitR * hitR;
        }
        if (hit) {
          pr.hit.add(e.id);
          const hitOpts = { kx: pr.x, ky: pr.y, kb: pr.kb || 60 };
          if (pr.wid) hitOpts.wid = pr.wid;
          if (pr.freeze) hitOpts.freeze = pr.freeze;
          if (pr.crit) hitOpts.critBonus = pr.crit;
          if (pr.poison) hitOpts.poison = pr.poison;
          if (pr.burn) hitOpts.burn = pr.burn;
          G.damageEnemy(e, pr.dmg, hitOpts);
          if (pr.kind === 'turretPellet') {
            const br = pr.boomRadius || 46;
            G.ringDamage(pr.x, pr.y, br, pr.boomDmg || pr.dmg * 1.1, { kx: pr.x, ky: pr.y, kb: 70, silent: true, noFloat: true, wid: pr.wid });
            G.effects.push({ type: 'ring', x: pr.x, y: pr.y, color: '#3b82f6', t: 0.3, max: 0.3, r0: 8, r1: br, width: 4 });
            for (let s = 0; s < 8; s++) {
              const sa = rand(0, TAU);
              addParticle({ type: 'spark', x: pr.x, y: pr.y, color: pick(['#60a5fa', '#93c5fd', '#ffffff']), vx: Math.cos(sa) * rand(70, 210), vy: Math.sin(sa) * rand(70, 210), life: 0.3, size: 3 });
            }
          }
          if (pr.kind === 'weapon_ice' && (G.passiveLv.passive_corrode || 0) > 0 && chance(0.1)) {
            e.freezeT = Math.max(e.freezeT || 0, (pr.freeze || 0) + 0.5);
          }
          if (pr.kind === 'weapon_gyro' && pr.axeStack !== undefined) {
            pr.axeStack++;
            pr.dmg = pr.baseDmg * Math.min(1.3, 1 + pr.axeStack * 0.05);
          }
          if (pr.heal) G.player.hp = Math.min(G.player.maxHp, G.player.hp + 1);
          if (pr.crystal && !e.dead) {
            let crystals = 0;
            for (const fx of G.effects) if (fx.kind === 'crystal') crystals++;
            if (crystals < 24) {
              G.effects.push({
                type: 'warn', kind: 'crystal', x: e.x, y: e.y,
                r: pr.crystalRadius, t: pr.crystalDelay, max: pr.crystalDelay,
                dmg: pr.crystalDmg, radius: pr.crystalRadius, freeze: pr.crystalFreeze, wid: pr.wid
              });
            }
          }
          if (pr.kind === 'weapon_spear') {
            G.effects.push({ type: 'ring', x: e.x, y: e.y, color: '#fde68a', t: 0.28, max: 0.28, r0: 8, r1: 60, width: 4 });
            G.flash = Math.max(G.flash, 0.08);
            G.flashColor = '#fde68a';
            for (let k = 0; k < 6; k++) {
              const ra = rand(0, TAU);
              addParticle({ type: 'spark', x: e.x, y: e.y, color: '#fff7d6', vx: Math.cos(ra) * rand(100, 300), vy: Math.sin(ra) * rand(100, 300), life: 0.3, size: 3 });
            }
          }
          if (pr.kind === 'weapon_ice' && pr.chill && !e.dead) {
            G.effects.push({ type: 'field', kind: 'cold', x: e.x, y: e.y, r: 60, t: pr.chillDur || 1.2, max: pr.chillDur || 1.2, dps: 0, pull: 0, tickT: 99 });
          }
          if (pr.kind === 'crescent') {
            addParticle({ type: 'ring', x: e.x, y: e.y, color: '#e0e7ff', life: 0.14, r0: 3, r1: 18, width: 2 });
          }
          if (pr.kind === 'weapon_spear') {
            if (e.elite && !e.boss && !e.death) {
              e.kbx += Math.cos(pr.dir) * 240;
              e.kby += Math.sin(pr.dir) * 240;
            } else if (!e.boss && !e.death && pr.impaled.length < pr.pierce) {
              pr.impaled.push(e.id);
              e.impaledBy = pr;
            }
            pr.vx *= pr.longinus ? 0.985 : 0.9;
            pr.vy *= pr.longinus ? 0.985 : 0.9;
            if (Math.hypot(pr.vx, pr.vy) < 100) {
              pr.stopped = true;
              pr.stopT = 0.18;
              pr.vx = 0;
              pr.vy = 0;
            }
            break;
          }
          pr.pierce--;
          if ((G.passiveLv.passive_ballistics || 0) >= 5 && pr.kind !== 'weapon_ice') pr.dmg *= 1.15;
          if (pr.kind === 'weapon_dart' && pr.pierce <= 0 && pr.bounce > 0) {
            let next = null, nd = 400 * 400;
            const cands = queryNear(pr.x, pr.y, 400);
            for (const c of cands) {
              if (c.dead || c.spawnT > 0 || (!pr.shadow && pr.hit.has(c.id))) continue;
              const dd = dist2(pr.x, pr.y, c.x, c.y);
              if (dd < nd) { nd = dd; next = c; }
            }
            if (next) {
              pr.bounce--;
              pr.pierce = 1;
              pr.life = 0.6;
              if (pr.shadow) {
                pr.crit += 0.1;
                G.damageEnemy(e, pr.dmg * 0.4, { kx: pr.x, ky: pr.y, kb: 20, silent: true, noFloat: true, wid: 'weapon_eclipse' });
              }
              const a = angTo(pr.x, pr.y, next.x, next.y);
              const sp = Math.hypot(pr.vx, pr.vy) || 640;
              pr.vx = Math.cos(a) * sp;
              pr.vy = Math.sin(a) * sp;
              break;
            }
            removed = true;
            break;
          }
          if (pr.pierce <= 0) {
            if (pr.split) {
              const cands = queryNear(pr.x, pr.y, 520);
              let made = 0;
              for (const o of cands) {
                if (made >= pr.split || G.projectiles.length >= 320) break;
                if (o.dead || o.spawnT > 0 || pr.hit.has(o.id)) continue;
                const a2 = angTo(pr.x, pr.y, o.x, o.y);
                G.projectiles.push({
                  kind: 'weapon_laser', x: pr.x, y: pr.y,
                  vx: Math.cos(a2) * 560, vy: Math.sin(a2) * 560,
                  dmg: pr.dmg * (pr.starfall ? 0.45 : 0.6), life: 10,
                  radius: (pr.starfall ? 6 : 5) * G.getGiant(), giant: G.getGiant(),
                  pierce: pr.starfall ? 2 : 1, hit: new Set(pr.hit),
                  color: pr.starfall ? '#fcd34d' : '#6ee7ff', t: 0, homingT: 0, split: 0, wid: pr.wid
                });
                made++;
              }
              if (pr.starfall) {
                G.ringDamage(pr.x, pr.y, pr.boomRadius, pr.boomDmg, { kx: pr.x, ky: pr.y, kb: 70, silent: true, noFloat: true, wid: pr.wid });
                G.effects.push({ type: 'ring', x: pr.x, y: pr.y, color: '#fcd34d', t: 0.3, max: 0.3, r0: 8, r1: pr.boomRadius, width: 5 });
                for (let s = 0; s < Math.floor(10 * fxDensity()); s++) {
                  const sa = rand(0, TAU);
                  addParticle({ type: 'star', x: pr.x, y: pr.y, color: pick(['#fcd34d', '#fff7d6', '#fef3c7']), vx: Math.cos(sa) * rand(80, 260), vy: Math.sin(sa) * rand(80, 260), life: rand(0.25, 0.5), size: rand(2, 4) });
                }
                if (AudioSys.gate('weapon_cryo', 90)) AudioSys.sfx('weapon_cryo');
              }
            }
            removed = true;
            break;
          }
        }
      }
      if (removed) {
        addParticle({ type: 'spark', x: pr.x, y: pr.y, color: pr.color, life: 0.12, size: 3 });
        G.removeProjectile(i);
      }
    }
  }
  let write = 0;
  for (let i = 0; i < G.projectiles.length; i++) {
    const pr = G.projectiles[i];
    if (!pr.gone) G.projectiles[write++] = pr;
  }
  G.projectiles.length = write;
  G.enemyBolts = G.enemyBolts.filter(b => !b.gone);
};

G.explodeBat = function (pr, target) {
  let killedAny = false;
  if (target && !target.dead) {
    G.damageEnemy(target, pr.dmg, { kx: pr.x, ky: pr.y, kb: 70, poison: pr.poison ? pr.dmg * 0.3 : 0, wid: pr.wid });
    if (target.dead) killedAny = true;
  }
  const cands = queryNear(pr.x, pr.y, pr.aoe);
  for (const e of cands) {
    if (e.dead || e.spawnT > 0 || e === target) continue;
    if (dist2(pr.x, pr.y, e.x, e.y) < (e.r + pr.aoe) * (e.r + pr.aoe)) {
      G.damageEnemy(e, pr.dmg * 0.6, { kx: pr.x, ky: pr.y, kb: 60, poison: pr.poison ? pr.dmg * 0.2 : 0, wid: pr.wid });
      if (e.dead) killedAny = true;
    }
  }
  if (pr.nestBat && killedAny && chance(0.04)) {
    G.player.hp = Math.min(G.player.maxHp, G.player.hp + 2);
  }
  G.effects.push({ type: 'ring', x: pr.x, y: pr.y, color: '#f472b6', t: 0.3, max: 0.3, r0: 8, r1: pr.aoe, width: 4 });
  if (pr.heal && !pr.nest) G.player.hp = Math.min(G.player.maxHp, G.player.hp + 1.5);
  if (pr.maxHeal) G.player.hp = Math.min(G.player.maxHp, G.player.hp + 1);
  if (pr.nest) {
    let nests = 0;
    for (const fx of G.effects) if (fx.kind === 'nest') nests++;
    if (nests < 3) {
      G.effects.push({
        type: 'field', kind: 'nest', x: pr.x, y: pr.y,
        r: Math.max(70, pr.aoe * 0.8), t: 3.4, max: 3.4,
        dps: pr.dmg * 0.55, tickT: 0, batDmg: pr.dmg * 0.38, heal: 0, wid: 'weapon_blight'
      });
    }
  }
  addShake(2);
  AudioSys.sfx('weapon_cryo');
};

const SEP_QUERY = [];
G.updateEnemies = function (dt) {
  const p = G.player;
  const viewR = G.viewR || (Math.hypot(window.innerWidth / 2, window.innerHeight / 2) + 160);
  for (const e of G.enemies) {
    if (e.dead) continue;
    e.spawnT -= dt;
    e.hitT = Math.max(0, e.hitT - dt);
    e.freezeT = Math.max(0, (e.freezeT || 0) - dt);
    e.slowT = Math.max(0, (e.slowT || 0) - dt);
    e.stunT = Math.max(0, (e.stunT || 0) - dt);
    if (e.featherT > 0) {
      e.featherT -= dt;
      if (e.featherT <= 0) e.featherStack = 0;
    }
    e.purifyT = Math.max(0, (e.purifyT || 0) - dt);
    e.pullT = Math.max(0, (e.pullT || 0) - dt);
    const d2 = dist2(p.x, p.y, e.x, e.y);
    const nearView = d2 < viewR * viewR;
    if (!e.boss && !e.death && d2 > 2000 * 2000) {
      e.dead = true;
      G.enemyById.delete(e.id);
      const view = G.viewR ? G.viewR - 40 : Math.hypot(window.innerWidth / 2, window.innerHeight / 2) + 120;
      const a = rand(0, TAU);
      const rr = rand(view, view + 240);
      G.spawnEnemy(G.pickType(), { x: p.x + Math.cos(a) * rr, y: p.y + Math.sin(a) * rr, spawnT: 0.4 });
      continue;
    }
    if (e.burnT > 0) {
      e.burnT -= dt;
      e.burnDps = e.burnDps || 1;
      e.burnTickT = (e.burnTickT || 0) - dt;
      if (e.burnTickT <= 0) {
        e.burnTickT = 0.3;
        G.damageEnemy(e, e.burnDps * 0.3, { noCrit: true, silent: true, noFloat: true, wid: e.burnWid });
      }
      if (nearView && G.save.fx !== false && chance(0.05)) addParticle({ type: 'ember', x: e.x + rand(-e.r, e.r), y: e.y + rand(-e.r, e.r), color: e.poisonColor ? '#c084fc' : '#fb923c', vx: rand(-20, 20), vy: rand(-60, -10), life: 0.4, size: 3 });
    }
    if (e.spawnT > 0 || e.stunT > 0) continue;
    if (e.impaledBy) {
      if (e.impaledBy.gone) e.impaledBy = null;
      else continue;
    }
    let dirX = 0, dirY = 0;
    if (e.death || e.boss || nearView) {
      const a = angTo(e.x, e.y, p.x, p.y);
      dirX = Math.cos(a);
      dirY = Math.sin(a);
    } else {
      if (e.aimT <= 0) {
        const a = angTo(e.x, e.y, p.x, p.y);
        e.dirX = Math.cos(a);
        e.dirY = Math.sin(a);
        e.aimT = 0.22;
      } else {
        e.aimT -= dt;
      }
      dirX = e.dirX || 0;
      dirY = e.dirY || 0;
    }
    let vx = 0, vy = 0;

    let bossVx = 0, bossVy = 0;
    if (e.death) {
      e.speed = Math.min(1500, 500 + Math.max(0, G.elapsed - 900) * 7.0);
      vx = dirX * e.speed;
      vy = dirY * e.speed;
    } else if (e.boss) {
      G.updateBoss(e, dt);
      bossVx = e.vx;
      bossVy = e.vy;
    } else {
      if (e.typeDef.ranged) {
        if (d2 > 260 * 260) { vx = dirX * e.speed; vy = dirY * e.speed; }
        else if (d2 < 190 * 190) { vx = -dirX * e.speed; vy = -dirY * e.speed; }
        e.fireT -= dt;
        if (e.pullT > 0) {
          e.fireT = Math.max(e.fireT, 0.3);
        } else if (e.fireT <= 0 && d2 < 560 * 560) {
          e.fireT = e.elite ? 2.84 : 4.5;
          G.pushEnemyBolt({
            x: e.x, y: e.y, vx: dirX * 140, vy: dirY * 140,
            dmg: e.dmg, life: 4, radius: 6, color: '#c084fc', t: 0,
            boss: e.boss, elite: e.elite
          });
        }
      } else {
        const corrSlow = (G.passiveLv.passive_corrode || 0) > 0 ? 0.45 * (1 - G.passiveLv.passive_corrode * 0.05) : 0.45;
        const featherSlow = e.featherT > 0 ? Math.max(0, 1 - e.featherSlow * Math.min(2, e.featherStack || 1)) : 1;
        const speedMul = (e.freezeT > 0 ? 0.22 : 1) * (e.slowT > 0 ? corrSlow : 1) * featherSlow;
        vx = dirX * e.speed * speedMul;
        vy = dirY * e.speed * speedMul;
      }

      if (nearView && !e.typeDef.phase && e.spawnT <= 0 && d2 < 900 * 900) {
        SEP_QUERY.length = 0;
        const near = G.grid ? G.grid.queryFast(e.x, e.y, 30, SEP_QUERY) : SEP_QUERY;
        let pushed = 0;
        for (const o of near) {
          if (pushed >= 4) break;
          if (o === e || o.dead || o.spawnT > 0 || o.death) continue;
          const dd2 = dist2(e.x, e.y, o.x, o.y);
          const min = e.r + o.r + 4;
          if (dd2 < min * min && dd2 > 0.0001) {
            const pa = angTo(o.x, o.y, e.x, e.y);
            vx += Math.cos(pa) * 90;
            vy += Math.sin(pa) * 90;
            pushed++;
          }
        }
      }
      if (e.typeDef.boom && !e.primed && e.pullT <= 0 && d2 < 120 * 120) {
        e.primed = true;
        e.primeT = 0.85;
      }
      if (e.primed) {
        e.primeT -= dt;
        if (e.primeT <= 0 && !e.exploded) {
          e.exploded = true;
          G.killEnemy(e);
          continue;
        }
      }
    }

    e.vx = bossVx || vx;
    e.vy = bossVy || vy;
    e.kbx *= Math.max(0, 1 - dt * 4);
    e.kby *= Math.max(0, 1 - dt * 4);
    e.x += (e.vx + e.kbx) * dt;
    e.y += (e.vy + e.kby) * dt;
    collideObstacles(e, e.r);

    if (!e.boss && !e.death && e.spawnT <= 0) {
      e.hazardCd = Math.max(0, (e.hazardCd || 0) - dt);
      if (e.hazardCd <= 0 && ((e.id || 0) % 4) === ((G.frameCount || 0) % 4) && G.obstacleGrid) {
        OBSTACLE_QUERY.length = 0;
        G.obstacleGrid.query(e.x, e.y, 40, OBSTACLE_QUERY);
        for (const ob of OBSTACLE_QUERY) {
          if (!ob.hazard) continue;
          let inHazard = false;
          if (ob.w && ob.h) {
            inHazard = Math.abs(e.x - ob.x) < ob.w / 2 && Math.abs(e.y - ob.y) < ob.h / 2;
          } else {
            inHazard = dist2(e.x, e.y, ob.x, ob.y) < (ob.r + e.r) * (ob.r + e.r);
          }
          if (inHazard) {
            G.damageEnemy(e, ob.dps || 6, { silent: true, noFloat: true, noCrit: true, wid: 'hazard' });
            e.hazardCd = 0.5;
            break;
          }
        }
      }
    }

    if (e.spawnT <= 0 && e.pullT <= 0 && d2 < (e.r + p.r + 4) * (e.r + p.r + 4) && (e.death || p.invuln <= 0) && !e.impaledBy) {
      G.damagePlayer(e.dmg, { boss: e.boss, elite: e.elite, hitCd: 0.4, death: e.death });
    }
  }
  let write = 0;
  for (const e of G.enemies) {
    if (!e.dead) G.enemies[write++] = e;
    else G.enemyById.delete(e.id);
  }
  G.enemies.length = write;
};

G.updateBoss = function (e, dt) {
  const p = G.player;
  const b = e.beh || (e.beh = { windup: 0, chargeT: 0, actT: 3.5, dir: 0 });
  const d = dist(p.x, p.y, e.x, e.y);
  const kind = e.bossKind || 'boss_queen';
  e.invulnT = Math.max(0, (e.invulnT || 0) - dt);
  e.shieldT = Math.max(0, (e.shieldT || 0) - dt);
  if (kind === 'boss_forge' && e.hp / e.maxHp < 0.5) {
    e.speed = (BOSS_DEFS.boss_forge.speed || 62) * G.levelMods().speed * 1.3;
  }
  if (kind === 'boss_nesteye' && b.summonT > 0) {
    if (b.summonIds && b.summonIds.every(id => !G.enemies.some(x => x.id === id && !x.dead))) {
      b.summonT = 0;
      e.invulnT = 0;
      toast('腐蚀母巢之眼的护盾破碎了', '现在可以攻击');
      return;
    }
    b.summonT -= dt;
    e.vx = e.vy = 0;
    if (b.summonT <= 0) {
      e.invulnT = 0;
      toast('腐蚀母巢之眼的护盾破碎了', '现在可以攻击');
    }
    return;
  }
  if (e.laser) {
    e.laser.life -= dt;
    if (e.laser.life <= 0) {
      e.laser = null;
    } else {
      e.laser.a += e.laser.rot * dt;
      e.laser.tickT = (e.laser.tickT || 0) - dt;
      if (e.laser.tickT <= 0) {
        e.laser.tickT = 0.22;
        const dx = p.x - e.x, dy = p.y - e.y;
        const along = dx * Math.cos(e.laser.a) + dy * Math.sin(e.laser.a);
        if (along >= 0 && along <= e.laser.len) {
          const perp = Math.abs(-dx * Math.sin(e.laser.a) + dy * Math.cos(e.laser.a));
          if (perp < e.laser.width + p.r) G.damagePlayer(e.laser.dmg, { boss: true });
        }
      }
      e.vx = e.vy = 0;
      return;
    }
  }
  if (kind === 'boss_glacier' && b.breathT > 0) {
    b.breathT -= dt;
    e.vx = e.vy = 0;
    const dx = p.x - e.x, dy = p.y - e.y;
    const distTo = Math.sqrt(dx * dx + dy * dy);
    const along = dx * Math.cos(b.breathA) + dy * Math.sin(b.breathA);
    const perp = Math.abs(-dx * Math.sin(b.breathA) + dy * Math.cos(b.breathA));
    if (distTo < 420 && along > 0 && perp < 95) {
      G.damagePlayer(e.dmg * 0.7, { boss: true });
      p.dashCd = Math.max(p.dashCd || 0, 1.4);
    }
    if (b.breathT <= 0) b.actT = 2.0;
    return;
  }
  if (b.windup > 0) {
    b.windup -= dt;
    const a = angTo(e.x, e.y, p.x, p.y);
    e.vx = Math.cos(a) * e.speed * 0.8;
    e.vy = Math.sin(a) * e.speed * 0.8;
    if (b.windup <= 0) {
      b.chargeT = 0.6;
      b.dir = angTo(e.x, e.y, p.x, p.y);
      AudioSys.sfx('shock');
    }
  } else if (b.chargeT > 0) {
    b.chargeT -= dt;
    e.vx = Math.cos(b.dir) * 500;
    e.vy = Math.sin(b.dir) * 500;
    if (b.chargeT <= 0) {
      if (b.slam) {
        b.slam = false;
        G.bossSlam(e, b);
        b.actT = 3.6;
      } else {
        b.actT = 2.8;
      }
    }
    return;
  } else {
    const a = angTo(e.x, e.y, p.x, p.y);
    e.vx = Math.cos(a) * e.speed * (d > 520 ? 1.8 : 1.2);
    e.vy = Math.sin(a) * e.speed * (d > 520 ? 1.8 : 1.2);
    b.actT -= dt;
    if (b.actT <= 0) {
      const kind = e.bossKind || 'boss_queen';
      if (kind !== 'boss_queen') {
        G.runBossAction(e, b, d);
        return;
      }
      const roll = Math.random();
      const summonType = kind === 'boss_forge' ? 'enemy_ram' : kind === 'boss_glacier' ? 'enemy_phantom' : kind === 'boss_nesteye' ? 'enemy_gel' : kind === 'boss_archon' ? 'enemy_bastion' : 'enemy_swarm';
      if (roll < 0.38) {
        b.windup = 0.4;
        b.actT = 1.5;
      } else if (roll < 0.68) {
        const summonCount = kind === 'boss_forge' ? 5 : kind === 'boss_nesteye' ? 7 : kind === 'boss_archon' ? 3 : 6;
        for (let i = 0; i < summonCount; i++) {
          G.spawnEnemy(summonType, { x: e.x + Math.cos(i * 1.7) * 45, y: e.y + Math.sin(i * 1.7) * 45, spawnT: 0.35 });
        }
        b.actT = 3.6;
        toast(`${e.typeDef.name}召唤杂兵`, '');
      } else {
        const shockR = kind === 'boss_archon' ? 430 : 340;
        const shockColor = kind === 'boss_forge' ? '#fb923c' : kind === 'boss_glacier' ? '#a5f3fc' : kind === 'boss_nesteye' ? '#a78bfa' : kind === 'boss_archon' ? '#fde68a' : '#ff4d6d';
        G.effects.push({ type: 'ring', x: e.x, y: e.y, color: shockColor, t: 0.5, max: 0.5, r0: 20, r1: shockR, width: 7 });
        if (d < shockR) G.damagePlayer(e.dmg * 1.5, { boss: true });
        for (const o of G.enemies) {
          if (o !== e && !o.dead && !o.death && o.spawnT <= 0 && dist2(e.x, e.y, o.x, o.y) < shockR * shockR) {
            const pa = angTo(e.x, e.y, o.x, o.y);
            o.kbx += Math.cos(pa) * 260;
            o.kby += Math.sin(pa) * 260;
          }
        }
        addShake(10);
        AudioSys.sfx('shock');
        if (kind === 'boss_forge' || kind === 'boss_glacier') {
          const col = kind === 'boss_forge' ? '#fb923c' : '#a5f3fc';
          const n = kind === 'boss_forge' ? 4 : 3;
          for (let i = 0; i < n; i++) {
            const pa = angTo(e.x, e.y, p.x, p.y) + (i - (n - 1) / 2) * 0.3;
            G.pushEnemyBolt({
              x: e.x, y: e.y,
              vx: Math.cos(pa) * (kind === 'boss_forge' ? 280 : 240),
              vy: Math.sin(pa) * (kind === 'boss_forge' ? 280 : 240),
              dmg: e.dmg * 0.8, life: 4, radius: 7, color: col, t: 0,
              boss: true, elite: false
            });
          }
        }
        if (kind === 'boss_nesteye' || kind === 'boss_archon') {
          const n = kind === 'boss_archon' ? 6 : 4;
          for (let i = 0; i < n; i++) {
            G.spawnEnemy('enemy_swarm', { x: e.x + Math.cos(i * 2) * 50, y: e.y + Math.sin(i * 2) * 50, spawnT: 0.3 });
          }
        }
        if (kind === 'boss_forge') {
          for (let i = 0; i < 2; i++) {
            const pa = rand(0, TAU);
            G.effects.push({
              type: 'field', kind: 'lava',
              x: e.x + Math.cos(pa) * 130, y: e.y + Math.sin(pa) * 130,
              r: 95, dps: 13, burn: 5, t: 3.5, max: 3.5, tickT: 0.35
            });
          }
        } else if (kind === 'boss_glacier') {
          G.effects.push({ type: 'field', kind: 'cold', x: e.x, y: e.y, r: 160, dps: 0, t: 4, max: 4, tickT: 0.3 });
        } else if (kind === 'boss_nesteye') {
          for (let i = 0; i < 2; i++) {
            const pa = rand(0, TAU);
            G.effects.push({
              type: 'field', kind: 'curse',
              x: e.x + Math.cos(pa) * 140, y: e.y + Math.sin(pa) * 140,
              r: 110, dps: 9, poison: 6, t: 4, max: 4, tickT: 0.35
            });
          }
        } else if (kind === 'boss_archon') {
          for (let i = 0; i < 2; i++) {
            G.spawnEnemy('enemy_bastion', { x: e.x + Math.cos(i * 3.1) * 60, y: e.y + Math.sin(i * 3.1) * 60, spawnT: 0.35 });
          }
        }
        b.actT = 4.0;
      }
    }
  }
};

G.bossSlam = function (e, b) {
  const p = G.player;
  const kind = e.bossKind || 'boss_forge';
  const color = kind === 'boss_forge' ? '#fb923c' : '#ff4d6d';
  const r = 360;
  G.effects.push({ type: 'ring', x: e.x, y: e.y, color, t: 0.5, max: 0.5, r0: 18, r1: r, width: 8 });
  if (dist(p.x, p.y, e.x, e.y) < r + p.r) G.damagePlayer(e.dmg * 1.35, { boss: true });
  for (const o of G.enemies) {
    if (o !== e && !o.dead && !o.death && o.spawnT <= 0 && dist2(e.x, e.y, o.x, o.y) < r * r) {
      const pa = angTo(e.x, e.y, o.x, o.y);
      o.kbx += Math.cos(pa) * 320;
      o.kby += Math.sin(pa) * 320;
    }
  }
  const n = kind === 'boss_forge' ? 8 : 6;
  for (let i = 0; i < n; i++) {
    const pa = i * TAU / n;
    G.pushEnemyBolt({
      x: e.x, y: e.y,
      vx: Math.cos(pa) * 250, vy: Math.sin(pa) * 250,
      dmg: e.dmg * 0.55, life: 3.5, radius: 7, color, t: 0,
      boss: true, elite: false
    });
  }
  if (kind === 'boss_forge') {
    for (let i = 0; i < 3; i++) {
      const pa = rand(0, TAU);
      G.effects.push({
        type: 'field', kind: 'lava',
        x: e.x + Math.cos(pa) * 150, y: e.y + Math.sin(pa) * 150,
        r: 88, dps: 12, burn: 5, t: 3.2, max: 3.2, tickT: 0.35
      });
    }
  }
  addShake(12);
  AudioSys.sfx('shock');
};

G.runBossAction = function (e, b, d) {
  const kind = e.bossKind || 'boss_queen';
  const p = G.player;
  const a = angTo(e.x, e.y, p.x, p.y);
  const def = BOSS_DEFS[kind] || BOSS_DEFS.boss_queen;
  const roll = Math.random();
  if (kind === 'boss_forge') {
    const enraged = e.hp / e.maxHp < (def.enrage || 0.5);
    if (roll < 0.32) {
      b.windup = 0.5;
      b.slam = true;
      b.dir = a;
      b.actT = 2.0;
      AudioSys.sfx('shock');
    } else if (roll < 0.58) {
      const n = enraged ? 3 : 2;
      for (let i = 0; i < n; i++) {
        const pa = a + (i - (n - 1) / 2) * 0.24;
        G.pushEnemyBolt({
          x: e.x, y: e.y,
          vx: Math.cos(pa) * 235, vy: Math.sin(pa) * 235,
          dmg: e.dmg * 0.7, life: 2.6, radius: 10, color: '#fb923c', t: 0, fireball: 1,
          boss: true, elite: false
        });
      }
      b.actT = enraged ? 3.1 : 4.2;
    } else if (roll < 0.82) {
      const n = enraged ? 6 : 4;
      for (let i = 0; i < n; i++) {
        G.spawnEnemy(i % 2 ? 'spark' : 'boss_forge', { x: e.x + Math.cos(i * 1.7) * 55, y: e.y + Math.sin(i * 1.7) * 55, spawnT: 0.35 });
      }
      b.actT = enraged ? 3.8 : 5.0;
      toast(e.typeDef.name + ' 召唤了熔岩仆从机', '');
    } else {
      G.bossSlam(e, b);
      b.actT = enraged ? 3.8 : 5.4;
    }
  } else if (kind === 'boss_glacier') {
    if (roll < 0.4) {
      b.breathT = 1.0;
      b.breathA = a;
      b.actT = 2.2;
      AudioSys.sfx('shock');
    } else if (roll < 0.7) {
      const n = 3;
      for (let i = 0; i < n; i++) {
        const pa = rand(0, TAU);
        G.effects.push({
          type: 'warn', kind: 'iceshard',
          x: p.x + Math.cos(pa) * 120, y: p.y + Math.sin(pa) * 120,
          radius: 74, dmg: 18, freeze: 1.2, t: 0.65, max: 0.65
        });
      }
      b.actT = 4.4;
    } else if (roll < 0.86) {
      e.shieldT = 5;
      e.shieldA = a;
      b.actT = 5.4;
      toast('冰霜泰坦舰升起冰墙', '绕到侧面攻击');
    } else {
      const n = 5;
      for (let i = 0; i < n; i++) {
        G.spawnEnemy(i % 2 ? 'enemy_crystal' : 'enemy_bone', { x: e.x + Math.cos(i * 1.7) * 55, y: e.y + Math.sin(i * 1.7) * 55, spawnT: 0.35 });
      }
      b.actT = 5.2;
      toast('冰霜泰坦舰放出冰裔', '');
    }
  } else if (kind === 'boss_nesteye') {
    if (roll < 0.45) {
      e.laser = { a, rot: 1.5, len: 640, width: 22, dmg: e.dmg * 0.8, tickT: 0, life: 3.2, color: '#a78bfa', kind: 'gaze' };
      b.actT = 5.0;
      toast('腐蚀母巢之眼开始凝视', '躲开紫色激光');
    } else if (roll < 0.72) {
      for (let i = 0; i < 2; i++) {
        const pa = rand(0, TAU);
        G.effects.push({
          type: 'field', kind: 'curse',
          x: p.x + Math.cos(pa) * 110, y: p.y + Math.sin(pa) * 110,
          r: 105, dps: 9, poison: 6, t: 4, max: 4, tickT: 0.35
        });
      }
      for (let i = 0; i < 4; i++) G.spawnEnemy('enemy_mutant', { x: e.x + Math.cos(i * 1.7) * 55, y: e.y + Math.sin(i * 1.7) * 55, spawnT: 0.35 });
      b.actT = 4.6;
    } else if (roll < 0.9) {
      e.invulnT = 4;
      b.summonT = 4;
      b.summonIds = [];
      for (let i = 0; i < 7; i++) {
        const m = G.spawnEnemy(i % 2 ? 'enemy_mutant' : 'enemy_horror', { x: e.x + Math.cos(i * 1.9) * 60, y: e.y + Math.sin(i * 1.9) * 60, spawnT: 0.35 });
        if (m) b.summonIds.push(m.id);
      }
      b.actT = 6.0;
      toast('腐蚀母巢之眼进入腐化护盾', '清掉腐化杂兵');
    } else {
      G.effects.push({ type: 'ring', x: e.x, y: e.y, color: '#a78bfa', t: 0.5, max: 0.5, r0: 20, r1: 360, width: 9 });
      if (d < 360) G.damagePlayer(e.dmg * 1.1, { boss: true });
      b.actT = 4.8;
    }
  } else if (kind === 'boss_archon') {
    const frac = e.hp / e.maxHp;
    if (frac > 0.66) {
      G.enemyBeams.push({ x: e.x, y: e.y, a, len: 720, width: 26, dmg: e.dmg * 0.7, tickT: 0, life: 0.72, color: '#fde68a', kind: 'slash' });
      G.enemyBeams.push({ x: e.x, y: e.y, a: a + Math.PI / 2, len: 720, width: 26, dmg: e.dmg * 0.7, tickT: 0, life: 0.72, color: '#fde68a', kind: 'slash' });
      b.actT = 4.4;
      toast('远古审判舰挥出交叉光束', '');
    } else if (frac > 0.33) {
      const dirs = [0, Math.PI / 2, Math.PI, Math.PI * 1.5];
      for (const da of dirs) {
        G.enemyBeams.push({ x: e.x, y: e.y, a: da, len: 980, width: 34, dmg: e.dmg * 0.6, tickT: 0, life: 1.05, color: '#fff7d6', kind: 'judge' });
      }
      const types = ['enemy_swarm', 'enemy_spark', 'enemy_crystal', 'enemy_mutant'];
      for (const ty of types) {
        for (let i = 0; i < 2; i++) G.spawnEnemy(ty, { x: e.x + Math.cos(i * 3.1 + types.indexOf(ty)) * 70, y: e.y + Math.sin(i * 3.1 + types.indexOf(ty)) * 70, spawnT: 0.35 });
      }
      b.actT = 5.4;
      toast('远古审判舰降下全屏光束', '并召唤了前四星域的仆从机');
    } else {
      e.laser = { a, rot: 3.2, len: 900, width: 30, dmg: e.dmg, tickT: 0, life: 3.6, color: '#fff7d6', kind: 'crown' };
      b.actT = 4.2;
      toast('远古审判舰进入最终阶段', '旋转十字光束');
    }
  }
  b.actT = Math.max(1.1, (b.actT || 3) * 0.68);
};

G.updatePickups = function (dt) {
  const p = G.player;
  const magnetR = G.getMagnet();
  for (let i = G.pickups.length - 1; i >= 0; i--) {
    const g = G.pickups[i];
    g.t += dt;
    const d = dist(p.x, p.y, g.x, g.y);
    if (g.kind === 'loot') {
      g.life = (g.life || 40) - dt;
      if (g.life <= 0) { G.pickups.splice(i, 1); continue; }
      if (d < p.r + g.r + 6) { G.applyLoot(g.lootType); G.pickups.splice(i, 1); continue; }
      continue;
    }
    if (g.kind === 'chest') {
      if (d < p.r + g.r + 8) {
        if (G.stats) G.stats.chests++;
        G.player.hp = Math.min(G.player.maxHp, G.player.hp + 40);
        const coin = 4 * (1 + (0.08 + G.save.meta.meta_luck * 0.05)) * G.levelMods().gold * COIN_MULT;
        G.coins += coin;
        G.runCoins += coin;
        if (G.level >= MAX_LEVEL || (window.DEV && window.DEV.lockLevel)) {
          AudioSys.sfx('coin');
          toast('未知货舱', G.level >= MAX_LEVEL ? '满级：船体与星币' : '等级锁定：船体与星币');
        } else {
          const chestXp = Math.round(120 + G.level * 12);
          G.gainXp(chestXp);
          AudioSys.sfx('level');
          if (window.DEV && window.DEV.skipUpgrades) {
            G.levelsPending = 0;
            toast('未知货舱', `能量 +${chestXp}：船体与星币`);
          } else {
            toast('未知货舱', `能量 +${chestXp}：船体与星币`);
          }
        }
        G.pickups.splice(i, 1);
        continue;
      }
      continue;
    }
    if (!g.absorb && d < magnetR + g.r) {
      g.absorb = true;
    }
    if (g.absorb) {
      const a = angTo(g.x, g.y, p.x, p.y);
      const s = Math.max(320, d * 7);
      g.x += Math.cos(a) * s * dt;
      g.y += Math.sin(a) * s * dt;
      if (d < p.r + 10) {
        if (G.stats) G.stats.gems++;
        G.gainXp(g.xp);
        addParticle({ type: 'spark', x: p.x, y: p.y, color: '#7ef0ff', vx: rand(-30, 30), vy: rand(-30, 30), life: 0.2, size: 2.5 });
        if (AudioSys.gate('pickup', 90)) AudioSys.sfx('pickup');
        G.pickups.splice(i, 1);
      }
    }
  }
};

G.updateEffects = function (dt) {
  const p = G.player;
  for (let i = G.effects.length - 1; i >= 0; i--) {
    const ef = G.effects[i];
    ef.t -= dt;
    if (ef.type === 'field') {
      if (ef.follow) {
        ef.x = p.x;
        ef.y = p.y;
        ef.t = ef.max;
      }
      if (ef.kind === 'stormField') continue;
      ef.tickT -= dt;
      if (ef.kind === 'nest') {
        if (ef.tickT <= 0) {
          ef.tickT = 0.8;
          G.ringDamage(ef.x, ef.y, ef.r, ef.dps, { kx: ef.x, ky: ef.y, kb: 30, silent: true, noFloat: true, wid: ef.wid });
          if (G.projectiles.length < 320) {
            for (let s = 0; s < 2; s++) {
              const tgt = G.nearestEnemy(ef.x, ef.y, 520);
              const a = tgt ? angTo(ef.x, ef.y, tgt.x, tgt.y) : rand(0, TAU);
              G.projectiles.push({
                kind: 'weapon_swarm', x: ef.x, y: ef.y,
                vx: Math.cos(a) * 300, vy: Math.sin(a) * 300,
                dmg: ef.batDmg || 10, life: 3, radius: 7 * G.getGiant(), giant: G.getGiant(),
                pierce: 1, hit: new Set(), color: '#fb7185', t: 0,
                aoe: 46 * G.getGiant(), heal: 0, poison: 0, maxHeal: 0, nest: 0, nestBat: 1, wid: ef.wid || 'weapon_blight'
              });
            }
          }
        }
        if (ef.t <= 0) G.effects.splice(i, 1);
        continue;
      }
      if (ef.kind === 'weapon_tox' && ef.creep) {
        ef.creepT = (ef.creepT || 0) - dt;
        if (ef.creepT <= 0) {
          ef.creepT = 0.4;
          const tgt = G.nearestEnemy(ef.x, ef.y, 520);
          if (tgt) {
            const ca = angTo(ef.x, ef.y, tgt.x, tgt.y);
            ef.cx = Math.cos(ca);
            ef.cy = Math.sin(ca);
          }
        }
        if (ef.cx !== undefined) {
          ef.x += ef.cx * 55 * dt;
          ef.y += ef.cy * 55 * dt;
        }
      }
      if (ef.kind === 'cold' || ef.kind === 'weapon_tox' || ef.kind === 'weapon_zero' || ef.kind === 'static' || ef.pull) {
        const near = queryNear(ef.x, ef.y, ef.r + 20);
        for (const e of near) {
          if (e.dead || e.spawnT > 0 || e.elite || e.boss || e.death) continue;
          const d2 = dist2(ef.x, ef.y, e.x, e.y);
          if (d2 < ef.r * ef.r && d2 > 4) {
            if (ef.kind === 'cold' || ef.kind === 'weapon_tox' || ef.kind === 'weapon_zero' || ef.kind === 'static') {
              e.slowT = Math.max(e.slowT || 0, 0.35);
            }
            if (ef.pull) {
              e.pullT = Math.max(e.pullT || 0, 0.12);
              const d = Math.sqrt(d2);
              const a = angTo(e.x, e.y, ef.x, ef.y);
              const grow = ef.kind === 'weapon_singularity' ? (2.6 - 1.6 * Math.max(0, ef.t / ef.max)) : 1;
              const force = ef.pull * grow * (1 - d / ef.r);
              e.kbx += Math.cos(a) * force * dt * 5.2;
              e.kby += Math.sin(a) * force * dt * 5.2;
            }
          }
        }
      }
      if (ef.tickT <= 0 && ef.dps > 0) {
        if (ef.kind === 'weapon_tox') {
          ef.tickT = 0.35;
          G.ringDamage(ef.x, ef.y, ef.r, ef.dps, { kx: ef.x, ky: ef.y, kb: 0, silent: true, noFloat: true, poison: ef.poison, wid: ef.wid });
        } else {
          ef.tickT = 0.22;
          G.ringDamage(ef.x, ef.y, ef.r, ef.dps, { kx: ef.x, ky: ef.y, kb: 0, silent: true, noFloat: true, poison: ef.poison || 0, burn: ef.burn || 0, freeze: ef.freeze || 0, wid: ef.wid });
          if (ef.kind === 'curse') {
            const pd2 = dist2(ef.x, ef.y, p.x, p.y);
            if (pd2 < ef.r * ef.r) G.damagePlayer(ef.dps, { hitCd: 0.45 });
          }
        }
        if (fxDensity() > 0.4 && G.particles.length < (window.DEV && window.DEV.lowQuality ? 220 : 500)) {
          if (ef.kind === 'weapon_supernova') {
            const fa = rand(0, TAU), fr = rand(0, ef.r);
            addParticle({ type: 'ember', x: ef.x + Math.cos(fa) * fr, y: ef.y + Math.sin(fa) * fr, color: pick(['#fbbf24', '#fb923c']), vx: Math.cos(fa) * rand(20, 80), vy: Math.sin(fa) * rand(20, 80) - 30, life: rand(0.25, 0.45), size: rand(1.5, 3.5) });
          } else if (ef.kind === 'weapon_zero') {
            const fa = rand(0, TAU), fr = rand(0, ef.r);
            addParticle({ type: 'star', x: ef.x + Math.cos(fa) * fr, y: ef.y + Math.sin(fa) * fr, color: '#bff6ff', vx: Math.cos(fa) * rand(20, 70), vy: Math.sin(fa) * rand(20, 70), life: rand(0.3, 0.5), size: rand(1.5, 3), rot: rand(0, TAU), vr: rand(-3, 3) });
          } else {
            addParticle({ type: 'ring', x: ef.x, y: ef.y, color: '#c084fc', life: 0.22, r0: ef.r * 0.3, r1: ef.r, width: 2, silent: true });
          }
        }
      }
      if (ef.t <= 0) {
        if (ef.kind === 'weapon_singularity') {
          const boomR = ef.collapseR || ef.r * 1.4;
          G.ringDamage(ef.x, ef.y, boomR, ef.collapseDmg || ef.dps * 3, { kx: ef.x, ky: ef.y, kb: 280, noFloat: true, wid: ef.wid });
          G.effects.push({ type: 'ring', x: ef.x, y: ef.y, color: '#e879f9', t: 0.42, max: 0.42, r0: 10, r1: boomR, width: 5 });
          for (let s = 0; s < 10; s++) {
            const a = rand(0, TAU);
            addParticle({ type: 'star', x: ef.x, y: ef.y, color: pick(['#e879f9', '#c084fc', '#ffffff']), vx: Math.cos(a) * rand(70, 300), vy: Math.sin(a) * rand(70, 300), life: rand(0.25, 0.6), size: rand(2, 4) });
          }
          if (AudioSys.gate('weapon_cryo', 90)) AudioSys.sfx('weapon_cryo');
        }
        if (ef.kind === 'weapon_tox') G.mistFields = Math.max(0, G.mistFields - 1);
        G.effects.splice(i, 1);
      }
      continue;
    }
    if (ef.type === 'warn') {
      if (ef.t <= 0) {
        G.effects.splice(i, 1);
        if (ef.kind === 'crystal') {
          G.ringDamage(ef.x, ef.y, ef.radius, ef.dmg, { freeze: ef.freeze, kx: ef.x, ky: ef.y, kb: 80, silent: true, noFloat: true, wid: ef.wid });
          G.effects.push({ type: 'ring', x: ef.x, y: ef.y, color: '#bff6ff', t: 0.35, max: 0.35, r0: 8, r1: ef.radius, width: 5 });
          for (let s = 0; s < Math.floor(10 * fxDensity()); s++) {
            const a = rand(0, TAU);
            addParticle({ type: 'star', x: ef.x, y: ef.y, color: pick(['#bff6ff', '#e0faff', '#ffffff']), vx: Math.cos(a) * rand(80, 280), vy: Math.sin(a) * rand(80, 280), life: rand(0.3, 0.6), size: rand(2, 5) });
          }
          if (AudioSys.gate('weapon_cryo', 90)) AudioSys.sfx('weapon_cryo');
        } else if (ef.kind === 'iceshard') {
          G.ringDamage(ef.x, ef.y, ef.radius, ef.dmg, { freeze: ef.freeze, kx: ef.x, ky: ef.y, kb: 60, silent: true, noFloat: true });
          G.effects.push({ type: 'ring', x: ef.x, y: ef.y, color: '#bae6fd', t: 0.3, max: 0.3, r0: 6, r1: ef.radius, width: 4 });
          for (let s = 0; s < Math.floor(8 * fxDensity()); s++) {
            const a = rand(0, TAU);
            addParticle({ type: 'ice', x: ef.x, y: ef.y, color: pick(['#e0faff', '#bae6fd', '#ffffff']), vx: Math.cos(a) * rand(60, 240), vy: Math.sin(a) * rand(60, 240), life: rand(0.25, 0.55), size: rand(2, 5) });
          }
          if (AudioSys.gate('weapon_cryo', 90)) AudioSys.sfx('weapon_cryo');
        } else {
          G.effects.push({ type: 'meteor', x: ef.x, y: ef.y, t: 0.42, max: 0.42, dmg: ef.dmg, radius: ef.radius, color: '#fcd34d' });
        }
      }
      continue;
    }
    if (ef.type === 'meteor') {
      if (ef.t <= 0) {
        G.effects.splice(i, 1);
        G.explodeAt(ef.x, ef.y, ef.radius, ef.dmg, { env: true });
        const pd = dist(G.player.x, G.player.y, ef.x, ef.y);
        if (pd < ef.radius + G.player.r) G.damagePlayer(ef.dmg, { hitCd: 0.5, ignoreCap: true });
        if (G.effects.length < 160) {
          G.effects.push({ type: 'meteorRock', x: ef.x, y: ef.y, r: 26 + Math.random() * 10, t: 12, max: 12, rseed: ef.x + ef.y * 1.7 });
        }
        // 打击感：越近震得越强
        G.cam.shake = Math.max(G.cam.shake || 0, pd < ef.radius + G.player.r ? 18 : 11);
        G.flash = Math.max(G.flash, 0.07);
        G.flashColor = '#fcd34d';
      }
      continue;
    }
    if (ef.t <= 0) G.effects.splice(i, 1);
  }
};

G.updateSpawning = function (dt) {
  if (typeof updateBalanceTick === 'function') updateBalanceTick();
  if (G.elapsed < 900) {
    if (!G.boss) G.bossT -= dt;
    G.spawnWait -= dt;
    if (G.spawnWait <= 0) {
      const plan = typeof BAL !== 'undefined' && typeof BAL.getPlan === 'function' ? BAL.getPlan() : null;
      G.spawnWait = plan ? plan.interval : phaseLerp(G.elapsed, SPAWN_WAIT_CUTS);
      const batch = plan ? plan.batch : Math.max(1, Math.round(phaseLerp(G.elapsed, SPAWN_BATCH_CUTS)));
      const cap = plan ? plan.cap : Math.min(2500, Math.round(phaseLerp(G.elapsed, SPAWN_CAP_CUTS)));
      for (let i = 0; i < batch; i++) {
        if (G.enemies.length >= cap) break;
        G.spawnEnemy(G.pickType());
      }
    }
    if (!G.boss && G.bossIndex < BOSS_TIMES.length && G.elapsed >= BOSS_TIMES[G.bossIndex]) {
      G.bossT = 240;
      const lv = LEVELS.find(l => l.id === G.levelId);
      G.spawnBoss(lv ? lv.boss : 'boss_queen');
      G.bossIndex++;
    } else if (!G.boss && G.bossT <= 0) {
      G.bossT = 240;
      const lv = LEVELS.find(l => l.id === G.levelId);
      G.spawnBoss(lv ? lv.boss : 'boss_queen');
    }
  }
  if (G.elapsed >= G.deathNext) {
    if (G.mode === 'campaign') {
      const lv = LEVELS.find(l => l.id === G.levelId);
      if (lv && !(G.save.cleared || []).includes(lv.id)) {
        G.save.cleared.push(lv.id);
        const idx = LEVELS.indexOf(lv);
        const reward = (300 + idx * 200) * COIN_MULT;
        G.save.coins += reward;
        persistSave();
        toast(`完成 ${lv.name}`, `满 15 分钟 · 解锁下一关 · 星币 +${reward}`);
      }
    }
    G.deathNext += 600;
    G.spawnDeath();
  }
  if (G.elapsed >= G.milestone) {
    G.milestone += 300;
    toast(`第 ${Math.floor(G.elapsed / 60)} 分钟`, '深空更加凶险了');
  }
  // 陨石雨事件：第 5 / 10 / 14 分钟各一波
  if (G.meteorNext !== null && G.elapsed >= G.meteorNext) {
    const w = G.meteorNext;
    G.meteorNext = METEOR_TIMES.find(t => t > G.elapsed) || null;
    G.meteorRain = { t: 30, next: 0.8, dmg: w === 300 ? 100 : w === 600 ? 200 : 300 };
    toast('陨石雨来袭', '注意落点，走位躲避');
    AudioSys.sfx('evolve');
  }
  if (G.meteorRain) {
    G.meteorRain.t -= dt;
    if (G.meteorRain.t <= 0) {
      G.meteorRain = null;
    } else {
      G.meteorRain.next -= dt;
      if (G.meteorRain.next <= 0) {
        G.meteorRain.next = 0.95;
        const n = 3 + (Math.random() > 0.5 ? 1 : 0);
        for (let i = 0; i < n && G.effects.length < 140; i++) {
          const a = rand(0, TAU);
          const rr = rand(150, 480);
          G.effects.push({
            type: 'warn', kind: 'meteor',
            x: G.player.x + Math.cos(a) * rr, y: G.player.y + Math.sin(a) * rr,
            r: 60, t: 1.0, max: 1.0, dmg: G.meteorRain.dmg, radius: 60, wid: 'event_meteor'
          });
        }
      }
    }
  }
};

G.pickType = function () {
  const pool = MONSTER_POOLS[G.levelTheme] || MONSTER_POOLS.night;
  const unlocked = Math.min(pool.length, 1 + Math.floor(G.elapsed / 60));
  const avail = pool.slice(0, unlocked);
  return avail[Math.floor(Math.random() * avail.length)];
};

G.spawnEnemy = function (typeId, opts) {
  opts = opts || {};
  const t = ENEMY_TYPES[typeId];
  if (!t) return null;
  const p = G.player;
  let x = opts.x, y = opts.y;
  if (x === undefined) {
    const view = G.viewR ? G.viewR - 40 : Math.hypot(window.innerWidth / 2, window.innerHeight / 2) + 120;
    const a = rand(0, TAU);
    x = p.x + Math.cos(a) * rand(view, view + 240);
    y = p.y + Math.sin(a) * rand(view, view + 240);
  }
  const ddaHp = typeof BAL !== 'undefined' ? (BAL.muls.hp || 1) : 1;
  const ppiHp = typeof getPpiHpScale === 'function' ? getPpiHpScale() : 1;
  const hpMul = (opts.hpMul || 1) * phaseLerp(G.elapsed, HP_CUTS) * G.levelMods().hp * ddaHp * ppiHp;
  const hp = t.hp * hpMul;
  const enemySpeed = t.speed * (opts.speedMul || 1) * phaseLerp(G.elapsed, SPD_CUTS) * G.levelMods().speed;
  const maxEnemySpeed = G.getMoveSpeed() * 0.85;
  let timeMul = 1 + G.elapsed * 0.006;
  if (G.elapsed >= 150 && G.elapsed <= 330) timeMul *= 0.65;
  // All stages share the same minion XP curve as stage 1; stage mods never affect XP.
  const xpMul = timeMul;
  const xp = Math.max(1, Math.round(t.xp * xpMul));
  const e = {
    id: G.idSeq++, typeId, typeDef: t,
    theme: G.levelTheme,
    x, y, r: t.radius * (opts.rMul || 1),
    hp, maxHp: hp, speed: Math.min(enemySpeed, maxEnemySpeed),
    dmg: t.dmg * 1.05 * phaseLerp(G.elapsed, DMG_CUTS), xp, color: t.color,
    spawnT: opts.spawnT !== undefined ? opts.spawnT : 0.65,
    spawnMax: opts.spawnT !== undefined ? opts.spawnT : 0.65,
    hitT: 0, dead: false, freezeT: 0, slowT: 0, stunT: 0, burnT: 0, burnDps: 0,
    kbx: 0, kby: 0, vx: 0, vy: 0, dirX: 0, dirY: 0, aimT: 0, pullT: 0, fireT: rand(0.5, 1.2), primed: false, primeT: 0, exploded: false,
    elite: false, boss: false, noSplit: opts.noSplit || false, impaledBy: null
  };
  if (G.elapsed >= 240 && chance(phaseLerp(G.elapsed, ELITE_CUTS) + (G.passiveLv.passive_scanner || 0) * 0.003)) {
    e.elite = true;
    e.hp = e.maxHp = e.maxHp * 13;
    e.r *= 1.8;
    e.dmg = Math.floor(e.dmg * 2.4);
    e.speed *= 1.3;
    e.xp = Math.round(e.xp * 5);
  }
  G.enemies.push(e);
  G.enemyById.set(e.id, e);
  return e;
};

G.spawnBoss = function (type = 'boss_queen') {
  const p = G.player;
  const def = BOSS_DEFS[type] || BOSS_DEFS.boss_queen;
  const a = rand(0, TAU);
  const view = G.viewR ? G.viewR + 40 : Math.hypot(window.innerWidth / 2, window.innerHeight / 2) + 200;
  const x = p.x + Math.cos(a) * view;
  const y = p.y + Math.sin(a) * view;
  const bossLate = 1;
  const bossStageMul = G.elapsed <= 300 ? 1 : G.elapsed <= 600 ? 1.1 : G.elapsed <= 720 ? 1.15 : 1.25;
  const derived = typeof deriveBossStats === 'function' ? deriveBossStats(type) : null;
  const hp = derived ? derived.hp : (2000 + G.elapsed * 60) * (1 + Math.floor(G.elapsed / 60) * 0.12) * def.hpMul * G.levelMods().hp * bossLate * bossStageMul;
  const bossXp = Math.round(100 * (1 + G.elapsed * 0.01));
  const bossSpeed = Math.min(def.speed * phaseLerp(G.elapsed, SPD_CUTS) * G.levelMods().speed, G.getMoveSpeed() * 0.8);
  const bossDmg = derived ? derived.dmg : def.dmg * 1.5 * phaseLerp(G.elapsed, DMG_CUTS);
  const boss = {
    id: G.idSeq++, typeId: 'boss',
    typeDef: { name: def.name, hp, speed: bossSpeed, radius: def.radius || 46, dmg: bossDmg, xp: bossXp, score: 1200, boss: true },
    x, y, r: def.radius || 46, hp, maxHp: hp, speed: bossSpeed, dmg: bossDmg, xp: bossXp, color: def.color, bossKind: type, theme: G.levelTheme,
    spawnT: 1.2, spawnMax: 1.2, hitT: 0, dead: false, freezeT: 0, slowT: 0, stunT: 0,
    burnT: 0, burnDps: 0, kbx: 0, kby: 0, vx: 0, vy: 0, boss: true, elite: false,
    invulnT: 0, shieldT: 0, shieldA: 0, laser: null, poolDps: derived ? derived.poolDps : null,
    balance: derived ? { ppi: Math.round(derived.ppi), ttk: derived.ttk, epp: derived.epp, floor: derived.floor } : null,
    beh: { windup: 0, chargeT: 0, actT: 5, dir: 0 }
  };
  G.boss = boss;
  G.enemies.push(boss);
  G.enemyById.set(boss.id, boss);
  UI.showBossBar();
  AudioSys.sfx('boss');
  addShake(12);
  G.flash = 0.35;
  G.flashColor = def.color;
  toast(`${def.name}降临`, '小心它的攻击');
};

G.spawnDeath = function () {
  const p = G.player;
  for (const e of G.enemies) e.impaledBy = null;
  G.enemies = [];
  G.enemyById.clear();
  G.projectiles = [];
  G.effects = [];
  G.mistFields = 0;
  G.turrets = [];
  G.doves = [];
  G.feathers = [];
  G.beam = null;
  G.enemyBeams = [];
  G.enemyBolts = [];
  G.boltBurst = null;
  G.axeStorm = { angle: 0, radius: 76 };
  G.boss = null;
  UI.hideBossBar();
  const a = rand(0, TAU);
  const view = G.viewR ? G.viewR + 60 : Math.hypot(window.innerWidth / 2, window.innerHeight / 2) + 220;
  const x = p.x + Math.cos(a) * view;
  const y = p.y + Math.sin(a) * view;
  const death = {
    id: G.idSeq++, typeId: 'death',
    typeDef: { name: '虚空死神', hp: 2e7, speed: 500, radius: 26, dmg: 99999, xp: 0, score: 0, death: true },
    x, y, r: 26, hp: 2e7, maxHp: 2e7, speed: 500, dmg: 99999, xp: 0, color: '#111827',
    spawnT: 0.8, spawnMax: 0.8, hitT: 0, dead: false, freezeT: 0, slowT: 0, stunT: 0,
    burnT: 0, burnDps: 0, kbx: 0, kby: 0, vx: 0, vy: 0, boss: false, elite: false,
    death: true, noSplit: true, fireT: 0, primed: false, primeT: 0, exploded: false
  };
  G.enemies.push(death);
  G.enemyById.set(death.id, death);
  AudioSys.sfx('boss');
  G.flash = 0.4;
  G.flashColor = '#b91c1c';
  toast('虚空死神降临', '它无法被消灭……逃到精疲力尽为止');
};

G.updateParticles = function (dt) {
  for (let i = G.particles.length - 1; i >= 0; i--) {
    const p = G.particles[i];
    p.t += dt;
    if (p.t >= p.life) { G.particles.splice(i, 1); continue; }
    p.vy += (p.grav || 0) * dt;
    p.vx *= Math.pow(p.drag || 0.9, dt * 60);
    p.vy *= Math.pow(p.drag || 0.9, dt * 60);
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.rot = (p.rot || 0) + (p.vr || 0) * dt;
  }
  const pcap = (window.DEV && window.DEV.lowQuality) ? 320 : 650;
  if (G.particles.length > pcap) G.particles.splice(0, G.particles.length - pcap);
};

G.updateFloats = function (dt) {
  for (let i = G.floats.length - 1; i >= 0; i--) {
    const f = G.floats[i];
    f.t += dt;
    f.y -= 46 * dt;
    if (f.t >= f.life) G.floats.splice(i, 1);
  }
};

G.updateCamera = function (dt) {
  const p = G.player;
  const k = Math.min(1, dt * 6);
  G.cam.x = lerp(G.cam.x, p.x, k);
  G.cam.y = lerp(G.cam.y, p.y, k);
  if (G.cam.shake > 0.01) {
    G.cam.shake = Math.max(0, G.cam.shake - dt * 32);
    G.cam.sx = (Math.random() * 2 - 1) * G.cam.shake;
    G.cam.sy = (Math.random() * 2 - 1) * G.cam.shake;
  } else {
    G.cam.shake = 0;
    G.cam.sx = 0;
    G.cam.sy = 0;
  }
};

G.damagePlayer = function (dmg, opts) {
  const p = G.player;
  opts = opts || {};
  if (window.DEV && window.DEV.invincible) return;
  if (opts.death) {
    p.hp = 0;
    p.invuln = 0;
    p.hurtT = 0.35;
    G.reviveUsed = G.save.meta.meta_revive || 0;
    addShake(12);
    AudioSys.sfx('hurt');
    if (p.hp <= 0) {
      if (G.reviveUsed < (G.save.meta.meta_revive || 0)) {
        G.reviveUsed++;
        p.hp = Math.max(1, Math.round(p.maxHp * 0.3));
        p.invuln = 2;
        p.hurtT = 0;
        G.flash = 0.5;
        G.flashColor = '#53f0a1';
        G.effects.push({ type: 'ring', x: p.x, y: p.y, color: '#53f0a1', t: 0.6, max: 0.6, r0: 20, r1: 240, width: 8 });
        AudioSys.sfx('evolve');
        toast('重启！', `本局剩余复活 ${(G.save.meta.meta_revive || 0) - G.reviveUsed} 次`);
        return;
      }
      p.hp = 0;
      G.state = 'dying';
      G.deathT = 1.5;
      G.slowmo = 0;
      G.flash = 0.6;
      G.flashColor = '#ff4d6d';
      for (let i = 0; i < 40; i++) {
        const a = rand(0, TAU), s = rand(60, 420);
        addParticle({ type: 'ice', x: p.x, y: p.y, color: pick(['#37e0ff', '#b78bff', '#ffffff']), vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(0.4, 1), size: rand(3, 7), grav: 300, vr: rand(-8, 8) });
      }
      G.effects.push({ type: 'ring', x: p.x, y: p.y, color: '#37e0ff', t: 0.7, max: 0.7, r0: 20, r1: 260, width: 8 });
      AudioSys.sfx('death');
      AudioSys.stopMusic();
    }
    return;
  }
  if (p.invuln > 0 || p.dashT > 0) return;
  if ((G.passiveLv.passive_phase || 0) > 0 && chance(0.10 + (G.passiveLv.passive_phase || 0) * 0.05)) {
    addFloat(p.x, p.y - 24, '闪避', '#38bdf8', 16);
    return;
  }
    const capPct = opts.boss ? phaseLerp(G.elapsed, BOSS_CAP_CUTS) : opts.elite ? 0.22 : phaseLerp(G.elapsed, DMG_CAP_CUTS);
  if (!opts.ignoreCap) dmg = Math.min(dmg, p.maxHp * capPct);
    const flat = 8 + Math.floor((G.passiveLv.passive_plating || 0) * 2) + (G.char.stats.armor || 0) + (1 + G.save.meta.meta_armor * 0.5);
  dmg = Math.max(1, dmg - (opts.armorIgnore ? 0 : flat));
  // 相位护盾：优先抵扣
  if (p.shield > 0) {
    const absorbed = Math.min(p.shield, dmg);
    p.shield -= absorbed;
    dmg -= absorbed;
    if (dmg <= 0) {
      addFloat(p.x, p.y - 30, p.shield > 0 ? '护盾' : '护盾破碎', '#5be0d0', 14);
      AudioSys.sfx(p.shield > 0 ? 'stat_pickup' : 'hurt');
      return;
    }
    if (p.shield <= 0) { addFloat(p.x, p.y - 30, '护盾破碎', '#5be0d0', 14); AudioSys.sfx('hurt'); }
  }
  p.hp -= dmg;
  p.invuln = opts.hitCd || 0.5;
  p.hurtT = 0.35;
  if ((G.passiveLv.passive_spikes || 0) > 0) {
    G.ringDamage(p.x, p.y, 150, 6 + (G.passiveLv.passive_spikes || 0) * 3, { kx: p.x, ky: p.y, kb: 0, silent: true, noFloat: true, wid: 'passive_spikes' });
  }
  addShake(7);
  AudioSys.sfx('hurt');
  for (let i = 0; i < 10; i++) {
    const a = rand(0, TAU), s = rand(60, 220);
    addParticle({ type: 'spark', x: p.x, y: p.y, color: '#ff5f8f', vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.3, size: 3 });
  }
  if (p.hp <= 0) {
    if (G.reviveUsed < (G.save.meta.meta_revive || 0)) {
      G.reviveUsed++;
      p.hp = Math.max(1, Math.round(p.maxHp * 0.3));
      p.invuln = 2;
      p.hurtT = 0;
      G.flash = 0.5;
      G.flashColor = '#53f0a1';
      G.effects.push({ type: 'ring', x: p.x, y: p.y, color: '#53f0a1', t: 0.6, max: 0.6, r0: 20, r1: 240, width: 8 });
      for (const e of G.enemies) {
        if (!e.dead && !e.death && !e.elite && !e.boss && e.spawnT <= 0 && dist2(p.x, p.y, e.x, e.y) < 240 * 240) {
          const pa = angTo(e.x, e.y, p.x, p.y);
          e.kbx += Math.cos(pa) * 280;
          e.kby += Math.sin(pa) * 280;
        }
      }
      AudioSys.sfx('evolve');
      toast('舰体重启！', `本局剩余复活 ${(G.save.meta.meta_revive || 0) - G.reviveUsed} 次`);
      return;
    }
    p.hp = 0;
    G.state = 'dying';
    G.deathT = 1.5;
    G.slowmo = 0;
    G.flash = 0.6;
    G.flashColor = '#ff4d6d';
    for (let i = 0; i < 40; i++) {
      const a = rand(0, TAU), s = rand(60, 420);
      addParticle({ type: 'ice', x: p.x, y: p.y, color: pick(['#37e0ff', '#b78bff', '#ffffff']), vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(0.4, 1), size: rand(3, 7), grav: 300, vr: rand(-8, 8) });
    }
    G.effects.push({ type: 'ring', x: p.x, y: p.y, color: '#37e0ff', t: 0.7, max: 0.7, r0: 20, r1: 260, width: 8 });
    AudioSys.sfx('death');
    AudioSys.stopMusic();
  }
};

G.endRun = function () {
  G.state = 'over';
  if (G.time > G.save.best) G.save.best = G.time;
  const names = G.weapons.map(id => (WEAPONS[id] || EVO_WEAPONS[id]).name).join(' · ');
  if (names) G.save.bestBuild = names;
  G.save.coins += Math.floor(G.runCoins);
  G.save.run = null;
  persistSave();
  UI.showOver();
};

G.quitRun = function () {
  const snap = makeRunSnapshot();
  if (snap) G.save.run = snap;
  persistSave();
  AudioSys.stopMusic();
  UI.showMenu();
};
