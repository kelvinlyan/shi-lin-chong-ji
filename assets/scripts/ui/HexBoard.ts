import { Node, Graphics, Color, Vec2, Label, UITransform, tween, Vec3 } from 'cc';
import { UnitInstance } from '../model/UnitInstance';
import { HexCoord, hexToPixel, hexCorners } from '../model/Hex';
import { GameManager } from '../GameManager';
import { UIFactory } from './UIFactory';

export class HexBoard {
  node: Node;
  gridGraphics: Graphics;
  tokenLayer: Node;
  fxLayer: Node;
  size: number;
  origin: Vec2;
  tokens = new Map<string, Node>();

  constructor(parent: Node, size: number, origin: Vec2, cols = 7, rows = 5) {
    this.size = size;
    this.origin = origin;
    this.node = UIFactory.createNode('HexBoard', parent, new Vec2(1, 1), origin, new Vec2(0, 0));
    this.gridGraphics = this.node.addComponent(Graphics);
    this.tokenLayer = UIFactory.createNode('Tokens', this.node, new Vec2(1, 1), new Vec2(0, 0), new Vec2(0, 0));
    this.fxLayer = UIFactory.createNode('Fx', this.node, new Vec2(1, 1), new Vec2(0, 0), new Vec2(0, 0));
    this.drawGrid(cols, rows);
  }

  drawGrid(cols: number, rows: number) {
    this.gridGraphics.clear();
    this.gridGraphics.strokeColor = new Color(80, 80, 80);
    this.gridGraphics.lineWidth = 2;
    const corners = hexCorners(this.size);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const pos = hexToPixel(c, r, this.size, Vec2.ZERO);
        this.gridGraphics.moveTo(pos.x + corners[0].x, pos.y + corners[0].y);
        for (let i = 1; i < corners.length; i++) {
          this.gridGraphics.lineTo(pos.x + corners[i].x, pos.y + corners[i].y);
        }
        this.gridGraphics.close();
        this.gridGraphics.stroke();
      }
    }
  }

  pixelFor(c: number, r: number): Vec2 {
    // Board node is already positioned at world origin; tokens are local to it.
    return hexToPixel(c, r, this.size, Vec2.ZERO);
  }

  updateUnits(units: UnitInstance[]) {
    const alive = units.filter(u => u.hp > 0);
    const used = new Set<string>();
    for (const u of alive) {
      const id = u.uid;
      used.add(id);
      let token = this.tokens.get(id);
      if (!token) {
        token = this.createToken(u);
        this.tokenLayer.addChild(token);
        this.tokens.set(id, token);
      }
      const pos = this.pixelFor(u.col, u.row);
      token.setPosition(pos.x, pos.y);
      this.updateToken(token, u);
    }
    for (const [id, token] of this.tokens) {
      if (!used.has(id)) {
        token.destroy();
        this.tokens.delete(id);
      }
    }
  }

  createToken(unit: UnitInstance): Node {
    const token = new Node('Token');
    token.addComponent(UITransform).setContentSize(this.size * 1.8, this.size * 1.8);

    const body = new Node('Body');
    body.addComponent(UITransform).setContentSize(this.size * 1.4, this.size * 1.4);
    const g = body.addComponent(Graphics);
    const color = unit.isPlayer ? GameManager.colorForClan(unit.clanId) : new Color(120, 150, 100);
    UIFactory.drawCircle(g, this.size * 0.7, color);
    body.setPosition(0, 0);
    token.addChild(body);

    const name = new Node('Name');
    name.addComponent(UITransform).setContentSize(this.size * 2, 16);
    const nl = name.addComponent(Label);
    nl.string = unit.name;
    nl.fontSize = 12;
    nl.color = Color.WHITE;
    nl.horizontalAlign = Label.HorizontalAlign.CENTER;
    name.setPosition(0, this.size * 0.9);
    token.addChild(name);

    const hpBar = new Node('HpBar');
    hpBar.addComponent(UITransform).setContentSize(this.size * 1.6, 6);
    const hpg = hpBar.addComponent(Graphics);
    hpBar.setPosition(0, -this.size * 0.8);
    token.addChild(hpBar);
    token['_hpBar'] = hpBar;
    token['_hpg'] = hpg;

    return token;
  }

  updateToken(token: Node, unit: UnitInstance) {
    const ratio = unit.hp / unit.maxHp;
    const barW = this.size * 1.6;
    const hpg: Graphics = token['_hpg'];
    hpg.clear();
    hpg.fillColor = new Color(60, 60, 60);
    hpg.rect(-barW / 2, -3, barW, 6);
    hpg.fill();
    hpg.fillColor = ratio > 0.5 ? Color.GREEN : (ratio > 0.25 ? Color.YELLOW : Color.RED);
    hpg.rect(-barW / 2, -3, barW * ratio, 6);
    hpg.fill();
  }

  showFloatingText(c: number, r: number, text: string, color: Color) {
    const pos = this.pixelFor(c, r);
    const node = new Node('FloatingText');
    node.addComponent(UITransform).setContentSize(80, 30);
    const label = node.addComponent(Label);
    label.string = text;
    label.fontSize = 18;
    label.color = color;
    label.horizontalAlign = Label.HorizontalAlign.CENTER;
    node.setPosition(pos.x, pos.y + 20);
    this.fxLayer.addChild(node);
    tween(node)
      .by(0.8, { position: new Vec3(0, 30, 0) })
      .call(() => node.destroy())
      .start();
  }

  showDamage(c: number, r: number, amount: number) {
    this.showFloatingText(c, r, `-${amount}`, Color.RED);
  }

  showHeal(c: number, r: number, amount: number) {
    this.showFloatingText(c, r, `+${amount}`, Color.GREEN);
  }

  clear() {
    for (const token of this.tokens.values()) token.destroy();
    this.tokens.clear();
  }
}
