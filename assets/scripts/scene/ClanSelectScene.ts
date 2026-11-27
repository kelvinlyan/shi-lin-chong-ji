import { _decorator, Component, Node, Color, Vec2, Graphics } from 'cc';
import { UIFactory } from '../ui/UIFactory';
import { CLANS } from '../data/ClanData';
import { unitsOfClan, UnitData } from '../data/UnitData';
import { GameManager } from '../GameManager';

const { ccclass } = _decorator;

@ccclass('ClanSelectScene')
export class ClanSelectScene extends Component {
  private primaryId = '';
  private secondaryId = '';
  private primaryUnit: UnitData | null = null;
  private secondaryUnit: UnitData | null = null;
  private container!: Node;

  onLoad() {
    const canvas = this.node.parent!;
    UIFactory.createLabel(canvas, '组建虫群', new Vec2(0, 300), 36, Color.WHITE);
    this.container = UIFactory.createNode('Container', canvas, new Vec2(1280, 600), new Vec2(0, 0), new Vec2(0.5, 0.5));
    this.showPrimarySelect();
  }

  private clearContainer() {
    for (const child of [...this.container.children]) {
      child.destroy();
    }
  }

  private showPrimarySelect() {
    this.clearContainer();
    UIFactory.createLabel(this.container, '选择主氏族', new Vec2(0, 200), 28, Color.WHITE);
    let x = -220;
    for (const clan of CLANS) {
      UIFactory.createButton(clan.id, clan.name, this.container, new Vec2(x, 0), new Vec2(160, 100), () => {
        this.primaryId = clan.id;
        this.showSecondarySelect();
      }, clan.color);
      x += 220;
    }
  }

  private showSecondarySelect() {
    this.clearContainer();
    UIFactory.createLabel(this.container, '选择副氏族', new Vec2(0, 200), 28, Color.WHITE);
    let x = -220;
    for (const clan of CLANS) {
      if (clan.id === this.primaryId) continue;
      UIFactory.createButton(clan.id, clan.name, this.container, new Vec2(x, 0), new Vec2(160, 100), () => {
        this.secondaryId = clan.id;
        this.showUnitSelect('primary');
      }, clan.color);
      x += 220;
    }
  }

  private showUnitSelect(phase: 'primary' | 'secondary') {
    this.clearContainer();
    const clanId = phase === 'primary' ? this.primaryId : this.secondaryId;
    const prompt = phase === 'primary' ? '从主氏族选择一名起始单位' : '从副氏族选择一名起始单位';
    UIFactory.createLabel(this.container, prompt, new Vec2(0, 220), 24, Color.WHITE);

    const options = unitsOfClan(clanId);
    let x = -220;
    for (const data of options) {
      const card = UIFactory.createNode(data.id, this.container, new Vec2(180, 140), new Vec2(x, 0), new Vec2(0.5, 0.5));
      card.addComponent(Graphics);
      UIFactory.drawRect(card.getComponent(Graphics)!, new Vec2(180, 140), GameManager.colorForClan(data.clanId));
      UIFactory.createLabel(card, data.name, new Vec2(0, 45), 18, Color.WHITE);
      UIFactory.createLabel(card, `生命 ${data.hp} 攻击 ${data.atk}`, new Vec2(0, 20), 13, Color.WHITE);
      UIFactory.createLabel(card, `${data.abilityName}`, new Vec2(0, -10), 13, new Color(230, 230, 150));
      UIFactory.createLabel(card, data.abilityDesc, new Vec2(0, -35), 11, new Color(200, 200, 200));
      card.on(Node.EventType.TOUCH_END, () => {
        if (phase === 'primary') {
          this.primaryUnit = data;
          this.showUnitSelect('secondary');
        } else {
          this.secondaryUnit = data;
          this.startRun();
        }
      }, card);
      x += 220;
    }
  }

  private startRun() {
    if (!this.primaryUnit || !this.secondaryUnit) return;
    GameManager.startRun(this.primaryId, this.secondaryId, [this.primaryUnit, this.secondaryUnit]);
    GameManager.goScene('map');
  }
}
