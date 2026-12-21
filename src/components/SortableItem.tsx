import { convertFileSrc } from '@tauri-apps/api/core';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { GameItem } from '../types';

interface Props {
  item: GameItem;
  onRemove?: (id: string) => void;
}

/** Imagen de un juego arrastrable (usa useSortable para participar en el DnD). */
export function SortableItem({ item, onRemove }: Props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: item.id });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Translate.toString(transform),
        transition,
        opacity: isDragging ? 0.35 : 1,
      }}
      {...attributes}
      {...listeners}
      className="game-item"
      title={item.title}
    >
      <img src={convertFileSrc(item.path)} alt={item.title} draggable={false} />
      {onRemove && (
        <button
          className="item-remove"
          title="Quitar"
          onClick={() => onRemove(item.id)}
          onPointerDown={(e) => e.stopPropagation()}
        >
          ×
        </button>
      )}
    </div>
  );
}

/** Versión estática para el DragOverlay (no es sortable, solo visual). */
export function OverlayItem({ item }: { item: GameItem }) {
  return (
    <div className="game-item dragging">
      <img src={convertFileSrc(item.path)} alt={item.title} draggable={false} />
    </div>
  );
}
