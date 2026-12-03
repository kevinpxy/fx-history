import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { CacheStore } from '../cache-store';
import { FxError, FxService } from '../fx-service';
import { createFxServer } from '../app';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('FxService', () => {
  it('fetches historical ECB rate via Frankfurter, computes delta vs today, and marks weekend fallback', async () => {
    const fetchMock = vi.fn(async (input: string | URL | Request) => {
      const url = String(input);
      if (url.includes('/v1/2025-11-15')) {
        return jsonResponse({ date: '2025-11-14', base: 'USD', rates: { CNY: 7.12 } });
      }
      if (url.includes('/v1/latest')) {
        return jsonResponse({ date: '2025-11-20', base: 'USD', rates: { CNY: 7.2 } });
      }
      return jsonResponse({}, 404);
    });

    const service = new FxService({ fetchImpl: fetchMock as typeof fetch });
    const quote = await service.getRate({ from: 'usd', to: 'cny', date: '2025-11-15' });

    expect(quote.from).toBe('USD');
    expect(quote.to).toBe('CNY');
    expect(quote.rate).toBe(7.12);
    expect(quote.effectiveDate).toBe('2025-11-14');
    expect(quote.isFallbackDate).toBe(true);
    expect(quote.isLatest).toBe(false);
    expect(quote.todayRate).toBe(7.2);
    expect(quote.changePctVsToday).toBe(-1.11);
    expect(quote.source).toBe('frankfurter');
    expect(quote.cached).toBe(false);
  });

  it('uses global currency-api for non-ECB currencies like TWD and persists cache to disk', async () => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'fx-cache-test-'));
    const cacheFile = path.join(tmpDir, 'cache.json');
    const fetchMock = vi.fn(async (input: string | URL | Request) => {
      const url = String(input);
      if (url.includes('currency-api@2025-10-01')) {
        return jsonResponse({ date: '2025-10-01', usd: { twd: 32.15 } });
      }
      if (url.includes('currency-api@latest')) {
        return jsonResponse({ date: '2025-11-20', usd: { twd: 32.5 } });
      }
      return jsonResponse({}, 404);
    });

    const service1 = new FxService({
      cacheStore: new CacheStore(cacheFile),
      fetchImpl: fetchMock as typeof fetch,
    });
    const first = await service1.getRate({ from: 'USD', to: 'TWD', date: '2025-10-01' });
    expect(first.rate).toBe(32.15);
    expect(first.source).toBe('currency-api');
    expect(first.cached).toBe(false);

    // Reload from persisted cache without calling upstream again.
    const failFetch = vi.fn(async () => {
      throw new Error('offline');
    });
    const service2 = new FxService({
      cacheStore: new CacheStore(cacheFile),
      fetchImpl: failFetch as typeof fetch,
    });
    const second = await service2.getRate({ from: 'USD', to: 'TWD', date: '2025-10-01' });
    expect(second.rate).toBe(32.15);
    expect(second.cached).toBe(true);
    expect(failFetch).not.toHaveBeenCalled();

    await fs.rm(tmpDir, { recursive: true, force: true });
  });

  it('returns stale cached quote when upstream fails after TTL expiry', async () => {
    let clock = 1_700_000_000_000;
    const cacheStore = new CacheStore(null);
    let fail = false;

    const fetchMock = vi.fn(async () => {
      if (fail) throw new Error('network down');
      return jsonResponse({ date: '2025-11-20', base: 'EUR', rates: { JPY: 162.4 } });
    });

    const service = new FxService({
      cacheStore,
      fetchImpl: fetchMock as typeof fetch,
      now: () => clock,
    });

    const live = await service.getRate({ from: 'EUR', to: 'JPY', date: 'latest' });
    expect(live.stale).toBe(false);

    // Advance past 15-minute latest TTL and simulate outage.
    clock += 20 * 60 * 1000;
    fail = true;
    const fallback = await service.getRate({ from: 'EUR', to: 'JPY', date: 'latest' });
    expect(fallback.rate).toBe(162.4);
    expect(fallback.cached).toBe(true);
    expect(fallback.stale).toBe(true);
  });

  it('rejects unsupported currencies and malformed dates at the boundary', async () => {
    const service = new FxService();
    await expect(service.getRate({ from: 'ZZZ', to: 'CNY' })).rejects.toMatchObject({
      status: 400,
      code: 'UNSUPPORTED_CURRENCY',
    } satisfies Partial<FxError>);

    await expect(service.getRate({ from: 'USD', to: 'CNY', date: '2025-02-31' })).rejects.toMatchObject({
      status: 400,
      code: 'INVALID_DATE',
    } satisfies Partial<FxError>);

    await expect(service.getRate({ from: 'USD', to: 'CNY', date: '1990-01-01' })).rejects.toMatchObject({
      status: 400,
      code: 'DATE_TOO_EARLY',
    } satisfies Partial<FxError>);
  });

  it('builds sorted history series with min, max, average, and change percentage', async () => {
    const fetchMock = vi.fn(async (input: string | URL | Request) => {
      const url = String(input);
      if (url.includes('..')) {
        return jsonResponse({
          rates: {
            '2025-11-03': { CNY: 7.1 },
            '2025-11-01': { CNY: 7.0 },
            '2025-11-02': { CNY: 7.2 },
          },
        });
      }
      return jsonResponse({}, 404);
    });

    const service = new FxService({ fetchImpl: fetchMock as typeof fetch });
    const series = await service.getHistory({ from: 'USD', to: 'CNY', endDate: '2025-11-03', days: 7 });

    expect(series.points.map((p) => p.date)).toEqual(['2025-11-01', '2025-11-02', '2025-11-03']);
    expect(series.min).toEqual({ date: '2025-11-01', rate: 7 });
    expect(series.max).toEqual({ date: '2025-11-02', rate: 7.2 });
    expect(series.average).toBe(7.1);
    expect(series.changePct).toBe(1.43);
  });

  it('serves REST endpoints over HTTP cleanly', async () => {
    const fetchMock = vi.fn(async () =>
      jsonResponse({ date: '2025-11-20', base: 'USD', rates: { CNY: 7.18 } }),
    );
    const fxServer = createFxServer({ fetchImpl: fetchMock as typeof fetch });
    const bound = await fxServer.listen(0, '127.0.0.1');

    try {
      const health = await fetch(`${bound.url}/api/health`).then((r) => r.json());
      expect(health).toEqual({ ok: true, service: 'fx-history-api' });

      const rate = await fetch(`${bound.url}/api/rate?from=USD&to=CNY&date=latest`).then((r) => r.json());
      expect(rate.rate).toBe(7.18);

      const bad = await fetch(`${bound.url}/api/rate?from=BAD&to=CNY`);
      expect(bad.status).toBe(400);
    } finally {
      await fxServer.close();
    }
  });

  it('falls back to direct write and cleans up temp file when atomic rename hits Windows EPERM', async () => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'fx-cache-win-'));
    const cacheFile = path.join(tmpDir, 'fx-cache.json');
    const renameSpy = vi.spyOn(fs, 'rename').mockRejectedValueOnce(
      Object.assign(new Error('operation not permitted'), { code: 'EPERM' }),
    );

    try {
      const store = new CacheStore(cacheFile);
      await store.set('USD:CNY:latest', { rate: 7.25 }, 60_000);

      const reloaded = new CacheStore(cacheFile);
      expect(await reloaded.getStale<{ rate: number }>('USD:CNY:latest')).toEqual({ rate: 7.25 });

      const files = await fs.readdir(tmpDir);
      expect(files).toEqual(['fx-cache.json']);
    } finally {
      renameSpy.mockRestore();
      await fs.rm(tmpDir, { recursive: true, force: true });
    }
  });
});
