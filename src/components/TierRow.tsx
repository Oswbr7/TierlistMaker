import { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import type { Tier } from '../types';
import { useTierStore } from '../store/useTierStore';
import { SortableItem } from './SortableItem';

interface Props {
  tier: Tier;
}

/** Fila de la tier list: etiqueta editable (texto + color) + zona donde soltar imágenes. */
export function TierRow({ tier }: Props) {
  const { renameTier, setTierColor, removeTier, moveTier, removeItem } = useTierStore();
  const { setNodeRef, isOver } = useDroppable({ id: tier.id });
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(tier.label);

  const commit = () => {
    const label = draft.trim();
    if (label) renameTier(tier.id, label);
    setEditing(false);
  };

  return (
    <div className={`tier-row${isOver ? ' over' : ''}`}>
      <div className="tier-label" style={{ backgroundColor: tier.color }}>
        {editing ? (
          <input
            className="tier-label-input"
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commit();
              if (e.key === 'Escape') setEditing(false);
            }}
            onPointerDown={(e) => e.stopPropagation()}
          />
        ) : (
          <span
            className="tier-label-text"
            onDoubleClick={() => {
              setDraft(tier.label);
              setEditing(true);
            }}
            title="Doble clic para renombrar"
          >
            {tier.label}
          </span>
        )}
        <div className="tier-label-controls">
          <input
            type="color"
            value={tier.color}
            onChange={(e) => setTierColor(tier.id, e.target.value)}
            title="Color del tier"
            onPointerDown={(e) => e.stopPropagation()}
          />
          <button onClick={() => moveTier(tier.id, -1)} title="Mover arriba">↑</button>
          <button onClick={() => moveTier(tier.id, 1)} title="Mover abajo">↓</button>
          <button onClick={() => removeTier(tier.id)} title="Eliminar tier (los juegos vuelven al backlog)">×</button>
        </div>
      </div>
      <div ref={setNodeRef} className="tier-items">
        {tier.items.map((item) => (
          <SortableItem key={item.id} item={item} onRemove={removeItem} />
        ))}
        {tier.items.length === 0 && <span className="tier-empty">Arrastra juegos aquí</span>}
      </div>
    </div>
  );
}
