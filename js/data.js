const ARENA = { w: 3200, h: 3200 };

const WEAPONS = {
  weapon_laser: {
    id: 'weapon_laser', name: '追踪激光', color: '#6ee7ff', max: 6,
    desc: '自动追踪最近的敌舰，发射穿透激光；满级后变为高速连发。',
    levels: [
      { cd: 1.0, dmg: 19, count: 1, pierce: 1, speed: 560 },
      { cd: 0.92, dmg: 22, count: 2, pierce: 2, speed: 580 },
      { cd: 0.85, dmg: 30, count: 3, pierce: 3, speed: 600 },
      { cd: 0.78, dmg: 40, count: 4, pierce: 4, speed: 620 },
      { cd: 0.34, dmg: 60, count: 5, pierce: 5, speed: 650 }
    ],
    evo: {
      id: 'weapon_starrain', passive: 'passive_coolant', req: 6,
      name: '星雨导弹阵', color: '#fcd34d',
      desc: '追踪弹幕贯穿敌群，穿透耗尽后爆炸并分裂出小型追踪导弹。',
      stats: { cd: 0.2, count: 3, dmg: 62, pierce: 6, speed: 650, radius: 100, split: 2 }
    },
    maxBonus: { name: '连发', desc: '激光耗尽穿透后 30% 概率分裂一枚小型追踪弹' }
  },
  weapon_saber: {
    id: 'weapon_saber', name: '环绕光刃', color: '#a5b4fc', max: 6,
    desc: '等离子光刃高速环绕舰身，命中时概率斩出带击退的穿透弧光。',
    levels: [
      { count: 2, dmg: 16, radius: 112, speed: 4.6, hitCd: 0.24, crit: 0.10 },
      { count: 3, dmg: 23, radius: 120, speed: 4.9, hitCd: 0.22, crit: 0.11 },
      { count: 4, dmg: 31, radius: 128, speed: 5.2, hitCd: 0.20, crit: 0.12 },
      { count: 5, dmg: 42, radius: 137, speed: 5.5, hitCd: 0.18, crit: 0.13 },
      { count: 5, dmg: 55, radius: 140, speed: 5.5, hitCd: 0.18, crit: 0.14 }
    ],
    evo: {
      id: 'weapon_solar', passive: 'passive_caliber', req: 6,
      name: '日蚀光轮', color: '#fbbf24',
      desc: '九道日轮环绕舰身，持续斩出追踪弧光，命中附加灼烧。',
      stats: { count: 6, dmg: 55, radius: 175, speed: 5.8, hitCd: 0.18, crit: 0.2, burn: 1, crescentCd: 0.8 }
    },
    maxBonus: { name: '光刃风暴', desc: '光刃速度 +40%，伤害 +25%' }
  },
  weapon_arc: {
    id: 'weapon_arc', name: '电弧链', color: '#7ef0ff', max: 6,
    desc: '电弧在敌舰之间跳跃，短暂麻痹被击中的目标。',
    levels: [
      { cd: 1.5, dmg: 18, jumps: 3, range: 260 },
      { cd: 1.35, dmg: 24, jumps: 4, range: 280 },
      { cd: 1.2, dmg: 32, jumps: 4, range: 300 },
      { cd: 1.05, dmg: 42, jumps: 5, range: 320 },
      { cd: 0.95, dmg: 140, jumps: 6, range: 330 }
    ],
    evo: {
      id: 'weapon_stormgrid', passive: 'passive_multishot', req: 6,
      name: '雷暴矩阵', color: '#8b5cf6',
      desc: '以自身为中心展开雷暴矩阵；矩阵内每 1.2 秒发动电弧连锁，闪电优先跳向密集敌群，每跳 4 次落下一道大雷，落雷处留下静电场持续伤害并减速；被雷击毁的敌舰会释放小型连锁电弧。',
      stats: { cd: 1.2, dmg: 110, jumps: 8, range: 380, stun: 0.6, storm: 1, strikeEvery: 4, strikeRadius: 115, staticR: 140, staticDps: 24, staticT: 2.8, rippleJumps: 3, rippleMul: 0.35 }
    },
    maxBonus: { name: '雷暴', desc: '电弧链 30% 概率额外跳跃 2 次' }
  },
  weapon_plasma: {
    id: 'weapon_plasma', name: '等离子环', color: '#fb923c', max: 6,
    desc: '周期性灼烧以自身为中心的敌舰，并附加灼烧。',
    levels: [
      { cd: 1.7, dmg: 10, radius: 115 },
      { cd: 1.5, dmg: 14, radius: 128 },
      { cd: 1.35, dmg: 19, radius: 140 },
      { cd: 1.2, dmg: 25, radius: 152 },
      { cd: 1.05, dmg: 120, radius: 158 }
    ],
    evo: {
      id: 'weapon_supernova', passive: 'passive_burst', req: 6,
      name: '焚天反应堆', color: '#f97316',
      desc: '展开焚天领域，领域内敌舰持续受到灼烧伤害。',
      stats: { cd: 0.05, dmg: 120, radius: 195, burn: 1, field: 1 }
    },
    maxBonus: { name: '余烬', desc: '灼烧伤害翻倍' }
  },
  weapon_cryo: {
    id: 'weapon_cryo', name: '冷冻脉冲', color: '#7dd3fc', max: 6,
    desc: '释放冷冻冲击，冻结范围内所有敌舰。',
    levels: [
      { cd: 3.6, dmg: 40, radius: 155, freeze: 1.4 },
      { cd: 3.2, dmg: 52, radius: 172, freeze: 1.7 },
      { cd: 2.8, dmg: 66, radius: 190, freeze: 2.0 },
      { cd: 2.5, dmg: 84, radius: 210, freeze: 2.3 },
      { cd: 2.2, dmg: 320, radius: 220, freeze: 2.6 }
    ],
    evo: {
      id: 'weapon_zero', passive: 'passive_plating', req: 6,
      name: '绝对零度', color: '#a5f3fc',
      desc: '展开绝对零度场，领域内敌舰持续受到冰冻伤害并减速。',
      stats: { cd: 0.05, dmg: 220, radius: 275, freeze: 1.5, field: 1 }
    },
    maxBonus: { name: '霜寒', desc: '冰冻时间 +0.8 秒' }
  },
  weapon_rail: {
    id: 'weapon_rail', name: '贯穿光束', color: '#fde68a', max: 6,
    desc: '朝最近敌舰方向轰出贯穿光束，持续多段伤害。',
    levels: [
      { cd: 1.15, dmg: 14, ticks: 7, range: 980, width: 16 },
      { cd: 1.05, dmg: 19, ticks: 8, range: 1030, width: 22 },
      { cd: 0.95, dmg: 26, ticks: 9, range: 1080, width: 30 },
      { cd: 0.85, dmg: 34, ticks: 10, range: 1140, width: 40 },
      { cd: 1.2, dmg: 70, ticks: 12, range: 1120, width: 46, pulseCd: 0.65, pulseDur: 7.5, rays: 3, raySpread: 0.28, burstStages: 3, burstDur: 0.4 }
    ],
    evo: {
      id: 'weapon_deathray', passive: 'passive_nano', req: 6,
      name: '歼星光束', color: '#fff7d6',
      desc: '双道光束贯穿全场，命中时极低概率修复船体。',
      stats: { cd: 1.0, dmg: 70, ticks: 12, range: 1400, width: 68, heal: 1, spin: 2.0 }
    },
    maxBonus: { name: '净化', desc: '光束命中时 1% 概率修复 1 船体' }
  },
  weapon_swarm: {
    id: 'weapon_swarm', name: '纳米虫群', color: '#f472b6', max: 6,
    desc: '放出追踪纳米虫群，撞中敌舰时爆炸。',
    levels: [
      { cd: 1.7, dmg: 16, count: 2, radius: 54 },
      { cd: 1.55, dmg: 22, count: 3, radius: 60 },
      { cd: 1.4, dmg: 30, count: 4, radius: 66 },
      { cd: 1.25, dmg: 40, count: 5, radius: 72 },
      { cd: 1.1, dmg: 60, count: 6, radius: 76 }
    ],
    evo: {
      id: 'weapon_blight', passive: 'passive_salvage', req: 6,
      name: '虫群巢穴', color: '#fb7185',
      desc: '虫群命中后留下巢穴，持续喷出小虫群并修复舰体。',
      stats: { cd: 0.9, dmg: 80, count: 6, radius: 86, nest: 1, heal: 1 }
    },
    maxBonus: { name: '虫群协议', desc: '虫群爆炸时修复 1 船体' }
  },
  weapon_gyro: {
    id: 'weapon_gyro', name: '回旋机炮', color: '#d9a066', max: 6,
    desc: '掷出回旋炮刃，去而复返，贯穿敌舰。',
    levels: [
      { cd: 1.8, dmg: 24, count: 1, pierce: 5, speed: 540, range: 340 },
      { cd: 1.65, dmg: 33, count: 2, pierce: 5, speed: 550, range: 350 },
      { cd: 1.5, dmg: 44, count: 3, pierce: 6, speed: 560, range: 370 },
      { cd: 1.35, dmg: 58, count: 4, pierce: 7, speed: 570, range: 400 },
      { cd: 1.25, dmg: 85, count: 5, pierce: 7, speed: 575, range: 420 }
    ],
    evo: {
      id: 'weapon_crimson', passive: 'passive_lockon', req: 6,
      name: '红莲舰刃', color: '#ff6b6b',
      desc: '四柄炽红舰刃横扫战场，强击退碾碎一切。',
      stats: { cd: 0.9, dmg: 90, count: 3, pierce: 8, speed: 610, range: 480, kb: 1 }
    },
    maxBonus: { name: '千刃', desc: '30% 概率额外掷出一把炮刃' }
  },
  weapon_grav: {
    id: 'weapon_grav', name: '微型奇点', color: '#c084fc', max: 6,
    desc: '制造微型奇点持续吸引敌舰，并将其碾碎。',
    levels: [
      { cd: 6.8, dmg: 6, radius: 170, pull: 620, dur: 2.0, count: 1 },
      { cd: 6.2, dmg: 8, radius: 188, pull: 700, dur: 2.2, count: 1 },
      { cd: 5.6, dmg: 10, radius: 206, pull: 780, dur: 2.4, count: 2 },
      { cd: 5.0, dmg: 13, radius: 224, pull: 860, dur: 2.6, count: 2 },
      { cd: 4.4, dmg: 60, radius: 242, pull: 940, dur: 2.8, count: 3 }
    ],
    evo: {
      id: 'weapon_singularity', passive: 'passive_coil', req: 6,
      name: '归零奇点', color: '#e879f9',
      desc: '只生成一个归零奇点，吸引力随时间暴增，结束时收缩并剧烈爆炸。',
      stats: { cd: 3.4, dmg: 70, radius: 310, pull: 1150, dur: 3.0, count: 1, singularity: 1, collapseDmg: 150, collapseR: 400 }
    },
    maxBonus: { name: '坍缩', desc: '奇点持续时间 +1 秒' }
  },
  weapon_spear: {
    id: 'weapon_spear', name: '光子长矛', color: '#fde68a', max: 6,
    desc: '掷出光子长矛钉住敌舰，短暂拖行后引爆。',
    levels: [
      { cd: 1.35, dmg: 24, count: 1, pierce: 3, speed: 760, range: 500, size: 1.0 },
      { cd: 1.25, dmg: 31, count: 1, pierce: 4, speed: 780, range: 520, size: 1.08 },
      { cd: 1.15, dmg: 40, count: 2, pierce: 4, speed: 800, range: 540, size: 1.16 },
      { cd: 1.05, dmg: 51, count: 2, pierce: 5, speed: 820, range: 560, size: 1.24 },
      { cd: 0.95, dmg: 84, count: 3, pierce: 8, speed: 840, range: 580, size: 1.32 }
    ],
    evo: {
      id: 'weapon_javelin', passive: 'passive_thrust', req: 6,
      name: '歼星之矛', color: '#fff7d6',
      desc: '巨型歼星矛无上限钉穿沿途敌舰，拖行至停下后引爆，命中修复船体。',
      stats: { cd: 1.25, dmg: 88, count: 3, pierce: 10, speed: 900, range: 660, heal: 1, size: 1.8, boomRadius: 200, boomDmg: 140, longinus: 1 }
    },
    maxBonus: { name: '审判', desc: '30% 概率额外贯穿 1 个敌舰' }
  },
  weapon_tox: {
    id: 'weapon_tox', name: '毒蚀气云', color: '#4ade80', max: 6,
    desc: '释放毒蚀气云持续腐蚀减速，云中敌舰被击毁后会扩散腐蚀。',
    levels: [
      { cd: 3.5, dmg: 7, count: 1, radius: 145, dur: 2.3 },
      { cd: 3.2, dmg: 9, count: 1, radius: 158, dur: 2.6 },
      { cd: 2.9, dmg: 12, count: 1, radius: 172, dur: 2.9 },
      { cd: 2.6, dmg: 15, count: 1, radius: 186, dur: 3.2 },
      { cd: 2.3, dmg: 70, count: 1, radius: 200, dur: 3.5 }
    ],
    evo: {
      id: 'weapon_nebula', passive: 'passive_corrode', req: 6,
      name: '腐蚀星云', color: '#86efac',
      desc: '气云会向敌群蔓延，被腐蚀的敌舰留下小型毒池。',
      stats: { cd: 2.0, dmg: 110, count: 1, radius: 230, dur: 3.8, poison: 1, creep: 1 }
    },
    maxBonus: { name: '浓毒', desc: '气云腐蚀伤害翻倍' }
  },
  weapon_ice: {
    id: 'weapon_ice', name: '极寒冰晶', color: '#a5f3fc', max: 6,
    desc: '扇形射出极寒冰晶，命中冻结并在落点留下寒霜。',
    levels: [
      { cd: 2.6, dmg: 15, count: 5, pierce: 1, speed: 640, freeze: 0.4 },
      { cd: 2.4, dmg: 20, count: 6, pierce: 1, speed: 660, freeze: 0.5 },
      { cd: 2.2, dmg: 26, count: 7, pierce: 2, speed: 680, freeze: 0.6 },
      { cd: 2.0, dmg: 33, count: 9, pierce: 2, speed: 700, freeze: 0.7 },
      { cd: 1.8, dmg: 90, count: 10, pierce: 3, speed: 720, freeze: 0.9 }
    ],
    evo: {
      id: 'weapon_icepike', passive: 'passive_analyser', req: 6,
      name: '极寒尖塔', color: '#e0faff',
      desc: '螺旋冰晶风暴无限贯穿敌舰，命中处凝结大型冰晶，延迟爆炸冻结周围敌舰。',
      stats: { cd: 1.35, dmg: 46, count: 12, pierce: 999, speed: 750, freeze: 1.4, spiral: 1, crystal: 1, crystalDelay: 0.55, crystalRadius: 90, crystalDmg: 36, crystalFreeze: 1.2, size: 1.35 }
    },
    maxBonus: { name: '冰髓', desc: '冰晶命中处留下的寒霜范围更大、持续更久' }
  },
  weapon_dart: {
    id: 'weapon_dart', name: '光子飞刃', color: '#c4b5fd', max: 6,
    desc: '极速连射光子飞刃，命中后弹向其他敌舰，升级增加数量与弹射次数。',
    levels: [
      { cd: 0.5, dmg: 9, count: 1, pierce: 1, speed: 680, crit: 0.10, bounce: 1, size: 1.0 },
      { cd: 0.46, dmg: 12, count: 2, pierce: 1, speed: 720, crit: 0.12, bounce: 1, size: 1.15 },
      { cd: 0.42, dmg: 15, count: 2, pierce: 1, speed: 760, crit: 0.14, bounce: 2, size: 1.3 },
      { cd: 0.38, dmg: 19, count: 3, pierce: 1, speed: 800, crit: 0.16, bounce: 2, size: 1.45 },
      { cd: 0.34, dmg: 29, count: 3, pierce: 1, speed: 840, crit: 0.18, bounce: 3, size: 1.6 }
    ],
    evo: {
      id: 'weapon_eclipse', passive: 'passive_ballistics', req: 6,
      name: '影刃风暴', color: '#d8b4fe',
      desc: '五道光子刃高速切割，高暴击并附带腐蚀。',
      stats: { cd: 0.24, dmg: 28, count: 4, pierce: 1, speed: 900, crit: 0.22, poison: 1, bounce: 3, size: 1.8 }
    },
    maxBonus: { name: '淬毒', desc: '飞刃命中附加 2 秒腐蚀' }
  },
  weapon_sentry: {
    id: 'weapon_sentry', name: '哨戒炮台', color: '#ffd166', max: 6,
    desc: '每隔 3 秒在舰身前方空地自动部署哨戒炮台，炮台每 1 秒扇形射出霰弹；敌舰碰到炮台会引爆并击退周围敌舰。',
    levels: [
      { cap: 1, dmg: 12, pellets: 3, interval: 1.0, pierce: 1, spread: 0.5, boomR: 70, kb: 120 },
      { cap: 2, dmg: 14.4, pellets: 3, interval: 0.9, pierce: 1, spread: 0.55, boomR: 70, kb: 130 },
      { cap: 3, dmg: 14.4, pellets: 4, interval: 0.8, pierce: 1, spread: 0.6, boomR: 70, kb: 140 },
      { cap: 4, dmg: 14.4, pellets: 4, interval: 0.7, pierce: 1, spread: 0.65, boomR: 91, kb: 150 },
      { cap: 5, dmg: 14.4, pellets: 5, interval: 0.6, pierce: 1, spread: 0.7, boomR: 91, kb: 240 }
    ],
    evo: {
      id: 'weapon_howitzer', passive: 'passive_bulk', req: 6,
      name: '高爆炮台', color: '#f59e0b',
      desc: '超载后炮台持续旋转射击，霰弹 10 颗，射击间隔 0.12 秒，爆炸范围翻倍，伤害 +30%。',
      stats: { cap: 5, dmg: 16, pellets: 6, interval: 0.25, pierce: 2, spread: 0.9, boomR: 182, kb: 320 }
    },
    maxBonus: { name: '火力网', desc: '炮台自动补位更快，霰弹范围更大' }
  },
  weapon_wing: {
    id: 'weapon_wing', name: '突击机群', color: '#e0f2fe', max: 6,
    desc: '每隔 3 秒从敌群最密集方向排成编队飞入，直线穿越全屏并穿透敌舰，沿途抛洒造成伤害并减速的干扰弹。',
    levels: [
      { cd: 3, count: 8, dmg: 32, interval: 3, speed: 300, slow: 0.2, spacing: 28, featherDmg: 6 },
      { cd: 3, count: 10, dmg: 36, interval: 3, speed: 315, slow: 0.2, spacing: 32, featherDmg: 7 },
      { cd: 3, count: 14, dmg: 40, interval: 3, speed: 330, slow: 0.2, spacing: 36, featherDmg: 8 },
      { cd: 3, count: 17, dmg: 44, interval: 3, speed: 345, slow: 0.3, spacing: 40, featherDmg: 9 },
      { cd: 3, count: 20, dmg: 50, interval: 3, speed: 360, slow: 0.3, spacing: 44, featherDmg: 10 }
    ],
    evo: {
      id: 'weapon_aces', passive: 'passive_scanner', req: 6,
      name: '圣辉机群', color: '#fef9c3',
      desc: '40 架突击机排成宽阵列巡航穿过全屏，穿透所有敌舰并持续抛洒高伤干扰弹。',
      stats: { cd: 3, count: 26, dmg: 60, interval: 3, speed: 420, slow: 0.3, spacing: 56, featherDmg: 18 }
    },
    maxBonus: { name: '机翼', desc: '机群飞行更快，干扰弹伤害更高' }
  }
};

