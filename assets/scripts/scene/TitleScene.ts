import { _decorator, Component, Node, Color, Vec2 } from 'cc';
import { UIFactory } from '../ui/UIFactory';
import { GameManager } from '../GameManager';

const { ccclass } = _decorator;

@ccclass('TitleScene')
export class TitleScene extends Component {
  onLoad() {
    const canvas = this.node.parent!;

    UIFactory.createLabel(canvas, '蚀林虫记', new Vec2(0, 180), 64, Color.WHITE);
    UIFactory.createLabel(canvas, '虫群与菌疫的自动战棋', new Vec2(0, 100), 24, new Color(200, 200, 200));

    UIFactory.createButton('StartBtn', '开始新的探险', canvas, new Vec2(0, -50), new Vec2(220, 60), () => {
      GameManager.goScene('clan-select');
    });
  }
}
