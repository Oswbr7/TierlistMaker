# 🎮 Tierlist Maker

Aplicación de escritorio (Windows) para crear *tier lists* de videojuegos: busca carátulas, arrástralas a las categorías que quieras y exporta el resultado como imagen PNG.

## Características

- **Tiers totalmente editables**: renombra (doble clic), cambia el color, añade, elimina y reordena filas. Por defecto vienen S, A, B, C, D y E.
- **Drag & drop**: arrastra juegos del backlog a cualquier tier, entre tiers o reordénalos dentro de la misma fila (soporte de mouse y teclado).
- **Backlog**: zona inferior con las imágenes aún sin clasificar.
- **Tres fuentes de imágenes** (seleccionables junto al buscador):
  | Proveedor | Requisito | Descripción |
  |---|---|---|
  | **SteamGridDB** | API key gratuita | Busca el juego y obtiene su carátula automáticamente |
  | **Google Imágenes** | API key + CX de Google Cloud | Muestra un catálogo de imágenes para que elijas la final |
  | **Manual** | Ninguno | Pega la URL de una imagen o elige un archivo local |
- **Imágenes en local**: las carátulas se descargan al disco (`%APPDATA%\com.tierlistmaker.app\images\`), así la app funciona sin conexión una vez añadidas.
- **Guardar / cargar proyectos** en formato JSON.
- **Exportar como PNG**: genera una imagen de la tier list lista para compartir.
- **Sin API keys funciona igual**: el modo Manual cubre el caso de uso básico.

## Requisitos

- [Node.js](https://nodejs.org/) 18+
- [Rust](https://rustup.rs/) (toolchain estable)
- WebView2 (incluido en Windows 11 / Edge)

## Desarrollo

```bash
npm install
npm run tauri dev
```

Esto levanta Vite con hot-reload y abre la ventana de la app.

## Build de producción

```bash
npm run tauri build
```

Genera los instaladores en:

```
src-tauri/target/release/bundle/nsis/tierlist-maker_*_x64-setup.exe
src-tauri/target/release/bundle/msi/tierlist-maker_*_x64_en-US.msi
```

## Cómo conseguir las API keys (opcional)

Las claves se guardan solo en tu equipo (localStorage de la app) y se configuran en **Ajustes**.

### SteamGridDB
1. Crea cuenta en [steamgriddb.com](https://www.steamgriddb.com).
2. Perfil → **API** → genera una key.

### Google Custom Search
1. [Google Cloud Console](https://console.cloud.google.com) → crea un proyecto y habilita **Custom Search API**.
2. Credenciales → crea una **API key**.
3. En [Programmable Search Engine](https://programmablesearchengine.google.com) crea un motor (puedes poner `*` en "Sitios para buscar") y copia su **ID (CX)**.
4. Gratis hasta **100 búsquedas/día**.

> 💡 Si solo usas el modo Manual no necesitas ninguna key: busca la imagen en Google Imágenes, copia la URL de la imagen y pégala con "Pegar URL".

## Estructura del proyecto

```
src/
├── App.tsx                  # Layout + lógica de drag & drop (dnd-kit)
├── types.ts                 # Modelos: Tier, GameItem, Settings
├── store/
│   └── useTierStore.ts      # Estado global (Zustand)
├── components/
│   ├── Toolbar.tsx          # Guardar/cargar/exportar/añadir tier
│   ├── SearchBar.tsx        # Buscador + catálogo de imágenes
│   ├── TierRow.tsx          # Fila de tier (etiqueta editable + drop zone)
│   ├── Backlog.tsx          # Pool de imágenes sin clasificar
│   ├── SortableItem.tsx     # Imagen arrastrable
│   └── SettingsModal.tsx    # API keys
└── lib/
    ├── providers/           # SteamGridDB, Google, Manual (misma interfaz)
    ├── imageStorage.ts      # Descarga/copia de imágenes a disco local
    ├── storage.ts           # Guardar/cargar proyectos JSON
    ├── exporter.ts          # Exportar tier list a PNG (canvas)
    └── addImages.ts         # Añadir imagen por URL o archivo

src-tauri/                   # Backend Tauri (Rust): plugins fs, dialog, http
```

## Stack

- **Tauri 2** + **React 18** + **TypeScript** + **Vite**
- **Zustand** (estado), **dnd-kit** (drag & drop), **tauri-plugin-http** (llamadas a APIs sin restricciones CORS)