const EVO_WEAPONS = {
  weapon_starrain: { id: 'weapon_starrain', name: '星雨导弹阵', color: '#fcd34d', max: 1, stats: { cd: 0.2, count: 3, dmg: 62, pierce: 6, speed: 650, radius: 100, split: 2 }, desc: WEAPONS.weapon_laser.evo.desc },
  weapon_solar: { id: 'weapon_solar', name: '日蚀光轮', color: '#fbbf24', max: 1, stats: { count: 6, dmg: 55, radius: 175, speed: 5.8, hitCd: 0.18, crit: 0.2, burn: 1, crescentCd: 0.8 }, desc: WEAPONS.weapon_saber.evo.desc },
  weapon_stormgrid: { id: 'weapon_stormgrid', name: '雷暴矩阵', color: '#8b5cf6', max: 1, stats: { cd: 1.2, dmg: 110, jumps: 8, range: 380, stun: 0.6, storm: 1, strikeEvery: 4, strikeRadius: 115, staticR: 140, staticDps: 24, staticT: 2.8, rippleJumps: 3, rippleMul: 0.35 }, desc: WEAPONS.weapon_arc.evo.desc },
  weapon_supernova: { id: 'weapon_supernova', name: '焚天反应堆', color: '#f97316', max: 1, stats: { cd: 0.05, dmg: 120, radius: 195, burn: 1, field: 1 }, desc: WEAPONS.weapon_plasma.evo.desc },
  weapon_zero: { id: 'weapon_zero', name: '绝对零度', color: '#a5f3fc', max: 1, stats: { cd: 0.05, dmg: 220, radius: 275, freeze: 1.5, field: 1 }, desc: WEAPONS.weapon_cryo.evo.desc },
  weapon_deathray: { id: 'weapon_deathray', name: '歼星光束', color: '#fff7d6', max: 1, stats: { cd: 1.0, dmg: 70, ticks: 12, range: 1400, width: 68, heal: 1, spin: 2.0 }, desc: WEAPONS.weapon_rail.evo.desc },
  weapon_blight: { id: 'weapon_blight', name: '虫群巢穴', color: '#fb7185', max: 1, stats: { cd: 0.9, dmg: 80, count: 6, radius: 86, nest: 1, heal: 1 }, desc: WEAPONS.weapon_swarm.evo.desc },
  weapon_crimson: { id: 'weapon_crimson', name: '红莲舰刃', color: '#ff6b6b', max: 1, stats: { cd: 0.9, dmg: 90, count: 3, pierce: 8, speed: 610, range: 480, kb: 1 }, desc: WEAPONS.weapon_gyro.evo.desc },
  weapon_singularity: { id: 'weapon_singularity', name: '归零奇点', color: '#e879f9', max: 1, stats: { cd: 3.4, dmg: 70, radius: 310, pull: 1150, dur: 3.0, count: 1, singularity: 1, collapseDmg: 150, collapseR: 400 }, desc: WEAPONS.weapon_grav.evo.desc },
  weapon_javelin: { id: 'weapon_javelin', name: '歼星之矛', color: '#fff7d6', max: 1, stats: { cd: 1.25, dmg: 88, count: 3, pierce: 10, speed: 900, range: 660, heal: 1, size: 1.8, boomRadius: 200, boomDmg: 140, longinus: 1 }, desc: WEAPONS.weapon_spear.evo.desc },
  weapon_nebula: { id: 'weapon_nebula', name: '腐蚀星云', color: '#86efac', max: 1, stats: { cd: 2.0, dmg: 110, count: 1, radius: 230, dur: 3.8, poison: 1, creep: 1 }, desc: WEAPONS.weapon_tox.evo.desc },
  weapon_icepike: { id: 'weapon_icepike', name: '极寒尖塔', color: '#e0faff', max: 1, stats: { cd: 1.35, dmg: 46, count: 12, pierce: 999, speed: 750, freeze: 1.4, spiral: 1, crystal: 1, crystalDelay: 0.55, crystalRadius: 90, crystalDmg: 36, crystalFreeze: 1.2, size: 1.35 }, desc: WEAPONS.weapon_ice.evo.desc },
  weapon_eclipse: { id: 'weapon_eclipse', name: '影刃风暴', color: '#d8b4fe', max: 1, stats: { cd: 0.24, dmg: 28, count: 4, pierce: 1, speed: 900, crit: 0.22, poison: 1, bounce: 3, size: 1.8 }, desc: WEAPONS.weapon_dart.evo.desc },
  weapon_howitzer: { id: 'weapon_howitzer', name: '高爆炮台', color: '#f59e0b', max: 1, stats: { cap: 5, dmg: 16, pellets: 6, interval: 0.25, pierce: 2, spread: 0.9, boomR: 182, kb: 320 }, desc: WEAPONS.weapon_sentry.evo.desc },
  weapon_aces: { id: 'weapon_aces', name: '圣辉机群', color: '#fef9c3', max: 1, stats: { cd: 3, count: 26, dmg: 60, interval: 3, speed: 420, slow: 0.3, spacing: 56, featherDmg: 18 }, desc: WEAPONS.weapon_wing.evo.desc }
};

