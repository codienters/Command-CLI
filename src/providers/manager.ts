import type { Provider } from "./base.js";

export class ProviderManager {
  private providers = new Map<string, Provider>();
  register(p: Provider) { this.providers.set(p.id, p); }
  list() { return [...this.providers.keys()]; }

  async resolveWithPriority(priority: string[]): Promise<Provider | null> {
    for (const id of priority) {
      const p = this.providers.get(id);
      if (!p) continue;
      try {
        if (await p.available()) return p;
      } catch {
        continue;
      }
    }
    return null;
  }
}