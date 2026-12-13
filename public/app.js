const PIECE_IMAGES = {
  wk: '/pieces/white_king.png',
  wq: '/pieces/white_queen.png',
  wr: '/pieces/white_rook.png',
  wb: '/pieces/white_bishop.png',
  wn: '/pieces/white_knight.png',
  wp: '/pieces/white_pawn.png',
  bk: '/pieces/black_king.png',
  bq: '/pieces/black_queen.png',
  br: '/pieces/black_rook.png',
  bb: '/pieces/black_bishop.png',
  bn: '/pieces/black_knight.png',
  bp: '/pieces/black_pawn.png'
};

const SOUND_PATHS = {
  game_start: '/sounds/game_start.mp3',
  moving: '/sounds/moving.mp3',
  castle: '/sounds/castle.mp3',
  check: '/sounds/check.mp3',
  checkmate: '/sounds/checkmate.mp3',
  eating_a_piece: '/sounds/eating_a_piece.mp3'
};

const PIECE_VALUES = {
  p: 1.0,
  n: 3.0,
  b: 3.2,
  r: 5.0,
  q: 9.0,
  k: 0
};

const START_FEN_ROWS = [
  ['br', 'bn', 'bb', 'bq', 'bk', 'bb', 'bn', 'br'],
  ['bp', 'bp', 'bp', 'bp', 'bp', 'bp', 'bp', 'bp'],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  ['wp', 'wp', 'wp', 'wp', 'wp', 'wp', 'wp', 'wp'],
  ['wr', 'wn', 'wb', 'wq', 'wk', 'wb', 'wn', 'wr']
];

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const AUTH_STORAGE_KEY = 'sandbox_chess_user_v2';
const SETTINGS_STORAGE_KEY = 'sandbox_chess_settings_v1';

// Varsayılan SVG Avatar
function makeDefaultAvatar(name) {
  const letter = (name || '?').trim()[0]?.toUpperCase() || '?';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="#27272f"/><text x="40" y="51" text-anchor="middle" fill="#facc15" font-family="system-ui,sans-serif" font-size="34" font-weight="800">${letter}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// Kullanıcı & Ayarlar Durumu
let currentUser = null;
let currentAvatar = null;
let authMode = 'login';

let userSettings = {
  theme: 'navy',
  sound: true,
  studyArrow: true
};

// Uygulama Modu: 'offline' | 'online' | 'study'
let appMode = 'offline';
let spawnMenuOpen = false;
let board = cloneGrid(START_FEN_ROWS);
let turn = 'w';
let flipped = false;
let toolMode = 'move'; // 'move' | 'place' | 'erase' | 'mate'
let selectedPieceCode = null;
let selectedSquare = null;
let dragSource = null;
let isDraggingPiece = false;
let arrows = [];
let rightDragStart = null;
let manualMatedSquares = new Set();
let lastMoveHighlight = null;

// Rok (Castle) Hakları (Kral ve kalelerin hiç hareket etmediğini takip eder)
let castlingRights = {
  wK: true,
  wQ: true,
  bK: true,
  bQ: true
};

let undoStack = [];
let redoStack = [];

// Online durum
const socket = typeof io !== 'undefined' ? io() : null;
let onlineMatched = false;
let onlineMyColor = null;
let checkmateSequenceActive = false;
let emoteTimer = null;

// Araştırma (PGN) durum
let studyFrames = [];
let studyIndex = 0;

// DOM Referansları
const modeOverlayEl = document.getElementById('mode-overlay');
const spawnDrawerEl = document.getElementById('spawn-drawer');
const boardEl = document.getElementById('board');
const arrowLayerEl = document.getElementById('arrow-layer');
const evalFillEl = document.getElementById('eval-fill');
const evalScoreEl = document.getElementById('eval-score');
const floatingPieceEl = document.getElementById('floating-piece');
const turnDotEl = document.getElementById('turn-dot');
const turnLabelEl = document.getElementById('turn-label');
const fenInputEl = document.getElementById('fen-input');
const undoBtn = document.getElementById('undo-btn');
const redoBtn = document.getElementById('redo-btn');
const coordsTopEl = document.getElementById('coords-top');
const coordsBottomEl = document.getElementById('coords-bottom');
const coordsLeftEl = document.getElementById('coords-left');
const coordsRightEl = document.getElementById('coords-right');

/* ---------------- ÖZEL SES DOSYALARI ---------------- */
const audioCache = {};
function playChessSound(name) {
  if (!userSettings.sound) return;
  const src = SOUND_PATHS[name];
  if (!src) return;
  try {
    if (!audioCache[name]) {
      audioCache[name] = new Audio(src);
    }
    const audio = audioCache[name].cloneNode();
    audio.volume = 0.85;
    audio.play().catch(() => {});
  } catch (_) {}
}

/* ---------------- AYARLAR & TEMA YÖNETİMİ ---------------- */
function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (raw) {
      userSettings = { ...userSettings, ...JSON.parse(raw) };
    }
  } catch (_) {}
  applySettingsToUI();
}

function saveSettings() {
  localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(userSettings));
  applySettingsToUI();
}

function applySettingsToUI() {
  document.body.dataset.theme = userSettings.theme;
  document.querySelectorAll('.theme-opt').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.theme === userSettings.theme);
  });
  document.getElementById('setting-sound').checked = Boolean(userSettings.sound);
  document.getElementById('setting-study-arrow').checked = Boolean(userSettings.studyArrow);

  if (appMode === 'study' && studyFrames.length > 0) {
    applyStudyFrame(studyIndex);
  }
}

document.querySelectorAll('.theme-opt').forEach(btn => {
  btn.addEventListener('click', () => {
    userSettings.theme = btn.dataset.theme;
    saveSettings();
  });
});

document.getElementById('setting-sound').addEventListener('change', (e) => {
  userSettings.sound = e.target.checked;
  saveSettings();
});

document.getElementById('setting-study-arrow').addEventListener('change', (e) => {
  userSettings.studyArrow = e.target.checked;
  saveSettings();
});

document.getElementById('open-settings-btn').addEventListener('click', () => {
  document.getElementById('settings-avatar-preview').src = currentAvatar || makeDefaultAvatar(currentUser);
  document.getElementById('settings-feedback').classList.add('hidden');
  document.getElementById('settings-overlay').classList.remove('hidden');
});

document.getElementById('close-settings-btn').addEventListener('click', () => {
  document.getElementById('settings-overlay').classList.add('hidden');
});

document.getElementById('settings-overlay').addEventListener('click', (e) => {
  if (e.target.id === 'settings-overlay') {
    document.getElementById('settings-overlay').classList.add('hidden');
  }
});

document.getElementById('avatar-file-input').addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = async () => {
      const canvas = document.createElement('canvas');
      canvas.width = 160;
      canvas.height = 160;
      const ctx = canvas.getContext('2d');

      const minSide = Math.min(img.width, img.height);
      const sx = (img.width - minSide) / 2;
      const sy = (img.height - minSide) / 2;
      ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, 160, 160);

      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      await updateProfileOnServer({ avatar: dataUrl });
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
  e.target.value = '';
});

document.getElementById('avatar-remove-btn').addEventListener('click', async () => {
  await updateProfileOnServer({ avatar: null });
});

document.getElementById('save-pass-btn').addEventListener('click', async () => {
  const newPassInput = document.getElementById('settings-new-pass');
  const newPassword = newPassInput.value.trim();
  if (!newPassword) return;
  const ok = await updateProfileOnServer({ newPassword });
  if (ok) newPassInput.value = '';
});

async function updateProfileOnServer(updates) {
  if (!currentUser) return false;
  const fb = document.getElementById('settings-feedback');
  try {
    const res = await fetch('/api/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: currentUser, ...updates })
    });
    const data = await res.json();
    if (!data.ok) {
      fb.textContent = data.error || 'Kaydedilemedi.';
      fb.className = 'settings-feedback err';
      return false;
    }
    currentAvatar = data.avatar || null;
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({
      username: currentUser,
      avatar: currentAvatar
    }));
    refreshAvatarDisplays();
    fb.textContent = 'Ayarlar kaydedildi!';
    fb.className = 'settings-feedback ok';
    return true;
  } catch {
    fb.textContent = 'Sunucu hatası.';
    fb.className = 'settings-feedback err';
    return false;
  }
}

function refreshAvatarDisplays() {
  const src = currentAvatar || makeDefaultAvatar(currentUser);
  document.getElementById('top-user-avatar').src = src;
  document.getElementById('settings-avatar-preview').src = src;
}

/* ---------------- KULLANICI GİRİŞ / KAYIT / ÇIKIŞ ---------------- */
const authOverlayEl = document.getElementById('auth-overlay');
const userTopBarEl = document.getElementById('user-top-bar');
const loggedUserLabelEl = document.getElementById('logged-user-label');
const logoutConfirmOverlayEl = document.getElementById('logout-confirm-overlay');
const authErrorEl = document.getElementById('auth-error');