const WEAPON_CHARS = {
  weapon_laser: 'char_scout',
  weapon_saber: 'char_sentinel',
  weapon_swarm: 'char_brood',
  weapon_gyro: 'char_viper',
  weapon_spear: 'char_bulwark',
  weapon_tox: 'char_blight',
  weapon_ice: 'char_glacier',
  weapon_dart: 'char_wraith'
};

const PASSIVES = {
  passive_coolant: {
    id: 'passive_coolant', name: '冷却核心', color: '#4ade80', max: 6,
    desc: lv => `所有武器冷却 -${12 * lv}%，推进冷却 -${6 * lv}%`
  },
  passive_lockon: {
    id: 'passive_lockon', name: '目标锁定', color: '#fbbf24', max: 6,
    desc: lv => `暴击率 +${8 * lv}%，暴击伤害 +${30 * lv}%`
  },
  passive_coil: {
    id: 'passive_coil', name: '引力线圈', color: '#f472b6', max: 6,
    desc: lv => `能量核心拾取范围 +${75 * lv}px`
  },
  passive_analyser: {
    id: 'passive_analyser', name: '解析核心', color: '#c084fc', max: 6,
    desc: lv => `能量获取 +${18 * lv}%`
  },
  passive_plating: {
    id: 'passive_plating', name: '装甲镀层', color: '#94a3b8', max: 6,
    desc: lv => `每次受击减少 ${3 + Math.floor(2 * lv)} 点伤害`
  },
  passive_nano: {
    id: 'passive_nano', name: '纳米修复', color: '#2dd4bf', max: 6,
    desc: lv => `每秒修复 ${(lv * (0.45 + 0.15 * lv)).toFixed(1)} 点船体`
  },
  passive_bulk: {
    id: 'passive_bulk', name: '扩容装甲', color: '#fb7185', max: 6,
    desc: lv => `最大船体 +${22 * lv}，并立即修复等量船体`
  },
  passive_thrust: {
    id: 'passive_thrust', name: '矢量引擎', color: '#7dd3fc', max: 6,
    desc: lv => `移动速度 +${8 * lv}%`
  },
  passive_multishot: {
    id: 'passive_multishot', name: '多重射击', color: '#a78bfa', max: 6,
    desc: lv => `所有投射物武器额外发射 +${lv} 个投射物`
  },
  passive_spikes: {
    id: 'passive_spikes', name: '反应装甲', color: '#84cc16', max: 6,
    desc: lv => `受击时对周围敌舰反弹 ${6 + lv * 3} 点伤害`
  },
  passive_burst: {
    id: 'passive_burst', name: '殉爆核心', color: '#fb923c', max: 6,
    desc: lv => `击毁敌舰时产生小范围爆炸，造成 ${12 + lv * 5} 点伤害`
  },
  passive_salvage: {
    id: 'passive_salvage', name: '回收协议', color: '#fb7185', max: 6,
    desc: lv => `击毁时 ${1 + (lv - 1)}% 概率修复 1 点船体`
  },
  passive_phase: {
    id: 'passive_phase', name: '相位跃迁', color: '#38bdf8', max: 6,
    desc: lv => `${10 + lv * 5}% 概率完全闪避一次伤害`
  },
  passive_scanner: {
    id: 'passive_scanner', name: '信号扫描', color: '#fbbf24', max: 6,
    desc: lv => `精英出现概率 +${0.5 * lv}%`
  },
  passive_caliber: {
    id: 'passive_caliber', name: '口径强化', color: '#fb923c', max: 6,
    desc: lv => `所有武器与投射物体型 +${12 + lv * 8}%`
  },
  passive_corrode: {
    id: 'passive_corrode', name: '腐蚀弹头', color: '#84cc16', max: 6,
    desc: lv => `持续伤害持续时间 +${8 * lv}%，负面状态效果 +${5 * lv}%`
  },
  passive_ballistics: {
    id: 'passive_ballistics', name: '弹道学', color: '#38bdf8', max: 6,
    desc: lv => `穿透/反弹/连锁次数 +${(0.6 * lv).toFixed(1)}，满级后穿透/反弹/连锁伤害 +15%`
  }
};

