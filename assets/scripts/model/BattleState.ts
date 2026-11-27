import { UnitInstance, StatusMap } from './UnitInstance';
import { EnemyData, getEnemy } from '../data/EnemyData';
import { HexCoord, hexNeighbors, hexDistance } from './Hex';
import { GameManager } from '../GameManager';
import { SYNERGIES } from './Synergy';

const SYNERGY_LOOKUP: Record<string, { check: (units: UnitInstance[]) => boolean }> = {};
for (const s of SYNERGIES) SYNERGY_LOOKUP[s.id] = s;

export interface BattleResult {
  won: boolean;
  playerDeadIds: string[];
}

export interface BattleAction {
  type: 'start' | 'move' | 'attack' | 'damage' | 'heal' | 'status' | 'death' | 'end';
  unit?: UnitInstance;
  target?: UnitInstance;
  pos?: HexCoord;
  amount?: number;
  status?: keyof StatusMap;
  stacks?: number;
  log: string;
}

export class BattleState {
  units: UnitInstance[] = [];
  grid = new Map<string, UnitInstance>();
  order: UnitInstance[] = [];
  turnIndex = 0;
  winner: 'player' | 'enemy' | null = null;
  playerCount = 0;
  enemyCount = 0;

  constructor(playerUnits: UnitInstance[], enemyDataIds: string[]) {
    this.units = [...playerUnits];
    for (const id of enemyDataIds) {
      this.units.push(new UnitInstance(getEnemy(id), false));
    }
  }

  setupPlayerPositions(positions: HexCoord[]) {
    const players = this.units.filter(u => u.isPlayer);
    for (let i = 0; i < players.length && i < positions.length; i++) {
      this.setUnitAt(positions[i].c, positions[i].r, players[i]);
    }

    const enemies = this.units.filter(u => !u.isPlayer);
    const enemyCols = [5, 6];
    const enemyRows = [0, 1, 2, 3];
    let ei = 0;
    for (const c of enemyCols) {
      for (const r of enemyRows) {
        if (ei >= enemies.length) break;
        this.setUnitAt(c, r, enemies[ei]);
        ei++;
      }
    }

    this.order = [...this.units].sort((a, b) => b.speed - a.speed || a.uid.localeCompare(b.uid));
    this.playerCount = players.length;
    this.enemyCount = enemies.length;
  }

  key(c: number, r: number): string {
    return `${c},${r}`;
  }

  getUnitAt(c: number, r: number): UnitInstance | undefined {
    return this.grid.get(this.key(c, r));
  }

  setUnitAt(c: number, r: number, unit: UnitInstance) {
    if (unit.col >= 0 && unit.row >= 0) {
      this.grid.delete(this.key(unit.col, unit.row));
    }
    unit.col = c;
    unit.row = r;
    this.grid.set(this.key(c, r), unit);
  }

  moveUnit(unit: UnitInstance, c: number, r: number) {
    this.setUnitAt(c, r, unit);
  }

  aliveUnits(): UnitInstance[] {
    return this.units.filter(u => u.hp > 0);
  }

  enemiesOf(unit: UnitInstance): UnitInstance[] {
    return this.aliveUnits().filter(u => u.isPlayer !== unit.isPlayer);
  }

  alliesOf(unit: UnitInstance): UnitInstance[] {
    return this.aliveUnits().filter(u => u.isPlayer === unit.isPlayer && u.uid !== unit.uid);
  }

