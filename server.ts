import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import { WebSocket, WebSocketServer } from 'ws';
import { createInitialGameState } from './src/games/registry.ts';
import type { GameId, OnlineRoomSummary, PlayerNum } from './src/types/games.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const VALID_GAMES = new Set<GameId>([
  'seega',
  'safarjat',
  'kalb_tafar',
  'chess',
  'dama',
  'ludo',
  'connect4',
  'backgammon',
  'hareeg',
]);

interface ClientInfo {
  socket: WebSocket;
  id: string;
  name: string;
  roomCode: string | null;
  playerNum: PlayerNum | null;
}

interface RoomRecord {
  code: string;
  gameId: GameId;
  hostId: string;
  hostName: string;
  guestId: string | null;
  guestName: string | null;
  isPublic: boolean;
  status: 'waiting' | 'playing' | 'finished';
  state: unknown;
  turn: PlayerNum;
  winner: PlayerNum | 'draw' | null;
  seq: number;
  createdAt: number;
  updatedAt: number;
  sockets: Map<PlayerNum, WebSocket>;
}

const rooms = new Map<string, RoomRecord>();
const clients = new Map<WebSocket, ClientInfo>();

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let attempt = 0; attempt < 20; attempt++) {
    code = '';
    for (let i = 0; i < 6; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    if (!rooms.has(code)) return code;
  }
  return `G${Date.now().toString(36).slice(-5).toUpperCase()}`;
}

function sanitizeName(raw: unknown): string {
  if (typeof raw !== 'string') return 'لاعب';
  const cleaned = raw.trim().slice(0, 20);
  return cleaned.length > 0 ? cleaned : 'لاعب';
}