const ENEMY_TYPES = {
  enemy_spark: { name: '余烬蜂机', hp: 20, speed: 116, radius: 12, dmg: 9, xp: 2, color: '#fb923c', score: 18, tier: 2.1 },
  enemy_magma: { name: '熔岩炮舰', hp: 52, speed: 58, radius: 17, dmg: 12, xp: 5, color: '#f97316', score: 30, tier: 3.6, melt: true },
  enemy_crystal: { name: '冰晶拦截机', hp: 30, speed: 84, radius: 13, dmg: 10, xp: 4, color: '#bae6fd', score: 24, tier: 2.8, shatter: true },
  enemy_bone: { name: '冰骸战机', hp: 56, speed: 58, radius: 15, dmg: 13, xp: 6, color: '#e0f2fe', score: 34, tier: 4.2, shatter: true },
  enemy_mutant: { name: '腐化蜂机', hp: 38, speed: 88, radius: 13, dmg: 10, xp: 4, color: '#a78bfa', score: 26, tier: 2.6, toxic: true },
  enemy_horror: { name: '触手深渊舰', hp: 118, speed: 46, radius: 22, dmg: 17, xp: 9, color: '#7c3aed', score: 42, tier: 5.1, toxic: true },
  enemy_plague: { name: '瘟疫炮舰', hp: 64, speed: 58, radius: 15, dmg: 13, xp: 8, color: '#c084fc', score: 36, tier: 5.6, ranged: true, toxic: true },
  enemy_guardian: { name: '曙光哨卫机', hp: 90, speed: 54, radius: 20, dmg: 8, xp: 10, color: '#fde68a', score: 44, tier: 5.3, ranged: true },
  enemy_angel: { name: '高阶天使战巡机', hp: 70, speed: 96, radius: 17, dmg: 9, xp: 12, color: '#fff7d6', score: 50, tier: 6.1, ranged: true },
  enemy_blaze: { name: '炽焰飞梭', hp: 22, speed: 122, radius: 12, dmg: 9, xp: 3, color: '#fdba74', score: 20, tier: 2.4 },
  enemy_hound: { name: '熔岩猎机', hp: 46, speed: 138, radius: 15, dmg: 12, xp: 5, color: '#ea580c', score: 30, tier: 3.8 },
  enemy_ash: { name: '灰烬轰炸舰', hp: 52, speed: 62, radius: 15, dmg: 14, xp: 8, color: '#c2410c', score: 38, tier: 5.4, ranged: true },
  enemy_wisp: { name: '霜雾幽灵机', hp: 26, speed: 120, radius: 13, dmg: 9, xp: 4, color: '#bae6fd', score: 22, tier: 2.7, phase: true },
  enemy_tundra: { name: '雪原突击舰', hp: 58, speed: 110, radius: 16, dmg: 13, xp: 6, color: '#e0faff', score: 34, tier: 4.1 },
  enemy_golem: { name: '冰晶泰坦机', hp: 150, speed: 42, radius: 22, dmg: 16, xp: 10, color: '#7dd3fc', score: 46, tier: 5.7 },
  enemy_frost: { name: '冰霜炮舰', hp: 60, speed: 56, radius: 15, dmg: 14, xp: 9, color: '#a5f3fc', score: 40, tier: 5.5, ranged: true },
  enemy_spitter: { name: '毒液喷射舰', hp: 44, speed: 70, radius: 14, dmg: 12, xp: 6, color: '#4ade80', score: 32, tier: 4.0, ranged: true, toxic: true },
  enemy_corruptor: { name: '腐化猎机', hp: 70, speed: 128, radius: 16, dmg: 15, xp: 8, color: '#a855f7', score: 38, tier: 4.8, toxic: true },
  enemy_brute: { name: '瘟疫巨舰', hp: 170, speed: 44, radius: 24, dmg: 20, xp: 12, color: '#6d28d9', score: 52, tier: 6.2, toxic: true },
  enemy_gilt: { name: '黄金哨兵舰', hp: 70, speed: 72, radius: 16, dmg: 8, xp: 10, color: '#fbbf24', score: 42, tier: 5.4, ranged: true },
  enemy_warden: { name: '光之守卫舰', hp: 140, speed: 46, radius: 22, dmg: 14, xp: 12, color: '#fde68a', score: 54, tier: 6.4 },
  enemy_acolyte: { name: '圣殿战巡机', hp: 48, speed: 122, radius: 15, dmg: 10, xp: 7, color: '#fff7d6', score: 36, tier: 4.4 },
  enemy_arbiter: { name: '审判剑机', hp: 80, speed: 92, radius: 17, dmg: 13, xp: 11, color: '#fef3c7', score: 48, tier: 5.8 },
  enemy_swarm: { name: '噬光蜂机', hp: 12, speed: 128, radius: 12, dmg: 8, xp: 1, color: '#c084fc', score: 10, tier: 0 },
  enemy_hulk: { name: '骸骨战机', hp: 28, speed: 82, radius: 14, dmg: 11, xp: 2, color: '#e2e8f0', score: 14, tier: 0.9 },
  enemy_phantom: { name: '相位幽灵机', hp: 24, speed: 108, radius: 13, dmg: 9, xp: 3, color: '#5eead4', score: 16, tier: 1.7, phase: true },
  enemy_gel: { name: '分裂凝胶舰', hp: 38, speed: 64, radius: 16, dmg: 10, xp: 3, color: '#4ade80', score: 18, tier: 2.5, split: true },
  enemy_ram: { name: '自爆飞梭', hp: 20, speed: 98, radius: 13, dmg: 24, xp: 3, color: '#fb923c', score: 22, tier: 3.4, boom: true },
  enemy_void: { name: '虚空召唤舰', hp: 56, speed: 56, radius: 15, dmg: 12, xp: 6, color: '#a78bfa', score: 30, tier: 4.2, ranged: true },
  enemy_bastion: { name: '石像炮舰', hp: 140, speed: 40, radius: 22, dmg: 18, xp: 9, color: '#94a3b8', score: 40, tier: 5.2 }
};

