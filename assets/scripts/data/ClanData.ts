import { Color } from 'cc';

export interface ClanData {
  id: string;
  name: string;
  color: Color;
  desc: string;
}

export const CLANS: ClanData[] = [
  {
    id: 'sting',
    name: '刺蜂宗',
    color: new Color(230, 100, 70),
    desc: '以狂暴蜂群与毒刺压制敌人的进攻氏族。'
  },
  {
    id: 'spider',
    name: '幽蛛宗',
    color: new Color(140, 90, 180),
    desc: '潜伏于阴影，以伏击与剧毒消磨对手的暗杀氏族。'
  },
  {
    id: 'moth',
    name: '幻蝶宗',
    color: new Color(240, 160, 200),
    desc: '以鳞粉治愈同伴、以魅惑扰乱敌阵的支援氏族。'
  }
];
