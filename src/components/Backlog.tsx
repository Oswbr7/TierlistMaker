import { useDroppable } from '@dnd-kit/core';
import { useTierStore } from '../store/useTierStore';
import { SortableItem } from './SortableItem';

const BACKLOG_ID = 'backlog';

/** Pool de imágenes aún sin clasificar. Zona inferior de la app. */
export function Backlog() {
  const backlog = useTierStore((s) => s.backlog);
  const removeItem = useTierStore((s) => s.removeItem);
  const { setNodeRef, isOver } = useDroppable({ id: BACKLOG_ID });

  return (
    <section className="backlog">
      <div className="backlog-header">
        <h2>Backlog — sin clasificar ({backlog.length})</h2>
        <span className="backlog-hint">Arrastra las imágenes a un tier</span>
      </div>
      <div ref={setNodeRef} className={`backlog-grid${isOver ? ' over' : ''}`}>
        {backlog.length === 0 && (
          <p className="backlog-empty">
            Busca un juego arriba para añadir su carátula, o usa "Añadir imagen".
          </p>
        )}
        {backlog.map((item) => (
          <SortableItem key={item.id} item={item} onRemove={removeItem} />
        ))}
      </div>
    </section>
  );
}

export { BACKLOG_ID };