const MONSTER_POOLS = {
  night: ['enemy_swarm', 'enemy_hulk', 'enemy_phantom', 'enemy_gel', 'enemy_ram', 'enemy_void'],
  volcano: ['enemy_spark', 'enemy_blaze', 'enemy_ram', 'enemy_magma', 'enemy_hound', 'enemy_ash'],
  ice: ['enemy_crystal', 'enemy_wisp', 'enemy_bone', 'enemy_tundra', 'enemy_frost', 'enemy_golem'],
  corrupt: ['enemy_mutant', 'enemy_spitter', 'enemy_plague', 'enemy_corruptor', 'enemy_horror', 'enemy_brute'],
  sanctum: ['enemy_guardian', 'enemy_acolyte', 'enemy_angel', 'enemy_gilt', 'enemy_arbiter', 'enemy_warden']
};

const CHARACTERS = [
  {
    id: 'char_scout', name: '星语者', tag: '彗星侦察舰', color: '#67e8f9', start: 'weapon_laser',
    desc: '开局装备追踪激光。激光系武器更早成形，能量获取领先。',
    bonus: '伤害 +10% · 能量 +10%',
    stats: { dmgMul: 1.1, xpMul: 1.1 },
    cost: 0
  },
  {
    id: 'char_sentinel', name: '守夜人', tag: '月环护卫舰', color: '#fda4af', start: 'weapon_saber',
    desc: '开局装备环绕光刃。近身火力凶猛，生存能力扎实。',
    bonus: '船体 +30 · 装甲 +1 · 移速 +5%',
    stats: { hp: 30, armor: 1, speedMul: 1.05 },
    cost: 1500
  },
  {
    id: 'char_brood', name: '纳米使徒', tag: '蜂群母舰', color: '#f87171', start: 'weapon_swarm',
    desc: '开局装备纳米虫群。回收与暴击构筑，越战越勇。',
    bonus: '每秒修复 1 船体 · 暴击 +8%',
    stats: { regen: 1, crit: 0.08 },
    cost: 2200
  },
  {
    id: 'char_viper', name: '逐月者', tag: '高速截击舰', color: '#fbbf24', start: 'weapon_gyro',
    desc: '开局装备回旋机炮。身法迅捷，武器冷却更快。',
    bonus: '移速 +12% · 冷却 -8%',
    stats: { speedMul: 1.12, hasteMul: 1.08 },
    cost: 3200
  },
  {
    id: 'char_bulwark', name: '破晓者', tag: '重装无畏舰', color: '#fde68a', start: 'weapon_spear',
    desc: '开局装备光子长矛。贯穿敌舰，装甲更厚。',
    bonus: '伤害 +12% · 船体 +25',
    stats: { dmgMul: 1.12, hp: 25 },
    cost: 4600
  },
  {
    id: 'char_blight', name: '疫蚀使', tag: '生化轰炸舰', color: '#86efac', start: 'weapon_tox',
    desc: '开局装备毒蚀气云。让腐蚀覆盖战场，持续消耗敌舰。',
    bonus: '每秒修复 1 · 能量 +10%',
    stats: { regen: 1, xpMul: 1.1 },
    cost: 6200
  },
  {
    id: 'char_glacier', name: '极寒行者', tag: '极寒巡洋舰', color: '#a5f3fc', start: 'weapon_ice',
    desc: '开局装备极寒冰晶。极寒弹幕冻结靠近的一切。',
    bonus: '冷却 -10% · 伤害 +8%',
    stats: { hasteMul: 1.1, dmgMul: 1.08 },
    cost: 8200
  },
  {
    id: 'char_wraith', name: '暗影猎手', tag: '隐形刺客舰', color: '#c4b5fd', start: 'weapon_dart',
    desc: '开局装备光子飞刃。高频连射，刀刀致命。',
    bonus: '暴击 +10% · 移速 +8%',
    stats: { crit: 0.1, speedMul: 1.08 },
    cost: 10800
  }
];

