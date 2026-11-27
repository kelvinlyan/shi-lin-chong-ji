import { Node, Color, Vec2, Label, Graphics, UITransform } from 'cc';
import { UnitInstance } from '../model/UnitInstance';
import { GameManager } from '../GameManager';
import { UIFactory } from './UIFactory';

export function createUnitCard(unit: UnitInstance, parent: Node, pos: Vec2, size: Vec2, selected = false): Node {
  const card = UIFactory.createNode('UnitCard', parent, size, pos, new Vec2(0.5, 0.5));
  const bg = card.addComponent(Graphics);
  const color = unit.isPlayer ? GameManager.colorForClan(unit.clanId) : new Color(120, 120, 120);
  UIFactory.drawRect(bg, size, selected ? new Color(color.r + 30, color.g + 30, color.b + 30) : color);

  let y = size.y / 2 - 20;
  const name = new Node('Name');
  name.addComponent(UITransform).setContentSize(size.x - 10, 22);
  const nl = name.addComponent(Label);
  nl.string = unit.name;
  nl.fontSize = 16;
  nl.color = Color.WHITE;
  nl.horizontalAlign = Label.HorizontalAlign.CENTER;
  name.setPosition(0, y);
  card.addChild(name);

  y -= 22;
  const stats = new Node('Stats');
  stats.addComponent(UITransform).setContentSize(size.x - 10, 20);
  const sl = stats.addComponent(Label);
  sl.string = `生命 ${unit.hp}/${unit.maxHp}  攻击 ${unit.atk}`;
  sl.fontSize = 12;
  sl.color = Color.WHITE;
  sl.horizontalAlign = Label.HorizontalAlign.CENTER;
  stats.setPosition(0, y);
  card.addChild(stats);

  y -= 22;
  const ability = new Node('Ability');
  ability.addComponent(UITransform).setContentSize(size.x - 10, 18);
  const al = ability.addComponent(Label);
  al.string = `${unit.abilityName}: ${unit.abilityDesc}`;
  al.fontSize = 11;
  al.color = new Color(230, 230, 150);
  al.horizontalAlign = Label.HorizontalAlign.CENTER;
  al.verticalAlign = Label.VerticalAlign.CENTER;
  ability.setPosition(0, y);
  card.addChild(ability);

  return card;
}
