let uidCounter = 1;

export function newUid(prefix = 'u'): string {
  return `${prefix}${uidCounter++}`;
}

let seed = 12345;

export function setSeed(s: number) {
  seed = s;
}

export function random(): number {
  seed = (seed * 9301 + 49297) % 233280;
  return seed / 233280;
}

export function randomInt(min: number, max: number): number {
  return Math.floor(random() * (max - min + 1)) + min;
}

export function pick<T>(arr: T[]): T {
  return arr[randomInt(0, arr.length - 1)];
}
