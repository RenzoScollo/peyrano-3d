# Servidor WebSocket de Peyrano 3D (Sudamérica)

Servidor liviano en Node.js + `ws` que centraliza las salas del multijugador (tope de 12 jugadores por sala, heartbeat cada 15 s, medición real de ping y reenvío directo sin depender de WebRTC P2P ni CGNAT).

## Cómo desplegarlo gratis en Fly.io (región `gru` São Paulo, ~35–55 ms de ping desde Argentina)

1. Instalá `flyctl` e iniciá sesión:
   ```powershell
   powershell -Command "iwr https://fly.io/install.ps1 -useb | iex"
   fly auth login
   ```
2. Entrá a esta carpeta `server` y desplegá (si el nombre `peyrano-3d-ws` ya está ocupado, cambialo en `fly.toml`):
   ```powershell
   cd server
   fly launch --no-deploy --copy-config
   fly deploy
   ```
3. Copiá la URL que te devuelve (ej. `wss://peyrano-3d-ws.fly.dev`), pegala en `DEFAULT_WS_URL` dentro de `src/gameplay/ws_transport.js` y subí el cambio al repo para que todos en GitHub Pages se conecten directo a ese servidor.

> Alternativa sin tarjeta/CLI: también podés conectarlo en **Render** usando el `render.yaml` incluido en la raíz del proyecto (región US East, ~150 ms desde Argentina).

## Prueba local

```powershell
cd server
npm install
npm start
```

Escucha por defecto en `ws://localhost:8766/ws?room=peyrano` (expone `/health` y `/rooms`).
