import { open, save } from '@tauri-apps/plugin-dialog';
import { readFile, writeFile } from '@tauri-apps/plugin-fs';
import type { GameItem, Tier } from '../types';

const JSON_FILTER = { name: 'Proyecto Tierlist', extensions: ['json'] };

export interface ProjectFile {
  version: 1;
  tiers: Tier[];
  backlog: GameItem[];
}

export async function saveProject(tiers: Tier[], backlog: GameItem[]): Promise<boolean> {
  const path = await save({
    defaultPath: 'mi-tierlist.json',
    filters: [JSON_FILTER],
  });
  if (!path) return false;
  const content: ProjectFile = { version: 1, tiers, backlog };
  await writeFile(path, new TextEncoder().encode(JSON.stringify(content, null, 2)));
  return true;
}

export async function loadProject(): Promise<ProjectFile | null> {
  const path = await open({
    filters: [JSON_FILTER],
    multiple: false,
  });
  if (!path || Array.isArray(path)) return null;
  const bytes = await readFile(path);
  const data = JSON.parse(new TextDecoder().decode(bytes)) as ProjectFile;
  if (!Array.isArray(data.tiers) || !Array.isArray(data.backlog)) {
    throw new Error('El archivo no es un proyecto de tier list válido.');
  }
  return data;
}
