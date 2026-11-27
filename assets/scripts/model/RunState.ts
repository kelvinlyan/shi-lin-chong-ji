import { UnitInstance } from './UnitInstance';
import { MapNode, generateChapter } from './MapGenerator';

export class RunState {
  primaryClan: string;
  secondaryClan: string;
  units: UnitInstance[] = [];
  inventory = { equips: [] as string[], trinkets: [] as string[] };
  nectar = 30;
  lifeEssence = 8;
  campActions = 2;
  map: MapNode[] = [];
  currentNodeId = 'n0';
  won: boolean | null = null;
  battleCount = 0;

  constructor(primaryClan: string, secondaryClan: string) {
    this.primaryClan = primaryClan;
    this.secondaryClan = secondaryClan;
    this.map = generateChapter();
  }

  getCurrentNode(): MapNode {
    return this.map.find(n => n.id === this.currentNodeId)!;
  }

  getReachableNodes(): MapNode[] {
    const current = this.getCurrentNode();
    return this.map.filter(n => current.children.includes(n.id) && !n.visited);
  }
}
