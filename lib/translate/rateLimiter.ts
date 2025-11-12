export class RateLimiter {
  private maxPerMinute: number;
  private timestamps: number[] = [];
  constructor(maxPerMinute: number) {
    this.maxPerMinute = maxPerMinute;
  }
  private prune(now: number) {
    const oneMinuteAgo = now - 60_000;
    this.timestamps = this.timestamps.filter(t => t > oneMinuteAgo);
  }
  async wait(): Promise<void> {
    while (true) {
      const now = Date.now();
      this.prune(now);
      if (this.timestamps.length < this.maxPerMinute) {
        this.timestamps.push(now);
        return;
      }
      await new Promise(r => setTimeout(r, 100));
    }
  }
}

