import { Component, Node, Label, Graphics, Color, UITransform, Vec2, Vec3, Sprite, SpriteFrame, Texture2D, Size, director } from 'cc';

export class UIFactory {
  static canvasSize(): Vec2 {
    const canvas = director.getScene()?.getChildByName('Canvas');
    if (canvas) {
      const transform = canvas.getComponent(UITransform);
      if (transform) return new Vec2(transform.contentSize.width, transform.contentSize.height);
    }
    return new Vec2(960, 640);
  }

  static createNode(name: string, parent?: Node, size?: Vec2, pos?: Vec2, anchor?: Vec2, color?: Color): Node {
    const node = new Node(name);
    const transform = node.addComponent(UITransform);
    if (size) transform.setContentSize(size.x, size.y);
    if (anchor) transform.anchorPoint = anchor;
    if (pos) node.setPosition(pos.x, pos.y);
    if (parent) parent.addChild(node);
    return node;
  }

  static createLabel(parent: Node, text: string, pos: Vec2, fontSize = 24, color = Color.WHITE, align = Label.HorizontalAlign.CENTER): Node {
    const node = new Node('Label');
    const transform = node.addComponent(UITransform);
    transform.setContentSize(300, 40);
    const label = node.addComponent(Label);
    label.string = text;
    label.fontSize = fontSize;
    label.color = color;
    label.horizontalAlign = align;
    label.verticalAlign = Label.VerticalAlign.CENTER;
    node.setPosition(pos.x, pos.y);
    parent.addChild(node);
    return node;
  }

  static createButton(name: string, text: string, parent: Node, pos: Vec2, size: Vec2, callback: () => void, bgColor = new Color(60, 60, 80)): Node {
    const node = new Node(name);
    const transform = node.addComponent(UITransform);
    transform.setContentSize(size.x, size.y);
    node.setPosition(pos.x, pos.y);

    const bg = node.addComponent(Graphics);
    UIFactory.drawRect(bg, size, bgColor);

    const labelNode = new Node('Label');
    const lt = labelNode.addComponent(UITransform);
    lt.setContentSize(size.x, size.y);
    const label = labelNode.addComponent(Label);
    label.string = text;
    label.fontSize = 22;
    label.color = Color.WHITE;
    label.horizontalAlign = Label.HorizontalAlign.CENTER;
    label.verticalAlign = Label.VerticalAlign.CENTER;
    labelNode.setPosition(0, 0);
    node.addChild(labelNode);

    node.on(Node.EventType.TOUCH_END, callback, node);
    parent.addChild(node);
    return node;
  }

  static createPanel(parent: Node, size: Vec2, pos: Vec2, color = new Color(30, 30, 40, 220)): Node {
    const node = this.createNode('Panel', parent, size, pos, new Vec2(0.5, 0.5), color);
    const g = node.addComponent(Graphics);
    UIFactory.drawRect(g, size, color);
    return node;
  }

  static drawRect(graphics: Graphics, size: Vec2, color: Color, filled = true) {
    graphics.clear();
    if (filled) {
      graphics.fillColor = color;
      graphics.rect(-size.x / 2, -size.y / 2, size.x, size.y);
      graphics.fill();
    } else {
      graphics.strokeColor = color;
      graphics.lineWidth = 2;
      graphics.rect(-size.x / 2, -size.y / 2, size.x, size.y);
      graphics.stroke();
    }
  }

  static drawCircle(graphics: Graphics, radius: number, color: Color, filled = true) {
    graphics.clear();
    if (filled) {
      graphics.fillColor = color;
      graphics.circle(0, 0, radius);
      graphics.fill();
    } else {
      graphics.strokeColor = color;
      graphics.lineWidth = 2;
      graphics.circle(0, 0, radius);
      graphics.stroke();
    }
  }

  static createScrollableList(parent: Node, size: Vec2, pos: Vec2): Node {
    return this.createNode('List', parent, size, pos, new Vec2(0.5, 0.5));
  }
}