function initAuth() {
  try {
    const saved = localStorage.getItem(AUTH_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.username) {
        applyLoggedInUser(parsed.username, parsed.avatar || null);
        return;
      }
    }
  } catch (_) {}
  authOverlayEl.classList.remove('hidden');
  userTopBarEl.classList.add('hidden');
}

function applyLoggedInUser(username, avatar = null) {
  currentUser = username;
  currentAvatar = avatar;
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ username, avatar }));
  loggedUserLabelEl.textContent = username;
  refreshAvatarDisplays();
  authOverlayEl.classList.add('hidden');
  userTopBarEl.classList.remove('hidden');
}

function setAuthTab(mode) {
  authMode = mode;
  document.getElementById('tab-login').classList.toggle('active', mode === 'login');
  document.getElementById('tab-register').classList.toggle('active', mode === 'register');
  document.getElementById('auth-title').textContent = mode === 'login' ? 'Hoş Geldin' : 'Hesap Oluştur';
  document.getElementById('auth-submit-btn').textContent = mode === 'login' ? 'Giriş Yap' : 'Kayıt Ol';
  authErrorEl.classList.add('hidden');
}

document.getElementById('tab-login').addEventListener('click', () => setAuthTab('login'));
document.getElementById('tab-register').addEventListener('click', () => setAuthTab('register'));

async function submitAuth() {
  const username = document.getElementById('auth-username').value.trim();
  const password = document.getElementById('auth-password').value.trim();

  if (!username || !password) {
    authErrorEl.textContent = 'İsim ve şifre girmelisin.';
    authErrorEl.classList.remove('hidden');
    return;
  }

  try {
    const res = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password, mode: authMode })
    });
    const data = await res.json();
    if (!data.ok) {
      authErrorEl.textContent = data.error || 'İşlem başarısız.';
      authErrorEl.classList.remove('hidden');
      return;
    }
    authErrorEl.classList.add('hidden');
    document.getElementById('auth-password').value = '';
    applyLoggedInUser(data.username, data.avatar || null);
  } catch {
    authErrorEl.textContent = 'Sunucuya bağlanılamadı.';
    authErrorEl.classList.remove('hidden');
  }
}

document.getElementById('auth-submit-btn').addEventListener('click', submitAuth);
document.getElementById('auth-password').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') submitAuth();
});
document.getElementById('auth-username').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') submitAuth();
});

document.getElementById('logout-btn').addEventListener('click', () => {
  logoutConfirmOverlayEl.classList.remove('hidden');
});

document.getElementById('logout-no-btn').addEventListener('click', () => {
  logoutConfirmOverlayEl.classList.add('hidden');
});

document.getElementById('logout-yes-btn').addEventListener('click', () => {
  logoutConfirmOverlayEl.classList.add('hidden');
  localStorage.removeItem(AUTH_STORAGE_KEY);
  currentUser = null;
  currentAvatar = null;
  if (socket) socket.emit('cancel-matchmaking');
  onlineMatched = false;
  switchAppMode('offline');
  userTopBarEl.classList.add('hidden');
  authOverlayEl.classList.remove('hidden');
});

/* ---------------- YARDIMCI FONKSİYONLAR ---------------- */
function cloneGrid(grid) {
  return grid.map(row => [...row]);
}

function sqKey(r, c) {
  return `${r},${c}`;
}

function isKing(code) {
  return Boolean(code && code[1] === 'k');
}

function toDisplayCoords(r, c) {
  return flipped ? { dr: 7 - r, dc: 7 - c } : { dr: r, dc: c };
}

function fromDisplayCoords(dr, dc) {
  return flipped ? { r: 7 - dr, c: 7 - dc } : { r: dr, c: dc };
}

function resetCastlingRights() {
  castlingRights = {
    wK: board[7]?.[4] === 'wk' && board[7]?.[7] === 'wr',
    wQ: board[7]?.[4] === 'wk' && board[7]?.[0] === 'wr',
    bK: board[0]?.[4] === 'bk' && board[0]?.[7] === 'br',
    bQ: board[0]?.[4] === 'bk' && board[0]?.[0] === 'br'
  };
}

function updateCastlingRightsOnMove(from, to, movingPiece) {
  if (movingPiece === 'wk') {
    castlingRights.wK = false;
    castlingRights.wQ = false;
  } else if (movingPiece === 'bk') {
    castlingRights.bK = false;
    castlingRights.bQ = false;
  }

  if (from.r === 7 && from.c === 7) castlingRights.wK = false;
  if (from.r === 7 && from.c === 0) castlingRights.wQ = false;
  if (from.r === 0 && from.c === 7) castlingRights.bK = false;
  if (from.r === 0 && from.c === 0) castlingRights.bQ = false;

  if (to.r === 7 && to.c === 7) castlingRights.wK = false;
  if (to.r === 7 && to.c === 0) castlingRights.wQ = false;
  if (to.r === 0 && to.c === 7) castlingRights.bK = false;
  if (to.r === 0 && to.c === 0) castlingRights.bQ = false;
}

/* ---------------- GİZLİ " TUŞU İLE SPAWN MENÜSÜ ---------------- */
function setSpawnMenuOpen(open) {
  // Araştırma modunda veya Online eşleşme beklenirken spawn menüsü açılamaz
  if (appMode === 'study' || (appMode === 'online' && !onlineMatched)) {
    open = false;
  }
  spawnMenuOpen = open;
  spawnDrawerEl.classList.toggle('open', spawnMenuOpen);
  if (!spawnMenuOpen) {
    setToolMode('move');
  }
}

/* ---------------- F TUŞU TAM EKRAN MOD MENÜSÜ ---------------- */
function toggleModeMenu(forceState) {
  if (checkmateSequenceActive) return;
  const isOpen = modeOverlayEl.classList.contains('open');
  const next = typeof forceState === 'boolean' ? forceState : !isOpen;
  modeOverlayEl.classList.toggle('open', next);
  modeOverlayEl.setAttribute('aria-hidden', String(!next));
}

function switchAppMode(newAppMode) {
  const prevMode = appMode;
  appMode = newAppMode;

  if (prevMode === 'online' && newAppMode !== 'online' && socket) {
    socket.emit('cancel-matchmaking');
    onlineMatched = false;
    onlineMyColor = null;
  }

  document.querySelectorAll('.mode-card').forEach(card => {
    card.classList.toggle('active', card.dataset.selectMode === appMode);
  });

  document.getElementById('panel-online').classList.toggle('hidden', appMode !== 'online');
  document.getElementById('panel-offline').classList.toggle('hidden', appMode !== 'offline');
  document.getElementById('panel-study').classList.toggle('hidden', appMode !== 'study');

  if (appMode === 'study' || appMode === 'online') {
    setSpawnMenuOpen(false);
  }

  const titles = {
    online: 'Online Maç',
    offline: 'Tahta Düzeni',
    study: 'PGN Araştırma'
  };
  document.getElementById('sidebar-title').textContent = titles[appMode];

  selectedSquare = null;
  dragSource = null;
  isDraggingPiece = false;
  hideFloatingPiece();

  if (appMode === 'online') {
    board = cloneGrid(START_FEN_ROWS);
    turn = 'w';
    resetCastlingRights();
    arrows = [];
    manualMatedSquares.clear();
    lastMoveHighlight = null;
    onlineMatched = false;
    onlineMyColor = null;
    document.getElementById('online-status-text').textContent = 'Oyuncu bekleniyor...';
    document.getElementById('online-role-badge').textContent = 'Bekliyor';
    document.getElementById('online-opponent-card').classList.add('hidden');
    document.getElementById('emote-bar').classList.add('hidden');
    renderBoard();

    if (socket) {
      socket.emit('find-match', {
        username: currentUser || 'Oyuncu',
        avatar: currentAvatar || null
      });
    }
  } else if (appMode === 'study') {
    if (studyFrames.length > 0) {
      applyStudyFrame(studyIndex);
    } else {
      lastMoveHighlight = null;
      arrows = [];
      renderBoard();
    }
  } else {
    lastMoveHighlight = null;
    arrows = [];
    renderBoard();
  }

  toggleModeMenu(false);
}

document.querySelectorAll('.mode-card').forEach(card => {
  card.addEventListener('click', () => switchAppMode(card.dataset.selectMode));
});
document.getElementById('open-mode-menu').addEventListener('click', () => toggleModeMenu(true));
document.getElementById('close-mode-modal').addEventListener('click', () => toggleModeMenu(false));
modeOverlayEl.addEventListener('click', (e) => {
  if (e.target === modeOverlayEl) toggleModeMenu(false);
});

/* ---------------- KOORDİNAT & GEÇMİŞ ---------------- */
function renderOuterCoords() {
  const fileOrder = flipped ? [...FILES].reverse() : FILES;
  const rankOrder = flipped
    ? ['1', '2', '3', '4', '5', '6', '7', '8']
    : ['8', '7', '6', '5', '4', '3', '2', '1'];

  coordsTopEl.innerHTML = fileOrder.map(f => `<span>${f}</span>`).join('');
  coordsBottomEl.innerHTML = fileOrder.map(f => `<span>${f}</span>`).join('');
  coordsLeftEl.innerHTML = rankOrder.map(r => `<span>${r}</span>`).join('');
  coordsRightEl.innerHTML = rankOrder.map(r => `<span>${r}</span>`).join('');
}

