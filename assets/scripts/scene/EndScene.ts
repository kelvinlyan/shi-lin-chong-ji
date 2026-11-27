import { _decorator, Component, Node, Color, Vec2 } from 'cc';
import { UIFactory } from '../ui/UIFactory';
import { GameManager } from '../GameManager';

const { ccclass } = _decorator;

@ccclass('EndScene')
export class EndScene extends Component {
  onLoad() {
    const canvas = this.node.parent!;
    const won = GameManager.run?.won !== false && GameManager.lastBattleResult?.won;

    const title = won ? '探险成功' : '虫群溃散';
    const subtitle = won
      ? '腐殖巨蕈在你的虫群面前崩塌，蚀林暂时恢复了平静。'
      : '生命精华耗尽，幸存的虫子四散逃入菌丝深处……';

    UIFactory.createLabel(canvas, title, new Vec2(0, 120), 48, won ? Color.GREEN : Color.RED);
    UIFactory.createLabel(canvas, subtitle, new Vec2(0, 40), 22, new Color(220, 220, 220));

    if (won) {
      UIFactory.createLabel(canvas, `剩余花蜜：${GameManager.run!.nectar}`, new Vec2(0, -20), 20, new Color(250, 220, 100));
    }

    UIFactory.createButton('RestartBtn', '再次探险', canvas, new Vec2(0, -120), new Vec2(200, 60), () => {
      GameManager.run = null;
      GameManager.pendingBattle = null;
      GameManager.pendingReward = null;
      GameManager.lastBattleResult = null;
      GameManager.goScene('title');
    });
  }
}