  processNextTurn(): BattleAction[] {
    const result: BattleAction[] = [];
    if (this.winner) return result;

    const unit = this.nextAliveUnit();
    if (!unit) {
      this.turnIndex = 0;
      return result;
    }

    this.applyStartOfTurn(unit, result);
    if (unit.hp <= 0) {
      this.advanceTurn();
      return result;
    }

    const foes = this.enemiesOf(unit);
    const friends = this.alliesOf(unit);

    if (unit.status.charm && unit.status.charm > 0) {
      const target = this.findNearest(friends, unit);
      if (target && hexDistance({ c: unit.col, r: unit.row }, { c: target.col, r: target.row }) <= unit.range) {
        this.attack(unit, target, result);
      } else if (target) {
        this.stepToward(unit, target, result);
      }
      unit.status.charm = 0;
    } else if (foes.length > 0) {
      const inRange = foes.filter(f => hexDistance({ c: unit.col, r: unit.row }, { c: f.col, r: f.row }) <= unit.range && !this.isConcealed(f, unit));
      if (inRange.length > 0) {
        const target = inRange.sort((a, b) => a.hp - b.hp || hexDistance({ c: unit.col, r: unit.row }, { c: a.col, r: a.row }) - hexDistance({ c: unit.col, r: unit.row }, { c: b.col, r: b.row }))[0];
        this.attack(unit, target, result);
      } else {
        const nearest = this.findNearest(foes, unit);
        if (nearest) this.stepToward(unit, nearest, result);
      }
    }

    for (const key of Object.keys(unit.status) as (keyof StatusMap)[]) {
      if (key !== 'poison' && unit.status[key]! > 0) {
        unit.status[key]!--;
      }
    }

    this.advanceTurn();
    this.checkWinner(result);
    return result;
  }

  private nextAliveUnit(): UnitInstance | null {
    for (let i = 0; i < this.order.length; i++) {
      const idx = (this.turnIndex + i) % this.order.length;
      const u = this.order[idx];
      if (u.hp > 0) return u;
    }
    return null;
  }

  private advanceTurn() {
    this.turnIndex = (this.turnIndex + 1) % this.order.length;
  }

  private applyStartOfTurn(unit: UnitInstance, out: BattleAction[]) {
    if (unit.status.poison && unit.status.poison > 0) {
      let reduce = this.hasTrinket('tr_antidote') && unit.isPlayer ? 1 : 0;
      let dmg = 2 * unit.status.poison;
      if (!unit.isPlayer && this.synergyActive('spider3')) dmg += 2;
      const actual = Math.max(1, dmg - reduce);
      unit.hp -= actual;
      out.push({ type: 'damage', unit, amount: actual, log: `${unit.name} 因中毒受到 ${actual} 点伤害。` });
    }

    if (unit.isPlayer) {
      if (unit.dataId === 'moth_heal') {
        const targets = this.alliesOf(unit).sort((a, b) => a.hp - b.hp);
        if (targets.length > 0) {
          const t = targets[0];
          const heal = 4;
          t.hp = Math.min(t.maxHp, t.hp + heal);
          out.push({ type: 'heal', unit, target: t, amount: heal, log: `${unit.name} 的鳞粉治愈了 ${t.name} ${heal} 点生命。` });
        }
      }
      if (unit.dataId === 'moth_cocoon') {
        for (const ally of this.alliesOf(unit).concat(unit)) {
          const heal = 2;
          ally.hp = Math.min(ally.maxHp, ally.hp + heal);
          out.push({ type: 'heal', unit, target: ally, amount: heal, log: `${unit.name} 的茧护恢复了 ${ally.name} ${heal} 点生命。` });
        }
      }
      if (unit.dataId === 'bee_queen') {
        const targets = this.enemiesOf(unit).sort((a, b) => a.hp - b.hp);
        if (targets.length > 0) {
          const t = targets[0];
          t.status.weaken = 1;
          out.push({ type: 'status', unit, target: t, status: 'weaken', stacks: 1, log: `${unit.name} 的蜂威令 ${t.name} 虚弱。` });
        }
      }
      if (this.synergyActive('moth3')) {
        for (const ally of this.units.filter(u => u.isPlayer && u.hp > 0)) {
          const heal = 3;
          ally.hp = Math.min(ally.maxHp, ally.hp + heal);
          out.push({ type: 'heal', unit, target: ally, amount: heal, log: `鳞粉幻境令 ${ally.name} 恢复 ${heal} 点生命。` });
        }
      }
    }

    if (unit.dataId === 'fung_boss' && !unit.isPlayer) {
      for (const p of this.units.filter(u => u.isPlayer && u.hp > 0)) {
        p.status.poison = (p.status.poison || 0) + 1;
        out.push({ type: 'status', unit, target: p, status: 'poison', stacks: p.status.poison, log: `${unit.name} 散播疫病孢子，${p.name} 中毒加深。` });
      }
    }
  }

