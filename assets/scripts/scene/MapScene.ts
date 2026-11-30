import { _decorator, Component, Node, Color, Vec2, Graphics, Label, UITransform } from 'cc';
import { UIFactory } from '../ui/UIFactory';
import { GameManager } from '../GameManager';
import { makeBossEncounter, makeEliteEncounter, makeNormalEncounter } from '../data/EnemyData';
import { MapNode } from '../model/MapGenerator';

const { ccclass } = _decorator;

@ccclass('MapScene')
export class MapScene extends Component {
  private nodeSprites = new Map<string, Node>();

  onLoad() {
    const canvas = this.node.parent!;

    UIFactory.createLabel(canvas, '蚀林路线图', new Vec2(0, 300), 32, Color.WHITE);
    UIFactory.createLabel(canvas, this.resourceText(), new Vec2(0, 260), 18, new Color(220, 220, 180));

    const board = UIFactory.createNode('MapBoard', canvas, new Vec2(1280, 600), new Vec2(-300, 0), new Vec2(0, 0));
    const g = board.addComponent(Graphics);

    const run = GameManager.run!;
    const map = run.map;
    const current = run.getCurrentNode();

    // Draw edges
    g.strokeColor = new Color(80, 80, 80);
    g.lineWidth = 2;
    for (const node of map) {
      for (const childId of node.children) {
        const child = map.find(n => n.id === childId)!;
        g.moveTo(node.x, node.y);
        g.lineTo(child.x, child.y);
        g.stroke();
      }
    }

    // Draw nodes
    for (const node of map) {
      const color = this.colorForType(node.type);
      const isCurrent = node.id === current.id;
      const isReachable = current.children.includes(node.id) && !node.visited;

      const n = new Node(node.id);
      n.addComponent(UITransform).setContentSize(48, 48);
      const ng = n.addComponent(Graphics);
      ng.fillColor = isCurrent ? Color.YELLOW : (isReachable ? color : new Color(80, 80, 80));
      ng.circle(0, 0, 20);
      ng.fill();
      n.setPosition(node.x, node.y);
      board.addChild(n);

      const label = new Node('Label');
      label.addComponent(UITransform).setContentSize(80, 24);
      const l = label.addComponent(Label);
      l.string = this.labelForType(node.type);
      l.fontSize = 12;
      l.color = Color.WHITE;
      l.horizontalAlign = Label.HorizontalAlign.CENTER;
      label.setPosition(0, 28);
      n.addChild(label);

      this.nodeSprites.set(node.id, n);

      if (isReachable) {
        n.on(Node.EventType.TOUCH_END, () => this.onNodeSelected(node), n);
      }
    }

    UIFactory.createButton('HealBtn', '战后治疗 / 复活', canvas, new Vec2(450, -280), new Vec2(160, 44), () => {
      GameManager.goScene('rest');
    });
  }

  private resourceText(): string {
    const run = GameManager.run!;
    return `花蜜 ${run.nectar}    生命精华 ${run.lifeEssence}`;
  }

  private colorForType(type: string): Color {
    switch (type) {
      case 'battle': return new Color(100, 140, 200);
      case 'elite': return new Color(180, 100, 200);
      case 'shop': return new Color(220, 180, 80);
      case 'rest': return new Color(100, 200, 120);
      case 'boss': return new Color(220, 80, 80);
      default: return Color.WHITE;
    }
  }

  private labelForType(type: string): string {
    switch (type) {
      case 'battle': return '战斗';
      case 'elite': return '精英';
      case 'shop': return '商店';
      case 'rest': return '营地';
      case 'boss': return '首领';
      default: return type;
    }
  }

  private onNodeSelected(node: MapNode) {
    const run = GameManager.run!;
    run.currentNodeId = node.id;
    node.visited = true;
    run.battleCount++;

    if (node.type === 'shop') {
      GameManager.goScene('shop');
      return;
    }
    if (node.type === 'rest') {
      GameManager.goScene('rest');
      return;
    }

    let enemies: string[];
    let reward: number;
    if (node.type === 'boss') {
      enemies = makeBossEncounter();
      reward = 50;
    } else if (node.type === 'elite') {
      enemies = makeEliteEncounter();
      reward = 20;
    } else {
      enemies = makeNormalEncounter();
      reward = 10 + Math.floor(Math.random() * 6);
    }

    GameManager.pendingBattle = { enemyDataIds: enemies, nectarReward: reward, isBoss: node.type === 'boss' };
    GameManager.goScene('prep');
  }
}