function sendJson(ws: WebSocket, payload: Record<string, unknown>): void {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

function getPublicRoomSummaries(): OnlineRoomSummary[] {
  const list: OnlineRoomSummary[] = [];
  for (const room of rooms.values()) {
    if (room.isPublic && room.status === 'waiting') {
      list.push({
        code: room.code,
        gameId: room.gameId,
        hostName: room.hostName,
        playersCount: room.guestId ? 2 : 1,
        isPublic: room.isPublic,
        createdAt: room.createdAt,
      });
    }
  }
  list.sort((a, b) => b.createdAt - a.createdAt);
  return list.slice(0, 20);
}

function broadcastLobby(): void {
  const payload = { type: 'lobby:update', rooms: getPublicRoomSummaries() };
  for (const ws of clients.keys()) {
    sendJson(ws, payload);
  }
}

function broadcastRoom(room: RoomRecord): void {
  const connectedPlayers = Array.from(room.sockets.entries())
    .filter(([, sock]) => sock.readyState === WebSocket.OPEN)
    .map(([p]) => p);

  for (const [playerNum, sock] of room.sockets.entries()) {
    sendJson(sock, {
      type: 'room:state',
      room: {
        code: room.code,
        gameId: room.gameId,
        myPlayer: playerNum,
        hostName: room.hostName,
        guestName: room.guestName,
        connectedPlayers,
        isPublic: room.isPublic,
        status: room.status,
        state: room.state,
        seq: room.seq,
      },
    });
  }
}

function removeClientFromRoom(info: ClientInfo, notifyOnly = false): void {
  if (!info.roomCode) return;
  const room = rooms.get(info.roomCode);
  if (!room) {
    info.roomCode = null;
    info.playerNum = null;
    return;
  }

  if (info.playerNum) {
    const existing = room.sockets.get(info.playerNum);
    if (existing === info.socket) {
      room.sockets.delete(info.playerNum);
    }
  }

  if (!notifyOnly) {
    // Explicit leave
    if (room.sockets.size === 0) {
      rooms.delete(room.code);
    } else {
      for (const sock of room.sockets.values()) {
        sendJson(sock, { type: 'room:opponent_left', code: room.code });
      }
      rooms.delete(room.code);
    }
    broadcastLobby();
  } else {
    room.updatedAt = Date.now();
    broadcastRoom(room);
  }

  info.roomCode = null;
  info.playerNum = null;
}

// Cleanup stale rooms periodically (older than 30 minutes)
setInterval(() => {
  const cutoff = Date.now() - 30 * 60 * 1000;
  let removed = false;
  for (const [code, room] of rooms.entries()) {
    if (room.sockets.size === 0 && room.updatedAt < cutoff) {
      rooms.delete(code);
      removed = true;
    }
  }
  if (removed) broadcastLobby();
}, 60 * 1000);

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, activeRooms: rooms.size });
  });

  app.get('/api/rooms', (_req, res) => {
    res.json({ rooms: getPublicRoomSummaries() });
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws) => {
    const clientInfo: ClientInfo = {
      socket: ws,
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      name: 'لاعب',
      roomCode: null,
      playerNum: null,
    };
    clients.set(ws, clientInfo);
    sendJson(ws, { type: 'lobby:update', rooms: getPublicRoomSummaries() });

    ws.on('message', (rawData) => {
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(String(rawData));
      } catch {
        return;
      }

      const type = String(msg.type || '');

      if (type === 'ping') {
        sendJson(ws, { type: 'pong' });
        return;
      }

      if (type === 'lobby:list') {
        sendJson(ws, { type: 'lobby:update', rooms: getPublicRoomSummaries() });
        return;
      }

      if (type === 'room:create') {
        const gameId = msg.gameId as GameId;
        if (!VALID_GAMES.has(gameId)) {
          sendJson(ws, { type: 'room:error', message: 'اللعبة غير صالحة' });
          return;
        }
        removeClientFromRoom(clientInfo);

        const code = generateRoomCode();
        const name = sanitizeName(msg.name);
        clientInfo.name = name;
        const isPublic = Boolean(msg.isPublic);

        const room: RoomRecord = {
          code,
          gameId,
          hostId: clientInfo.id,
          hostName: name,
          guestId: null,
          guestName: null,
          isPublic,
          status: 'waiting',
          state: createInitialGameState(gameId),
          turn: 1,
          winner: null,
          seq: 1,
          createdAt: Date.now(),
          updatedAt: Date.now(),
          sockets: new Map([[1, ws]]),
        };

        rooms.set(code, room);
        clientInfo.roomCode = code;
        clientInfo.playerNum = 1;

        broadcastRoom(room);
        broadcastLobby();
        return;
      }

      if (type === 'room:join') {
        const code = String(msg.code || '').trim().toUpperCase();
        const room = rooms.get(code);
        if (!room) {
          sendJson(ws, { type: 'room:error', message: 'لم يتم العثور على الغرفة' });
          return;
        }

        const name = sanitizeName(msg.name);
        clientInfo.name = name;

        // Reconnect existing player if same slot disconnected
        if (room.guestId && room.sockets.has(2) && room.sockets.get(2)?.readyState === WebSocket.OPEN) {
          sendJson(ws, { type: 'room:error', message: 'الغرفة ممتلئة حالياً' });
          return;
        }

        removeClientFromRoom(clientInfo);

        room.guestId = clientInfo.id;
        room.guestName = name;
        room.status = 'playing';
        room.updatedAt = Date.now();
        room.seq += 1;
        room.sockets.set(2, ws);

        clientInfo.roomCode = code;
        clientInfo.playerNum = 2;

        broadcastRoom(room);
        broadcastLobby();
        return;
      }

      if (type === 'game:push_state') {
        const code = clientInfo.roomCode;
        const playerNum = clientInfo.playerNum;
        if (!code || !playerNum) return;

        const room = rooms.get(code);
        if (!room || room.status !== 'playing') return;

        // Authoritative turn check
        if (room.turn !== playerNum) {
          sendJson(ws, {
            type: 'room:error',
            message: 'ليس دورك الآن',
          });
          broadcastRoom(room);
          return;
        }

        if (!msg.state || typeof msg.state !== 'object') return;
        const nextTurn: PlayerNum = msg.nextTurn === 2 ? 2 : 1;
        const winner =
          msg.winner === 1 || msg.winner === 2 || msg.winner === 'draw'
            ? msg.winner
            : null;

        room.state = msg.state;
        room.turn = nextTurn;
        room.winner = winner;
        room.status = winner ? 'finished' : 'playing';
        room.seq += 1;
        room.updatedAt = Date.now();

        broadcastRoom(room);
        return;
      }

      if (type === 'game:restart') {
        const code = clientInfo.roomCode;
        if (!code) return;
        const room = rooms.get(code);
        if (!room) return;

        room.state = createInitialGameState(room.gameId);
        room.turn = 1;
        room.winner = null;
        room.status = room.guestId ? 'playing' : 'waiting';
        room.seq += 1;
        room.updatedAt = Date.now();

        broadcastRoom(room);
        return;
      }

      if (type === 'room:taunt') {
        const code = clientInfo.roomCode;
        const playerNum = clientInfo.playerNum;
        if (!code || !playerNum) return;
        const room = rooms.get(code);
        if (!room) return;
        const rawText = typeof msg.text === 'string' ? msg.text.trim().slice(0, 80) : '';
        if (!rawText) return;
        const payload = {
          type: 'room:taunt',
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          fromPlayer: playerNum,
          senderName: clientInfo.name,
          text: rawText,
        };
        for (const sock of room.sockets.values()) {
          sendJson(sock, payload);
        }
        return;
      }

      if (type === 'room:voice') {
        const code = clientInfo.roomCode;
        const playerNum = clientInfo.playerNum;
        if (!code || !playerNum) return;
        const room = rooms.get(code);
        if (!room) return;
        const audio = typeof msg.audio === 'string' ? msg.audio : '';
        // Guard payload size (max ~350KB base64 data URI) and require safe audio MIME prefix
        if (!audio || audio.length > 350_000 || !audio.startsWith('data:audio/')) return;
        const payload = {
          type: 'room:voice',
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          fromPlayer: playerNum,
          senderName: clientInfo.name,
          audio,
        };
        for (const [pNum, sock] of room.sockets.entries()) {
          if (pNum !== playerNum) {
            sendJson(sock, payload);
          }
        }
        return;
      }

      if (type === 'room:rtc') {
        const code = clientInfo.roomCode;
        const playerNum = clientInfo.playerNum;
        if (!code || !playerNum) return;
        const room = rooms.get(code);
        if (!room) return;
        if (!msg.signal || typeof msg.signal !== 'object') return;
        const payload = {
          type: 'room:rtc',
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          fromPlayer: playerNum,
          signal: msg.signal,
        };
        for (const [pNum, sock] of room.sockets.entries()) {
          if (pNum !== playerNum) {
            sendJson(sock, payload);
          }
        }
        return;
      }

      if (type === 'room:leave') {
        removeClientFromRoom(clientInfo);
        sendJson(ws, { type: 'room:left' });
        return;
      }
    });

    ws.on('close', () => {
      removeClientFromRoom(clientInfo, true);
      clients.delete(ws);
    });

    ws.on('error', () => {
      removeClientFromRoom(clientInfo, true);
      clients.delete(ws);
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
