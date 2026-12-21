import type { ImageResult, ProviderId } from '../../types';

export interface ProviderConfig {
  apiKey: string;
  /** Solo Google Custom Search: ID del motor de búsqueda (CX). */
  cx?: string;
}

export interface GameImageProvider {
  id: ProviderId;
  name: string;
  needsApiKey: boolean;
  apiKeyHint?: string;
  search(query: string, config: ProviderConfig): Promise<ImageResult[]>;
}