function snapshotState() {
  return {
    board: cloneGrid(board),
    turn,
    castlingRights: { ...castlingRights },
    manualMatedSquares: [...manualMatedSquares]
  };
}

function restoreState(snap) {
  board = cloneGrid(snap.board);
  turn = snap.turn;
  castlingRights = snap.castlingRights ? { ...snap.castlingRights } : { wK: false, wQ: false, bK: false, bQ: false };
  manualMatedSquares = new Set(snap.manualMatedSquares);
  selectedSquare = null;
  updateHistoryButtons();
  renderBoard();
}

function pushUndoState() {
  undoStack.push(snapshotState());
  if (undoStack.length > 80) undoStack.shift();
  redoStack = [];
  updateHistoryButtons();
}

function undo() {
  if (appMode !== 'offline' || undoStack.length === 0) return;
  redoStack.push(snapshotState());
  restoreState(undoStack.pop());
}

function redo() {
  if (appMode !== 'offline' || redoStack.length === 0) return;
  undoStack.push(snapshotState());
  restoreState(redoStack.pop());
}

function updateHistoryButtons() {
  undoBtn.disabled = undoStack.length === 0;
  redoBtn.disabled = redoStack.length === 0;
}

/* ---------------- SATRANÇ KURALLARI, ŞAH & MAT ---------------- */
function findKing(grid, color) {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (grid[r][c] === `${color}k`) return { r, c };
    }
  }
  return null;
}

function isSquareAttacked(grid, targetR, targetC, byColor) {
  const pawnDir = byColor === 'w' ? -1 : 1;
  const pawnFromR = targetR - pawnDir;
  if (pawnFromR >= 0 && pawnFromR < 8) {
    if (targetC - 1 >= 0 && grid[pawnFromR][targetC - 1] === `${byColor}p`) return true;
    if (targetC + 1 < 8 && grid[pawnFromR][targetC + 1] === `${byColor}p`) return true;
  }

  const knightOffsets = [
    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
    [1, -2], [1, 2], [2, -1], [2, 1]
  ];
  for (const [dr, dc] of knightOffsets) {
    const nr = targetR + dr;
    const nc = targetC + dc;
    if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && grid[nr][nc] === `${byColor}n`) return true;
  }

  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = targetR + dr;
      const nc = targetC + dc;
      if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && grid[nr][nc] === `${byColor}k`) return true;
    }
  }

  const diagDirs = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  for (const [dr, dc] of diagDirs) {
    let nr = targetR + dr;
    let nc = targetC + dc;
    while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
      const p = grid[nr][nc];
      if (p) {
        if (p[0] === byColor && (p[1] === 'b' || p[1] === 'q')) return true;
        break;
      }
      nr += dr;
      nc += dc;
    }
  }

  const orthoDirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const [dr, dc] of orthoDirs) {
    let nr = targetR + dr;
    let nc = targetC + dc;
    while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
      const p = grid[nr][nc];
      if (p) {
        if (p[0] === byColor && (p[1] === 'r' || p[1] === 'q')) return true;
        break;
      }
      nr += dr;
      nc += dc;
    }
  }

  return false;
}

function isColorInCheck(grid, color) {
  const kingPos = findKing(grid, color);
  if (!kingPos) return false;
  const enemy = color === 'w' ? 'b' : 'w';
  return isSquareAttacked(grid, kingPos.r, kingPos.c, enemy);
}

function getPseudoLegalMovesForSquare(grid, r, c) {
  const piece = grid[r][c];
  if (!piece) return [];
  const color = piece[0];
  const type = piece[1];
  const moves = [];

  const canLand = (tr, tc) => {
    if (tr < 0 || tr >= 8 || tc < 0 || tc >= 8) return false;
    const dest = grid[tr][tc];
    if (isKing(dest)) return false;
    return !dest || dest[0] !== color;
  };

  if (type === 'p') {
    const dir = color === 'w' ? -1 : 1;
    const startRow = color === 'w' ? 6 : 1;
    if (r + dir >= 0 && r + dir < 8 && !grid[r + dir][c]) {
      moves.push({ r: r + dir, c });
      if (r === startRow && !grid[r + dir * 2][c]) {
        moves.push({ r: r + dir * 2, c });
      }
    }
    for (const dc of [-1, 1]) {
      const tr = r + dir;
      const tc = c + dc;
      if (tr >= 0 && tr < 8 && tc >= 0 && tc < 8) {
        const dest = grid[tr][tc];
        if (dest && dest[0] !== color && !isKing(dest)) {
          moves.push({ r: tr, c: tc });
        }
      }
    }
  } else if (type === 'n') {
    const offsets = [
      [-2, -1], [-2, 1], [-1, -2], [-1, 2],
      [1, -2], [1, 2], [2, -1], [2, 1]
    ];
    for (const [dr, dc] of offsets) {
      if (canLand(r + dr, c + dc)) moves.push({ r: r + dr, c: c + dc });
    }
  } else if (type === 'k') {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        if (canLand(r + dr, c + dc)) moves.push({ r: r + dr, c: c + dc });
      }
    }
  } else {
    const dirs = [];
    if (type === 'b' || type === 'q') dirs.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
    if (type === 'r' || type === 'q') dirs.push([-1, 0], [1, 0], [0, -1], [0, 1]);

    for (const [dr, dc] of dirs) {
      let nr = r + dr;
      let nc = c + dc;
      while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
        const dest = grid[nr][nc];
        if (!dest) {
          moves.push({ r: nr, c: nc });
        } else {
          if (dest[0] !== color && !isKing(dest)) {
            moves.push({ r: nr, c: nc });
          }
          break;
        }
        nr += dr;
        nc += dc;
      }
    }
  }

  return moves;
}

function getLegalMovesForSquare(grid, r, c) {
  const piece = grid[r][c];
  if (!piece) return [];
  const color = piece[0];
  const enemy = color === 'w' ? 'b' : 'w';
  return getPseudoLegalMovesForSquare(grid, r, c).filter(m => {
    const copy = cloneGrid(grid);
    copy[m.r][m.c] = piece;
    copy[r][c] = null;
    const kingPos = findKing(copy, color);
    return kingPos && !isSquareAttacked(copy, kingPos.r, kingPos.c, enemy);
  });
}

function hasAnyLegalEscape(grid, color) {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = grid[r][c];
      if (!piece || piece[0] !== color) continue;
      if (getLegalMovesForSquare(grid, r, c).length > 0) return true;
    }
  }
  return false;
}

function isColorInCheckmate(grid, color) {
  const kingPos = findKing(grid, color);
  if (!kingPos) return false;
  const enemy = color === 'w' ? 'b' : 'w';
  return (
    isSquareAttacked(grid, kingPos.r, kingPos.c, enemy) &&
    !hasAnyLegalEscape(grid, color)
  );
}

function getMatedSquareSet() {
  const mated = new Set();

  if (appMode === 'offline' || appMode === 'online') {
    for (const key of manualMatedSquares) {
      const [r, c] = key.split(',').map(Number);
      if (isKing(board[r]?.[c])) {
        mated.add(key);
      } else {
        manualMatedSquares.delete(key);
      }
    }
  }

  for (const color of ['w', 'b']) {
    if (isColorInCheckmate(board, color)) {
      const pos = findKing(board, color);
      if (pos) mated.add(sqKey(pos.r, pos.c));
    }
  }

  return mated;
}

/* ---------------- ONLINE CHECKMATE EFEKTİ ("Helal olsun.") ---------------- */
function triggerOnlineCheckmateEffect() {
  if (checkmateSequenceActive) return;
  checkmateSequenceActive = true;
  playChessSound('checkmate');

  const overlay = document.getElementById('checkmate-overlay');
  overlay.classList.add('active');
  overlay.setAttribute('aria-hidden', 'false');

  setTimeout(() => {
    overlay.classList.remove('active');
    overlay.setAttribute('aria-hidden', 'true');
    checkmateSequenceActive = false;

    board = cloneGrid(START_FEN_ROWS);
    turn = 'w';
    resetCastlingRights();
    arrows = [];
    manualMatedSquares.clear();
    lastMoveHighlight = null;
    flipped = false;
    switchAppMode('offline');
  }, 3600);
}

/* ---------------- GELİŞMİŞ TAKTİKSEL EVAL & PGN ANALİZ MOTORU ---------------- */
function staticMaterialEval(grid) {
  let score = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const code = grid[r][c];
      if (!code) continue;
      const color = code[0];
      const type = code[1];
      let val = PIECE_VALUES[type] || 0;
      const centerDist = Math.abs(3.5 - r) + Math.abs(3.5 - c);
      val += Math.max(0, (4 - centerDist) * 0.06);
      score += color === 'w' ? val : -val;
    }
  }
  return score;
}

