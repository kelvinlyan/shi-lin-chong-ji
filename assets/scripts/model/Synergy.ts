import { UnitInstance } from './UnitInstance';

export interface SynergyData {
  id: string;
  name: string;
  desc: string;
  check: (units: UnitInstance[]) => boolean;
}

export const SYNERGIES: SynergyData[] = [
  {
    id: 'sting3',
    name: '蜂群狂怒',
    desc: '场上有3个刺蜂宗单位时，所有友方攻击+2。',
    check: units => units.filter(u => u.clanId === 'sting').length >= 3
  },
  {
    id: 'spider3',
    name: '蛛网密布',
    desc: '场上有3个幽蛛宗单位时，中毒伤害+2。',
    check: units => units.filter(u => u.clanId === 'spider').length >= 3
  },
  {
    id: 'moth3',
    name: '鳞粉幻境',
    desc: '场上有3个幻蝶宗单位时，所有友方生命上限+5，每回合恢复3点生命。',
    check: units => units.filter(u => u.clanId === 'moth').length >= 3
  },
  {
    id: 'sting_spider',
    name: '毒刺蛛网',
    desc: '刺蜂宗与幽蛛宗各至少1个时，友方对虚弱目标额外造成2点伤害。',
    check: units => units.some(u => u.clanId === 'sting') && units.some(u => u.clanId === 'spider')
  },
  {
    id: 'spider_moth',
    name: '幽蝶共生',
    desc: '幽蛛宗与幻蝶宗各至少1个时，友方攻击中毒目标吸血2点。',
    check: units => units.some(u => u.clanId === 'spider') && units.some(u => u.clanId === 'moth')
  }
];