const BOSS_DEFS = {
  boss_queen: { name: '湮灭虫后', color: '#ff4d6d', hpMul: 1, speed: 70, dmg: 26, radius: 46 },
  boss_forge: { name: '恒星锻造者', color: '#fb923c', hpMul: 1, speed: 62, dmg: 28, radius: 52, enrage: 0.5 },
  boss_glacier: { name: '冰霜泰坦舰', color: '#a5f3fc', hpMul: 1, speed: 54, dmg: 24, radius: 50 },
  boss_nesteye: { name: '腐蚀母巢之眼', color: '#a78bfa', hpMul: 1, speed: 58, dmg: 27, radius: 44 },
  boss_archon: { name: '远古审判舰', color: '#fde68a', hpMul: 1, speed: 76, dmg: 32, radius: 48 }
};

const LEVELS = [
  { id: 'level_s1', name: '虚空坟场', desc: '漂浮的残骸与废弃舰船散落其中。', boss: 'boss_queen', theme: 'night', mods: { gold: 1, hp: 1, speed: 1 } },
  { id: 'level_s2', name: '恒星熔炉', desc: '熔岩行星，喷发的等离子火柱与灼热地壳不断蔓延。', boss: 'boss_forge', theme: 'volcano', mods: { gold: 1.15, hp: 1, speed: 1 } },
  { id: 'level_s3', name: '冰封卫星', desc: '永冻废墟，冰晶与断裂舰骨阻挡航路。', boss: 'boss_glacier', theme: 'ice', mods: { gold: 1.2, hp: 1, speed: 0.95 } },
  { id: 'level_s4', name: '腐化星云', desc: '紫色腐蚀星云，毒池与扭曲的异星触须遍布。', boss: 'boss_nesteye', theme: 'corrupt', mods: { gold: 1.3, hp: 1, speed: 1 } },
  { id: 'level_s5', name: '机械圣殿', desc: '远古机械圣殿，激光柱与破碎王座镇守终点。', boss: 'boss_archon', theme: 'sanctum', mods: { gold: 1.4, hp: 1, speed: 1 } }
];