function tacticalPositionEval(grid, sideToMove) {
  if (isColorInCheckmate(grid, 'w')) return -99;
  if (isColorInCheckmate(grid, 'b')) return 99;

  const baseEval = staticMaterialEval(grid);
  const enemy = sideToMove === 'w' ? 'b' : 'w';
  let bestAfterReply = baseEval;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = grid[r][c];
      if (!p || p[0] !== sideToMove) continue;
      const moves = getLegalMovesForSquare(grid, r, c);

      for (const m of moves) {
        const target = grid[m.r][m.c];
        const copy = cloneGrid(grid);
        copy[m.r][m.c] = p;
        copy[r][c] = null;

        if (isColorInCheckmate(copy, enemy)) {
          return sideToMove === 'w' ? 99 : -99;
        }

        if (target || (p[1] === 'p' && (m.r === 0 || m.r === 7))) {
          let replyEval = staticMaterialEval(copy);
          if (isSquareAttacked(copy, m.r, m.c, enemy)) {
            const ourVal = PIECE_VALUES[p[1]] || 0;
            replyEval += sideToMove === 'w' ? -ourVal : ourVal;
          }
          if (sideToMove === 'w') {
            if (replyEval > bestAfterReply) bestAfterReply = replyEval;
          } else {
            if (replyEval < bestAfterReply) bestAfterReply = replyEval;
          }
        }
      }
    }
  }

  return bestAfterReply;
}

function classifyMove(color, san, prevEval, nextEval, isMate, isSacrifice) {
  const delta = color === 'w' ? nextEval - prevEval : prevEval - nextEval;

  if (isMate) {
    return { tag: '#', label: 'Mat!', cls: 'badge-brilliant', reason: 'Şah mat!' };
  }
  if (isSacrifice && delta >= -1.2) {
    return { tag: '!!', label: 'Parlak Hamle', cls: 'badge-brilliant', reason: 'Harika taktiksel feda!' };
  }
  if (san.includes('!!')) {
    return { tag: '!!', label: 'Parlak Hamle', cls: 'badge-brilliant', reason: 'Parlak hamle!' };
  }
  if (san.includes('??') || delta <= -2.6) {
    return { tag: '??', label: 'Büyük Hata (Blunder)', cls: 'badge-blunder', reason: 'Ciddi materyal veya pozisyon kaybı!' };
  }
  if (san.includes('?') || (delta > -2.6 && delta <= -1.4)) {
    return { tag: '?', label: 'Hata (Mistake)', cls: 'badge-mistake', reason: 'Rakibe net avantaj veren hata.' };
  }
  if (san.includes('?!') || (delta > -1.4 && delta <= -0.75)) {
    return { tag: '?!', label: 'Şüpheli Hamle', cls: 'badge-inacc', reason: 'Daha iyi bir hamle vardı.' };
  }
  if (san.includes('!') || delta >= 1.1) {
    return { tag: '!', label: 'İyi Hamle', cls: 'badge-good', reason: 'Güçlü ve doğru hamle.' };
  }
  return null;
}

function parseSANMove(grid, color, rawSan) {
  const clean = rawSan.replace(/[+#!?]+$/g, '');
  const backRank = color === 'w' ? 7 : 0;

  if (clean === 'O-O' || clean === '0-0') {
    const next = cloneGrid(grid);
    next[backRank][6] = `${color}k`;
    next[backRank][4] = null;
    next[backRank][5] = `${color}r`;
    next[backRank][7] = null;
    return { nextGrid: next, from: { r: backRank, c: 4 }, to: { r: backRank, c: 6 }, movedType: 'k', captured: null };
  }
  if (clean === 'O-O-O' || clean === '0-0-0') {
    const next = cloneGrid(grid);
    next[backRank][2] = `${color}k`;
    next[backRank][4] = null;
    next[backRank][3] = `${color}r`;
    next[backRank][0] = null;
    return { nextGrid: next, from: { r: backRank, c: 4 }, to: { r: backRank, c: 2 }, movedType: 'k', captured: null };
  }

  let promoType = null;
  let body = clean;
  const promoMatch = body.match(/=([QRBN])/i);
  if (promoMatch) {
    promoType = promoMatch[1].toLowerCase();
    body = body.replace(/=[QRBN]/i, '');
  }

  const destMatch = body.match(/([a-h])([1-8])$/);
  if (!destMatch) return null;

  const toC = FILES.indexOf(destMatch[1]);
  const toR = 8 - Number(destMatch[2]);
  const prefix = body.slice(0, -2).replace('x', '');

  let pieceType = 'p';
  let disambig = prefix;
  if (prefix && 'KQRBN'.includes(prefix[0])) {
    pieceType = prefix[0].toLowerCase();
    disambig = prefix.slice(1);
  }

  let fromFile = null;
  let fromRank = null;
  for (const ch of disambig) {
    if (ch >= 'a' && ch <= 'h') fromFile = FILES.indexOf(ch);
    if (ch >= '1' && ch <= '8') fromRank = 8 - Number(ch);
  }

  const candidates = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (grid[r][c] !== `${color}${pieceType}`) continue;
      if (fromFile !== null && c !== fromFile) continue;
      if (fromRank !== null && r !== fromRank) continue;

      if (pieceType === 'p') {
        const dir = color === 'w' ? -1 : 1;
        const startRow = color === 'w' ? 6 : 1;
        if (c === toC && !grid[toR][toC]) {
          if (r + dir === toR) candidates.push({ r, c });
          else if (r === startRow && r + dir * 2 === toR && !grid[r + dir][c]) candidates.push({ r, c });
        } else if (Math.abs(c - toC) === 1 && r + dir === toR) {
          if (grid[toR][toC] && grid[toR][toC][0] !== color) candidates.push({ r, c });
          else if (!grid[toR][toC] && grid[r][toC] === `${color === 'w' ? 'b' : 'w'}p`) candidates.push({ r, c, ep: true });
        }
      } else {
        const pseudo = getPseudoLegalMovesForSquare(grid, r, c);
        if (pseudo.some(m => m.r === toR && m.c === toC)) {
          candidates.push({ r, c });
        }
      }
    }
  }

  let chosen = candidates[0];
  if (candidates.length > 1) {
    const enemy = color === 'w' ? 'b' : 'w';
    chosen = candidates.find(cand => {
      const test = cloneGrid(grid);
      test[toR][toC] = test[cand.r][cand.c];
      test[cand.r][cand.c] = null;
      const kp = findKing(test, color);
      return kp && !isSquareAttacked(test, kp.r, kp.c, enemy);
    }) || candidates[0];
  }

  if (!chosen) return null;

  const next = cloneGrid(grid);
  const captured = next[toR][toC];
  if (chosen.ep) {
    next[chosen.r][toC] = null;
  }
  next[toR][toC] = `${color}${promoType || pieceType}`;
  next[chosen.r][chosen.c] = null;

  return {
    nextGrid: next,
    from: { r: chosen.r, c: chosen.c },
    to: { r: toR, c: toC },
    movedType: pieceType,
    captured
  };
}

function stripNestedParens(str) {
  let result = '';
  let depth = 0;
  for (const ch of str) {
    if (ch === '(') depth++;
    else if (ch === ')') depth = Math.max(0, depth - 1);
    else if (depth === 0) result += ch;
  }
  return result;
}

function parseAndLoadPGN(pgnText) {
  const headers = {};
  const headerRegex = /\[(\w+)\s+"([^"]*)"\]/g;
  let hm;
  while ((hm = headerRegex.exec(pgnText)) !== null) {
    headers[hm[1]] = hm[2];
  }

  let moveSection = pgnText
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/\{[^}]*\}/g, ' ')
    .replace(/;[^\n]*/g, ' ')
    .replace(/\$\d+/g, ' ');

  moveSection = stripNestedParens(moveSection);
  moveSection = moveSection.replace(/\b\d+\.(\.\.)?/g, ' ');

  const tokens = moveSection
    .split(/\s+/)
    .map(t => t.trim())
    .filter(t => t && !['1-0', '0-1', '1/2-1/2', '*', '½-½'].includes(t));

  let curGrid = cloneGrid(START_FEN_ROWS);
  let curTurn = 'w';
  const frames = [
    {
      board: cloneGrid(curGrid),
      turn: 'w',
      san: 'Başlangıç',
      from: null,
      to: null,
      badge: null,
      evalScore: tacticalPositionEval(curGrid, 'w')
    }
  ];

  for (const token of tokens) {
    const prevEval = tacticalPositionEval(curGrid, curTurn);
    const parsed = parseSANMove(curGrid, curTurn, token);
    if (!parsed) continue;

    const enemy = curTurn === 'w' ? 'b' : 'w';
    const nextEval = tacticalPositionEval(parsed.nextGrid, enemy);
    const isMate = isColorInCheckmate(parsed.nextGrid, enemy);

    const movedVal = PIECE_VALUES[parsed.movedType] || 0;
    const capturedVal = parsed.captured ? (PIECE_VALUES[parsed.captured[1]] || 0) : 0;
    const isSacrifice =
      movedVal >= 5 &&
      movedVal > capturedVal &&
      isSquareAttacked(parsed.nextGrid, parsed.to.r, parsed.to.c, enemy);

    const badge = classifyMove(curTurn, token, prevEval, nextEval, isMate, isSacrifice);

    frames.push({
      board: parsed.nextGrid,
      turn: enemy,
      san: token,
      color: curTurn,
      from: parsed.from,
      to: parsed.to,
      badge,
      evalScore: nextEval
    });

    curGrid = parsed.nextGrid;
    curTurn = enemy;
  }

  if (frames.length <= 1) return false;

  studyFrames = frames;
  studyIndex = 0;

  const playersEl = document.getElementById('study-players');
  if (headers.White || headers.Black) {
    playersEl.innerHTML = `⚪ <b>${headers.White || 'Beyaz'}</b><br>⚫ <b>${headers.Black || 'Siyah'}</b>`;
    playersEl.classList.remove('hidden');
  } else {
    playersEl.classList.add('hidden');
  }

  renderStudyMoveList();
  applyStudyFrame(0);
  return true;
}

