export class TtlCache {
  constructor(ttlSeconds) {
    this.ttlSeconds = ttlSeconds;
    this.entries = new Map();
    this.hits = 0;
    this.misses = 0;
  }

  get(key) {
    const entry = this.entries.get(key);
    if (entry && entry.expiresAt > Date.now()) {
      this.hits++;
      return entry.value;
    }
    if (entry) {
      this.entries.delete(key);
    }
    this.misses++;
    return undefined;
  }

  set(key, value) {
    this.entries.set(key, { value, expiresAt: Date.now() + this.ttlSeconds * 1000 });
  }

  stats() {
    let entries = 0;
    for (const [key, entry] of this.entries) {
      if (entry.expiresAt > Date.now()) {
        entries++;
      } else {
        this.entries.delete(key);
      }
    }
    return { entries, hits: this.hits, misses: this.misses, ttlSeconds: this.ttlSeconds };
  }
}
