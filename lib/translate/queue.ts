import { translateBatch } from "./api";
import { RateLimiter } from "./rateLimiter";

type Config = { batchSize: number; concurrency: number; maxRPM: number; maxRPD: number };
type Payload = { id: string; text: string; placeholders: string[] };

export async function runTranslateQueue(
  entries: Array<{ id: string; keyText: string; placeholders: string[]; strText: string | null }>,
  targetLang: string,
  config: Config,
  isPaused: () => boolean,
  onTranslated: (list: Array<{ id: string; text: string }>) => void,
  onFailed: (count: number) => void
) {
  const pending = entries.filter(e => !e.strText || e.strText.length === 0);
  const batches: Payload[][] = [];
  for (let i = 0; i < pending.length; i += config.batchSize) {
    const chunk = pending.slice(i, i + config.batchSize);
    batches.push(chunk.map(e => ({ id: e.id, text: e.keyText || "", placeholders: e.placeholders })));
  }
  const limit = Math.min(config.maxRPD, batches.length);
  const queue = batches.slice(0, limit);
  const rl = new RateLimiter(config.maxRPM);
  let idx = 0;
  let active = 0;
  let failed = 0;

  async function launch() {
    if (idx >= queue.length) return;
    if (isPaused()) return;
    await rl.wait();
    const payload = queue[idx++];
    active++;
    try {
      const translations = await translateBatch(payload, targetLang);
      onTranslated(translations);
    } catch {
      failed += payload.length;
      onFailed(payload.length);
    } finally {
      active--;
      if (idx < queue.length) void launch();
    }
  }

  const starters = Math.min(config.concurrency, queue.length);
  for (let s = 0; s < starters; s++) await launch();
  while (active > 0 || idx < queue.length) {
    if (isPaused()) {
      await new Promise(r => setTimeout(r, 200));
      continue;
    }
    if (active < config.concurrency && idx < queue.length) await launch();
    else await new Promise(r => setTimeout(r, 100));
  }
  return { failed };
}