function renderStudyMoveList() {
  const listEl = document.getElementById('pgn-move-list');
  listEl.innerHTML = '';

  for (let i = 1; i < studyFrames.length; i += 2) {
    const moveNum = Math.ceil(i / 2);
    const numEl = document.createElement('div');
    numEl.className = 'pgn-num';
    numEl.textContent = `${moveNum}.`;
    listEl.appendChild(numEl);

    [i, i + 1].forEach(idx => {
      const cell = document.createElement('div');
      if (idx < studyFrames.length) {
        const f = studyFrames[idx];
        cell.className = 'pgn-ply';
        cell.dataset.idx = idx;
        cell.innerHTML = `<span>${f.san}</span>${
          f.badge ? `<span class="ply-tag ${f.badge.cls}">${f.badge.tag}</span>` : ''
        }`;
        cell.addEventListener('click', () => applyStudyFrame(idx));
      }
      listEl.appendChild(cell);
    });
  }
}

function applyStudyFrame(idx) {
  if (studyFrames.length === 0) return;
  studyIndex = Math.max(0, Math.min(studyFrames.length - 1, idx));
  const frame = studyFrames[studyIndex];

  board = cloneGrid(frame.board);
  turn = frame.turn;

  if (userSettings.studyArrow && frame.from && frame.to) {
    arrows = [{ from: frame.from, to: frame.to }];
  } else {
    arrows = [];
  }

  lastMoveHighlight = frame.from && frame.to
    ? { from: frame.from, to: frame.to, badge: frame.badge }
    : null;

  const commentEl = document.getElementById('move-comment-box');
  if (studyIndex === 0) {
    commentEl.textContent = 'Başlangıç pozisyonu';
  } else if (frame.badge) {
    commentEl.innerHTML = `<span class="ply-tag ${frame.badge.cls}">${frame.badge.tag}</span> <div><b>${frame.san} — ${frame.badge.label}</b><div style="font-size:11px;color:#a1a1aa;font-weight:400">${frame.badge.reason || ''}</div></div>`;
  } else {
    commentEl.textContent = `${Math.ceil(studyIndex / 2)}. ${frame.color === 'w' ? 'Beyaz' : 'Siyah'}: ${frame.san}`;
  }

  document.querySelectorAll('.pgn-ply').forEach(el => {
    const active = Number(el.dataset.idx) === studyIndex;
    el.classList.toggle('active', active);
    if (active) el.scrollIntoView({ block: 'nearest' });
  });

  renderBoard(frame.evalScore);
}

/* ---------------- ONLINE (SOCKET.IO DOĞRUDAN EŞLEŞME + AVATAR + EMOTE) ---------------- */
function broadcastOnlineState(soundType = 'moving') {
  if (appMode !== 'online' || !socket || !onlineMatched) return;
  socket.emit('sync-state', {
    board,
    turn,
    castlingRights,
    arrows,
    lastMoveHighlight,
    manualMatedSquares: [...manualMatedSquares],
    soundType
  });
}

document.querySelectorAll('.emote-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    if (!socket || !onlineMatched) return;
    socket.emit('send-emote', btn.dataset.emote);
  });
});

if (socket) {
  socket.on('waiting-opponent', () => {
    if (appMode !== 'online') return;
    onlineMatched = false;
    setSpawnMenuOpen(false);
    document.getElementById('online-status-text').textContent = 'Oyuncu bekleniyor...';
    document.getElementById('online-role-badge').textContent = 'Bekliyor';
  });

  socket.on('match-found', ({ color, opponentName, opponentAvatar }) => {
    if (appMode !== 'online') return;
    onlineMatched = true;
    onlineMyColor = color;
    flipped = color === 'b';
    board = cloneGrid(START_FEN_ROWS);
    turn = 'w';
    resetCastlingRights();
    arrows = [];
    manualMatedSquares.clear();
    lastMoveHighlight = null;

    document.getElementById('online-status-text').textContent = 'Maç başladı!';
    document.getElementById('online-role-badge').textContent = color === 'w' ? 'Beyaz' : 'Siyah';

    document.getElementById('opponent-avatar-img').src = opponentAvatar || makeDefaultAvatar(opponentName);
    document.getElementById('opponent-name-text').textContent = opponentName;
    document.getElementById('online-opponent-card').classList.remove('hidden');
    document.getElementById('emote-bar').classList.remove('hidden');

    playChessSound('game_start');
    renderBoard();
  });

  socket.on('receive-emote', (emoteText) => {
    if (appMode !== 'online') return;
    const bubble = document.getElementById('opponent-emote-bubble');
    bubble.textContent = emoteText;
    bubble.classList.remove('hidden');
    clearTimeout(emoteTimer);
    emoteTimer = setTimeout(() => {
      bubble.classList.add('hidden');
    }, 3000);
  });

  socket.on('opponent-left', () => {
    if (appMode !== 'online') return;
    onlineMatched = false;
    setSpawnMenuOpen(false);
    selectedSquare = null;
    dragSource = null;
    isDraggingPiece = false;
    hideFloatingPiece();
    document.getElementById('online-status-text').textContent = 'Rakip ayrıldı • Oyuncu bekleniyor...';
    document.getElementById('online-role-badge').textContent = 'Bekliyor';
    document.getElementById('online-opponent-card').classList.add('hidden');
    document.getElementById('emote-bar').classList.add('hidden');
    socket.emit('find-match', {
      username: currentUser || 'Oyuncu',
      avatar: currentAvatar || null
    });
  });

  socket.on('state-updated', (payload) => {
    if (appMode !== 'online') return;
    board = cloneGrid(payload.board);
    turn = payload.turn;
    if (payload.castlingRights) castlingRights = { ...payload.castlingRights };
    arrows = payload.arrows || [];
    lastMoveHighlight = payload.lastMoveHighlight || null;
    manualMatedSquares = new Set(payload.manualMatedSquares || []);
    if (payload.soundType) {
      playChessSound(payload.soundType);
    }
    renderBoard();
  });
}

document.getElementById('online-flip-btn').addEventListener('click', () => {
  flipped = !flipped;
  renderBoard();
});

document.getElementById('online-clear-arrows').addEventListener('click', () => {
  if (!onlineMatched) return;
  arrows = [];
  renderArrows();
  broadcastOnlineState(null);
});

document.getElementById('online-reset-btn').addEventListener('click', () => {
  if (!onlineMatched) return;
  board = cloneGrid(START_FEN_ROWS);
  turn = 'w';
  resetCastlingRights();
  arrows = [];
  manualMatedSquares.clear();
  lastMoveHighlight = null;
  playChessSound('game_start');
  renderBoard();
  broadcastOnlineState('game_start');
});

/* ---------------- FEN & TAHTA ETKİLEŞİMLERİ ---------------- */
function boardToFEN() {
  const rows = [];
  for (let r = 0; r < 8; r++) {
    let empty = 0;
    let rowStr = '';
    for (let c = 0; c < 8; c++) {
      const code = board[r][c];
      if (!code) {
        empty++;
      } else {
        if (empty > 0) {
          rowStr += empty;
          empty = 0;
        }
        rowStr += code[0] === 'w' ? code[1].toUpperCase() : code[1].toLowerCase();
      }
    }
    if (empty > 0) rowStr += empty;
    rows.push(rowStr);
  }
  let rights = '';
  if (castlingRights.wK) rights += 'K';
  if (castlingRights.wQ) rights += 'Q';
  if (castlingRights.bK) rights += 'k';
  if (castlingRights.bQ) rights += 'q';
  return `${rows.join('/')} ${turn} ${rights || '-'} - 0 1`;
}

