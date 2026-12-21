import { appDataDir, join } from '@tauri-apps/api/path';
import { exists, mkdir, readFile, writeFile } from '@tauri-apps/plugin-fs';
import { fetch } from '@tauri-apps/plugin-http';

/** Carpeta donde se guardan todas las imágenes descargadas de la tier list. */
export async function ensureImagesDir(): Promise<string> {
  const dir = await join(await appDataDir(), 'images');
  if (!(await exists(dir))) {
    await mkdir(dir, { recursive: true });
  }
  return dir;
}

const ALLOWED_EXT = ['jpg', 'jpeg', 'png', 'webp', 'gif'];

function extFromUrl(url: string): string {
  const clean = url.split(/[?#]/)[0];
  const ext = clean.split('.').pop()?.toLowerCase() ?? '';
  return ALLOWED_EXT.includes(ext) ? ext : 'jpg';
}

/** Descarga una imagen desde una URL y la guarda en el disco local. Devuelve la ruta. */
export async function downloadImage(url: string, id: string): Promise<string> {
  const dir = await ensureImagesDir();
  const path = await join(dir, `${id}.${extFromUrl(url)}`);
  const res = await fetch(url, { method: 'GET' });
  if (!res.ok) throw new Error(`No se pudo descargar la imagen (error ${res.status}).`);
  const bytes = new Uint8Array(await res.arrayBuffer());
  if (bytes.byteLength === 0) throw new Error('La imagen descargada está vacía.');
  await writeFile(path, bytes);
  return path;
}

/** Copia un archivo de imagen elegido por el usuario a la carpeta local del proyecto. */
export async function copyLocalImage(sourcePath: string, id: string): Promise<string> {
  const dir = await ensureImagesDir();
  const ext = sourcePath.split('.').pop()?.toLowerCase() ?? 'png';
  const safeExt = ALLOWED_EXT.includes(ext) ? ext : 'png';
  const path = await join(dir, `${id}.${safeExt}`);
  const data = await readFile(sourcePath);
  await writeFile(path, data);
  return path;
}

export function fileNameFromPath(path: string): string {
  return path.split(/[\\/]/).pop() ?? path;
}
