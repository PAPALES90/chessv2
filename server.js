const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const fs = require('fs');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;
const USERS_FILE = path.join(__dirname, 'users.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Basit kalıcı kullanıcı veritabanı (İsim - Şifre)
function readUsers() {
  try {
    if (!fs.existsSync(USERS_FILE)) return {};
    return JSON.parse(fs.readFileSync(USERS_FILE, 'utf8'));
  } catch {
    return {};
  }
}

function writeUsers(users) {
  try {
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf8');
  } catch (err) {
    console.error('Kullanıcı kaydedilemedi:', err);
  }
}

// Giriş / Kayıt Endpoint'i
app.post('/api/auth', (req, res) => {
  const { username, password, mode } = req.body || {};
  const cleanUser = String(username || '').trim();
  const cleanPass = String(password || '').trim();

  if (!cleanUser || !cleanPass) {
    return res.json({ ok: false, error: 'İsim ve şifre boş bırakılamaz.' });
  }

  const users = readUsers();
  const key = cleanUser.toLowerCase();

  if (mode === 'register') {
    if (users[key]) {
      return res.json({ ok: false, error: 'Bu isim zaten alınmış.' });
    }
    users[key] = { username: cleanUser, password: cleanPass };
    writeUsers(users);
    return res.json({ ok: true, username: cleanUser });
  } else {
    if (!users[key]) {
      return res.json({ ok: false, error: 'Böyle bir hesap bulunamadı.' });
    }
    if (users[key].password !== cleanPass) {
      return res.json({ ok: false, error: 'Şifre hatalı.' });
    }
    return res.json({ ok: true, username: users[key].username });
  }
});

// Otomatik Eşleşme (Oda kodu olmadan doğrudan eşleşme)
let waitingPlayer = null; // { socket, username }
const activeMatches = new Map(); // roomId -> { w: socketId, b: socketId }

io.on('connection', (socket) => {
  socket.on('find-match', ({ username }) => {
    const playerName = username || 'Oyuncu';

    // Zaten bekleyen biri varsa (ve kendisi değilse) hemen eşleştir
    if (waitingPlayer && waitingPlayer.socket.id !== socket.id && waitingPlayer.socket.connected) {
      const opponent = waitingPlayer;
      waitingPlayer = null;

      const roomId = `match_${opponent.socket.id}_${socket.id}`;
      opponent.socket.join(roomId);
      socket.join(roomId);

      opponent.socket.data.roomId = roomId;
      socket.data.roomId = roomId;

      activeMatches.set(roomId, {
        w: opponent.socket.id,
        b: socket.id
      });

      opponent.socket.emit('match-found', {
        roomId,
        color: 'w',
        opponentName: playerName
      });

      socket.emit('match-found', {
        roomId,
        color: 'b',
        opponentName: opponent.username
      });
    } else {
      // Kimse yoksa sıraya al
      waitingPlayer = { socket, username: playerName };
      socket.emit('waiting-opponent');
    }
  });

  socket.on('cancel-matchmaking', () => {
    if (waitingPlayer && waitingPlayer.socket.id === socket.id) {
      waitingPlayer = null;
    }
    leaveCurrentMatch(socket);
  });

  socket.on('sync-state', (payload) => {
    const roomId = socket.data.roomId;
    if (!roomId) return;
    socket.to(roomId).emit('state-updated', payload);
  });

  socket.on('disconnect', () => {
    if (waitingPlayer && waitingPlayer.socket.id === socket.id) {
      waitingPlayer = null;
    }
    leaveCurrentMatch(socket);
  });
});

function leaveCurrentMatch(socket) {
  const roomId = socket.data.roomId;
  if (!roomId) return;
  socket.to(roomId).emit('opponent-left');
  socket.leave(roomId);
  activeMatches.delete(roomId);
  socket.data.roomId = null;
}

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
