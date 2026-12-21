import { useState } from 'react';
import type { ImageResult, ProviderId } from '../types';
import { useTierStore } from '../store/useTierStore';
import { getProvider, PROVIDERS } from '../lib/providers';
import { downloadImage } from '../lib/imageStorage';
import { addImageFromFile, addImageFromUrl } from '../lib/addImages';
import { uid } from '../types';

/** Buscador de juegos + catálogo de imágenes para elegir cuál añadir al backlog. */
export function SearchBar() {
  const { settings, setSettings, addToBacklog } = useTierStore();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<ImageResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [adding, setAdding] = useState<string | null>(null);

  const provider = getProvider(settings.provider);
  const isManual = provider.id === 'manual';

  const runSearch = async () => {
    const q = query.trim();
    if (!q) return;
    setLoading(true);
    setError(null);
    setResults([]);
    try {
      const found = await provider.search(q, {
        apiKey:
          provider.id === 'steamgriddb' ? settings.steamgriddbKey : settings.googleKey,
        cx: settings.googleCx,
      });
      setResults(found);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  const pick = async (result: ImageResult) => {
    setAdding(result.imageUrl);
    setError(null);
    try {
      const id = uid();
      const path = await downloadImage(result.imageUrl, id);
      addToBacklog({ id, title: result.title, path, source: 'api' });
      setResults((prev) => prev.filter((r) => r.imageUrl !== result.imageUrl));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setAdding(null);
    }
  };

  const handleManual = (fn: () => Promise<boolean>) => async () => {
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <section className="searchbar">
      <div className="searchbar-row">
        <select
          value={settings.provider}
          onChange={(e) => {
            setSettings({ ...settings, provider: e.target.value as ProviderId });
            setResults([]);
            setError(null);
          }}
          title="Fuente de las imágenes"
        >
          {PROVIDERS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>

        {isManual ? (
          <>
            <button onClick={handleManual(addImageFromUrl)}>Pegar URL de imagen</button>
            <button onClick={handleManual(addImageFromFile)}>Elegir archivo local</button>
            <span className="searchbar-hint">
              Sin API: añade imágenes pegando una URL o eligiendo un archivo de tu disco.
            </span>
          </>
        ) : (
          <>
            <input
              type="text"
              placeholder="Buscar videojuego…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && runSearch()}
            />
            <button onClick={runSearch} disabled={loading}>
              {loading ? 'Buscando…' : 'Buscar'}
            </button>
            {!provider.needsApiKey && (
              <span className="searchbar-hint">Este proveedor no necesita API key.</span>
            )}
          </>
        )}
      </div>

      {error && <p className="searchbar-error">{error}</p>}

      {results.length > 0 && (
        <div className="results">
          <p className="results-title">Elige la carátula que quieres añadir:</p>
          <div className="results-grid">
            {results.map((r) => (
              <button
                key={r.imageUrl}
                className="result-card"
                disabled={adding !== null}
                onClick={() => pick(r)}
                title={`Añadir "${r.title}" al backlog`}
              >
                <img src={r.thumbUrl} alt={r.title} loading="lazy" />
                <span>{r.title}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
