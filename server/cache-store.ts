import fs from 'node:fs/promises';
import path from 'node:path';

interface CacheEnvelope<T = unknown> {
  value: T;
  storedAt: number;
  expiresAt: number;
}

export class CacheStore {
  private readonly filePath: string | null;
  private readonly entries = new Map<string, CacheEnvelope>();
  private loaded = false;
  private persistChain: Promise<void> = Promise.resolve();

  constructor(filePath: string | null) {
    this.filePath = filePath;
  }

  private async ensureLoaded(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    if (!this.filePath) return;

    try {
      const raw = await fs.readFile(this.filePath, 'utf8');
      const parsed = JSON.parse(raw) as Record<string, CacheEnvelope>;
      if (parsed && typeof parsed === 'object') {
        for (const [k, v] of Object.entries(parsed)) {
          if (v && typeof v.expiresAt === 'number' && typeof v.storedAt === 'number') {
            this.entries.set(k, v);
          }
        }
      }
    } catch {
      // Missing or corrupted cache starts clean.
    }
  }

  async getFresh<T>(key: string, now = Date.now()): Promise<T | null> {
    await this.ensureLoaded();
    const hit = this.entries.get(key);
    if (!hit) return null;
    if (now > hit.expiresAt) return null;
    return hit.value as T;
  }

  async getStale<T>(key: string): Promise<T | null> {
    await this.ensureLoaded();
    const hit = this.entries.get(key);
    return hit ? (hit.value as T) : null;
  }

  async set<T>(key: string, value: T, ttlMs: number, now = Date.now()): Promise<void> {
    await this.ensureLoaded();
    this.entries.set(key, {
      value,
      storedAt: now,
      expiresAt: now + ttlMs,
    });
    await this.persist();
  }

  private async persist(): Promise<void> {
    if (!this.filePath) return;
    const targetPath = this.filePath;
    this.persistChain = this.persistChain.then(async () => {
      const dir = path.dirname(targetPath);
      await fs.mkdir(dir, { recursive: true });
      const payload = JSON.stringify(Object.fromEntries(this.entries.entries()));
      const tempPath = `${targetPath}.${process.pid}.tmp`;
      await fs.writeFile(tempPath, payload, 'utf8');
      try {
        await fs.rename(tempPath, targetPath);
      } catch (err) {
        const code = (err as NodeJS.ErrnoException).code;
        if (code === 'EPERM' || code === 'EACCES' || code === 'EBUSY') {
          await fs.writeFile(targetPath, payload, 'utf8');
          await fs.unlink(tempPath).catch(() => {});
        } else {
          throw err;
        }
      }
    }).catch(() => {
      // Cache persistence is best-effort and never blocks live responses.
    });
    await this.persistChain;
  }
}
