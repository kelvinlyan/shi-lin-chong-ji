import { director, Color, Vec2 } from 'cc';
import { RunState } from './model/RunState';
import { UnitInstance } from './model/UnitInstance';
import { UnitData } from './data/UnitData';
import { BattleResult } from './model/BattleState';
import { HexCoord } from './model/Hex';
import { RunContext } from './RunContext';
import { newUid } from './Util';

export interface PendingBattle {
  enemyDataIds: string[];
  nectarReward: number;
  isBoss: boolean;
  fieldedUnits?: UnitInstance[];
  fieldedPositions?: HexCoord[];
}

export interface PendingReward {
  nectar: number;
  equipIds?: string[];
  draftOptions?: UnitData[];
}

export class GameManager {
  static get run(): RunState | null { return RunContext.run as RunState | null; }
  static set run(value: RunState | null) { RunContext.run = value; }
  static pendingBattle: PendingBattle | null = null;
  static pendingReward: PendingReward | null = null;
  static lastBattleResult: BattleResult | null = null;

  static newUid(prefix = 'u'): string {
    return newUid(prefix);
  }

  static startRun(primaryClanId: string, secondaryClanId: string, starters: UnitData[]) {
    this.run = new RunState(primaryClanId, secondaryClanId);
    for (const data of starters) {
      this.run.units.push(new UnitInstance(data, true));
    }
  }

  static goScene(name: string) {
    director.loadScene(name);
  }

  static getLivingPlayerUnits(): UnitInstance[] {
    return this.run ? this.run.units.filter(u => u.isPlayer && u.hp > 0) : [];
  }

  static getAllPlayerUnits(): UnitInstance[] {
    return this.run ? this.run.units.filter(u => u.isPlayer) : [];
  }

  static addPlayerUnit(data: UnitData) {
    if (this.run) {
      this.run.units.push(new UnitInstance(data, true));
    }
  }

  static addEquipment(equipId: string) {
    if (this.run) {
      this.run.inventory.equips.push(equipId);
    }
  }

  static addTrinket(trinketId: string) {
    if (this.run) {
      this.run.inventory.trinkets.push(trinketId);
    }
  }

  static spendNectar(amount: number): boolean {
    if (!this.run || this.run.nectar < amount) return false;
    this.run.nectar -= amount;
    return true;
  }

  static spendLifeEssence(amount: number): boolean {
    if (!this.run || this.run.lifeEssence < amount) return false;
    this.run.lifeEssence -= amount;
    return true;
  }

  static healUnit(unit: UnitInstance, amount: number) {
    unit.hp = Math.min(unit.maxHp, unit.hp + amount);
  }

  static reviveUnit(unit: UnitInstance) {
    unit.hp = Math.max(1, Math.floor(unit.maxHp * 0.3));
  }

  static applyRunBuffs() {
    for (const unit of this.getAllPlayerUnits()) {
      unit.refreshStats();
    }
  }

  static equipUnit(unit: UnitInstance, equipId: string): boolean {
    const added = unit.addEquip(equipId);
    if (added) {
      const idx = this.run!.inventory.equips.indexOf(equipId);
      if (idx >= 0) this.run!.inventory.equips.splice(idx, 1);
      this.applyRunBuffs();
    }
    return added;
  }

  static colorForClan(clanId: string): Color {
    switch (clanId) {
      case 'sting': return new Color(230, 100, 70);
      case 'spider': return new Color(140, 90, 180);
      case 'moth': return new Color(240, 160, 200);
      default: return new Color(180, 180, 180);
    }
  }

  static hexToPixel(c: number, r: number, size: number, origin: Vec2): Vec2 {
    const xOffset = (r % 2 === 0 ? 0 : size * 1.732 / 2);
    const x = origin.x + c * size * 1.732 + xOffset;
    const y = origin.y + r * size * 1.5;
    return new Vec2(x, y);
  }
}