  private attack(attacker: UnitInstance, defender: UnitInstance, out: BattleAction[]) {
    let dmg = attacker.effectiveAtk();

    if (attacker.dataId === 'spider_shadow' && !attacker.hasAmbushed) {
      dmg += 4;
      attacker.hasAmbushed = true;
    }

    if (attacker.isPlayer && this.synergyActive('sting3')) {
      dmg += 2;
    }

    if (attacker.isPlayer && this.synergyActive('sting_spider') && defender.status.weaken && defender.status.weaken > 0) {
      dmg += 2;
    }

    if (attacker.equips.includes('eq_vamp_fang')) {
      attacker.hp = Math.min(attacker.hp + 2, attacker.maxHp);
      out.push({ type: 'heal', unit: attacker, target: attacker, amount: 2, log: `${attacker.name} 吮血颚汲取 2 点生命。` });
    }

    defender.hp -= dmg;
    out.push({ type: 'attack', unit: attacker, target: defender, log: `${attacker.name} 攻击 ${defender.name}。` });
    out.push({ type: 'damage', unit: defender, amount: dmg, log: `${defender.name} 受到 ${dmg} 点伤害。` });

    if (attacker.isPlayer && this.synergyActive('spider_moth') && defender.status.poison && defender.status.poison > 0) {
      attacker.hp = Math.min(attacker.hp + 2, attacker.maxHp);
      out.push({ type: 'heal', unit: attacker, target: attacker, amount: 2, log: `${attacker.name} 从毒液中汲取 2 点生命。` });
    }

    this.applyOnHit(attacker, defender, out);

    if (defender.hp <= 0) {
      out.push({ type: 'death', unit: defender, log: `${defender.name} 倒下了。` });
      this.onUnitDeath(defender, out);
    }

    if (attacker.status.stealth && attacker.status.stealth > 0) {
      attacker.status.stealth = 0;
    }
  }

  private applyOnHit(attacker: UnitInstance, defender: UnitInstance, out: BattleAction[]) {
    let poisonStack = (attacker.dataId === 'spider_venom' ? 1 : 0) + (attacker.dataId === 'bee_soldier' ? 1 : 0);
    if (attacker.equips.includes('eq_poison_gland')) poisonStack += 1;
    if (poisonStack > 0) {
      defender.status.poison = (defender.status.poison || 0) + poisonStack;
      out.push({ type: 'status', unit: attacker, target: defender, status: 'poison', stacks: defender.status.poison, log: `${defender.name} 中毒。` });
      if (attacker.dataId === 'spider_venom') {
        for (const n of hexNeighbors(defender.col, defender.row)) {
          const adj = this.getUnitAt(n.c, n.r);
          if (adj && adj.isPlayer !== attacker.isPlayer) {
            adj.status.poison = (adj.status.poison || 0) + 1;
            out.push({ type: 'status', unit: attacker, target: adj, status: 'poison', stacks: adj.status.poison, log: `${adj.name} 被毒瘴波及而中毒。` });
          }
        }
      }
    }

    if (attacker.dataId === 'spider_web' && Math.random() < 0.5) {
      defender.status.root = 1;
      out.push({ type: 'status', unit: attacker, target: defender, status: 'root', stacks: 1, log: `${defender.name} 被蛛网缠绕。` });
    }

    if (attacker.dataId === 'fung_brute') {
      defender.status.weaken = 1;
      out.push({ type: 'status', unit: attacker, target: defender, status: 'weaken', stacks: 1, log: `${defender.name} 感到虚弱。` });
    }

    if (attacker.dataId === 'fung_shooter') {
      defender.status.poison = (defender.status.poison || 0) + 1;
      out.push({ type: 'status', unit: attacker, target: defender, status: 'poison', stacks: defender.status.poison, log: `${defender.name} 沾上毒孢。` });
    }

    if (attacker.dataId === 'fung_hyphae' && Math.random() < 0.3) {
      defender.status.root = 1;
      out.push({ type: 'status', unit: attacker, target: defender, status: 'root', stacks: 1, log: `${defender.name} 被菌丝缠绕。` });
    }

    if (attacker.dataId === 'moth_charm' && Math.random() < 0.5) {
      defender.status.charm = 1;
      out.push({ type: 'status', unit: attacker, target: defender, status: 'charm', stacks: 1, log: `${defender.name} 被魅惑。` });
    }

    if (attacker.dataId === 'bee_hunter' && defender.hp <= 0) {
      attacker.hp = Math.min(attacker.hp + 5, attacker.maxHp);
      out.push({ type: 'heal', unit: attacker, target: attacker, amount: 5, log: `${attacker.name} 掠食敌人，恢复 5 点生命。` });
    }
  }

