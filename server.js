const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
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

app.listen(PORT, () => {
  console.log(`PapalesChess sunucusu ${PORT} portunda çalışıyor`);
});
