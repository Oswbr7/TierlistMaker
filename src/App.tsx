import { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  rectIntersection,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import { useTierStore } from './store/useTierStore';
import { TierRow } from './components/TierRow';
import { Backlog, BACKLOG_ID } from './components/Backlog';
import { SearchBar } from './components/SearchBar';
import { Toolbar } from './components/Toolbar';
import { SettingsModal } from './components/SettingsModal';
import { OverlayItem } from './components/SortableItem';
import type { GameItem } from './types';

export default function App() {
  const tiers = useTierStore((s) => s.tiers);
  const backlog = useTierStore((s) => s.backlog);
  const setTiersAndBacklog = useTierStore((s) => s.setTiersAndBacklog);
  const [activeItem, setActiveItem] = useState<GameItem | null>(null);
  const [showSettings, setShowSettings] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const allItems: GameItem[] = [...tiers.flatMap((t) => t.items), ...backlog];

  const findContainerId = (id: string): string | null => {
    if (backlog.some((i) => i.id === id)) return BACKLOG_ID;
    return tiers.find((t) => t.items.some((i) => i.id === id))?.id ?? null;
  };

  const itemsOf = (containerId: string): GameItem[] =>
    containerId === BACKLOG_ID
      ? backlog
      : (tiers.find((t) => t.id === containerId)?.items ?? []);

  /** Mueve un ítem de un contenedor a otro (usado al cruzar contenedores durante el drag). */
  const applyMove = (itemId: string, fromId: string, toId: string, toIndex: number) => {
    if (fromId === toId) return;
    const item = itemsOf(fromId).find((i) => i.id === itemId);
    if (!item) return;

    const newTiers = tiers.map((t) => {
      if (t.id === fromId) return { ...t, items: t.items.filter((i) => i.id !== itemId) };
      if (t.id === toId) {
        const items = [...t.items];
        items.splice(Math.min(toIndex, items.length), 0, item);
        return { ...t, items };
      }
      return t;
    });

    let newBacklog = backlog;
    if (fromId === BACKLOG_ID || toId === BACKLOG_ID) {
      const rest = backlog.filter((i) => i.id !== itemId);
      if (toId === BACKLOG_ID) {
        newBacklog = [...rest];
        newBacklog.splice(Math.min(toIndex, newBacklog.length), 0, item);
      } else {
        newBacklog = rest;
      }
    }

    setTiersAndBacklog(newTiers, newBacklog);
  };

  const onDragStart = ({ active }: DragStartEvent) => {
    const item = allItems.find((i) => i.id === String(active.id));
    setActiveItem(item ?? null);
  };

  const onDragOver = ({ active, over }: DragOverEvent) => {
    if (!over) return;
    const activeId = String(active.id);
    const overId = String(over.id);
    const activeContainer = findContainerId(activeId);
    // Si se suelta sobre un contenedor (fila/backlog) y no sobre un ítem, overId ES el contenedor.
    const overContainer = findContainerId(overId) ?? overId;
    if (!activeContainer || !overContainer || activeContainer === overContainer) return;

    const overItems = itemsOf(overContainer);
    const overIndex = overItems.findIndex((i) => i.id === overId);
    const toIndex = overIndex >= 0 ? overIndex : overItems.length;
    applyMove(activeId, activeContainer, overContainer, toIndex);
  };

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    setActiveItem(null);
    if (!over) return;
    const activeId = String(active.id);
    const overId = String(over.id);
    const activeContainer = findContainerId(activeId);
    if (!activeContainer || overId === activeContainer) return;

    // Reordenar dentro del mismo contenedor.
    const items = itemsOf(activeContainer);
    const oldIndex = items.findIndex((i) => i.id === activeId);
    const newIndex = items.findIndex((i) => i.id === overId);
    if (oldIndex < 0 || newIndex < 0 || oldIndex === newIndex) return;

    const newItems = arrayMove(items, oldIndex, newIndex);
    if (activeContainer === BACKLOG_ID) {
      setTiersAndBacklog(tiers, newItems);
    } else {
      setTiersAndBacklog(
        tiers.map((t) => (t.id === activeContainer ? { ...t, items: newItems } : t)),
        backlog,
      );
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>🎮 Tierlist Maker</h1>
      </header>

      <Toolbar onOpenSettings={() => setShowSettings(true)} />
      <SearchBar />

      <DndContext
        sensors={sensors}
        collisionDetection={rectIntersection}
        onDragStart={onDragStart}
        onDragOver={onDragOver}
        onDragEnd={onDragEnd}
        onDragCancel={() => setActiveItem(null)}
      >
        <SortableContext items={allItems.map((i) => i.id)} strategy={rectSortingStrategy}>
          <main className="tiers">
            {tiers.map((tier) => (
              <TierRow key={tier.id} tier={tier} />
            ))}
          </main>
          <Backlog />
        </SortableContext>
        <DragOverlay>
          {activeItem ? <OverlayItem item={activeItem} /> : null}
        </DragOverlay>
      </DndContext>

      {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}
    </div>
  );
}
