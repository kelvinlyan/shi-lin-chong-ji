import { _decorator, Component, Node, Color, Vec2, Label, UITransform, Graphics } from 'cc';
import { UIFactory } from '../ui/UIFactory';
import { GameManager } from '../GameManager';
import { getItem, ITEMS, ItemData } from '../data/ItemData';
import { unitsOfClan, UnitData } from '../data/UnitData';

const { ccclass } = _decorator;

@ccclass('ShopScene')
export class ShopScene extends Component {
  private items: (ItemData | { id: string; name: string; type: 'unit'; cost: number; desc: string; unit: UnitData })[] = [];

  onLoad() {
    const canvas = this.node.parent!;

    UIFactory.createLabel(canvas, '虫市商人', new Vec2(0, 300), 32, Color.WHITE);
    UIFactory.createLabel(canvas, this.resourceText(), new Vec2(0, 260), 20, new Color(250, 220, 100));

    this.generateStock();

    const list = UIFactory.createNode('ShopList', canvas, new Vec2(700, 420), new Vec2(0, 40), new Vec2(0.5, 0.5));
    let y = 150;
    for (const item of this.items) {
      const row = this.createShopRow(item, new Vec2(0, y));
      list.addChild(row);
      y -= 90;
    }

    UIFactory.createButton('LeaveBtn', '离开商店', canvas, new Vec2(0, -280), new Vec2(160, 50), () => {
      GameManager.goScene('map');
    });
  }

  private resourceText(): string {
    const run = GameManager.run!;
    return `花蜜 ${run.nectar}    生命精华 ${run.lifeEssence}`;
  }

  private generateStock() {
    const equips = ITEMS.filter(i => i.type === 'equip');
    const trinkets = ITEMS.filter(i => i.type === 'trinket');
    const consumables = ITEMS.filter(i => ['heal', 'essence'].includes(i.type));

    this.items.push(pick(equips));
    this.items.push(pick(trinkets));
    this.items.push(pick(consumables));

    const clans = [GameManager.run!.primaryClan, GameManager.run!.secondaryClan];
    const unitPool = unitsOfClan(pick(clans));
    const unit = pick(unitPool);
    this.items.push({ id: `shop_${unit.id}`, name: `雇佣 ${unit.name}`, type: 'unit', cost: 20, desc: '加入队伍', unit });
  }

  private createShopRow(item: ItemData | { id: string; name: string; type: 'unit'; cost: number; desc: string; unit: UnitData }, pos: Vec2): Node {
    const row = new Node(item.id);
    row.addComponent(UITransform).setContentSize(560, 80);
    row.setPosition(pos.x, pos.y);
    const g = row.addComponent(Graphics);
    UIFactory.drawRect(g, new Vec2(560, 80), new Color(50, 50, 60));

    const name = new Node('Name');
    name.addComponent(UITransform).setContentSize(300, 24);
    const nl = name.addComponent(Label);
    nl.string = item.name;
    nl.fontSize = 18;
    nl.color = Color.WHITE;
    nl.horizontalAlign = Label.HorizontalAlign.LEFT;
    name.setPosition(-120, 20);
    row.addChild(name);

    const desc = new Node('Desc');
    desc.addComponent(UITransform).setContentSize(300, 22);
    const dl = desc.addComponent(Label);
    dl.string = 'type' in item && item.type === 'unit' ? item.desc : (item as ItemData).desc;
    dl.fontSize = 12;
    dl.color = new Color(200, 200, 200);
    dl.horizontalAlign = Label.HorizontalAlign.LEFT;
    desc.setPosition(-120, -10);
    row.addChild(desc);

    const price = new Node('Price');
    price.addComponent(UITransform).setContentSize(100, 24);
    const pl = price.addComponent(Label);
    pl.string = `${item.cost} 花蜜`;
    pl.fontSize = 16;
    pl.color = new Color(250, 220, 100);
    pl.horizontalAlign = Label.HorizontalAlign.CENTER;
    price.setPosition(180, 10);
    row.addChild(price);

    UIFactory.createButton('BuyBtn', '购买', row, new Vec2(180, -20), new Vec2(80, 32), () => {
      this.buyItem(item);
    });
    return row;
  }

  private buyItem(item: ItemData | { id: string; name: string; type: 'unit'; cost: number; desc: string; unit: UnitData }) {
    if (!GameManager.spendNectar(item.cost)) return;

    if ('type' in item && item.type === 'unit') {
      GameManager.addPlayerUnit((item as any).unit);
    } else {
      const data = item as ItemData;
      if (data.type === 'equip') GameManager.addEquipment(data.id);
      else if (data.type === 'trinket') GameManager.addTrinket(data.id);
      else if (data.type === 'heal') {
        const target = GameManager.getLivingPlayerUnits().sort((a, b) => a.hp - b.hp)[0];
        if (target) GameManager.healUnit(target, data.effect.healAmount || 0);
      } else if (data.type === 'essence') {
        GameManager.run!.lifeEssence += data.effect.essence || 0;
      }
    }
    GameManager.goScene('map');
  }
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
