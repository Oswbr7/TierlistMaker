import type { GameImageProvider } from './types';
import { steamGridDb } from './steamgriddb';
import { googleProvider } from './google';

/** No busca nada: el modo manual añade imágenes pegando una URL o eligiendo un archivo local. */
export const manualProvider: GameImageProvider = {
  id: 'manual',
  name: 'Manual (URL / archivo)',
  needsApiKey: false,
  async search() {
    return [];
  },
};

export const PROVIDERS: GameImageProvider[] = [
  steamGridDb,
  googleProvider,
  manualProvider,
];

export function getProvider(id: string): GameImageProvider {
  return PROVIDERS.find((p) => p.id === id) ?? manualProvider;
}
