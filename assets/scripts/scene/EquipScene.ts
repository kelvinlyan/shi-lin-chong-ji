import { _decorator, Component, Node, Color, Vec2, Label } from 'cc';
import { UIFactory } from '../ui/UIFactory';
import { GameManager } from '../GameManager';
import { getItem } from '../data/ItemData';
import { UnitInstance } from '../model/UnitInstance';

const { ccclass } = _decorator;

@ccclass('EquipScene')
export class EquipScene extends Component {
  private selectedEquip: import('../data/ItemData').ItemData | null = null;
  private infoLabel!: Node;

  onLoad() {
    const canvas = this.node.parent!;

    UIFactory.createLabel(canvas, '装备分配', new Vec2(0, 300), 32, Color.WHITE);
    this.infoLabel = UIFactory.createLabel(canvas, '选择一件装备，再选择一名单位穿戴。', new Vec2(0, 260), 18, new Color(220, 220, 180));

    const equipList = UIFactory.createNode('EquipList', canvas, new Vec2(260, 360), new Vec2(-350, 0), new Vec2(0.5, 0.5));
    let y = 140;
    for (const id of GameManager.run!.inventory.equips) {
      const item = getItem(id);
      UIFactory.createButton(item.id, item.name, equipList, new Vec2(0, y), new Vec2(220, 44), () => {
        this.selectedEquip = item;
        this.updateInfo(`已选择装备：${item.name}，点击右侧单位穿戴。`);
      });
      y -= 52;
    }

    const unitList = UIFactory.createNode('UnitList', canvas, new Vec2(260, 360), new Vec2(350, 0), new Vec2(0.5, 0.5));
    y = 140;
    for (const unit of GameManager.getAllPlayerUnits()) {
      UIFactory.createButton(unit.uid, `${unit.name} 装备${unit.equips.length}/2`, unitList, new Vec2(0, y), new Vec2(220, 44), () => {
        this.equip(unit);
      }, GameManager.colorForClan(unit.clanId));
      y -= 52;
    }

    UIFactory.createButton('BackBtn', '返回', canvas, new Vec2(0, -280), new Vec2(140, 44), () => {
      GameManager.goScene('rest');
    });
  }

  private updateInfo(text: string) {
    this.infoLabel.getComponent(Label)!.string = text;
  }

  private equip(unit: UnitInstance) {
    if (!this.selectedEquip) {
      this.updateInfo('请先选择一件装备。');
      return;
    }
    if (unit.hp <= 0) {
      this.updateInfo('不能给阵亡单位装备。');
      return;
    }
    if (unit.equips.length >= 2) {
      this.updateInfo(`${unit.name} 已装备满。`);
      return;
    }
    const ok = GameManager.equipUnit(unit, this.selectedEquip.id);
    if (ok) {
      this.updateInfo(`${unit.name} 装备了 ${this.selectedEquip.name}。`);
      this.selectedEquip = null;
      GameManager.goScene('equip');
    }
  }
}
