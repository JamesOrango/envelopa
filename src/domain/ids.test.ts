import { afterEach, describe, expect, it, vi } from 'vitest';
import { createId } from './ids';

describe('createId', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('gera identificadores únicos', () => {
    const ids = new Set(Array.from({ length: 100 }, () => createId()));
    expect(ids.size).toBe(100);
  });

  it('gera identificador mesmo sem crypto.randomUUID disponível', () => {
    vi.stubGlobal('crypto', {});
    expect(createId()).toMatch(/^[a-z0-9]+-[a-z0-9]+$/);
  });
});
