import { _decorator, Component, Node, Color, Vec2, Label } from 'cc';
import { UIFactory } from '../ui/UIFactory';
import { GameManager } from '../GameManager';
import { UnitInstance } from '../model/UnitInstance';

const { ccclass } = _decorator;

@ccclass('RestScene')
export class RestScene extends Component {
  private infoLabel!: Node;
  private usedCampAction = false;

  onLoad() {
    const canvas = this.node.parent!;

    UIFactory.createLabel(canvas, '孢子营地', new Vec2(0, 300), 32, Color.WHITE);
    this.infoLabel = UIFactory.createLabel(canvas, this.resourceText(), new Vec2(0, 260), 18, new Color(220, 220, 180));

    const options = UIFactory.createNode('Options', canvas, new Vec2(500, 320), new Vec2(0, 40), new Vec2(0.5, 0.5));

    UIFactory.createButton('RecoverHpBtn', '休整队伍（恢复30%生命）', options, new Vec2(0, 100), new Vec2(260, 44), () => {
      this.recoverAll();
    });

    UIFactory.createButton('GatherBtn', '凝聚精华（+3 生命精华）', options, new Vec2(0, 40), new Vec2(260, 44), () => {
      this.gatherEssence();
    });

    UIFactory.createButton('HealBtn', '治疗单位（1精华=5生命）', options, new Vec2(0, -20), new Vec2(260, 44), () => {
      this.healUnitOption();
    });

    UIFactory.createButton('ReviveBtn', '复活单位（5精华）', options, new Vec2(0, -80), new Vec2(260, 44), () => {
      this.reviveOption();
    });

    UIFactory.createButton('EquipBtn', '分配装备', canvas, new Vec2(-450, -280), new Vec2(140, 44), () => {
      GameManager.goScene('equip');
    });

    UIFactory.createButton('LeaveBtn', '离开营地', canvas, new Vec2(450, -280), new Vec2(140, 44), () => {
      GameManager.goScene('map');
    });
  }

  private resourceText(): string {
    const run = GameManager.run!;
    return `花蜜 ${run.nectar}    生命精华 ${run.lifeEssence}    营地行动 ${run.campActions}`;
  }

  private updateInfo(text: string) {
    this.infoLabel.getComponent(Label)!.string = text;
  }

  private recoverAll() {
    if (this.usedCampAction) {
      this.updateInfo('营地行动已用完。');
      return;
    }
    const warmth = GameManager.run!.inventory.trinkets.includes('tr_warmth') ? 0.2 : 0;
    for (const unit of GameManager.getLivingPlayerUnits()) {
      const amount = Math.floor(unit.maxHp * (0.3 + warmth));
      GameManager.healUnit(unit, amount);
    }
    this.usedCampAction = true;
    GameManager.run!.campActions = Math.max(0, GameManager.run!.campActions - 1);
    this.updateInfo(`队伍已休整。${this.resourceText()}`);
  }

  private gatherEssence() {
    if (GameManager.run!.campActions <= 0) {
      this.updateInfo('营地行动已用完。');
      return;
    }
    GameManager.run!.lifeEssence += 3;
    GameManager.run!.campActions--;
    this.updateInfo(`凝聚了生命精华。${this.resourceText()}`);
  }

  private healUnitOption() {
    const living = GameManager.getLivingPlayerUnits().filter(u => u.hp < u.maxHp);
    if (living.length === 0) {
      this.updateInfo('没有需要治疗的单位。');
      return;
    }
    const target = living.sort((a, b) => a.hp - b.hp)[0];
    const cost = 1;
    if (!GameManager.spendLifeEssence(cost)) {
      this.updateInfo('生命精华不足。');
      return;
    }
    GameManager.healUnit(target, 5);
    this.updateInfo(`治疗了 ${target.name}。${this.resourceText()}`);
  }

  private reviveOption() {
    const dead = GameManager.getAllPlayerUnits().filter(u => u.hp <= 0);
    if (dead.length === 0) {
      this.updateInfo('没有阵亡单位。');
      return;
    }
    if (!GameManager.spendLifeEssence(5)) {
      this.updateInfo('生命精华不足（需要5）。');
      return;
    }
    const target = dead[0];
    GameManager.reviveUnit(target);
    this.updateInfo(`复活了 ${target.name}。${this.resourceText()}`);
  }
}