const META_UPGRADES = [
  { id: 'meta_power', name: '火力', color: '#ff5f8f', max: 5, cost: l => Math.round((55 + l * 35) * 21), desc: l => `所有伤害 +${6 + l * 3}%` },
  { id: 'meta_vigor', name: '装甲', color: '#53f0a1', max: 5, cost: l => Math.round((45 + l * 25) * 21), desc: l => `最大船体 +${12 + l * 6}` },
  { id: 'meta_speed', name: '引擎', color: '#37e0ff', max: 4, cost: l => Math.round((40 + l * 22) * 21), desc: l => `移动速度 +${3 + l * 2}%` },
  { id: 'meta_luck', name: '掠夺协议', color: '#ffcf5c', max: 5, cost: l => Math.round((35 + l * 25) * 21), desc: l => `星币获取 +${8 + l * 5}%` },
  { id: 'meta_wisdom', name: '解析核心', color: '#b78bff', max: 5, cost: l => Math.round((50 + l * 30) * 21), desc: l => `能量获取 +${6 + l * 3}%` },
  { id: 'meta_crit', name: '锁定模块', color: '#fbbf24', max: 4, cost: l => Math.round((55 + l * 30) * 21), desc: l => `暴击率 +${2 + l}%，暴击伤害 +${10 + l * 6}%` },
  { id: 'meta_haste', name: '冷却回路', color: '#4ade80', max: 4, cost: l => Math.round((50 + l * 25) * 21), desc: l => `武器冷却速度 +${4 + l * 2}%` },
  { id: 'meta_magnet', name: '引力线圈', color: '#f472b6', max: 4, cost: l => Math.round((40 + l * 20) * 21), desc: l => `拾取范围 +${25 + l * 15}px` },
  { id: 'meta_regen', name: '纳米修复', color: '#2dd4bf', max: 3, cost: l => Math.round((45 + l * 25) * 21), desc: l => `每秒修复 ${(0.2 + l * 0.1).toFixed(1)} 船体` },
  { id: 'meta_armor', name: '复合装甲', color: '#94a3b8', max: 4, cost: l => Math.round((40 + l * 22) * 21), desc: l => `每次受击减伤 ${(1 + l * 0.5).toFixed(1)}` },
  { id: 'meta_leech', name: '回收协议', color: '#fb7185', max: 3, cost: l => Math.round((55 + l * 30) * 21), desc: l => `击毁时有 ${2 + l}% 概率修复 1 船体` },
  { id: 'meta_revive', name: '备用舰体', color: '#53f0a1', max: 3, cost: l => Math.round((120 + l * 80) * 21), desc: l => `每局可重启 ${l + 1} 次，重启后修复 30% 船体并短暂无敌` },
  { id: 'meta_refresh', name: '重掷协议', color: '#37e0ff', max: 5, cost: l => 3000, desc: l => `拥有 ${l} 次升级刷新机会，使用后消耗` }
];

const STAT_BOOSTS = {
  stat_dmg: { name: '火力印记', color: '#ff5f8f', amount: 0.09, desc: '所有伤害 +9%' },
  stat_hp: { name: '船体印记', color: '#53f0a1', amount: 16, desc: '最大船体 +16，并修复 16' },
  stat_speed: { name: '引擎印记', color: '#37e0ff', amount: 0.07, desc: '移动速度 +7%' },
  stat_crit: { name: '锁定印记', color: '#fbbf24', amount: 0.05, desc: '暴击率 +5%，暴击伤害 +15%' },
  stat_haste: { name: '冷却印记', color: '#4ade80', amount: 0.1, desc: '武器冷却 -10%' },
  stat_pickup: { name: '引力印记', color: '#f472b6', amount: 34, desc: '拾取范围 +34px' }
};
