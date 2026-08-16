const BALANCE_CFG = {
  combatEff: 0.42,
  tWBase: 6,
  tWCap: 14,
  ddaHpW: 0.35,
  ddaCountW: 0.5,
  ddaThreatW: 0.3,
  ddaStep: 0.18,
  ddaMin: 1.0,
  ddaMax: 1.0,
  bossPpiCap: 2600,
  bossPpiOverflow: 0.45,
  bossTtkFirst: 20,
  bossTtkLater: 24,
  bossHpBase: 2000,
  bossHpGrow: 0.12,
  bossStageDmgGrow: 0.08,
  ppiHpBase: 1000,
  ppiHpCap: 3,
  ppiRef: 3000,
  minBatch: 1,
  maxBatch: 64,
  minInterval: 0.06,
  maxInterval: 1.0
};

const BAL = {
  d: 1,
  enabled: true,
  perf: 1,
  muls: { hp: 1, count: 1, dmg: 1 },
  waveStartT: 0,
  waveStartKills: 0,
  waveStartPool: 0,
  nextWaveT: 60,
  lastPlan: null
};

function refreshDdaEnabled() {
  BAL.enabled = true;
  return BAL.enabled;
}

function getDamageMul() {
  if (!G.char) return 1;
  return (G.char.stats.dmgMul || 1) * (1 + (G.boosts.stat_dmg || 0) * 0.09) * (1 + (0.06 + G.save.meta.meta_power * 0.03));
}

function weaponDps(id) {
  const def = EVO_WEAPONS[id] || WEAPONS[id];
  if (!def) return 0;
  const st = EVO_WEAPONS[id] ? EVO_WEAPONS[id].stats : WEAPONS[id].levels[(G.weaponLv[id] || 1) - 1];
  const haste = G.getHaste() || 1;
  const dmg = st.dmg || 0;
  const split = G.passiveLv.passive_multishot || 0;
  const count = (st.count || 1) + split;
  const rate = st.cd ? haste / st.cd : 0;
  const dmgMul = getDamageMul();
  let dps = 0;

  if (id === 'weapon_saber' || id === 'weapon_solar') {
    dps = (st.count || 1) * dmg / (st.hitCd || 0.24) * 1.15;
    if (id === 'weapon_solar') dps *= 1.25;
  } else if (id === 'weapon_arc' || id === 'weapon_stormgrid') {
    dps = dmg * (st.jumps || 3) * rate * 0.9;
    if (id === 'weapon_stormgrid') dps += ((st.staticDps || 0) / 0.22) * 1.1;
  } else if (id === 'weapon_plasma') {
    dps = dmg * rate * 1.35 * 3;
  } else if (id === 'weapon_supernova') {
    dps = dmg * 0.28 / 0.22 * 1.35 * 4;
  } else if (id === 'weapon_cryo') {
    dps = dmg * rate * 5;
  } else if (id === 'weapon_zero') {
    dps = dmg * 0.18 / 0.22 * 1.3 * 4;
  } else if (id === 'weapon_rail' || id === 'weapon_deathray') {
    const ticks = st.ticks || 8;
    const beamMul = id === 'weapon_deathray' ? 1.6 : (G.isBaseWeaponMaxed('weapon_rail') ? 1.35 : 1);
    dps = dmg * ticks * rate * beamMul;
  } else if (id === 'weapon_swarm' || id === 'weapon_blight') {
    dps = dmg * count * rate * (st.radius ? 1.35 : 1);
    if (id === 'weapon_blight') dps += dmg * 0.35 * rate;
  } else if (id === 'weapon_gyro') {
    let c = count;
    if (G.isBaseWeaponMaxed('weapon_gyro')) c = Math.max(count, st.count * 2 + split);
    dps = dmg * c * rate * 1.1;
  } else if (id === 'weapon_crimson') {
    dps = dmg * 16 * 0.9;
  } else if (id === 'weapon_grav' || id === 'weapon_singularity') {
    const fields = id === 'weapon_singularity' ? 1 : (st.count || 1);
    dps = (dmg / 0.22 * fields + ((st.collapseDmg || dmg * 3) / (st.cd || 1))) * 2;
  } else if (id === 'weapon_spear' || id === 'weapon_javelin') {
    const pierceMul = Math.min(2.5, 1 + (st.pierce || 1) * 0.08);
    dps = dmg * count * rate * pierceMul * (id === 'weapon_javelin' ? 1.5 : 1);
  } else if (id === 'weapon_tox' || id === 'weapon_nebula') {
    const fields = id === 'weapon_nebula' ? 1 : Math.min(st.count || 1, 60);
    dps = dmg / 0.35 * fields * 1.6;
    if (id === 'weapon_tox' && G.isBaseWeaponMaxed('weapon_tox')) dps += dmg * 0.5 / 0.35 * fields;
    if (id === 'weapon_nebula') dps += dmg * 0.5 / 0.35 * fields;
  } else if (id === 'weapon_ice' || id === 'weapon_icepike') {
    const pierceMul = Math.min(2.5, 1 + (st.pierce || 1) * 0.07);
    dps = dmg * count * rate * pierceMul * (id === 'weapon_icepike' ? 1.5 : 1);
  } else if (id === 'weapon_dart' || id === 'weapon_eclipse') {
    const bounceMul = Math.min(2.4, 1 + (st.bounce || 1) * 0.25);
    dps = dmg * count * rate * bounceMul * (id === 'weapon_eclipse' ? 1.4 : 1);
  } else if (id === 'weapon_sentry' || id === 'weapon_howitzer') {
    dps = (st.cap || 1) * (st.pellets || 1) * dmg / (st.interval || 1);
  } else if (id === 'weapon_wing' || id === 'weapon_aces') {
    const doveMul = id === 'weapon_aces' ? 1.7 : 1.25;
    dps = (st.count || 1) * dmg * (st.speed || 300) / 180 / (st.interval || 3) * doveMul;
  } else {
    dps = dmg * count * rate;
  }
  return dps * dmgMul;
}

