import { useState } from 'react';
import type { AppSettings } from '../types';
import { useTierStore } from '../store/useTierStore';

interface Props {
  onClose: () => void;
}

/** Modal de ajustes: API keys de SteamGridDB / Google Custom Search. */
export function SettingsModal({ onClose }: Props) {
  const { settings, setSettings } = useTierStore();
  const [draft, setDraft] = useState<AppSettings>({ ...settings });

  const save = () => {
    setSettings(draft);
    onClose();
  };

  const field = (
    label: string,
    key: keyof AppSettings,
    hint: string,
  ) => (
    <label className="settings-field">
      <span>{label}</span>
      <input
        type="text"
        value={draft[key] as string}
        onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
        placeholder={hint}
      />
    </label>
  );

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>Ajustes</h2>
        <p className="modal-note">
          Las claves se guardan solo en tu equipo (localStorage de la app) y se usan
          únicamente para buscar las carátulas.
        </p>

        <h3>SteamGridDB</h3>
        {field('API key', 'steamgriddbKey', 'Página web → tu perfil → API')}
        <p className="modal-hint">
          Gratis en steamgriddb.com. Especializada en carátulas de videojuegos.
        </p>

        <h3>Google Custom Search</h3>
        {field('API key', 'googleKey', 'Google Cloud Console → Credentials')}
        {field('CX (ID del motor)', 'googleCx', 'Programmable Search Engine → ID')}
        <p className="modal-hint">
          Gratis hasta 100 búsquedas/día. Permite elegir entre varias imágenes de Google.
        </p>

        <div className="modal-actions">
          <button onClick={onClose}>Cancelar</button>
          <button className="primary" onClick={save}>Guardar</button>
        </div>
      </div>
    </div>
  );
}
