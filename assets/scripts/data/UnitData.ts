export interface UnitData {
  id: string;
  name: string;
  clanId: string;
  hp: number;
  atk: number;
  range: number;
  move: number;
  speed: number;
  tags: string[];
  abilityName: string;
  abilityDesc: string;
}

export const UNITS: UnitData[] = [
  // 刺蜂宗
  {
    id: 'bee_soldier',
    name: '兵蜂',
    clanId: 'sting',
    hp: 28,
    atk: 7,
    range: 1,
    move: 1,
    speed: 8,
    tags: ['melee'],
    abilityName: '毒刺',
    abilityDesc: '攻击时对目标叠加1层中毒。'
  },
  {
    id: 'bee_hunter',
    name: '猎蜂',
    clanId: 'sting',
    hp: 22,
    atk: 9,
    range: 1,
    move: 2,
    speed: 10,
    tags: ['melee'],
    abilityName: '掠食',
    abilityDesc: '若攻击击杀目标，自身恢复5点生命。'
  },
  {
    id: 'bee_queen',
    name: '蜂后',
    clanId: 'sting',
    hp: 34,
    atk: 5,
    range: 2,
    move: 1,
    speed: 6,
    tags: ['ranged'],
    abilityName: '蜂威',
    abilityDesc: '每回合开始时令生命最低的敌人获得虚弱。'
  },
  // 幽蛛宗
  {
    id: 'spider_web',
    name: '织网蛛',
    clanId: 'spider',
    hp: 24,
    atk: 6,
    range: 2,
    move: 1,
    speed: 7,
    tags: ['ranged'],
    abilityName: '缚网',
    abilityDesc: '攻击时50%几率令目标缠绕1回合。'
  },
  {
    id: 'spider_shadow',
    name: '影蛛',
    clanId: 'spider',
    hp: 20,
    atk: 8,
    range: 1,
    move: 2,
    speed: 11,
    tags: ['melee', 'stealth'],
    abilityName: '伏击',
    abilityDesc: '每场战斗的首次攻击额外造成4点伤害。'
  },
  {
    id: 'spider_venom',
    name: '毒蛊蛛',
    clanId: 'spider',
    hp: 26,
    atk: 6,
    range: 2,
    move: 1,
    speed: 7,
    tags: ['ranged'],
    abilityName: '毒瘴',
    abilityDesc: '攻击时给目标及相邻敌人各叠加1层中毒。'
  },
  // 幻蝶宗
  {
    id: 'moth_heal',
    name: '萤粉蝶',
    clanId: 'moth',
    hp: 24,
    atk: 4,
    range: 2,
    move: 1,
    speed: 8,
    tags: ['ranged', 'support'],
    abilityName: '鳞粉',
    abilityDesc: '每回合开始时治疗生命值最低的友方4点生命。'
  },
  {
    id: 'moth_charm',
    name: '魅蝶',
    clanId: 'moth',
    hp: 22,
    atk: 5,
    range: 2,
    move: 1,
    speed: 8,
    tags: ['ranged'],
    abilityName: '惑香',
    abilityDesc: '攻击时50%几率令目标魅惑1回合。'
  },
  {
    id: 'moth_cocoon',
    name: '茧蛹医',
    clanId: 'moth',
    hp: 30,
    atk: 4,
    range: 1,
    move: 1,
    speed: 5,
    tags: ['melee', 'support'],
    abilityName: '茧护',
    abilityDesc: '每回合开始时为所有友方恢复2点生命。'
  }
];

export function getUnitData(id: string): UnitData {
  return UNITS.find(u => u.id === id)!;
}

export function unitsOfClan(clanId: string): UnitData[] {
  return UNITS.filter(u => u.clanId === clanId);
}