function computePPI() {
  const parts = [];
  for (const id of G.weapons || []) {
    const dps = weaponDps(id);
    if (Number.isFinite(dps) && dps > 0) parts.push({ id, dps });
  }
  parts.sort((a, b) => b.dps - a.dps);
  const best = parts.length ? parts[0].dps : 0;
  if (best <= 0) return 220;
  const side = parts.slice(1).reduce((s, p) => s + p.dps * 0.25, 0);
  const mainId = parts[0].id;
  const mainSt = EVO_WEAPONS[mainId] ? EVO_WEAPONS[mainId].stats : WEAPONS[mainId].levels[(G.weaponLv[mainId] || 1) - 1];
  const critRate = Math.min(1, G.getCritChance() + (mainSt.crit || 0));
  const critMul = 1 + critRate * (G.getCritDmg() - 1);
  const hsExpect = 1 + ((mainSt.hsMul || 1) - 1) * 0.25;
  return Math.max(220, Math.round(best * hsExpect * critMul * 0.75 * (1 + side / Math.max(1, best) * 0.5)));
}

function getPpiHpScale() {
  return clamp(computePPI() / BALANCE_CFG.ppiHpBase, 1, BALANCE_CFG.ppiHpCap);
}

function computeEPP() {
  const p = G.player;
  if (!p) return 100;
  const flatArmor = 8 + Math.floor((G.passiveLv.passive_plating || 0) * 2) + (G.char.stats.armor || 0) + (1 + G.save.meta.meta_armor * 0.5);
  const armorPool = flatArmor * 12;
  const regen = (G.char.stats.regen || 0) + (G.passiveLv.passive_nano || 0) * (0.45 + 0.15 * (G.passiveLv.passive_nano || 0)) + (0.2 + G.save.meta.meta_regen * 0.1);
  return Math.round(p.maxHp + armorPool + regen * 60);
}

function getSpawnPlan() {
  const elapsed = G.elapsed || 0;
  const ppi = computePPI();
  const epp = computeEPP();
  const waveN = Math.max(1, Math.floor(elapsed / 60) + 1);
  const tW = Math.min(BALANCE_CFG.tWCap, BALANCE_CFG.tWBase + waveN);
  const budget = ppi * tW * BALANCE_CFG.combatEff;
  const hpPerSec = budget / 60;
  const pool = MONSTER_POOLS[G.levelTheme] || MONSTER_POOLS.night;
  const unlocked = Math.min(pool.length, 1 + Math.floor(elapsed / 60));
  let baseHp = 0;
  let poolCount = 0;
  for (let i = 0; i < unlocked; i++) {
    const t = ENEMY_TYPES[pool[i]];
    if (t) { baseHp += t.hp; poolCount++; }
  }
  const hpScale = phaseLerp(elapsed, HP_CUTS) * G.levelMods().hp * BAL.muls.hp;
  const avgHp = Math.max(1, (poolCount ? baseHp / poolCount : 30) * hpScale);
  const baseWait = phaseLerp(elapsed, SPAWN_WAIT_CUTS);
  const interval = clamp(baseWait, BALANCE_CFG.minInterval, BALANCE_CFG.maxInterval);
  const baselineBatch = Math.max(1, Math.round(phaseLerp(elapsed, SPAWN_BATCH_CUTS)));
  let batch = Math.max(baselineBatch, Math.round(hpPerSec * interval / avgHp));
  batch = Math.round(batch * BAL.muls.count);
  batch = clamp(batch, BALANCE_CFG.minBatch, BALANCE_CFG.maxBatch);
  const cap = Math.min(2500, Math.round(phaseLerp(elapsed, SPAWN_CAP_CUTS)));
  const plan = { ppi, epp, tW, budget, hpPerSec, avgHp, interval, batch, cap };
  BAL.lastPlan = plan;
  return plan;
}