function loadFEN(fenText) {
  const cleaned = fenText.trim();
  if (!cleaned) return false;

  const parts = cleaned.split(/\s+/);
  const rows = parts[0].split('/');
  if (rows.length !== 8) return false;

  const validTypes = new Set(['p', 'n', 'b', 'r', 'q', 'k']);
  const nextBoard = [];

  for (let r = 0; r < 8; r++) {
    const row = [];
    for (const ch of rows[r]) {
      if (ch >= '1' && ch <= '8') {
        for (let i = 0; i < Number(ch); i++) row.push(null);
      } else {
        const lower = ch.toLowerCase();
        if (!validTypes.has(lower)) return false;
        row.push(`${ch === ch.toUpperCase() ? 'w' : 'b'}${lower}`);
      }
    }
    if (row.length !== 8) return false;
    nextBoard.push(row);
  }

  pushUndoState();
  board = nextBoard;
  turn = parts[1] === 'b' ? 'b' : 'w';
  if (parts[2] && parts[2] !== '-') {
    castlingRights = {
      wK: parts[2].includes('K'),
      wQ: parts[2].includes('Q'),
      bK: parts[2].includes('k'),
      bQ: parts[2].includes('q')
    };
  } else {
    resetCastlingRights();
  }
  manualMatedSquares.clear();
  selectedSquare = null;
  arrows = [];
  renderBoard();
  return true;
}

function createPieceImg(code, className, isFallen = false) {
  const img = document.createElement('img');
  img.src = PIECE_IMAGES[code];
  img.alt = code;
  img.className = isFallen ? `${className} fallen-king` : className;
  img.draggable = false;
  return img;
}

function initPalettes() {
  const whiteEl = document.getElementById('white-palette');
  const blackEl = document.getElementById('black-palette');
  // Kral ('k') hariç tüm taşlar spawn edilebilir
  ['p', 'n', 'b', 'r', 'q'].forEach(t => {
    whiteEl.appendChild(createPaletteItem('w' + t));
    blackEl.appendChild(createPaletteItem('b' + t));
  });
}

function createPaletteItem(code) {
  const el = document.createElement('div');
  el.className = `palette-item ${code[0]}`;
  el.title = code;
  el.appendChild(createPieceImg(code, 'palette-piece-img'));

  el.addEventListener('click', () => {
    const alreadyActive = el.classList.contains('active');
    document.querySelectorAll('.palette-item').forEach(i => i.classList.remove('active'));
    if (alreadyActive) {
      selectedPieceCode = null;
      setToolMode('move');
      return;
    }
    setToolMode('place');
    el.classList.add('active');
    selectedPieceCode = code;
    selectedSquare = null;
  });
  return el;
}

function setToolMode(newMode) {
  toolMode = newMode;
  document.getElementById('tool-move').classList.toggle('active', toolMode === 'move');
  document.getElementById('tool-erase').classList.toggle('active', toolMode === 'erase');
  document.getElementById('tool-mate').classList.toggle('active', toolMode === 'mate');

  if (toolMode !== 'place') {
    document.querySelectorAll('.palette-item').forEach(i => i.classList.remove('active'));
    selectedPieceCode = null;
  }
}

function showFloatingPiece(code, x, y, isFallen = false) {
  floatingPieceEl.innerHTML = '';
  floatingPieceEl.appendChild(createPieceImg(code, 'floating-piece-img', isFallen));
  floatingPieceEl.className = `floating-piece ${code[0]}`;
  floatingPieceEl.style.left = `${x}px`;
  floatingPieceEl.style.top = `${y}px`;
  floatingPieceEl.style.display = 'flex';
}

function hideFloatingPiece() {
  floatingPieceEl.style.display = 'none';
  floatingPieceEl.innerHTML = '';
}

function canInteractWithBoard() {
  if (appMode === 'study') return false;
  if (appMode === 'online' && !onlineMatched) return false;
  return true;
}

function canSandboxEditInCurrentMode() {
  if (appMode === 'offline') return true;
  if (appMode === 'online' && onlineMatched) return true;
  return false;
}

function canMovePieceInCurrentMode(pieceCode) {
  if (!pieceCode) return false;
  return canInteractWithBoard();
}

// Rok (Castle) kontrolü: Kral ve ilgili kale hareket etmemiş olmalı ve araları boş olmalı
function tryExecuteCastling(from, to, movingPiece) {
  if (!isKing(movingPiece)) return null;
  const color = movingPiece[0];
  const backRank = color === 'w' ? 7 : 0;

  if (from.r !== backRank || from.c !== 4 || to.r !== backRank) return null;

  // Kısa Rok (Kral g1/g8'e veya doğrudan h1/h8 kalesinin üzerine giderse)
  const isKingSideTarget = to.c === 6 || (to.c === 7 && board[backRank][7] === `${color}r`);
  if (isKingSideTarget) {
    const hasRight = color === 'w' ? castlingRights.wK : castlingRights.bK;
    if (
      hasRight &&
      board[backRank][7] === `${color}r` &&
      !board[backRank][5] &&
      !board[backRank][6]
    ) {
      return {
        kingFrom: { r: backRank, c: 4 },
        kingTo: { r: backRank, c: 6 },
        rookFrom: { r: backRank, c: 7 },
        rookTo: { r: backRank, c: 5 }
      };
    }
  }

  // Uzun Rok (Kral c1/c8'e veya doğrudan a1/a8 kalesinin üzerine giderse)
  const isQueenSideTarget = to.c === 2 || (to.c === 0 && board[backRank][0] === `${color}r`);
  if (isQueenSideTarget) {
    const hasRight = color === 'w' ? castlingRights.wQ : castlingRights.bQ;
    if (
      hasRight &&
      board[backRank][0] === `${color}r` &&
      !board[backRank][1] &&
      !board[backRank][2] &&
      !board[backRank][3]
    ) {
      return {
        kingFrom: { r: backRank, c: 4 },
        kingTo: { r: backRank, c: 2 },
        rookFrom: { r: backRank, c: 0 },
        rookTo: { r: backRank, c: 3 }
      };
    }
  }

  return null;
}

function executeMove(from, to) {
  if (from.r === to.r && from.c === to.c) return;
  const movingPiece = board[from.r][from.c];
  if (!canMovePieceInCurrentMode(movingPiece)) return;

  // Önce rok kontrolü yap
  const castleInfo = tryExecuteCastling(from, to, movingPiece);
  if (castleInfo) {
    if (appMode === 'offline') pushUndoState();

    const fromKey = sqKey(castleInfo.kingFrom.r, castleInfo.kingFrom.c);
    const toKey = sqKey(castleInfo.kingTo.r, castleInfo.kingTo.c);
    const wasManuallyMated = manualMatedSquares.has(fromKey);

    board[castleInfo.kingTo.r][castleInfo.kingTo.c] = movingPiece;
    board[castleInfo.kingFrom.r][castleInfo.kingFrom.c] = null;
    board[castleInfo.rookTo.r][castleInfo.rookTo.c] = `${movingPiece[0]}r`;
    board[castleInfo.rookFrom.r][castleInfo.rookFrom.c] = null;

    manualMatedSquares.delete(fromKey);
    if (wasManuallyMated) manualMatedSquares.add(toKey);

    updateCastlingRightsOnMove(castleInfo.kingFrom, castleInfo.kingTo, movingPiece);

    const enemyColor = movingPiece[0] === 'w' ? 'b' : 'w';
    turn = enemyColor;
    selectedSquare = null;

    const soundToPlay = isColorInCheckmate(board, enemyColor)
      ? 'checkmate'
      : isColorInCheck(board, enemyColor)
      ? 'check'
      : 'castle';

    playChessSound(soundToPlay);

    if (appMode === 'online') {
      lastMoveHighlight = { from: { ...castleInfo.kingFrom }, to: { ...castleInfo.kingTo } };
      renderBoard();
      broadcastOnlineState(soundToPlay);
    } else {
      renderBoard();
    }
    return;
  }

  // Rakip kralın üstüne normal hamle yapılamaz
  if (isKing(board[to.r][to.c])) {
    selectedSquare = null;
    renderBoard();
    return;
  }

  if (appMode === 'offline') pushUndoState();

  const wasCapture = Boolean(board[to.r][to.c]);
  const fromKey = sqKey(from.r, from.c);
  const toKey = sqKey(to.r, to.c);
  const wasManuallyMated = manualMatedSquares.has(fromKey);

  board[to.r][to.c] = movingPiece;
  board[from.r][from.c] = null;

  manualMatedSquares.delete(fromKey);
  manualMatedSquares.delete(toKey);
  if (wasManuallyMated && isKing(movingPiece)) {
    manualMatedSquares.add(toKey);
  }

  updateCastlingRightsOnMove(from, to, movingPiece);

  const enemyColor = movingPiece[0] === 'w' ? 'b' : 'w';
  turn = enemyColor;
  selectedSquare = null;

  const soundToPlay = isColorInCheckmate(board, enemyColor)
    ? 'checkmate'
    : isColorInCheck(board, enemyColor)
    ? 'check'
    : wasCapture
    ? 'eating_a_piece'
    : 'moving';

  playChessSound(soundToPlay);

  if (appMode === 'online') {
    lastMoveHighlight = { from: { ...from }, to: { ...to } };
    renderBoard();
    broadcastOnlineState(soundToPlay);
  } else {
    renderBoard();
  }
}

