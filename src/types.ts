export type ProviderId = 'steamgriddb' | 'google' | 'manual';

export interface GameItem {
  id: string;
  title: string;
  /** Ruta local absoluta de la imagen descargada en el disco. */
  path: string;
  source: 'api' | 'local' | 'url';
}

export interface Tier {
  id: string;
  label: string;
  color: string;
  items: GameItem[];
}

export interface AppSettings {
  provider: ProviderId;
  steamgriddbKey: string;
  googleKey: string;
  googleCx: string;
}

export interface ImageResult {
  title: string;
  imageUrl: string;
  thumbUrl: string;
}

export const uid = (): string =>
  globalThis.crypto.randomUUID();

export const DEFAULT_SETTINGS: AppSettings = {
  provider: 'manual',
  steamgriddbKey: '',
  googleKey: '',
  googleCx: '',
};
