import { _decorator, Component, Node, Color, Vec2, Graphics, Label, UITransform } from 'cc';
import { UIFactory } from '../ui/UIFactory';
import { HexBoard } from '../ui/HexBoard';
import { GameManager } from '../GameManager';
import { UnitInstance } from '../model/UnitInstance';
import { HexCoord, hexToPixel, HEX_SIZE } from '../model/Hex';

const { ccclass } = _decorator;

const FRIENDLY_CELLS: HexCoord[] = [];
for (let c = 0; c <= 1; c++) {
  for (let r = 0; r < 5; r++) {
    FRIENDLY_CELLS.push({ c, r });
  }
}

@ccclass('PrepScene')
export class PrepScene extends Component {
  private board!: HexBoard;
  private placements = new Map<string, HexCoord>();
  private selectedUnit: UnitInstance | null = null;
  private unitCards: Node[] = [];
  private infoLabel!: Node;

  onLoad() {
    const canvas = this.node.parent!;

    UIFactory.createLabel(canvas, '战前布阵', new Vec2(0, 300), 32, Color.WHITE);
    this.infoLabel = UIFactory.createLabel(canvas, '', new Vec2(0, 260), 18, new Color(220, 220, 180));

    const boardOrigin = new Vec2(-350, -100);
    this.board = new HexBoard(canvas, HEX_SIZE, boardOrigin, 7, 5);

    this.buildUnitList(canvas);
    this.autoPlace();
    this.updateBoard();

    const highlight = this.board.gridGraphics;
    for (const cell of FRIENDLY_CELLS) {
      const pos = this.board.pixelFor(cell.c, cell.r);
      highlight.fillColor = new Color(80, 100, 140, 80);
      highlight.circle(pos.x, pos.y, HEX_SIZE * 0.85);
      highlight.fill();
    }

    UIFactory.createButton('StartBtn', '开始战斗', canvas, new Vec2(450, 180), new Vec2(140, 50), () => {
      this.startBattle();
    });

    UIFactory.createButton('BackBtn', '返回地图', canvas, new Vec2(450, 110), new Vec2(140, 50), () => {
      GameManager.goScene('map');
    });

    UIFactory.createButton('HealBtn', '治疗 / 复活', canvas, new Vec2(450, 40), new Vec2(140, 50), () => {
      GameManager.goScene('rest');
    });

    this.board.node.on(Node.EventType.TOUCH_END, this.onBoardTouch, this);
  }

  private buildUnitList(parent: Node) {
    const run = GameManager.run!;
    const units = run.units.filter(u => u.isPlayer);
    let y = 0;
    const list = UIFactory.createNode('UnitList', parent, new Vec2(220, 300), new Vec2(-500, 0), new Vec2(0.5, 0.5));
    for (const unit of units) {
      const card = this.createUnitCard(unit, list, new Vec2(0, y));
      this.unitCards.push(card);
      y -= 65;
    }
  }

  private createUnitCard(unit: UnitInstance, parent: Node, pos: Vec2): Node {
    const card = new Node(unit.uid);
    card.addComponent(UITransform).setContentSize(200, 60);
    const g = card.addComponent(Graphics);
    UIFactory.drawRect(g, new Vec2(200, 60), GameManager.colorForClan(unit.clanId));
    card.setPosition(pos.x, pos.y);

    const name = new Node('Name');
    name.addComponent(UITransform).setContentSize(180, 20);
    const nl = name.addComponent(Label);
    nl.string = `${unit.name} ${unit.hp <= 0 ? '(阵亡)' : `HP ${unit.hp}/${unit.maxHp}`}`;
    nl.fontSize = 14;
    nl.color = Color.WHITE;
    nl.horizontalAlign = Label.HorizontalAlign.CENTER;
    name.setPosition(0, 15);
    card.addChild(name);

    const eq = new Node('Equips');
    eq.addComponent(UITransform).setContentSize(180, 20);
    const el = eq.addComponent(Label);
    el.string = `装备 ${unit.equips.length}/2`;
    el.fontSize = 12;
    el.color = new Color(220, 220, 150);
    el.horizontalAlign = Label.HorizontalAlign.CENTER;
    eq.setPosition(0, -5);
    card.addChild(eq);

    card.on(Node.EventType.TOUCH_END, () => {
      if (unit.hp <= 0) {
        this.updateInfo(`${unit.name} 已阵亡，请先复活。`);
        return;
      }
      this.selectedUnit = unit;
      this.updateInfo(`已选择 ${unit.name}，点击左侧友好格部署。`);
    }, card);

    parent.addChild(card);
    return card;
  }

  private autoPlace() {
    const living = GameManager.getLivingPlayerUnits();
    for (let i = 0; i < living.length && i < FRIENDLY_CELLS.length; i++) {
      this.placements.set(living[i].uid, FRIENDLY_CELLS[i]);
    }
  }

  private onBoardTouch(event: any) {
    const touch = event.getLocation();
    const transform = this.board.node.getComponent(UITransform)!;
    const local = transform.convertToNodeSpaceAR(new Vec2(touch.x, touch.y));

    let best: HexCoord | null = null;
    let bestDist = Number.MAX_VALUE;
    for (let c = 0; c < 7; c++) {
      for (let r = 0; r < 5; r++) {
        const pos = hexToPixel(c, r, HEX_SIZE, Vec2.ZERO);
        const dist = Vec2.distance(new Vec2(pos.x, pos.y), local);
        if (dist < bestDist) {
          bestDist = dist;
          best = { c, r };
        }
      }
    }
    if (!best || bestDist > HEX_SIZE) return;

    const occupant = this.findUnitAt(best.c, best.r);
    if (occupant) {
      this.placements.delete(occupant.uid);
      this.selectedUnit = occupant;
      this.updateInfo(`已选择 ${occupant.name}，点击空格移动。`);
      this.updateBoard();
      return;
    }

    if (!this.isFriendly(best.c)) return;
    if (this.selectedUnit) {
      this.placements.set(this.selectedUnit.uid, best);
      this.selectedUnit = null;
      this.updateInfo('单位已部署。');
      this.updateBoard();
    }
  }

  private findUnitAt(c: number, r: number): UnitInstance | null {
    for (const [uid, pos] of this.placements) {
      if (pos.c === c && pos.r === r) {
        return GameManager.getAllPlayerUnits().find(u => u.uid === uid) || null;
      }
    }
    return null;
  }

  private isFriendly(c: number): boolean {
    return c <= 1;
  }

  private updateBoard() {
    const units: UnitInstance[] = [];
    for (const unit of GameManager.getAllPlayerUnits()) {
      const pos = this.placements.get(unit.uid);
      if (pos) {
        unit.col = pos.c;
        unit.row = pos.r;
        units.push(unit);
      }
    }
    this.board.updateUnits(units);
  }

  private updateInfo(text: string) {
    this.infoLabel.getComponent(Label)!.string = text;
  }

  private startBattle() {
    const fielded = Array.from(this.placements.values());
    if (fielded.length === 0) {
      this.updateInfo('至少部署一个单位。');
      return;
    }
    GameManager.applyRunBuffs();

    const fieldedUnits: UnitInstance[] = [];
    const fieldedPositions: HexCoord[] = [];
    for (const unit of GameManager.getAllPlayerUnits()) {
      const pos = this.placements.get(unit.uid);
      if (pos) {
        fieldedUnits.push(unit);
        fieldedPositions.push(pos);
      }
    }
    GameManager.pendingBattle!.fieldedUnits = fieldedUnits;
    GameManager.pendingBattle!.fieldedPositions = fieldedPositions;
    GameManager.goScene('battle');
  }
}
