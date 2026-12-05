import { describe, expect, it } from 'vitest';
import { KeyedLimiter } from '../../src/http/limiter.js';

const tick = () => new Promise((resolve) => setTimeout(resolve, 5));

describe('KeyedLimiter', () => {
  it('runs at most max tasks per key and releases slots', async () => {
    const limiter = new KeyedLimiter(2);
    let peak = 0;
    const task = async () => {
      peak = Math.max(peak, limiter.activeCount('ip'));
      await tick();
      return 1;
    };
    const results = await Promise.all(Array.from({ length: 6 }, () => limiter.run(['ip', 'ip'], task)));
    expect(results).toEqual([1, 1, 1, 1, 1, 1]);
    expect(peak).toBe(2);
    expect(limiter.activeCount('ip')).toBe(0);
  });

  it('holds a slot on every key of a task', async () => {
    const limiter = new KeyedLimiter(1);
    const order: string[] = [];
    const first = limiter.run(['host-a', 'ip'], async () => {
      await tick();
      order.push('a');
    });
    const second = limiter.run(['host-b', 'ip'], () => {
      order.push('b');
      return Promise.resolve();
    });
    const other = limiter.run(['host-c'], () => {
      order.push('c');
      return Promise.resolve();
    });
    await Promise.all([first, second, other]);
    expect(order).toEqual(['c', 'a', 'b']);
  });

  it('frees the slot when a task fails', async () => {
    const limiter = new KeyedLimiter(1);
    await expect(limiter.run(['k'], () => Promise.reject(new Error('boom')))).rejects.toThrow('boom');
    expect(limiter.activeCount('k')).toBe(0);
  });
});
