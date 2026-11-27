export type NodeType = 'battle' | 'elite' | 'shop' | 'rest' | 'boss';

export interface MapNode {
  id: string;
  type: NodeType;
  x: number;
  y: number;
  parents: string[];
  children: string[];
  visited: boolean;
}

export function generateChapter(): MapNode[] {
  const nodes: MapNode[] = [];
  const layers = 5;
  const start: MapNode = {
    id: 'n0',
    type: 'battle',
    x: 0,
    y: 0,
    parents: [],
    children: [],
    visited: true
  };
  nodes.push(start);

  let prevIds: string[] = ['n0'];
  let idCounter = 1;

  for (let layer = 1; layer < layers; layer++) {
    const count = layer === layers - 1 ? 1 : (Math.random() < 0.5 ? 2 : 3);
    const nextIds: string[] = [];
    for (let i = 0; i < count; i++) {
      const id = `n${idCounter++}`;
      let type: NodeType;
      if (layer === layers - 1) {
        type = 'boss';
      } else if (layer === 1) {
        type = 'battle';
      } else {
        type = pickNodeType(layer, layers);
      }
      nodes.push({
        id,
        type,
        x: layer * 180 + 80,
        y: (i - (count - 1) / 2) * 120,
        parents: [],
        children: [],
        visited: false
      });
      nextIds.push(id);
    }

    // Connect each previous node to at least one next node
    for (const prevId of prevIds) {
      const target = nextIds[Math.floor(Math.random() * nextIds.length)];
      const prev = nodes.find(n => n.id === prevId)!;
      const next = nodes.find(n => n.id === target)!;
      if (!prev.children.includes(target)) prev.children.push(target);
      if (!next.parents.includes(prevId)) next.parents.push(prevId);
    }

    // Ensure every next node has at least one parent
    for (const nextId of nextIds) {
      const next = nodes.find(n => n.id === nextId)!;
      if (next.parents.length === 0) {
        const parent = prevIds[Math.floor(Math.random() * prevIds.length)];
        const prev = nodes.find(n => n.id === parent)!;
        if (!prev.children.includes(nextId)) prev.children.push(nextId);
        next.parents.push(parent);
      }
    }

    prevIds = nextIds;
  }

  ensureServices(nodes);
  return nodes;
}

function pickNodeType(layer: number, total: number): NodeType {
  const roll = Math.random();
  if (roll < 0.55) return 'battle';
  if (roll < 0.75) return 'elite';
  if (roll < 0.88) return 'shop';
  return 'rest';
}

function ensureServices(nodes: MapNode[]) {
  const nonBoss = nodes.filter(n => n.type !== 'boss' && n.type !== 'battle');
  if (!nonBoss.some(n => n.type === 'shop')) {
    const target = nodes.find(n => n.type === 'battle' && n.id !== 'n0');
    if (target) target.type = 'shop';
  }
  if (!nonBoss.some(n => n.type === 'rest')) {
    const target = nodes.find(n => n.type === 'elite');
    if (target) target.type = 'rest';
  }
}