function placePieceAt(r, c, code) {
  if (!canSandboxEditInCurrentMode()) return;
  // Başka kral eklenemez ve mevcut kral silinemez/değiştirilemez
  if (isKing(code) || isKing(board[r][c]) || board[r][c] === code) return;
  if (appMode === 'offline') pushUndoState();
  board[r][c] = code;
  manualMatedSquares.delete(sqKey(r, c));
  playChessSound('moving');
  renderBoard();
  if (appMode === 'online') broadcastOnlineState('moving');
}

function erasePieceAt(r, c) {
  if (!canSandboxEditInCurrentMode() || !board[r][c]) return;
  // Krallar tahtadan silinemez
  if (isKing(board[r][c])) return;
  if (appMode === 'offline') pushUndoState();
  board[r][c] = null;
  manualMatedSquares.delete(sqKey(r, c));
  selectedSquare = null;
  playChessSound('eating_a_piece');
  renderBoard();
  if (appMode === 'online') broadcastOnlineState('eating_a_piece');
}

function toggleManualMate(r, c) {
  if (!canSandboxEditInCurrentMode() || !isKing(board[r][c])) return;
  if (appMode === 'offline') pushUndoState();
  const key = sqKey(r, c);
  if (manualMatedSquares.has(key)) {
    manualMatedSquares.delete(key);
  } else {
    manualMatedSquares.add(key);
    playChessSound('checkmate');
  }
  renderBoard();
  if (appMode === 'online') broadcastOnlineState('checkmate');
}

function getSquareFromClientXY(clientX, clientY) {
  const rect = boardEl.getBoundingClientRect();
  if (
    clientX < rect.left ||
    clientX > rect.right ||
    clientY < rect.top ||
    clientY > rect.bottom
  ) {
    return null;
  }
  const dc = Math.min(7, Math.max(0, Math.floor(((clientX - rect.left) / rect.width) * 8)));
  const dr = Math.min(7, Math.max(0, Math.floor(((clientY - rect.top) / rect.height) * 8)));
  return fromDisplayCoords(dr, dc);
}

function renderBoard(overrideEvalScore = null) {
  boardEl.innerHTML = '';
  renderOuterCoords();
  const matedSet = getMatedSquareSet();
  const locked = !canInteractWithBoard() && appMode === 'online';

  for (let dr = 0; dr < 8; dr++) {
    for (let dc = 0; dc < 8; dc++) {
      const { r, c } = fromDisplayCoords(dr, dc);
      const sq = document.createElement('div');
      const isLight = (r + c) % 2 === 0;
      const key = sqKey(r, c);
      const isMatedSquare = matedSet.has(key);

      const isLastMove =
        lastMoveHighlight &&
        ((lastMoveHighlight.from.r === r && lastMoveHighlight.from.c === c) ||
          (lastMoveHighlight.to.r === r && lastMoveHighlight.to.c === c));

      sq.className = `square ${isLight ? 'light' : 'dark'}${isLastMove ? ' last-move' : ''}${
        isMatedSquare ? ' checkmate' : ''
      }`;
      sq.style.cursor = locked ? 'not-allowed' : 'pointer';
      sq.dataset.r = r;
      sq.dataset.c = c;

      const isHiddenByDrag =
        isDraggingPiece && dragSource && dragSource.r === r && dragSource.c === c;

      if (!isHiddenByDrag && selectedSquare && selectedSquare.r === r && selectedSquare.c === c) {
        sq.classList.add('selected');
      }

      if (
        lastMoveHighlight?.badge &&
        lastMoveHighlight.to.r === r &&
        lastMoveHighlight.to.c === c
      ) {
        const badgeEl = document.createElement('span');
        badgeEl.className = `move-badge ${lastMoveHighlight.badge.cls}`;
        badgeEl.textContent = lastMoveHighlight.badge.tag;
        sq.appendChild(badgeEl);
      }

      const code = board[r][c];
      if (code && !isHiddenByDrag) {
        sq.appendChild(createPieceImg(code, `piece ${code[0]}`, isMatedSquare && isKing(code)));
      }

      sq.addEventListener('mousedown', (e) => {
        if (locked) return;

        if (e.button === 2) {
          rightDragStart = { r, c };
          return;
        }
        if (e.button !== 0) return;

        if (appMode !== 'study' && arrows.length > 0) {
          arrows = [];
          renderArrows();
          if (appMode === 'online') broadcastOnlineState(null);
        }

        if (canSandboxEditInCurrentMode()) {
          if (toolMode === 'mate') {
            toggleManualMate(r, c);
            return;
          }
          if (toolMode === 'erase') {
            erasePieceAt(r, c);
            return;
          }
          if (toolMode === 'place' && selectedPieceCode) {
            placePieceAt(r, c, selectedPieceCode);
            return;
          }
        }

        if (selectedSquare && !(selectedSquare.r === r && selectedSquare.c === c)) {
          executeMove(selectedSquare, { r, c });
          return;
        }

        if (board[r][c] && canMovePieceInCurrentMode(board[r][c])) {
          dragSource = { r, c };
          isDraggingPiece = false;
        }
      });

      boardEl.appendChild(sq);
    }
  }

  turnDotEl.className = `turn-dot ${turn === 'w' ? 'white' : 'black'}`;
  turnLabelEl.textContent = turn === 'w' ? 'Sıra: Beyaz' : 'Sıra: Siyah';
  updateEvalBar(overrideEvalScore);
  renderArrows();
  if (fenInputEl) fenInputEl.value = boardToFEN();

  if (appMode === 'online' && onlineMatched && matedSet.size > 0) {
    triggerOnlineCheckmateEffect();
  }
}

window.addEventListener('mousemove', (e) => {
  if (!dragSource || toolMode !== 'move' || !canInteractWithBoard()) return;
  const pieceCode = board[dragSource.r][dragSource.c];
  if (!pieceCode) return;

  if (!isDraggingPiece) {
    isDraggingPiece = true;
    renderBoard();
  }
  const matedSet = getMatedSquareSet();
  const isMatedKing =
    matedSet.has(sqKey(dragSource.r, dragSource.c)) && isKing(pieceCode);
  showFloatingPiece(pieceCode, e.clientX, e.clientY, isMatedKing);
});

window.addEventListener('mouseup', (e) => {
  if (e.button === 2 && rightDragStart) {
    if (canInteractWithBoard() || appMode === 'study') {
      const target = getSquareFromClientXY(e.clientX, e.clientY);
      if (target && (rightDragStart.r !== target.r || rightDragStart.c !== target.c)) {
        const existingIndex = arrows.findIndex(
          a =>
            a.from.r === rightDragStart.r &&
            a.from.c === rightDragStart.c &&
            a.to.r === target.r &&
            a.to.c === target.c
        );
        if (existingIndex >= 0) arrows.splice(existingIndex, 1);
        else arrows.push({ from: { ...rightDragStart }, to: target });
        renderArrows();
        if (appMode === 'online') broadcastOnlineState(null);
      }
    }
    rightDragStart = null;
    return;
  }

  if (e.button === 0 && dragSource) {
    const origin = { ...dragSource };
    const target = getSquareFromClientXY(e.clientX, e.clientY);
    const wasDragging = isDraggingPiece;

    dragSource = null;
    isDraggingPiece = false;
    hideFloatingPiece();

    if (!canInteractWithBoard()) {
      renderBoard();
      return;
    }

    if (target) {
      if (wasDragging) {
        if (target.r !== origin.r || target.c !== origin.c) {
          executeMove(origin, target);
        } else {
          renderBoard();
        }
      } else {
        const sameSquare =
          selectedSquare && selectedSquare.r === target.r && selectedSquare.c === target.c;
        if (board[target.r][target.c] && (!selectedSquare || sameSquare)) {
          selectedSquare = sameSquare ? null : { r: target.r, c: target.c };
          renderBoard();
        } else if (selectedSquare) {
          executeMove(selectedSquare, target);
        } else {
          renderBoard();
        }
      }
    } else {
      renderBoard();
    }
  }
});

/* ---------------- KLAVYE KISAYOLLARI (GİZLİ ", F, ESC, OK TUŞLARI, CTRL+Z) ---------------- */
window.addEventListener('keydown', (e) => {
  if (!currentUser) return;

  const tag = document.activeElement?.tagName;
  const isTyping = tag === 'INPUT' || tag === 'TEXTAREA';

  if (e.key === 'Escape') {
    if (!document.getElementById('settings-overlay').classList.contains('hidden')) {
      document.getElementById('settings-overlay').classList.add('hidden');
      return;
    }
    if (modeOverlayEl.classList.contains('open')) {
      e.preventDefault();
      toggleModeMenu(false);
      return;
    }
  }

  // Gizli " tuşu (Online beklenirken ve Araştırma modunda çalışmaz)
  if (!isTyping && (e.key === '"' || e.key === 'é' || e.code === 'Backquote')) {
    e.preventDefault();
    if (canSandboxEditInCurrentMode()) {
      setSpawnMenuOpen(!spawnMenuOpen);
    }
    return;
  }

  if (!isTyping && (e.key === 'f' || e.key === 'F')) {
    e.preventDefault();
    toggleModeMenu();
    return;
  }

  if (!isTyping && appMode === 'study') {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      applyStudyFrame(studyIndex - 1);
      return;
    }
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      applyStudyFrame(studyIndex + 1);
      return;
    }
  }

  if (!isTyping && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
    e.preventDefault();
    if (e.shiftKey) redo();
    else undo();
  } else if (!isTyping && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
    e.preventDefault();
    redo();
  }
});