function updateBalanceTick() {
  if (!G.player || G.state !== 'game') return;
  if (G.elapsed < BAL.nextWaveT) return;
  const poolStart = Math.max(1, BAL.waveStartPool);
  const loss = clamp((BAL.waveStartPool - computeEPP()) / poolStart, 0, 1);
  const kills = Math.max(0, G.kills - BAL.waveStartKills);
  const rate = BAL.lastPlan ? BAL.lastPlan.batch / Math.max(0.05, BAL.lastPlan.interval) : 0.5;
  const killRate = Math.max(0.05, kills / 60);
  const clear = clamp(rate / Math.max(0.05, killRate), 0.35, 2.5);
  const power = computePPI() / BALANCE_CFG.ppiRef;
  const perf = clear * (1 + 2 * loss) / Math.pow(Math.max(1, power), 0.5);
  BAL.perf = perf;
  const target = BAL.d * Math.pow(2, -(perf - 1) * 0.35);
  const step = BALANCE_CFG.ddaStep;
  BAL.d = clamp(target, Math.max(BALANCE_CFG.ddaMin, BAL.d * (1 - step)), Math.min(BALANCE_CFG.ddaMax, BAL.d * (1 + step)));
  BAL.muls = {
    hp: Math.pow(BAL.d, BALANCE_CFG.ddaHpW),
    count: Math.pow(BAL.d, BALANCE_CFG.ddaCountW),
    dmg: Math.pow(BAL.d, BALANCE_CFG.ddaThreatW)
  };
  BAL.waveStartT = G.elapsed;
  BAL.waveStartKills = G.kills;
  BAL.waveStartPool = computeEPP();
  BAL.nextWaveT += 60;
  getSpawnPlan();
}

function deriveBossStats(bossType) {
  const def = BOSS_DEFS[bossType] || BOSS_DEFS.boss_queen;
  const raw = computePPI();
  const ppi = Math.min(raw, BALANCE_CFG.bossPpiCap) + Math.max(0, raw - BALANCE_CFG.bossPpiCap) * BALANCE_CFG.bossPpiOverflow;
  const epp = computeEPP();
  const lv = LEVELS.find(l => l.id === G.levelId) || LEVELS[0];
  const stage = Math.max(1, LEVELS.indexOf(lv) + 1);
  const ttk = stage <= 3 ? BALANCE_CFG.bossTtkFirst : BALANCE_CFG.bossTtkLater;
  const floor = BALANCE_CFG.bossHpBase * (1 + BALANCE_CFG.bossHpGrow * (stage - 1)) * def.hpMul * G.levelMods().hp;
  const hp = Math.round(Math.max(floor, ppi * ttk * BALANCE_CFG.combatEff / (1 - (def.defense || 0))));
  const stGrow = 1 + BALANCE_CFG.bossStageDmgGrow * (stage - 1);
  const slam = clamp(0.04 * epp * stGrow, 6, 14 * stGrow);
  const poolDps = clamp(0.015 * epp * stGrow, 3, 7 * stGrow);
  return {
    hp,
    dmg: Math.max(12 + stage * 2, Math.round(slam)),
    poolDps: Math.round(poolDps),
    ppi: raw,
    ttk,
    epp: Math.round(epp),
    floor: Math.round(floor)
  };
}

function resetBalance() {
  BAL.d = 1;
  BAL.perf = 1;
  BAL.muls = { hp: 1, count: 1, dmg: 1 };
  BAL.waveStartT = G.elapsed || 0;
  BAL.waveStartKills = G.kills || 0;
  BAL.waveStartPool = computeEPP();
  BAL.nextWaveT = 60;
  BAL.lastPlan = getSpawnPlan();
  refreshDdaEnabled();
}

BAL.getPlan = getSpawnPlan;
BAL.diagnostics = function () {
  const plan = getSpawnPlan();
  return {
    ppi: plan.ppi,
    epp: plan.epp,
    budget: Math.round(plan.budget),
    tW: plan.tW,
    d: BAL.d,
    enabled: BAL.enabled,
    hpMul: BAL.muls.hp,
    countMul: BAL.muls.count,
    dmgMul: BAL.muls.dmg,
    interval: plan.interval,
    batch: plan.batch,
    avgHp: plan.avgHp,
    cap: plan.cap,
    hpPerSec: plan.hpPerSec
  };
};

if (typeof window !== 'undefined') {
  window.BAL = BAL;
  window.balanceApi = {
    computePPI,
    getPpiHpScale,
    computeEPP,
    getSpawnPlan,
    deriveBossStats,
    resetBalance,
    updateBalanceTick
  };
}
