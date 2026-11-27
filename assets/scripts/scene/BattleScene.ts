import { _decorator, Component, Node, Color, Vec2, Label, UITransform } from 'cc';
import { UIFactory } from '../ui/UIFactory';
import { HexBoard } from '../ui/HexBoard';
import { GameManager } from '../GameManager';
import { BattleState, BattleAction } from '../model/BattleState';
import { UnitInstance } from '../model/UnitInstance';
import { HEX_SIZE } from '../model/Hex';
import { unitsOfClan, UnitData } from '../data/UnitData';

const { ccclass } = _decorator;

@ccclass('BattleScene')
export class BattleScene extends Component {
  private board!: HexBoard;
  private state!: BattleState;
  private logLabel!: Node;
  private running = false;

  onLoad() {
    const canvas = this.node.parent!;

    UIFactory.createLabel(canvas, GameManager.pendingBattle!.isBoss ? '首领战：腐殖巨蕈' : '遭遇战', new Vec2(0, 300), 30, Color.WHITE);

    const boardOrigin = new Vec2(-300, -50);
    this.board = new HexBoard(canvas, HEX_SIZE, boardOrigin, 7, 5);

    this.logLabel = UIFactory.createLabel(canvas, '战斗开始！', new Vec2(350, 150), 16, new Color(220, 220, 180), Label.HorizontalAlign.LEFT);
    this.logLabel.getComponent(UITransform)!.setContentSize(300, 300);

    const pb = GameManager.pendingBattle!;
    const fielded = pb.fieldedUnits || GameManager.getLivingPlayerUnits();
    const positions = pb.fieldedPositions || [];

    this.state = new BattleState(fielded, pb.enemyDataIds);
    this.state.setupPlayerPositions(positions);
    this.board.updateUnits(this.state.units);

    UIFactory.createButton('PauseBtn', '暂停/继续', canvas, new Vec2(350, -180), new Vec2(120, 44), () => {
      this.running = !this.running;
    });

    UIFactory.createButton('ResultBtn', '查看结果', canvas, new Vec2(350, -250), new Vec2(120, 44), () => {
      this.finishBattle();
    });

    this.running = true;
    this.schedule(this.step, 0.5);
  }

  private step() {
    if (!this.running || this.state.winner) return;
    const actions = this.state.processNextTurn();
    this.applyActions(actions);
    this.board.updateUnits(this.state.units);
    if (this.state.winner) {
      this.unschedule(this.step);
      this.finishBattle();
    }
  }

  private applyActions(actions: BattleAction[]) {
    for (const a of actions) {
      if (a.type === 'damage' && a.unit) {
        this.board.showDamage(a.unit.col, a.unit.row, a.amount || 0);
      }
      if (a.type === 'heal' && a.target) {
        this.board.showHeal(a.target.col, a.target.row, a.amount || 0);
      }
      if (a.log) {
        const label = this.logLabel.getComponent(Label)!;
        const lines = label.string.split('\n');
        lines.push(a.log);
        if (lines.length > 12) lines.shift();
        label.string = lines.join('\n');
      }
    }
  }

  private finishBattle() {
    this.unschedule(this.step);
    const won = this.state.winner === 'player';
    const deadIds = this.state.units.filter(u => u.isPlayer && u.hp <= 0).map(u => u.uid);
    GameManager.lastBattleResult = { won, playerDeadIds: deadIds };

    if (won && GameManager.pendingBattle!.isBoss) {
      GameManager.run!.won = true;
      GameManager.goScene('end');
      return;
    }

    if (!won) {
      const canContinue = GameManager.getAllPlayerUnits().some(u => u.hp > 0 || GameManager.run!.lifeEssence >= 5);
      if (!canContinue) {
        GameManager.run!.won = false;
        GameManager.goScene('end');
        return;
      }
    }

    GameManager.pendingReward = {
      nectar: GameManager.pendingBattle!.nectarReward,
      equipIds: won && Math.random() < 0.5 ? [this.randomEquip()] : undefined,
      draftOptions: won && Math.random() < 0.4 ? this.randomDraft() : undefined
    };
    GameManager.goScene('reward');
  }

  private randomEquip(): string {
    const equips = ['eq_stinger', 'eq_shell', 'eq_wing', 'eq_longbow', 'eq_poison_gland', 'eq_vamp_fang'];
    return equips[Math.floor(Math.random() * equips.length)];
  }

  private randomDraft(): UnitData[] {
    const primary = GameManager.run!.primaryClan;
    const secondary = GameManager.run!.secondaryClan;
    return [unitsOfClan(primary)[0], unitsOfClan(secondary)[0]];
  }
}