  private stepToward(unit: UnitInstance, target: UnitInstance, out: BattleAction[]) {
    if (unit.status.root && unit.status.root > 0) return;
    const neighbors = hexNeighbors(unit.col, unit.row);
    let best: HexCoord | null = null;
    let bestDist = Number.MAX_VALUE;
    for (const n of neighbors) {
      const occupant = this.getUnitAt(n.c, n.r);
      if (occupant && occupant.uid !== unit.uid) continue;
      const dist = hexDistance(n, { c: target.col, r: target.row });
      if (dist < bestDist) {
        bestDist = dist;
        best = n;
      }
    }
    if (best) {
      this.moveUnit(unit, best.c, best.r);
      out.push({ type: 'move', unit, pos: best, log: `${unit.name} 移动。` });
    }
  }

  private findNearest(candidates: UnitInstance[], from: UnitInstance): UnitInstance | null {
    if (candidates.length === 0) return null;
    const fromPos = { c: from.col, r: from.row };
    return candidates.sort((a, b) => {
      const da = hexDistance(fromPos, { c: a.col, r: a.row });
      const db = hexDistance(fromPos, { c: b.col, r: b.row });
      return da - db;
    })[0];
  }

  private isConcealed(target: UnitInstance, attacker: UnitInstance): boolean {
    if (!target.status.stealth || target.status.stealth <= 0) return false;
    if (attacker.range <= 1) return false;
    return hexDistance({ c: attacker.col, r: attacker.row }, { c: target.col, r: target.row }) > 1;
  }

  private onUnitDeath(unit: UnitInstance, out: BattleAction[]) {
    this.grid.delete(this.key(unit.col, unit.row));
    if (unit.dataId === 'fung_sporeling') {
      for (const n of hexNeighbors(unit.col, unit.row)) {
        const adj = this.getUnitAt(n.c, n.r);
        if (adj && adj.isPlayer) {
          adj.hp -= 3;
          out.push({ type: 'damage', unit: adj, amount: 3, log: `${unit.name} 的孢子爆波及 ${adj.name}。` });
          if (adj.hp <= 0) {
            out.push({ type: 'death', unit: adj, log: `${adj.name} 倒下了。` });
          }
        }
      }
    }
  }

  private checkWinner(out: BattleAction[]) {
    const playersAlive = this.units.some(u => u.isPlayer && u.hp > 0);
    const enemiesAlive = this.units.some(u => !u.isPlayer && u.hp > 0);
    if (!enemiesAlive) {
      this.winner = 'player';
      out.push({ type: 'end', log: '战斗胜利！' });
    } else if (!playersAlive) {
      this.winner = 'enemy';
      out.push({ type: 'end', log: '战斗失败。' });
    }
  }

  private synergyActive(id: string): boolean {
    const synergy = SYNERGY_LOOKUP[id];
    return synergy ? synergy.check(this.units.filter(u => u.isPlayer && u.hp > 0)) : false;
  }

  private hasTrinket(id: string): boolean {
    return GameManager.run ? GameManager.run.inventory.trinkets.includes(id) : false;
  }
}
