import { _decorator, Component, Node, Color, Vec2, Label, UITransform, Graphics } from 'cc';
import { UIFactory } from '../ui/UIFactory';
import { GameManager } from '../GameManager';
import { getItem } from '../data/ItemData';
import { UnitData } from '../data/UnitData';

const { ccclass } = _decorator;

@ccclass('RewardScene')
export class RewardScene extends Component {
  private container!: Node;

  onLoad() {
    const canvas = this.node.parent!;

    UIFactory.createLabel(canvas, '战斗结算', new Vec2(0, 300), 32, Color.WHITE);
    this.container = UIFactory.createNode('Container', canvas, new Vec2(900, 500), new Vec2(0, 80), new Vec2(0.5, 0.5));

    const reward = GameManager.pendingReward!;
    let baseNectar = reward.nectar;
    if (GameManager.run!.inventory.trinkets.includes('tr_nectar_jar')) baseNectar += 3;
    GameManager.run!.nectar += baseNectar;

    if (GameManager.run!.inventory.trinkets.includes('tr_essence_stone')) {
      GameManager.run!.lifeEssence += 1;
    }

    UIFactory.createLabel(this.container, `获得花蜜 ${baseNectar}`, new Vec2(0, 200), 24, new Color(250, 220, 100));

    let y = 120;

    if (reward.equipIds && reward.equipIds.length > 0) {
      const id = reward.equipIds[0];
      GameManager.addEquipment(id);
      const item = getItem(id);
      UIFactory.createLabel(this.container, `获得装备：${item.name} - ${item.desc}`, new Vec2(0, y), 18, new Color(200, 220, 255));
      y -= 50;
    }

    if (reward.draftOptions && reward.draftOptions.length > 0) {
      UIFactory.createLabel(this.container, '招募新单位', new Vec2(0, y), 20, Color.WHITE);
      y -= 60;
      let x = -120;
      for (const data of reward.draftOptions) {
        const card = this.createDraftCard(data, new Vec2(x, y));
        this.container.addChild(card);
        x += 240;
      }
      y -= 80;
    }

    UIFactory.createButton('ContinueBtn', '继续旅程', canvas, new Vec2(0, -280), new Vec2(180, 50), () => {
      GameManager.goScene('map');
    });
  }

  private createDraftCard(data: UnitData, pos: Vec2): Node {
    const card = new Node(data.id);
    card.addComponent(UITransform).setContentSize(180, 120);
    card.setPosition(pos.x, pos.y);
    const g = card.addComponent(Graphics);
    UIFactory.drawRect(g, new Vec2(180, 120), GameManager.colorForClan(data.clanId));

    const name = new Node('Name');
    name.addComponent(UITransform).setContentSize(160, 24);
    const nl = name.addComponent(Label);
    nl.string = data.name;
    nl.fontSize = 18;
    nl.color = Color.WHITE;
    nl.horizontalAlign = Label.HorizontalAlign.CENTER;
    name.setPosition(0, 35);
    card.addChild(name);

    const stats = new Node('Stats');
    stats.addComponent(UITransform).setContentSize(160, 20);
    const sl = stats.addComponent(Label);
    sl.string = `生命 ${data.hp} 攻击 ${data.atk}`;
    sl.fontSize = 12;
    sl.color = Color.WHITE;
    sl.horizontalAlign = Label.HorizontalAlign.CENTER;
    stats.setPosition(0, 10);
    card.addChild(stats);

    const ability = new Node('Ability');
    ability.addComponent(UITransform).setContentSize(160, 40);
    const al = ability.addComponent(Label);
    al.string = `${data.abilityName}: ${data.abilityDesc}`;
    al.fontSize = 11;
    al.color = new Color(230, 230, 150);
    al.horizontalAlign = Label.HorizontalAlign.CENTER;
    al.verticalAlign = Label.VerticalAlign.CENTER;
    ability.setPosition(0, -25);
    card.addChild(ability);

    card.on(Node.EventType.TOUCH_END, () => {
      GameManager.addPlayerUnit(data);
      GameManager.goScene('map');
    }, card);
    return card;
  }
}
