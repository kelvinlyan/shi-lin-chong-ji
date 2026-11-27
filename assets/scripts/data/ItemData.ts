export type ItemType = 'equip' | 'trinket' | 'heal' | 'unit' | 'essence';

export interface ItemEffect {
  hp?: number;
  atk?: number;
  range?: number;
  speed?: number;
  healAmount?: number;
  essence?: number;
}

export interface ItemData {
  id: string;
  name: string;
  type: ItemType;
  cost: number;
  desc: string;
  effect: ItemEffect;
}

export const ITEMS: ItemData[] = [
  // 装备（单位最多2件）
  { id: 'eq_stinger', name: '锐针鞘', type: 'equip', cost: 10, desc: '攻击+2', effect: { atk: 2 } },
  { id: 'eq_shell', name: '硬甲壳', type: 'equip', cost: 10, desc: '生命上限+8', effect: { hp: 8 } },
  { id: 'eq_wing', name: '薄翼', type: 'equip', cost: 12, desc: '速度+2', effect: { speed: 2 } },
  { id: 'eq_longbow', name: '虫丝长弓', type: 'equip', cost: 14, desc: '射程+1', effect: { range: 1 } },
  { id: 'eq_poison_gland', name: '毒腺囊', type: 'equip', cost: 12, desc: '攻击额外叠加1层中毒', effect: {} },
  { id: 'eq_vamp_fang', name: '吮血颚', type: 'equip', cost: 14, desc: '造成伤害时自身恢复2点生命', effect: {} },
  // 饰品（全局被动）
  { id: 'tr_nectar_jar', name: '花蜜罐', type: 'trinket', cost: 12, desc: '每场战斗胜利后额外获得3花蜜', effect: {} },
  { id: 'tr_essence_stone', name: '精华石', type: 'trinket', cost: 12, desc: '每场战斗胜利后额外获得1生命精华', effect: {} },
  { id: 'tr_antidote', name: '清毒粉', type: 'trinket', cost: 10, desc: '友方受到的中毒伤害-1', effect: {} },
  { id: 'tr_warmth', name: '暖房囊', type: 'trinket', cost: 10, desc: '休息时多恢复20%生命', effect: {} },
  { id: 'tr_initiative', name: '晨露沙漏', type: 'trinket', cost: 14, desc: '所有友方速度+1', effect: { speed: 1 } },
  { id: 'tr_life', name: '孢子护符', type: 'trinket', cost: 14, desc: '所有友方生命上限+4', effect: { hp: 4 } },
  // 消耗品/商品
  { id: 'heal_salve', name: '蜜浆药膏', type: 'heal', cost: 6, desc: '治疗指定单位10点生命', effect: { healAmount: 10 } },
  { id: 'revive_dew', name: '复活露', type: 'heal', cost: 8, desc: '复活一个阵亡单位并恢复至30%生命', effect: { healAmount: 0 } },
  { id: 'essence_shard', name: '生命碎片', type: 'essence', cost: 10, desc: '获得3生命精华', effect: { essence: 3 } }
];

export function getItem(id: string): ItemData {
  return ITEMS.find(i => i.id === id)!;
}
