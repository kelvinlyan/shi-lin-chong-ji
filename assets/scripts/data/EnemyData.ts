import { UnitData } from './UnitData';

export interface EnemyData extends UnitData {
  rewardNectar: number;
  isBoss: boolean;
}

export const ENEMIES: EnemyData[] = [
  // 普通菌类敌人
  {
    id: 'fung_sporeling',
    name: '孢子蛹',
    clanId: 'fungus',
    hp: 18,
    atk: 5,
    range: 1,
    move: 1,
    speed: 5,
    tags: ['melee'],
    abilityName: '孢子爆',
    abilityDesc: '阵亡时对相邻敌人造成3点伤害。',
    rewardNectar: 8,
    isBoss: false
  },
  {
    id: 'fung_hyphae',
    name: '菌丝体',
    clanId: 'fungus',
    hp: 24,
    atk: 6,
    range: 1,
    move: 1,
    speed: 4,
    tags: ['melee'],
    abilityName: '缠绕菌丝',
    abilityDesc: '攻击时30%几率缠绕目标。',
    rewardNectar: 10,
    isBoss: false
  },
  {
    id: 'fung_shooter',
    name: '喷孢虫',
    clanId: 'fungus',
    hp: 16,
    atk: 5,
    range: 2,
    move: 1,
    speed: 6,
    tags: ['ranged'],
    abilityName: '毒孢',
    abilityDesc: '攻击时叠加1层中毒。',
    rewardNectar: 9,
    isBoss: false
  },
  {
    id: 'fung_brute',
    name: '菌菇巨甲',
    clanId: 'fungus',
    hp: 36,
    atk: 8,
    range: 1,
    move: 1,
    speed: 3,
    tags: ['melee'],
    abilityName: '重砸',
    abilityDesc: '攻击时使目标虚弱1回合。',
    rewardNectar: 15,
    isBoss: false
  },
  // Boss
  {
    id: 'fung_boss',
    name: '腐殖巨蕈',
    clanId: 'fungus',
    hp: 75,
    atk: 9,
    range: 1,
    move: 1,
    speed: 4,
    tags: ['melee'],
    abilityName: '疫病孢子',
    abilityDesc: '每回合开始时对所有敌方单位叠加1层中毒。',
    rewardNectar: 50,
    isBoss: true
  }
];

export function getEnemy(id: string): EnemyData {
  return ENEMIES.find(e => e.id === id)!;
}

export function makeNormalEncounter(): string[] {
  const pool = ['fung_sporeling', 'fung_hyphae', 'fung_shooter'];
  const count = Math.random() < 0.5 ? 2 : 3;
  const result: string[] = [];
  for (let i = 0; i < count; i++) {
    result.push(pool[Math.floor(Math.random() * pool.length)]);
  }
  return result;
}

export function makeEliteEncounter(): string[] {
  return ['fung_brute', 'fung_shooter', 'fung_sporeling'];
}

export function makeBossEncounter(): string[] {
  return ['fung_boss', 'fung_shooter', 'fung_sporeling'];
}