/* ---------------- DÜZ & AT (L-ŞEKLİ) OK ÇİZİM MOTORU ---------------- */
function renderArrows() {
  arrowLayerEl.innerHTML = '';

  arrows.forEach(({ from, to }) => {
    const fromDisp = toDisplayCoords(from.r, from.c);
    const toDisp = toDisplayCoords(to.r, to.c);

    const x1 = fromDisp.dc * 100 + 50;
    const y1 = fromDisp.dr * 100 + 50;
    const x2 = toDisp.dc * 100 + 50;
    const y2 = toDisp.dr * 100 + 50;

    const dCol = Math.abs(toDisp.dc - fromDisp.dc);
    const dRow = Math.abs(toDisp.dr - fromDisp.dr);
    const isKnightMove = (dCol === 1 && dRow === 2) || (dCol === 2 && dRow === 1);

    const fill = 'rgba(234, 179, 8, 0.88)';
    const stroke = 'rgba(180, 120, 0, 0.9)';

    if (isKnightMove) {
      // 90 derece kıvrımlı L oku (önce 2 kare olan eksen boyunca ilerler, sonra 1 kare döner)
      let cornerX, cornerY;
      if (dRow === 2) {
        cornerX = x1;
        cornerY = y2;
      } else {
        cornerX = x2;
        cornerY = y1;
      }

      const ux2 = Math.sign(x2 - cornerX);
      const uy2 = Math.sign(y2 - cornerY);
      const headLen = 36;
      const headHalf = 26;
      const shaftWidth = 22;

      const tipX = x2 - ux2 * 6;
      const tipY = y2 - uy2 * 6;
      const neckX = tipX - ux2 * headLen;
      const neckY = tipY - uy2 * headLen;

      // L gövdesi (kalın yuvarlak köşeli yol)
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', `M ${x1} ${y1} L ${cornerX} ${cornerY} L ${neckX} ${neckY}`);
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke', fill);
      path.setAttribute('stroke-width', String(shaftWidth));
      path.setAttribute('stroke-linejoin', 'miter');
      path.setAttribute('stroke-linecap', 'butt');
      arrowLayerEl.appendChild(path);

      // Ok ucu üçgeni
      const px = -uy2;
      const py = ux2;
      const h1x = neckX + px * headHalf;
      const h1y = neckY + py * headHalf;
      const h2x = neckX - px * headHalf;
      const h2y = neckY - py * headHalf;

      const head = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
      head.setAttribute('points', `${h1x},${h1y} ${tipX},${tipY} ${h2x},${h2y}`);
      head.setAttribute('fill', fill);
      arrowLayerEl.appendChild(head);
      return;
    }

    // Düz / Çapraz Oklar
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 1) return;

    const ux = dx / len;
    const uy = dy / len;
    const px = -uy;
    const py = ux;

    const headLen = 38;
    const headHalfWidth = 28;
    const shaftHalfWidth = 11;
    const tipX = x2 - ux * 6;
    const tipY = y2 - uy * 6;
    const baseX = tipX - ux * headLen;
    const baseY = tipY - uy * headLen;

    const p1x = x1 + px * shaftHalfWidth;
    const p1y = y1 + py * shaftHalfWidth;
    const p2x = baseX + px * shaftHalfWidth;
    const p2y = baseY + py * shaftHalfWidth;
    const p3x = baseX + px * headHalfWidth;
    const p3y = baseY + py * headHalfWidth;
    const p4x = tipX;
    const p4y = tipY;
    const p5x = baseX - px * headHalfWidth;
    const p5y = baseY - py * headHalfWidth;
    const p6x = baseX - px * shaftHalfWidth;
    const p6y = baseY - py * shaftHalfWidth;
    const p7x = x1 - px * shaftHalfWidth;
    const p7y = y1 - py * shaftHalfWidth;

    const polygon = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
    polygon.setAttribute(
      'points',
      `${p1x},${p1y} ${p2x},${p2y} ${p3x},${p3y} ${p4x},${p4y} ${p5x},${p5y} ${p6x},${p6y} ${p7x},${p7y}`
    );
    polygon.setAttribute('fill', fill);
    polygon.setAttribute('stroke', stroke);
    polygon.setAttribute('stroke-width', '2');
    polygon.setAttribute('stroke-linejoin', 'round');

    arrowLayerEl.appendChild(polygon);
  });
}

function updateEvalBar(overrideScore = null) {
  const score = overrideScore !== null ? overrideScore : staticMaterialEval(board);
  const clamped = Math.max(-15, Math.min(15, score));
  const percent = ((clamped + 15) / 30) * 100;

  evalFillEl.style.height = `${percent}%`;
  const formatted = Math.abs(score) >= 90
    ? (score > 0 ? '#W' : '#B')
    : (score >= 0 ? '+' : '') + score.toFixed(1);
  evalScoreEl.textContent = formatted;
  evalScoreEl.style.color = percent > 12 ? '#18181b' : '#f4f4f5';
}

/* ---------------- BUTON BAĞLANTILARI ---------------- */
document.getElementById('tool-move').addEventListener('click', () => setToolMode('move'));
document.getElementById('tool-erase').addEventListener('click', () => setToolMode('erase'));
document.getElementById('tool-mate').addEventListener('click', () => setToolMode('mate'));

document.getElementById('turn-toggle').addEventListener('click', () => {
  pushUndoState();
  turn = turn === 'w' ? 'b' : 'w';
  renderBoard();
});

document.getElementById('flip-board').addEventListener('click', () => {
  flipped = !flipped;
  renderBoard();
});

undoBtn.addEventListener('click', undo);
redoBtn.addEventListener('click', redo);

document.getElementById('clear-arrows').addEventListener('click', () => {
  arrows = [];
  renderArrows();
});

document.getElementById('fen-load').addEventListener('click', () => {
  const ok = loadFEN(fenInputEl.value);
  if (!ok) {
    fenInputEl.style.borderColor = '#ef4444';
    setTimeout(() => { fenInputEl.style.borderColor = ''; }, 900);
  }
});

document.getElementById('fen-copy').addEventListener('click', async () => {
  const fen = boardToFEN();
  fenInputEl.value = fen;
  try {
    await navigator.clipboard.writeText(fen);
    const btn = document.getElementById('fen-copy');
    const oldText = btn.textContent;
    btn.textContent = 'Kopyalandı';
    setTimeout(() => { btn.textContent = oldText; }, 1000);
  } catch (_) {}
});

document.getElementById('reset-board').addEventListener('click', () => {
  pushUndoState();
  board = cloneGrid(START_FEN_ROWS);
  turn = 'w';
  resetCastlingRights();
  manualMatedSquares.clear();
  selectedSquare = null;
  arrows = [];
  setToolMode('move');
  playChessSound('game_start');
  renderBoard();
});

document.getElementById('empty-board').addEventListener('click', () => {
  pushUndoState();
  // Krallar yerinde kalır, diğer tüm taşlar temizlenir
  board = Array.from({ length: 8 }, (_, r) =>
    Array.from({ length: 8 }, (__, c) => (isKing(board[r][c]) ? board[r][c] : null))
  );
  turn = 'w';
  resetCastlingRights();
  manualMatedSquares.clear();
  selectedSquare = null;
  arrows = [];
  setToolMode('move');
  renderBoard();
});

// Araştırma (PGN) butonları
document.getElementById('pgn-load-btn').addEventListener('click', () => {
  const pgnArea = document.getElementById('pgn-input');
  const ok = parseAndLoadPGN(pgnArea.value);
  if (!ok) {
    pgnArea.style.borderColor = '#ef4444';
    setTimeout(() => { pgnArea.style.borderColor = ''; }, 900);
  }
});

document.getElementById('study-flip-btn').addEventListener('click', () => {
  flipped = !flipped;
  renderBoard();
});

document.getElementById('nav-first').addEventListener('click', () => applyStudyFrame(0));
document.getElementById('nav-prev').addEventListener('click', () => applyStudyFrame(studyIndex - 1));
document.getElementById('nav-next').addEventListener('click', () => applyStudyFrame(studyIndex + 1));
document.getElementById('nav-last').addEventListener('click', () => applyStudyFrame(studyFrames.length - 1));

loadSettings();
initAuth();
initPalettes();
updateHistoryButtons();
renderBoard();
