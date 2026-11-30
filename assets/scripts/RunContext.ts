export interface InventoryLike {
  trinkets: string[];
  equips: string[];
}

export interface RunLike {
  inventory: InventoryLike;
}

export const RunContext: { run: RunLike | null } = {
  run: null,
};
