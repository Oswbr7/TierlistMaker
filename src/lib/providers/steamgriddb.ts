import { fetch } from '@tauri-apps/plugin-http';
import type { GameImageProvider } from './types';

const BASE = 'https://www.steamgriddb.com/api/v2';

async function sgdb<T>(path: string, apiKey: string): Promise<T> {
  const res = await fetch(BASE + path, {
    headers: { Authorization: `Bearer ${apiKey}` },
  });
  if (!res.ok) {
    if (res.status === 401) throw new Error('API key de SteamGridDB inválida.');
    throw new Error(`SteamGridDB respondió con error ${res.status}.`);
  }
  return (await res.json()) as T;
}

interface SgdbGame {
  id: number;
  name: string;
}

interface SgdbGrid {
  url: string;
  thumb?: string;
}

export const steamGridDb: GameImageProvider = {
  id: 'steamgriddb',
  name: 'SteamGridDB',
  needsApiKey: true,
  apiKeyHint: 'API key de SteamGridDB (steamgriddb.com → Profile → API)',
  async search(query, { apiKey }) {
    if (!apiKey) throw new Error('Falta la API key de SteamGridDB. Configúrala en Ajustes.');
    const { data: games } = await sgdb<{ data: SgdbGame[] }>(
      `/search/autocomplete/${encodeURIComponent(query)}`,
      apiKey,
    );
    const results = [];
    for (const game of games.slice(0, 8)) {
      try {
        const { data: grids } = await sgdb<{ data: SgdbGrid[] }>(
          `/grids/game/${game.id}?dimensions=600x900,342x482,660x930&limit=1`,
          apiKey,
        );
        const grid = grids[0];
        if (grid) {
          results.push({
            title: game.name,
            imageUrl: grid.url,
            thumbUrl: grid.thumb ?? grid.url,
          });
        }
      } catch {
        // Si un juego falla, se omite y se continúa con los demás.
      }
    }
    if (results.length === 0) throw new Error('No se encontraron carátulas en SteamGridDB.');
    return results;
  },
};
