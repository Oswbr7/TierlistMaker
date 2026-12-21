import { save } from '@tauri-apps/plugin-dialog';
import { readFile, writeFile } from '@tauri-apps/plugin-fs';
import type { Tier } from '../types';

/**
 * Exporta la tier list como PNG dibujando manualmente en un <canvas>.
 * Se leen las imágenes desde el disco y se incrustan como data URL,
 * así se evita cualquier problema de CORS al exportar.
 */
export async function exportTierlistPng(tiers: Tier[]): Promise<boolean> {
  const LABEL_W = 96;
  const PAD = 8;
  const ITEM_H = 110;
  const GAP = 8;
  const ROW_H = ITEM_H + PAD * 2;
  const FONT = 'bold 32px system-ui, Segoe UI, sans-serif';

  async function loadImage(path: string): Promise<HTMLImageElement | null> {
    try {
      const bytes = await readFile(path);
      const ext = path.split('.').pop()?.toLowerCase() ?? 'png';
      const mime = ext === 'jpg' ? 'image/jpeg' : `image/${ext}`;
      let binary = '';
      const chunk = 0x8000;
      for (let i = 0; i < bytes.length; i += chunk) {
        binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
      }
      const img = new Image();
      img.src = `data:${mime};base64,${btoa(binary)}`;
      await img.decode();
      return img;
    } catch {
      return null;
    }
  }

  // Precargar todas las imágenes y calcular el ancho del canvas.
  const rows = await Promise.all(
    tiers.map(async (tier) => {
      const images = await Promise.all(tier.items.map((item) => loadImage(item.path)));
      const rowWidth =
        LABEL_W +
        PAD +
        tier.items.reduce((acc, _item, i) => {
          const img = images[i];
          const w = img && img.height > 0 ? (ITEM_H * img.width) / img.height : ITEM_H * 0.66;
          return acc + w + GAP;
        }, 0);
      return { tier, images, rowWidth };
    }),
  );

  const canvasW = Math.max(480, Math.ceil(Math.max(...rows.map((r) => r.rowWidth)) + PAD));
  const canvasH = rows.length * ROW_H + PAD;

  const canvas = document.createElement('canvas');
  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No se pudo crear el canvas de exportación.');

  ctx.fillStyle = '#141414';
  ctx.fillRect(0, 0, canvasW, canvasH);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = FONT;

  rows.forEach(({ tier, images }, rowIndex) => {
    const y = rowIndex * ROW_H + PAD / 2;

    // Etiqueta del tier.
    ctx.fillStyle = tier.color;
    ctx.fillRect(PAD / 2, y, LABEL_W - PAD / 2, ROW_H - PAD);
    ctx.fillStyle = '#141414';
    ctx.fillText(tier.label, PAD / 2 + LABEL_W / 2 - PAD / 4, y + ROW_H / 2 - PAD / 2);

    // Imágenes del tier.
    let x = LABEL_W + PAD;
    tier.items.forEach((item, i) => {
      const img = images[i];
      const h = ITEM_H;
      const w = img && img.height > 0 ? (h * img.width) / img.height : h * 0.66;
      ctx.fillStyle = '#2a2a2a';
      ctx.fillRect(x, y, w, ROW_H - PAD);
      if (img) {
        ctx.drawImage(img, x, y, w, ROW_H - PAD);
      } else {
        ctx.fillStyle = '#888';
        ctx.font = '12px system-ui, sans-serif';
        ctx.fillText(item.title.slice(0, 18), x + w / 2, y + ROW_H / 2 - PAD / 2);
        ctx.font = FONT;
      }
      x += w + GAP;
    });
  });

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('No se pudo generar la imagen PNG.');

  const path = await save({
    defaultPath: `tierlist-${new Date().toISOString().slice(0, 10)}.png`,
    filters: [{ name: 'Imagen PNG', extensions: ['png'] }],
  });
  if (!path) return false;
  await writeFile(path, new Uint8Array(await blob.arrayBuffer()));
  return true;
}
