import { must } from '../util/must.js';

/** At most `max` concurrent tasks per key; tasks with several keys hold a slot on each. */
export class KeyedLimiter {
  private readonly active = new Map<string, number>();
  private readonly waiting: (() => void)[] = [];

  constructor(private readonly max: number) {}

  async run<T>(keys: readonly string[], task: () => Promise<T>): Promise<T> {
    const unique = [...new Set(keys)];
    while (!unique.every((k) => (this.active.get(k) ?? 0) < this.max)) {
      await new Promise<void>((resolve) => this.waiting.push(resolve));
    }
    for (const k of unique) this.active.set(k, (this.active.get(k) ?? 0) + 1);
    try {
      return await task();
    } finally {
      for (const k of unique) {
        const left = must(this.active.get(k), `no slot held for ${k}`) - 1;
        if (left === 0) this.active.delete(k);
        else this.active.set(k, left);
      }
      for (const wake of this.waiting.splice(0)) wake();
    }
  }

  activeCount(key: string): number {
    return this.active.get(key) ?? 0;
  }
}
