// Servidor WebSocket dedicado para salas multijugador de Peyrano 3D
// Diseñado para correr en Sudamérica (Fly.io región `gru` São Paulo) o localmente en puerto 8766.
import http from 'node:http';
import crypto from 'node:crypto';
import { WebSocketServer } from 'ws';

const PORT = Number(process.env.PORT) || 8766;
const MAX_PLAYERS = 12;
const HEARTBEAT_MS = 15000;
const ST_BACKPRESSURE = 32768;

const cleanRoomCode = raw =>
  String(raw || 'peyrano').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 24) || 'peyrano';

const newPeerId = () => crypto.randomBytes(9).toString('base64url').slice(0, 16);

// Mapa canónico: roomCode -> Map<peerId, WebSocket>
const rooms = new Map();

const totalPlayers = () => {
  let n = 0;
  for (const m of rooms.values()) n += m.size;
  return n;
};

const sendJson = (ws, obj) => {
  if (ws.readyState === 1) ws.send(JSON.stringify(obj));
};

const server = http.createServer((req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

  if (url.pathname === '/health' || url.pathname === '/') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({
      ok: true,
      rooms: rooms.size,
      players: totalPlayers(),
      uptime: Math.round(process.uptime()),
    }));
    return;
  }

  if (url.pathname === '/rooms') {
    const list = [];
    for (const [code, m] of rooms) list.push({ code, count: m.size, max: MAX_PLAYERS });
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ rooms: list }));
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end('{"error":"not_found"}');
});

const wss = new WebSocketServer({
  noServer: true,
  perMessageDeflate: false,
  maxPayload: 64 * 1024,
});

server.on('upgrade', (req, socket, head) => {
  socket.setNoDelay(true);   // desactiva Nagle para evitar +40 ms de latencia
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  let roomParam = url.searchParams.get('room');
  if (!roomParam && url.pathname.startsWith('/room/')) roomParam = url.pathname.slice(6);
  else if (url.pathname !== '/ws' && !url.pathname.startsWith('/room/')) {
    socket.destroy();
    return;
  }
  const roomCode = cleanRoomCode(roomParam);
  wss.handleUpgrade(req, socket, head, ws => {
    wss.emit('connection', ws, req, roomCode);
  });
});

wss.on('connection', (ws, _req, roomCode) => {
  let room = rooms.get(roomCode);
  if (!room) {
    room = new Map();
    rooms.set(roomCode, room);
  }

  if (room.size >= MAX_PLAYERS) {
    sendJson(ws, { t: 'full', room: roomCode, max: MAX_PLAYERS });
    ws.close(4001, 'ROOM_FULL');
    return;
  }

  const peerId = newPeerId();
  ws.isAlive = true;
  ws.on('pong', () => { ws.isAlive = true; });

  const existingIds = [...room.keys()];
  sendJson(ws, { t: 'welcome', id: peerId, room: roomCode, peers: existingIds });

  const joinMsg = JSON.stringify({ t: 'join', id: peerId });
  for (const other of room.values()) {
    if (other.readyState === 1) other.send(joinMsg);
  }
  room.set(peerId, ws);

  ws.on('message', (raw, isBinary) => {
    if (isBinary) return;
    let m;
    try { m = JSON.parse(raw.toString('utf8')); } catch { return; }
    if (!m || typeof m !== 'object') return;

    if (m.t === 'png') {
      sendJson(ws, { t: 'pog', ts: m.ts });
      return;
    }

    if (typeof m.a !== 'string' || !m.a) return;
    const isSt = m.a === 'st';
    const outStr = JSON.stringify({ a: m.a, f: peerId, d: m.d });

    if (m.to == null) {
      for (const [id, target] of room) {
        if (id === peerId || target.readyState !== 1) continue;
        if (isSt && target.bufferedAmount > ST_BACKPRESSURE) continue;
        target.send(outStr);
      }
      return;
    }

    const targets = Array.isArray(m.to) ? m.to : [m.to];
    for (const id of targets) {
      if (id === peerId) continue;
      const target = room.get(id);
      if (!target || target.readyState !== 1) continue;
      if (isSt && target.bufferedAmount > ST_BACKPRESSURE) continue;
      target.send(outStr);
    }
  });

  ws.on('close', () => {
    const curRoom = rooms.get(roomCode);
    if (!curRoom || curRoom.get(peerId) !== ws) return;
    curRoom.delete(peerId);
    if (curRoom.size === 0) {
      rooms.delete(roomCode);
      return;
    }
    const leaveMsg = JSON.stringify({ t: 'leave', id: peerId });
    for (const other of curRoom.values()) {
      if (other.readyState === 1) other.send(leaveMsg);
    }
  });
});

const hbIv = setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.isAlive) { ws.terminate(); continue; }
    ws.isAlive = false;
    ws.ping();
  }
}, HEARTBEAT_MS);

function shutdown() {
  clearInterval(hbIv);
  for (const ws of wss.clients) {
    try { ws.close(1012, 'Service Restart'); } catch {}
  }
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 2000).unref();
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

server.listen(PORT, () => {
  console.log(`[peyrano-ws] Servidor de salas listo en puerto ${PORT}`);
});
