import { fetch } from '@tauri-apps/plugin-http';
import type { GameImageProvider } from './types';

interface GoogleItem {
  title: string;
  link: string;
  image?: { thumbnailLink?: string };
}

export const googleProvider: GameImageProvider = {
  id: 'google',
  name: 'Google Imágenes',
  needsApiKey: true,
  apiKeyHint:
    'API key de Google Cloud + CX de Custom Search (100 búsquedas/día gratis)',
  async search(query, { apiKey, cx }) {
    if (!apiKey || !cx) {
      throw new Error('Faltan la API key o el CX de Google. Configúralos en Ajustes.');
    }
    const url =
      `https://www.googleapis.com/customsearch/v1?key=${encodeURIComponent(apiKey)}` +
      `&cx=${encodeURIComponent(cx)}&q=${encodeURIComponent(query)}` +
      `&searchType=image&num=10&safe=active`;
    const res = await fetch(url);
    if (!res.ok) {
      if (res.status === 403) throw new Error('API key de Google inválida o cuota agotada (100/día).');
      if (res.status === 400) throw new Error('CX de Google inválido. Revísalo en Ajustes.');
      throw new Error(`Google respondió con error ${res.status}.`);
    }
    const data = (await res.json()) as { items?: GoogleItem[] };
    const items = (data.items ?? []).filter((i) => i.link);
    if (items.length === 0) throw new Error('Google no devolvió imágenes para esa búsqueda.');
    return items.map((i) => ({
      title: i.title,
      imageUrl: i.link,
      thumbUrl: i.image?.thumbnailLink ?? i.link,
    }));
  },
};
