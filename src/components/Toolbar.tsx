import { useTierStore } from '../store/useTierStore';
import { saveProject, loadProject } from '../lib/storage';
import { exportTierlistPng } from '../lib/exporter';
import { addImageFromFile, addImageFromUrl } from '../lib/addImages';

interface Props {
  onOpenSettings: () => void;
}

/** Barra de herramientas: tier nuevo, imágenes manuales, guardar/cargar, exportar, ajustes. */
export function Toolbar({ onOpenSettings }: Props) {
  const { tiers, backlog, addTier, setTiersAndBacklog } = useTierStore();

  const run = (fn: () => Promise<unknown>) => async () => {
    try {
      await fn();
    } catch (e) {
      alert(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <div className="toolbar">
      <button onClick={addTier}>+ Añadir tier</button>
      <span className="toolbar-sep" />
      <button onClick={run(addImageFromUrl)}>Pegar URL</button>
      <button onClick={run(addImageFromFile)}>Añadir imagen</button>
      <span className="toolbar-sep" />
      <button
        onClick={run(async () => {
          if (await saveProject(tiers, backlog)) alert('Proyecto guardado.');
        })}
      >
        Guardar
      </button>
      <button
        onClick={run(async () => {
          const data = await loadProject();
          if (data) {
            setTiersAndBacklog(data.tiers, data.backlog);
            alert('Proyecto cargado.');
          }
        })}
      >
        Cargar
      </button>
      <button
        onClick={run(async () => {
          const ok = await exportTierlistPng(tiers);
          if (ok) alert('Tier list exportada como PNG.');
        })}
      >
        Exportar PNG
      </button>
      <span className="toolbar-sep" />
      <button onClick={onOpenSettings}>Ajustes</button>
    </div>
  );
}
