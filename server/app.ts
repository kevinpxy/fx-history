import http from 'node:http';
import { URL } from 'node:url';
import { CacheStore } from './cache-store';
import { FxError, FxService } from './fx-service';

export interface CreateFxServerOptions {
  cachePath?: string | null;
  fetchImpl?: typeof fetch;
}

function sendJson(res: http.ServerResponse, status: number, payload: unknown): void {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

export function createFxServer(options: CreateFxServerOptions = {}) {
  const cacheStore = new CacheStore(options.cachePath ?? null);
  const service = new FxService({ cacheStore, fetchImpl: options.fetchImpl });

  const server = http.createServer(async (req, res) => {
    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      });
      res.end();
      return;
    }

    if (req.method !== 'GET') {
      sendJson(res, 405, { error: { code: 'METHOD_NOT_ALLOWED', message: '仅支持 GET 请求' } });
      return;
    }

    const url = new URL(req.url ?? '/', 'http://127.0.0.1');

    try {
      if (url.pathname === '/api/health') {
        sendJson(res, 200, { ok: true, service: 'fx-history-api' });
        return;
      }

      if (url.pathname === '/api/currencies') {
        sendJson(res, 200, { currencies: service.listCurrencies() });
        return;
      }

      if (url.pathname === '/api/rate') {
        const from = url.searchParams.get('from') ?? 'USD';
        const to = url.searchParams.get('to') ?? 'CNY';
        const date = url.searchParams.get('date') ?? 'latest';
        const quote = await service.getRate({ from, to, date });
        sendJson(res, 200, quote);
        return;
      }

      if (url.pathname === '/api/history') {
        const from = url.searchParams.get('from') ?? 'USD';
        const to = url.searchParams.get('to') ?? 'CNY';
        const endDate = url.searchParams.get('endDate') ?? 'latest';
        const daysParam = url.searchParams.get('days');
        const days = daysParam ? Number(daysParam) : 30;
        if (!Number.isFinite(days)) {
          throw new FxError(400, 'INVALID_DAYS', 'days 参数需为数字');
        }
        const series = await service.getHistory({ from, to, endDate, days });
        sendJson(res, 200, series);
        return;
      }

      sendJson(res, 404, { error: { code: 'NOT_FOUND', message: '接口不存在' } });
    } catch (err) {
      if (err instanceof FxError) {
        sendJson(res, err.status, { error: { code: err.code, message: err.message } });
        return;
      }
      sendJson(res, 500, { error: { code: 'INTERNAL_ERROR', message: '服务内部异常，请稍后重试' } });
    }
  });

  return {
    server,
    service,
    listen(port = 3847, host = '127.0.0.1'): Promise<{ host: string; port: number; url: string }> {
      return new Promise((resolve, reject) => {
        server.once('error', reject);
        server.listen(port, host, () => {
          server.off('error', reject);
          const addr = server.address();
          const actualPort = typeof addr === 'object' && addr ? addr.port : port;
          resolve({ host, port: actualPort, url: `http://${host}:${actualPort}` });
        });
      });
    },
    close(): Promise<void> {
      return new Promise((resolve) => {
        server.close(() => resolve());
      });
    },
  };
}
