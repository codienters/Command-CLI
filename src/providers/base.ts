export type ProviderResult = { text: string; tokens?: number; metadata?: Record<string, unknown> };

export interface Provider {
  readonly id: string;
  init(config: Record<string, unknown>): Promise<void>;
  call(prompt: string, opts?: Record<string, unknown>): Promise<ProviderResult>;
  available(): Promise<boolean>;
}