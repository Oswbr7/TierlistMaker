import { open } from '@tauri-apps/plugin-dialog';
import { copyLocalImage, downloadImage, fileNameFromPath } from './imageStorage';
import { useTierStore } from '../store/useTierStore';
import { uid } from '../types';

/** Pide una URL al usuario, descarga la imagen y la añade al backlog. */
export async function addImageFromUrl(): Promise<boolean> {
  const url = window.prompt('Pega la URL de la imagen:');
  if (!url || !url.trim()) return false;
  const id = uid();
  const path = await downloadImage(url.trim(), id);
  const title = fileNameFromPath(url.split(/[?#]/)[0]) || 'Imagen';
  useTierStore.getState().addToBacklog({ id, title, path, source: 'url' });
  return true;
}

/** Abre un selector de archivos, copia la imagen a la carpeta local y la añade al backlog. */
export async function addImageFromFile(): Promise<boolean> {
  const selected = await open({
    filters: [{ name: 'Imágenes', extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif'] }],
    multiple: false,
  });
  if (!selected || Array.isArray(selected)) return false;
  const id = uid();
  const path = await copyLocalImage(selected, id);
  const title = fileNameFromPath(selected).replace(/\.[^.]+$/, '');
  useTierStore.getState().addToBacklog({ id, title, path, source: 'local' });
  return true;
}
