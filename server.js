const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const fs = require('fs');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  maxHttpBufferSize: 5e6 // Profil fotoğrafları için 5MB limit
});

const PORT = process.env.PORT || 3000;
const USERS_FILE = path.join(__dirname, 'users.json');

app.use(express.json({ limit: '5mb' }));
app.use(express.static(path.join(__dirname, 'public')));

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
    users[key] = { username: cleanUser, password: cleanPass, avatar: null };
    writeUsers(users);
    return res.json({ ok: true, username: cleanUser, avatar: null });
  } else {
    if (!users[key]) {
      return res.json({ ok: false, error: 'Böyle bir hesap bulunamadı.' });
    }
    if (users[key].password !== cleanPass) {
      return res.json({ ok: false, error: 'Şifre hatalı.' });
    }
    return res.json({
      ok: true,
      username: users[key].username,
      avatar: users[key].avatar || null
    });
  }
});

// Profil Fotoğrafı & Şifre Güncelleme Endpoint'i
app.post('/api/profile', (req, res) => {
  const { username, avatar, newPassword } = req.body || {};
  const key = String(username || '').trim().toLowerCase();
  const users = readUsers();

  if (!users[key]) {
    return res.json({ ok: false, error: 'Kullanıcı bulunamadı.' });
  }

  if (avatar !== undefined) {
    users[key].avatar = avatar;
  }
  if (newPassword && String(newPassword).trim().length > 0) {
    users[key].password = String(newPassword).trim();
  }

  writeUsers(users);
  return res.json({
    ok: true,
    username: users[key].username,
    avatar: users[key].avatar || null
  });
});

// Otomatik Eşleşme
let waitingPlayer = null; // { socket, username, avatar }

io.on('connection', (socket) => {
  socket.on('find-match', ({ username, avatar }) => {
    const playerName = username || 'Oyuncu';
    const playerAvatar = avatar || null;

    if (waitingPlayer && waitingPlayer.socket.id !== socket.id && waitingPlayer.socket.connected) {
      const opponent = waitingPlayer;
      waitingPlayer = null;

      const roomId = `match_${opponent.socket.id}_${socket.id}`;
      opponent.socket.join(roomId);
      socket.join(roomId);

      opponent.socket.data.roomId = roomId;
      socket.data.roomId = roomId;

      opponent.socket.emit('match-found', {
        roomId,
        color: 'w',
        opponentName: playerName,
        opponentAvatar: playerAvatar
      });

      socket.emit('match-found', {
        roomId,
        color: 'b',
        opponentName: opponent.username,
        opponentAvatar: opponent.avatar
      });
    } else {
      waitingPlayer = { socket, username: playerName, avatar: playerAvatar };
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

  socket.on('send-emote', (emoteText) => {
    const roomId = socket.data.roomId;
    if (!roomId) return;
    socket.to(roomId).emit('receive-emote', emoteText);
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
  socket.data.roomId = null;
}

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
