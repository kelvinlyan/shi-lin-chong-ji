import { newUid } from '../Util';
import { UnitData } from '../data/UnitData';
import { getItem } from '../data/ItemData';
import { GameManager } from '../GameManager';

export interface StatusMap {
  poison: number;
  weaken: number;
  charm: number;
  root: number;
  stealth: number;
}

export class UnitInstance {
  uid: string;
  dataId: string;
  name: string;
  clanId: string;
  baseHp: number;
  maxHp: number;
  hp: number;
  baseAtk: number;
  atk: number;
  baseRange: number;
  range: number;
  move: number;
  baseSpeed: number;
  speed: number;
  tags: string[];
  abilityName: string;
  abilityDesc: string;
  isPlayer: boolean;
  status: Partial<StatusMap>;
  equips: string[];
  col = -1;
  row = -1;
  hasAmbushed = false;

  constructor(data: UnitData, isPlayer: boolean) {
    this.uid = newUid(isPlayer ? 'p' : 'e');
    this.dataId = data.id;
    this.name = data.name;
    this.clanId = data.clanId;
    this.baseHp = data.hp;
    this.maxHp = data.hp;
    this.hp = data.hp;
    this.baseAtk = data.atk;
    this.atk = data.atk;
    this.baseRange = data.range;
    this.range = data.range;
    this.move = data.move;
    this.baseSpeed = data.speed;
    this.speed = data.speed;
    this.tags = [...data.tags];
    this.abilityName = data.abilityName;
    this.abilityDesc = data.abilityDesc;
    this.isPlayer = isPlayer;
    this.status = {};
    this.equips = [];
    if (this.tags.includes('stealth')) {
      this.status.stealth = 99;
    }
    this.refreshStats();
  }

  refreshStats() {
    const run = GameManager.run;
    let hpBonus = 0;
    let atkBonus = 0;
    let rangeBonus = 0;
    let speedBonus = 0;

    for (const id of this.equips) {
      const item = getItem(id);
      if (item) {
        hpBonus += item.effect.hp || 0;
        atkBonus += item.effect.atk || 0;
        rangeBonus += item.effect.range || 0;
        speedBonus += item.effect.speed || 0;
      }
    }

    if (run && run.inventory.trinkets.includes('tr_life')) hpBonus += 4;
    if (run && run.inventory.trinkets.includes('tr_initiative')) speedBonus += 1;

    const oldMax = this.maxHp;
    this.maxHp = this.baseHp + hpBonus;
    this.atk = this.baseAtk + atkBonus;
    this.range = this.baseRange + rangeBonus;
    this.speed = this.baseSpeed + speedBonus;
    if (this.maxHp > oldMax) {
      this.hp += this.maxHp - oldMax;
    }
    if (this.hp > this.maxHp) this.hp = this.maxHp;
  }

  isAlive(): boolean {
    return this.hp > 0;
  }

  isRanged(): boolean {
    return this.range > 1 || this.tags.includes('ranged');
  }

  effectiveAtk(): number {
    let a = this.atk;
    if (this.status.weaken && this.status.weaken > 0) a -= 2;
    return Math.max(0, a);
  }

  addEquip(equipId: string) {
    if (this.equips.length >= 2) return false;
    this.equips.push(equipId);
    return true;
  }
}
