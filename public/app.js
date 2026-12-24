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

const LEVY_DIR = '/sounds/Levy_Rozman/';
const LEVY_IMAGES = {
  normal: `${LEVY_DIR}Normal_Levy.png`,
  evil: `${LEVY_DIR}Evil_Levy.png`
};

const LEVY_CLIP_DATA = {
  intro: {
    src: `${LEVY_DIR}Levy_intro.mp3`,
    text: "I'm just a chill guy who can improve your chess game."
  },
  blunderHamza: {
    src: `${LEVY_DIR}Blunder_Hamza.mp3`,
    text: "If you're Hamza, get out of here and retire!"
  },
  blunderOzel: {
    src: `${LEVY_DIR}Blunder_ozel.mp3`,
    text: "Bizim tayfayı toplamak hataydı ya! DÖVÜCEM SİZİ!"
  },
  normalBlunder: {
    src: `${LEVY_DIR}normalblunder.mp3`,
    text: "Come on, you can do this! Checkmate is coming soon!"
  },
  certifiedBlunder: {
    src: `${LEVY_DIR}certifiedblunder.mp3`,
    text: "That is a certified blunder. Congratulations."
  },
  bossStart: {
    src: `${LEVY_DIR}blunder_Videostartv1.mp3`,
    text: "Hello guys, this is Gotham Chess, and I'm going to kill this player's family if he does one more blunder again."
  },
  bossV2: {
    src: `${LEVY_DIR}blunder_Videov2.mp3`,
    text: "WHY?! I said if he does one more blunder, I'm going to kill his family! Your family was already with me! Killed them with fun!"
  },
  damn: {
    src: `${LEVY_DIR}damn.mp3`,
    text: "Excuse me? Did he just do that?"
  },
  hope: {
    src: `${LEVY_DIR}hope.mp3`,
    text: "Why did you do that? Bro, it's useless, even chess.com is going to add brilliant blunder at this point."
  },
  hopeless: {
    src: `${LEVY_DIR}hopeless.mp3`,
    text: "Make her resign, bro, make her resign!"
  },
  randomOpening: {
    src: `${LEVY_DIR}random.mp3`,
    text: "Okay, solid opening... let's see if you mess it up."
  },
  normalVoice: {
    src: `${LEVY_DIR}normalvoice.mp3`,
    text: "Bro what? That's all you can do?"
  },
  sacrificeRook: {
    src: `${LEVY_DIR}sacrificing_anything.mp3`,
    text: "HE SACRIFICES... THE ROOOOOK!!"
  },
  sacrificeQueen: {
    src: `${LEVY_DIR}sacrificinaqueen.mp3`,
    text: "HE SACRIFICES... THE QUEEEN!"
  },
  bobbyChesser: {
    src: `${LEVY_DIR}bobby_chesser.mp3`,
    text: "Bobby Chesser once said: I hate fishing. Not the Bobby Fischer. Shut up."
  },
  draw: {
    src: `${LEVY_DIR}Draw.mp3`,
    text: "NO! NO! IT'S A DRAW! YOU'RE GETTING THE LASERS! NOBODY SURVIVES THIS!"
  },
  mistake1: {
    src: `${LEVY_DIR}mistakes.mp3`,
    text: "Oh, a little bit of hope chess! Praying they don't see it?"
  },
  mistake2: {
    src: `${LEVY_DIR}mistake2.mp3`,
    text: "Not a complete disaster, but definitely not something a 2000 would play."
  },
  stalemate1: {
    src: `${LEVY_DIR}StaleMate.mp3`,
    text: "YOU STALEMATED!! NO! NO! NO!"
  },
  stalemate2: {
    src: `${LEVY_DIR}StaleMate_v2.mp3`,
    text: "YOU'RE GETTING THE LASERS! NOBODY SURVIVES THAT!"
  }
};


const ECO_OPENINGS = {
  A00: 'Düzensiz Açılış', B00: 'Şah Piyonu Açılışı', B01: 'İskandinav Savunması',
  B06: 'Modern Savunma', B07: 'Pirc Savunması', B10: 'Caro-Kann Savunması',
  B12: 'Caro-Kann İlerleme', B20: 'Sicilya Savunması', B23: 'Kapalı Sicilya',
  B30: 'Sicilya Rossolimo', B50: 'Sicilya Savunması', C00: 'Fransız Savunması',
  C20: 'Şah Piyonu Oyunu', C21: 'Merkez Oyunu', C41: 'Philidor Savunması',
  C42: 'Petrov Savunması', C44: 'İskoç Oyunu', C45: 'İskoç Oyunu',
  C46: 'Üç At Oyunu', C50: 'İtalyan Oyunu', C55: 'İki At Savunması',
  C60: 'İspanyol Açılışı (Ruy Lopez)', D00: 'Vezir Piyonu Oyunu',
  D02: 'Londra Sistemi', D06: 'Vezir Gambiti', D10: 'Slav Savunması',
  D30: 'Vezir Gambiti Reddedildi', E00: 'Hint Savunması', E60: 'Şah Hint Savunması'
};

const PIECE_VALUES = { p: 1.0, n: 3.0, b: 3.2, r: 5.0, q: 9.0, k: 0 };
const INITIAL_COUNTS = { p: 8, n: 2, b: 2, r: 2, q: 1 };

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

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function makeDefaultAvatar(name) {
  const letter = (name || '?').trim()[0]?.toUpperCase() || '?';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="#27272f"/><text x="40" y="51" text-anchor="middle" fill="#facc15" font-family="system-ui,sans-serif" font-size="34" font-weight="800">${escapeHtml(letter)}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// Durum Değişkenleri
let currentUser = null;
let currentAvatar = null;
let authMode = 'login';

let userSettings = { theme: 'navy', sound: true, studyArrow: true };

let appMode = 'offline'; // 'offline' | 'study' | 'vs_levy'
let levySide = 'b'; // Levy'nin rengi ('b' veya 'w')
let isLevyThinking = false;
let isCrashoutRunning = false;

let spawnMenuOpen = false;
let board = cloneGrid(START_FEN_ROWS);
let turn = 'w';
let flipped = false;
let toolMode = 'move';
let selectedPieceCode = null;
let selectedSquare = null;
let dragSource = null;
let isDraggingPiece = false;
let arrows = [];
let rightDragStart = null;
let manualMatedSquares = new Set();
let lastMoveHighlight = null;
let castlingRights = { wK: true, wQ: true, bK: true, bQ: true };

let undoStack = [];
let redoStack = [];
let offlineMoveHistory = [];

// Araştırma (PGN) durum
let studyFrames = [];
let studyIndex = 0;
let studyHeaders = {};
let studyPlayTimer = null;
let isStudyAnalyzing = false;
let isAutoPlaying = false;
let lastPlayedFrameIndex = -1;
let laserTimer = null;
let delayedLaserTimer = null;
let analysisRunId = 0;

// Stockfish Web Worker
let stockfishWorker = null;
let stockfishReady = false;

// DOM Referansları
const modeOverlayEl = document.getElementById('mode-overlay');
const spawnDrawerEl = document.getElementById('spawn-drawer');
const boardEl = document.getElementById('board');
const arrowLayerEl = document.getElementById('arrow-layer');
const laserOverlayEl = document.getElementById('laser-overlay');
const crashoutDimEl = document.getElementById('crashout-dim');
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
const levyCoachBoxEl = document.getElementById('levy-coach-box');
const levyAvatarEl = document.getElementById('levy-avatar');
const levyBubbleEl = document.getElementById('levy-bubble');

/* ---------------- STOCKFISH WORKER ---------------- */
function initStockfish() {
  if (typeof Worker === 'undefined') return;
  try {
    const worker = new Worker('/stockfish.js');
    worker.onmessage = (e) => {
      const line = String(e.data || '');
      if (line === 'uciok' || line === 'readyok') stockfishReady = true;
    };
    worker.onerror = () => {
      stockfishWorker = null;
      stockfishReady = false;
    };
    worker.postMessage('uci');
    worker.postMessage('isready');
    stockfishWorker = worker;
  } catch (_) {
    stockfishWorker = null;
    stockfishReady = false;
  }
}

function waitForStockfishSync(timeoutMs = 400) {
  return new Promise((resolve) => {
    if (!stockfishWorker || !stockfishReady) return resolve(false);
    const timer = setTimeout(() => {
      stockfishWorker.removeEventListener('message', onReady);
      resolve(true);
    }, timeoutMs);
    function onReady(e) {
      if (String(e.data || '').trim() === 'readyok') {
        clearTimeout(timer);
        stockfishWorker.removeEventListener('message', onReady);
        resolve(true);
      }
    }
    stockfishWorker.addEventListener('message', onReady);
    stockfishWorker.postMessage('stop');
    stockfishWorker.postMessage('isready');
  });
}

async function evaluateFenWithStockfish(fen, movetimeMs = 140) {
  if (!stockfishWorker || !stockfishReady) return null;
  await waitForStockfishSync(400);

  return new Promise((resolve) => {
    if (!stockfishWorker || !stockfishReady) return resolve(null);

    let lastScore = null;
    let bestMoveUci = null;
    const isBlackTurn = fen.split(' ')[1] === 'b';

    const finish = () => {
      clearTimeout(timer);
      stockfishWorker.removeEventListener('message', onMsg);
      resolve({ score: lastScore, bestMoveUci });
    };

    const timer = setTimeout(() => {
      stockfishWorker.postMessage('stop');
      finish();
    }, movetimeMs + 500);

    function onMsg(e) {
      const line = String(e.data || '');
      const cpMatch = line.match(/score cp (-?\d+)/);
      const mateMatch = line.match(/score mate (-?\d+)/);
      if (cpMatch) {
        let cp = parseInt(cpMatch[1], 10) / 100;
        if (isBlackTurn) cp = -cp;
        lastScore = cp;
      } else if (mateMatch) {
        let m = parseInt(mateMatch[1], 10);
        if (isBlackTurn) m = -m;
        lastScore = m > 0 ? 99 : -99;
      }
      const bmMatch = line.match(/^bestmove\s+([a-h][1-8][a-h][1-8])/);
      if (bmMatch) {
        bestMoveUci = bmMatch[1];
        finish();
      }
    }

    stockfishWorker.addEventListener('message', onMsg);
    stockfishWorker.postMessage(`position fen ${fen}`);
    stockfishWorker.postMessage(`go movetime ${movetimeMs}`);
  });
}

function uciToMoveObj(uci) {
  if (!uci || uci.length < 4) return null;
  const fc = FILES.indexOf(uci[0]), fr = 8 - Number(uci[1]);
  const tc = FILES.indexOf(uci[2]), tr = 8 - Number(uci[3]);
  if (fc < 0 || tc < 0 || fr < 0 || fr > 7 || tr < 0 || tr > 7) return null;
  return { from: { r: fr, c: fc }, to: { r: tr, c: tc } };
}

function formatCastlingRights(rights) {
  if (!rights) return '-';
  let str = '';
  if (rights.wK) str += 'K';
  if (rights.wQ) str += 'Q';
  if (rights.bK) str += 'k';
  if (rights.bQ) str += 'q';
  return str || '-';
}

function gridToFEN(grid, sideToMove, rights = null) {
  const rows = [];
  for (let r = 0; r < 8; r++) {
    let empty = 0, rowStr = '';
    for (let c = 0; c < 8; c++) {
      const code = grid[r][c];
      if (!code) empty++;
      else {
        if (empty > 0) { rowStr += empty; empty = 0; }
        rowStr += code[0] === 'w' ? code[1].toUpperCase() : code[1].toLowerCase();
      }
    }
    if (empty > 0) rowStr += empty;
    rows.push(rowStr);
  }
  return `${rows.join('/')} ${sideToMove} ${formatCastlingRights(rights)} - 0 1`;
}

/* ---------------- SES MOTORU ---------------- */
const audioCache = {};
const preloadedLevyAudio = {};
let activeLevyAudio = null;
let levyPlaybackToken = 0;
let levyWatchdogTimer = null;
let sharedAudioCtx = null;

function getAudioCtx() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedAudioCtx) sharedAudioCtx = new AudioCtx();
    if (sharedAudioCtx.state === 'suspended') sharedAudioCtx.resume().catch(() => {});
    return sharedAudioCtx;
  } catch (_) {
    return null;
  }
}

function preloadLevySounds() {
  Object.entries(LEVY_CLIP_DATA).forEach(([key, clip]) => {
    const a = new Audio();
    a.src = clip.src;
    a.preload = 'auto';
    a.volume = 0.9;
    preloadedLevyAudio[key] = a;
  });
}

function stopLevyAudio() {
  levyPlaybackToken++;
  if (levyWatchdogTimer) { clearTimeout(levyWatchdogTimer); levyWatchdogTimer = null; }
  if (activeLevyAudio) {
    try {
      activeLevyAudio.onended = null;
      activeLevyAudio.onerror = null;
      activeLevyAudio.pause();
      activeLevyAudio.currentTime = 0;
    } catch (_) {}
    activeLevyAudio = null;
  }
}

function playChessSound(name, volume = 0.85) {
  if (!userSettings.sound) return;
  const src = SOUND_PATHS[name];
  if (!src) return;
  try {
    if (!audioCache[name]) audioCache[name] = new Audio(src);
    const audio = audioCache[name].cloneNode();
    audio.volume = volume;
    audio.play().catch(() => {});
  } catch (_) {}
}

function playLaserZapSound(freqStart = 1150, freqEnd = 130, duration = 0.35) {
  if (!userSettings.sound) return;
  const ctx = getAudioCtx();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freqStart, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freqEnd, ctx.currentTime + duration);
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration + 0.02);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration + 0.02);
  } catch (_) {}
}

function playSynthFallback(type) {
  if (!userSettings.sound) return;
  const ctx = getAudioCtx();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    if (type === 'laser') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(900, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(110, ctx.currentTime + 0.45);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.45);
      osc.start(); osc.stop(ctx.currentTime + 0.45);
    } else {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523, ctx.currentTime);
      osc.frequency.setValueAtTime(659, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
      osc.start(); osc.stop(ctx.currentTime + 0.35);
    }
  } catch (_) {}
}

function playLevyClip(key, fallbackType = 'blunder', onFinished = null) {
  stopLevyAudio();
  const myToken = levyPlaybackToken;
  const clip = LEVY_CLIP_DATA[key];
  if (!clip || !userSettings.sound) {
    if (onFinished) onFinished();
    return;
  }

  let done = false;
  const finishOnce = () => {
    if (done || myToken !== levyPlaybackToken) return;
    done = true;
    if (levyWatchdogTimer) { clearTimeout(levyWatchdogTimer); levyWatchdogTimer = null; }
    if (activeLevyAudio) {
      activeLevyAudio.onended = null;
      activeLevyAudio.onerror = null;
      activeLevyAudio = null;
    }
    if (onFinished) onFinished();
  };

  try {
    const audio = preloadedLevyAudio[key] || new Audio(clip.src);
    audio.currentTime = 0;
    audio.volume = 0.9;
    activeLevyAudio = audio;
    audio.onended = finishOnce;
    audio.onerror = () => {
      if (myToken !== levyPlaybackToken) return;
      playSynthFallback(fallbackType);
      setTimeout(finishOnce, 450);
    };
    levyWatchdogTimer = setTimeout(finishOnce, 25000);
    const p = audio.play();
    if (p && typeof p.catch === 'function') {
      p.catch((err) => {
        if (myToken !== levyPlaybackToken) return;
        if (err && err.name === 'AbortError') return;
        playSynthFallback(fallbackType);
        setTimeout(finishOnce, 450);
      });
    }
  } catch (_) {
    playSynthFallback(fallbackType);
    setTimeout(finishOnce, 450);
  }
}

/* ---------------- LEVY KOÇ, LAZER & CRASHOUT ---------------- */
function setLevyState(isEvil, text = null) {
  if (!levyAvatarEl || !levyCoachBoxEl || !levyBubbleEl) return;
  levyAvatarEl.src = isEvil ? LEVY_IMAGES.evil : LEVY_IMAGES.normal;
  levyCoachBoxEl.classList.toggle('cursed', isEvil);
  if (text !== null) {
    levyBubbleEl.textContent = text;
    levyBubbleEl.classList.toggle('hidden', !text);
  }
}

function clearLaserEffects() {
  if (delayedLaserTimer) { clearTimeout(delayedLaserTimer); delayedLaserTimer = null; }
  if (laserTimer) { clearTimeout(laserTimer); laserTimer = null; }
  if (laserOverlayEl) laserOverlayEl.innerHTML = '';
  crashoutDimEl?.classList.remove('active');
  document.body.classList.remove('shake-screen');
}

window.addEventListener('scroll', () => {
  if (laserOverlayEl?.innerHTML || delayedLaserTimer) clearLaserEffects();
}, { passive: true });

window.addEventListener('resize', () => {
  if (laserOverlayEl?.innerHTML || delayedLaserTimer) clearLaserEffects();
});

function fireLaserAtSquare(r, c, expectedFrameIdx = null) {
  if (expectedFrameIdx !== null && (appMode !== 'study' || studyIndex !== expectedFrameIdx)) return;
  if (laserTimer) { clearTimeout(laserTimer); laserTimer = null; }

  requestAnimationFrame(() => {
    if (expectedFrameIdx !== null && (appMode !== 'study' || studyIndex !== expectedFrameIdx)) return;
    const sqEl = boardEl?.querySelector(`.square[data-r="${r}"][data-c="${c}"]`);
    if (!sqEl || !laserOverlayEl || !levyAvatarEl || levyAvatarEl.offsetParent === null) return;

    const oRect = laserOverlayEl.getBoundingClientRect();
    const aRect = levyAvatarEl.getBoundingClientRect();
    const tRect = sqEl.getBoundingClientRect();
    if (oRect.width <= 0 || oRect.height <= 0 || aRect.width <= 0 || aRect.height <= 0) return;

    const sxCenter = aRect.left - oRect.left + aRect.width * 0.5;
    const sy = aRect.top - oRect.top + aRect.height * 0.40;
    const tx = tRect.left - oRect.left + tRect.width / 2;
    const ty = tRect.top - oRect.top + tRect.height / 2;

    if (sxCenter < 0 || sxCenter > oRect.width || sy < 0 || sy > oRect.height || tx < 0 || tx > oRect.width || ty < 0 || ty > oRect.height) return;

    const eyeOffset = Math.max(5, aRect.width * 0.085);
    laserOverlayEl.setAttribute('viewBox', `0 0 ${oRect.width} ${oRect.height}`);
    laserOverlayEl.setAttribute('preserveAspectRatio', 'none');
    laserOverlayEl.innerHTML = `
      <line x1="${sxCenter - eyeOffset}" y1="${sy}" x2="${tx}" y2="${ty}" stroke="#ef4444" stroke-width="8" stroke-linecap="round"/>
      <line x1="${sxCenter + eyeOffset}" y1="${sy}" x2="${tx}" y2="${ty}" stroke="#ef4444" stroke-width="8" stroke-linecap="round"/>
      <line x1="${sxCenter - eyeOffset}" y1="${sy}" x2="${tx}" y2="${ty}" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="${sxCenter + eyeOffset}" y1="${sy}" x2="${tx}" y2="${ty}" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="${tx}" cy="${ty}" r="14" fill="rgba(239,68,68,0.55)"/>
      <circle cx="${tx}" cy="${ty}" r="6" fill="#ffffff"/>
    `;

    crashoutDimEl?.classList.add('active');
    document.body.classList.add('shake-screen');
    setLevyState(true);
    playLaserZapSound();

    const pieceImg = sqEl.querySelector('.piece');
    if (pieceImg) pieceImg.classList.add('vaporized');

    laserTimer = setTimeout(() => {
      if (laserOverlayEl) laserOverlayEl.innerHTML = '';
      crashoutDimEl?.classList.remove('active');
      document.body.classList.remove('shake-screen');
      laserTimer = null;
    }, 950);
  });
}

function triggerLevyStalemateCrashout(targetSquare) {
  if (isCrashoutRunning) return;
  isCrashoutRunning = true;
  isLevyThinking = false;

  setLevyState(true, LEVY_CLIP_DATA.stalemate2.text);

  const launchLaserToUser = () => {
    const oRect = laserOverlayEl?.getBoundingClientRect();
    const aRect = levyAvatarEl?.getBoundingClientRect();
    if (laserOverlayEl && oRect && aRect && aRect.width > 0) {
      const sx = aRect.left - oRect.left + aRect.width * 0.5;
      const sy = aRect.top - oRect.top + aRect.height * 0.4;
      const tx = oRect.width * 0.5;
      const ty = oRect.height * 0.72;
      laserOverlayEl.setAttribute('viewBox', `0 0 ${oRect.width} ${oRect.height}`);
      laserOverlayEl.innerHTML = `
        <line x1="${sx - 8}" y1="${sy}" x2="${tx}" y2="${ty}" stroke="#ef4444" stroke-width="11" stroke-linecap="round"/>
        <line x1="${sx + 8}" y1="${sy}" x2="${tx}" y2="${ty}" stroke="#ef4444" stroke-width="11" stroke-linecap="round"/>
        <line x1="${sx - 8}" y1="${sy}" x2="${tx}" y2="${ty}" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
        <line x1="${sx + 8}" y1="${sy}" x2="${tx}" y2="${ty}" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
      `;
    }
    if (targetSquare) fireLaserAtSquare(targetSquare.r, targetSquare.c);
    playLaserZapSound(1300, 90, 0.55);
    crashoutDimEl?.classList.add('active');
    document.body.classList.add('shake-screen');
  };

  playLevyClip('stalemate2', 'laser', () => {
    launchLaserToUser();

    setTimeout(() => {
      clearLaserEffects();
      let screenEl = document.getElementById('levy-crashout-screen');
      if (!screenEl) {
        screenEl = document.createElement('div');
        screenEl.id = 'levy-crashout-screen';
        screenEl.innerHTML = `<div id="levy-crashout-text">Adamı delirttin.</div>`;
        document.body.appendChild(screenEl);
      }
      requestAnimationFrame(() => screenEl.classList.add('active'));

      setTimeout(() => {
        screenEl.classList.remove('active');
        setTimeout(() => {
          screenEl.remove();
          isCrashoutRunning = false;
          switchAppMode('offline');
        }, 400);
      }, 2200);
    }, 850);
  });
}

function animateSlideMove(from, to) {
  if (!from || !to) return;
  const fromEl = boardEl.querySelector(`.square[data-r="${from.r}"][data-c="${from.c}"]`);
  const toEl = boardEl.querySelector(`.square[data-r="${to.r}"][data-c="${to.c}"]`);
  const pieceEl = toEl?.querySelector('.piece');
  if (!fromEl || !toEl || !pieceEl) return;

  const r1 = fromEl.getBoundingClientRect();
  const r2 = toEl.getBoundingClientRect();
  const dx = r1.left - r2.left;
  const dy = r1.top - r2.top;

  pieceEl.style.transition = 'none';
  pieceEl.style.transform = `translate(${dx}px, ${dy}px)`;
  pieceEl.style.zIndex = '20';

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      pieceEl.style.transition = 'transform 0.22s cubic-bezier(0.22, 1, 0.36, 1)';
      pieceEl.style.transform = 'translate(0, 0)';
    });
  });
}

/* ---------------- AYARLAR & TEMA ---------------- */
function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (raw) userSettings = { ...userSettings, ...JSON.parse(raw) };
  } catch (_) {}
  applySettingsToUI();
}

function saveSettings() {
  localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(userSettings));
  applySettingsToUI();
}

function applySettingsToUI() {
  document.body.dataset.theme = userSettings.theme;
  document.querySelectorAll('.theme-opt').forEach(btn => btn.classList.toggle('active', btn.dataset.theme === userSettings.theme));
  document.getElementById('setting-sound').checked = Boolean(userSettings.sound);
  document.getElementById('setting-study-arrow').checked = Boolean(userSettings.studyArrow);
  if (appMode === 'study' && studyFrames.length > 0) applyStudyFrame(studyIndex, false);
}

document.querySelectorAll('.theme-opt').forEach(btn => btn.addEventListener('click', () => { userSettings.theme = btn.dataset.theme; saveSettings(); }));
document.getElementById('setting-sound').addEventListener('change', (e) => { userSettings.sound = e.target.checked; saveSettings(); });
document.getElementById('setting-study-arrow').addEventListener('change', (e) => { userSettings.studyArrow = e.target.checked; saveSettings(); });

document.getElementById('open-settings-btn').addEventListener('click', () => {
  document.getElementById('settings-avatar-preview').src = currentAvatar || makeDefaultAvatar(currentUser);
  document.getElementById('settings-feedback').classList.add('hidden');
  document.getElementById('settings-overlay').classList.remove('hidden');
});
document.getElementById('close-settings-btn').addEventListener('click', () => document.getElementById('settings-overlay').classList.add('hidden'));
document.getElementById('settings-overlay').addEventListener('click', (e) => {
  if (e.target.id === 'settings-overlay') document.getElementById('settings-overlay').classList.add('hidden');
});

document.getElementById('avatar-file-input').addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = async () => {
      const canvas = document.createElement('canvas');
      canvas.width = 160; canvas.height = 160;
      const ctx = canvas.getContext('2d');
      const minSide = Math.min(img.width, img.height);
      ctx.drawImage(img, (img.width - minSide) / 2, (img.height - minSide) / 2, minSide, minSide, 0, 0, 160, 160);
      await updateProfileOnServer({ avatar: canvas.toDataURL('image/jpeg', 0.85) });
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
  e.target.value = '';
});

document.getElementById('avatar-remove-btn').addEventListener('click', async () => updateProfileOnServer({ avatar: null }));
document.getElementById('save-pass-btn').addEventListener('click', async () => {
  const inp = document.getElementById('settings-new-pass');
  if (!inp.value.trim()) return;
  if (await updateProfileOnServer({ newPassword: inp.value.trim() })) inp.value = '';
});

async function updateProfileOnServer(updates) {
  if (!currentUser) return false;
  const fb = document.getElementById('settings-feedback');
  try {
    const res = await fetch('/api/profile', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: currentUser, ...updates })
    });
    const data = await res.json();
    if (!data.ok) { fb.textContent = data.error || 'Kaydedilemedi.'; fb.className = 'settings-feedback err'; return false; }
    currentAvatar = data.avatar || null;
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ username: currentUser, avatar: currentAvatar }));
    refreshAvatarDisplays();
    fb.textContent = 'Ayarlar kaydedildi!'; fb.className = 'settings-feedback ok'; return true;
  } catch { fb.textContent = 'Sunucu hatası.'; fb.className = 'settings-feedback err'; return false; }
}

function refreshAvatarDisplays() {
  const src = currentAvatar || makeDefaultAvatar(currentUser);
  document.getElementById('top-user-avatar').src = src;
  document.getElementById('settings-avatar-preview').src = src;
}

/* ---------------- GİRİŞ / KAYIT / ÇIKIŞ ---------------- */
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
      if (parsed && parsed.username) { applyLoggedInUser(parsed.username, parsed.avatar || null); return; }
    }
  } catch (_) {}
  authOverlayEl.classList.remove('hidden');
  userTopBarEl.classList.add('hidden');
}

function applyLoggedInUser(username, avatar = null) {
  currentUser = username; currentAvatar = avatar;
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
  if (!username || !password) { authErrorEl.textContent = 'İsim ve şifre girmelisin.'; authErrorEl.classList.remove('hidden'); return; }
  try {
    const res = await fetch('/api/auth', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password, mode: authMode })
    });
    const data = await res.json();
    if (!data.ok) { authErrorEl.textContent = data.error || 'İşlem başarısız.'; authErrorEl.classList.remove('hidden'); return; }
    authErrorEl.classList.add('hidden'); document.getElementById('auth-password').value = '';
    applyLoggedInUser(data.username, data.avatar || null);
  } catch { authErrorEl.textContent = 'Sunucuya bağlanılamadı.'; authErrorEl.classList.remove('hidden'); }
}

document.getElementById('auth-submit-btn').addEventListener('click', submitAuth);
document.getElementById('auth-password').addEventListener('keydown', (e) => { if (e.key === 'Enter') submitAuth(); });
document.getElementById('auth-username').addEventListener('keydown', (e) => { if (e.key === 'Enter') submitAuth(); });

document.getElementById('logout-btn').addEventListener('click', () => logoutConfirmOverlayEl.classList.remove('hidden'));
document.getElementById('logout-no-btn').addEventListener('click', () => logoutConfirmOverlayEl.classList.add('hidden'));
document.getElementById('logout-yes-btn').addEventListener('click', () => {
  logoutConfirmOverlayEl.classList.add('hidden');
  localStorage.removeItem(AUTH_STORAGE_KEY);
  currentUser = null; currentAvatar = null;
  switchAppMode('offline');
  userTopBarEl.classList.add('hidden'); authOverlayEl.classList.remove('hidden');
});

/* ---------------- YARDIMCI FONKSİYONLAR ---------------- */
function cloneGrid(grid) { return grid.map(row => [...row]); }
function sqKey(r, c) { return `${r},${c}`; }
function isKing(code) { return Boolean(code && code[1] === 'k'); }
function toDisplayCoords(r, c) { return flipped ? { dr: 7 - r, dc: 7 - c } : { dr: r, dc: c }; }
function fromDisplayCoords(dr, dc) { return flipped ? { r: 7 - dr, c: 7 - dc } : { r: dr, c: dc }; }

function resetCastlingRights() {
  castlingRights = {
    wK: board[7]?.[4] === 'wk' && board[7]?.[7] === 'wr',
    wQ: board[7]?.[4] === 'wk' && board[7]?.[0] === 'wr',
    bK: board[0]?.[4] === 'bk' && board[0]?.[7] === 'br',
    bQ: board[0]?.[4] === 'bk' && board[0]?.[0] === 'br'
  };
}

function updateCastlingRightsOnObj(rights, from, to, movingPiece) {
  if (movingPiece === 'wk') { rights.wK = false; rights.wQ = false; }
  else if (movingPiece === 'bk') { rights.bK = false; rights.bQ = false; }
  if (from.r === 7 && from.c === 7) rights.wK = false;
  if (from.r === 7 && from.c === 0) rights.wQ = false;
  if (from.r === 0 && from.c === 7) rights.bK = false;
  if (from.r === 0 && from.c === 0) rights.bQ = false;
  if (to.r === 7 && to.c === 7) rights.wK = false;
  if (to.r === 7 && to.c === 0) rights.wQ = false;
  if (to.r === 0 && to.c === 7) rights.bK = false;
  if (to.r === 0 && to.c === 0) rights.bQ = false;
}

function updateCastlingRightsOnMove(from, to, movingPiece) {
  updateCastlingRightsOnObj(castlingRights, from, to, movingPiece);
}

function setSpawnMenuOpen(open) {
  if (appMode === 'study') open = false;
  spawnMenuOpen = open;
  spawnDrawerEl.classList.toggle('open', spawnMenuOpen);
  if (!spawnMenuOpen) setToolMode('move');
}

function setStudyControlsLocked(locked) {
  isStudyAnalyzing = locked;
  ['nav-first', 'nav-prev', 'nav-next', 'nav-last', 'nav-play'].forEach(id => {
    const btn = document.getElementById(id);
    if (btn) btn.disabled = locked;
  });
  document.getElementById('pgn-move-list')?.classList.toggle('locked', locked);
}

function stopStudyAutoPlay() {
  isAutoPlaying = false;
  if (studyPlayTimer) { clearTimeout(studyPlayTimer); studyPlayTimer = null; }
  const playBtn = document.getElementById('nav-play');
  if (playBtn) playBtn.textContent = '▶';
}

function scheduleNextStudyMove(delayMs) {
  if (!isAutoPlaying || appMode !== 'study') return;
  if (studyPlayTimer) clearTimeout(studyPlayTimer);
  studyPlayTimer = setTimeout(() => {
    if (!isAutoPlaying || appMode !== 'study') return;
    if (studyIndex >= studyFrames.length - 1) { stopStudyAutoPlay(); return; }
    applyStudyFrame(studyIndex + 1, true);
  }, delayMs);
}

function toggleModeMenu(forceState) {
  const isOpen = modeOverlayEl.classList.contains('open');
  const next = typeof forceState === 'boolean' ? forceState : !isOpen;
  modeOverlayEl.classList.toggle('open', next);
  modeOverlayEl.setAttribute('aria-hidden', String(!next));
}

function switchAppMode(newAppMode) {
  appMode = newAppMode;
  isLevyThinking = false;
  stopStudyAutoPlay();
  stopLevyAudio();
  clearLaserEffects();
  lastPlayedFrameIndex = -1;

  document.body.classList.toggle('mode-vs-levy', appMode === 'vs_levy');
  syncModeCardsUI();
  document.getElementById('panel-offline').classList.toggle('hidden', appMode === 'study');
  document.getElementById('panel-study').classList.toggle('hidden', appMode !== 'study');

  if (appMode === 'study') setSpawnMenuOpen(false);
  document.getElementById('sidebar-title').textContent =
    appMode === 'study' ? 'PGN Araştırma' : (appMode === 'vs_levy' ? "Levy'ye Karşı" : 'Tahta Düzeni');

  selectedSquare = null; dragSource = null; isDraggingPiece = false; hideFloatingPiece();
  document.getElementById('promo-overlay')?.classList.add('hidden');

  if (appMode === 'study') {
    setLevyState(false, LEVY_CLIP_DATA.intro.text);
    playLevyClip('intro', 'brilliant');
    if (studyFrames.length > 0) applyStudyFrame(studyIndex, false);
    else { lastMoveHighlight = null; arrows = []; renderBoard(); }
  } else if (appMode === 'vs_levy') {
    levySide = 'b';
    flipped = false;
    setLevyState(false, "Let's play. Try not to blunder!");
    playLevyClip('intro', 'brilliant');
    renderBoard();
    if (turn === levySide) scheduleLevyMove();
  } else {
    setLevyState(false, '');
    lastMoveHighlight = null; arrows = []; renderBoard();
  }
  toggleModeMenu(false);
}

function resolveCardMode(card) {
  if (!card) return null;
  const raw =
    card.dataset.mode ||
    card.dataset.selectMode ||
    card.id?.replace(/^mode-/, '') ||
    '';
  const normalized = raw.trim().toLowerCase().replace(/[\s-]+/g, '_');
  if (['offline', 'sandbox', 'tahta'].includes(normalized)) return 'offline';
  if (['study', 'pgn', 'analysis', 'arastirma', 'araştırma'].includes(normalized)) return 'study';
  if (['vs_levy', 'levy', 'bot', 'stockfish'].includes(normalized)) return 'vs_levy';

  const label = (card.textContent || '').toLowerCase();
  if (label.includes('levy')) return 'vs_levy';
  if (label.includes('pgn') || label.includes('araştır')) return 'study';
  if (label.includes('çevrimdışı') || label.includes('offline') || label.includes('düzen')) return 'offline';
  return null;
}

function syncModeCardsUI() {
  document.querySelectorAll('.mode-card, [data-mode], #mode-offline-btn, #mode-study-btn, #mode-vs-levy-btn').forEach(el => {
    const m = resolveCardMode(el);
    if (m) el.classList.toggle('active', m === appMode);
  });
}

function bindModeSelectors() {
  const candidates = document.querySelectorAll(
    '.mode-card, [data-mode], #mode-offline-btn, #mode-study-btn, #mode-vs-levy-btn'
  );
  candidates.forEach(el => {
    if (el.dataset.modeBound === '1') return;
    const targetMode = resolveCardMode(el);
    if (!targetMode) return;
    el.dataset.modeBound = '1';
    el.addEventListener('click', () => switchAppMode(targetMode));
  });
}

document.getElementById('open-mode-menu').addEventListener('click', () => toggleModeMenu(true));
document.getElementById('close-mode-modal').addEventListener('click', () => toggleModeMenu(false));
modeOverlayEl.addEventListener('click', (e) => { if (e.target === modeOverlayEl) toggleModeMenu(false); });

/* ---------------- KOORDİNAT, YENİLEN TAŞLAR & GEÇMİŞ ---------------- */
function renderOuterCoords() {
  const fileOrder = flipped ? [...FILES].reverse() : FILES;
  const rankOrder = flipped ? ['1','2','3','4','5','6','7','8'] : ['8','7','6','5','4','3','2','1'];
  coordsTopEl.innerHTML = fileOrder.map(f => `<span>${f}</span>`).join('');
  coordsBottomEl.innerHTML = fileOrder.map(f => `<span>${f}</span>`).join('');
  coordsLeftEl.innerHTML = rankOrder.map(r => `<span>${r}</span>`).join('');
  coordsRightEl.innerHTML = rankOrder.map(r => `<span>${r}</span>`).join('');
}

function updateCapturedPieces() {
  const counts = { w: { p:0,n:0,b:0,r:0,q:0 }, b: { p:0,n:0,b:0,r:0,q:0 } };
  let wMat = 0, bMat = 0;
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const code = board[r][c];
    if (!code || code[1] === 'k') continue;
    counts[code[0]][code[1]]++;
    if (code[0] === 'w') wMat += PIECE_VALUES[code[1]]; else bMat += PIECE_VALUES[code[1]];
  }
  const buildStrip = (missingColor) => {
    let html = '';
    ['q','r','b','n','p'].forEach(t => {
      const missing = Math.max(0, INITIAL_COUNTS[t] - counts[missingColor][t]);
      for (let i = 0; i < missing; i++) html += `<img src="${PIECE_IMAGES[missingColor + t]}" alt="${t}">`;
    });
    return html;
  };
  const diff = Math.round(wMat - bMat);
  const topColor = flipped ? 'w' : 'b', bottomColor = flipped ? 'b' : 'w';
  let topHtml = buildStrip(bottomColor), bottomHtml = buildStrip(topColor);
  if (topColor === 'w' && diff > 0) topHtml += `<span class="material-adv">+${diff}</span>`;
  if (topColor === 'b' && diff < 0) topHtml += `<span class="material-adv">+${Math.abs(diff)}</span>`;
  if (bottomColor === 'w' && diff > 0) bottomHtml += `<span class="material-adv">+${diff}</span>`;
  if (bottomColor === 'b' && diff < 0) bottomHtml += `<span class="material-adv">+${Math.abs(diff)}</span>`;
  document.getElementById('captured-top').innerHTML = topHtml;
  document.getElementById('captured-bottom').innerHTML = bottomHtml;
}

function snapshotState() {
  return {
    board: cloneGrid(board), turn, castlingRights: { ...castlingRights },
    manualMatedSquares: [...manualMatedSquares], offlineMoveHistory: [...offlineMoveHistory]
  };
}
function restoreState(snap) {
  board = cloneGrid(snap.board); turn = snap.turn;
  castlingRights = snap.castlingRights ? { ...snap.castlingRights } : { wK: false, wQ: false, bK: false, bQ: false };
  manualMatedSquares = new Set(snap.manualMatedSquares);
  offlineMoveHistory = snap.offlineMoveHistory ? [...snap.offlineMoveHistory] : [];
  selectedSquare = null; updateHistoryButtons(); renderBoard();
}
function pushUndoState() { undoStack.push(snapshotState()); if (undoStack.length > 80) undoStack.shift(); redoStack = []; updateHistoryButtons(); }
function undo() { if (appMode === 'study' || undoStack.length === 0) return; redoStack.push(snapshotState()); restoreState(undoStack.pop()); }
function redo() { if (appMode === 'study' || redoStack.length === 0) return; undoStack.push(snapshotState()); restoreState(redoStack.pop()); }
function updateHistoryButtons() { undoBtn.disabled = undoStack.length === 0; redoBtn.disabled = redoStack.length === 0; }

/* ---------------- SATRANÇ KURALLARI ---------------- */
function findKing(grid, color) {
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (grid[r][c] === `${color}k`) return { r, c };
  return null;
}

function isSquareAttacked(grid, targetR, targetC, byColor) {
  const pawnDir = byColor === 'w' ? -1 : 1, pawnFromR = targetR - pawnDir;
  if (pawnFromR >= 0 && pawnFromR < 8) {
    if (targetC - 1 >= 0 && grid[pawnFromR][targetC - 1] === `${byColor}p`) return true;
    if (targetC + 1 < 8 && grid[pawnFromR][targetC + 1] === `${byColor}p`) return true;
  }
  for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) {
    const nr = targetR + dr, nc = targetC + dc;
    if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && grid[nr][nc] === `${byColor}n`) return true;
  }
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
    if (dr === 0 && dc === 0) continue;
    const nr = targetR + dr, nc = targetC + dc;
    if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && grid[nr][nc] === `${byColor}k`) return true;
  }
  for (const [dr, dc] of [[-1,-1],[-1,1],[1,-1],[1,1]]) {
    let nr = targetR + dr, nc = targetC + dc;
    while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
      const p = grid[nr][nc];
      if (p) { if (p[0] === byColor && (p[1] === 'b' || p[1] === 'q')) return true; break; }
      nr += dr; nc += dc;
    }
  }
  for (const [dr, dc] of [[-1,0],[1,0],[0,-1],[0,1]]) {
    let nr = targetR + dr, nc = targetC + dc;
    while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
      const p = grid[nr][nc];
      if (p) { if (p[0] === byColor && (p[1] === 'r' || p[1] === 'q')) return true; break; }
      nr += dr; nc += dc;
    }
  }
  return false;
}

function isColorInCheck(grid, color) { const kp = findKing(grid, color); return kp ? isSquareAttacked(grid, kp.r, kp.c, color === 'w' ? 'b' : 'w') : false; }

function getPseudoLegalMovesForSquare(grid, r, c) {
  const piece = grid[r][c]; if (!piece) return [];
  const color = piece[0], type = piece[1], moves = [];
  const canLand = (tr, tc) => {
    if (tr < 0 || tr >= 8 || tc < 0 || tc >= 8) return false;
    const dest = grid[tr][tc];
    return !isKing(dest) && (!dest || dest[0] !== color);
  };
  if (type === 'p') {
    const dir = color === 'w' ? -1 : 1, startRow = color === 'w' ? 6 : 1;
    if (r + dir >= 0 && r + dir < 8 && !grid[r + dir][c]) {
      moves.push({ r: r + dir, c });
      if (r === startRow && !grid[r + dir * 2][c]) moves.push({ r: r + dir * 2, c });
    }
    for (const dc of [-1, 1]) {
      const tr = r + dir, tc = c + dc;
      if (tr >= 0 && tr < 8 && tc >= 0 && tc < 8) {
        const dest = grid[tr][tc];
        if (dest && dest[0] !== color && !isKing(dest)) moves.push({ r: tr, c: tc });
      }
    }
  } else if (type === 'n') {
    [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]].forEach(([dr, dc]) => {
      if (canLand(r + dr, c + dc)) moves.push({ r: r + dr, c: c + dc });
    });
  } else if (type === 'k') {
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      if ((dr !== 0 || dc !== 0) && canLand(r + dr, c + dc)) moves.push({ r: r + dr, c: c + dc });
    }
  } else {
    const dirs = [];
    if (type === 'b' || type === 'q') dirs.push([-1,-1],[-1,1],[1,-1],[1,1]);
    if (type === 'r' || type === 'q') dirs.push([-1,0],[1,0],[0,-1],[0,1]);
    for (const [dr, dc] of dirs) {
      let nr = r + dr, nc = c + dc;
      while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
        const dest = grid[nr][nc];
        if (!dest) moves.push({ r: nr, c: nc });
        else { if (dest[0] !== color && !isKing(dest)) moves.push({ r: nr, c: nc }); break; }
        nr += dr; nc += dc;
      }
    }
  }
  return moves;
}

function getLegalMovesForSquare(grid, r, c) {
  const piece = grid[r][c]; if (!piece) return [];
  const color = piece[0], enemy = color === 'w' ? 'b' : 'w';
  return getPseudoLegalMovesForSquare(grid, r, c).filter(m => {
    const copy = cloneGrid(grid);
    copy[m.r][m.c] = piece; copy[r][c] = null;
    const kp = findKing(copy, color);
    return kp && !isSquareAttacked(copy, kp.r, kp.c, enemy);
  });
}

function getAllLegalMoves(grid, color) {
  const all = [];
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    if (grid[r][c] && grid[r][c][0] === color) {
      getLegalMovesForSquare(grid, r, c).forEach(to => all.push({ from: { r, c }, to }));
    }
  }
  return all;
}

function isColorInCheckmate(grid, color) { return isColorInCheck(grid, color) && getAllLegalMoves(grid, color).length === 0; }
function isColorInStalemate(grid, color) { return !isColorInCheck(grid, color) && getAllLegalMoves(grid, color).length === 0; }

function hasMateInOne(grid, color) {
  const enemy = color === 'w' ? 'b' : 'w';
  for (const m of getAllLegalMoves(grid, color)) {
    const copy = cloneGrid(grid);
    copy[m.to.r][m.to.c] = copy[m.from.r][m.from.c]; copy[m.from.r][m.from.c] = null;
    if (isColorInCheckmate(copy, enemy)) return true;
  }
  return false;
}

function getMatedSquareSet() {
  const mated = new Set();
  if (appMode !== 'study') {
    for (const key of manualMatedSquares) {
      const [r, c] = key.split(',').map(Number);
      if (isKing(board[r]?.[c])) mated.add(key); else manualMatedSquares.delete(key);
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

/* ---------------- EVAL, PGN ANALİZ & SABİT SES ATAMASI ---------------- */
function staticMaterialEval(grid) {
  let score = 0;
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const code = grid[r][c]; if (!code) continue;
    let val = PIECE_VALUES[code[1]] || 0;
    const centerDist = Math.abs(3.5 - r) + Math.abs(3.5 - c);
    val += Math.max(0, (4 - centerDist) * 0.06);
    score += code[0] === 'w' ? val : -val;
  }
  return score;
}

function classifyMove(color, san, prevEval, nextEval, isMate, isStalemate, isForced, isSacrifice, missedMateOne, movedType) {
  const safePrev = Number.isFinite(prevEval) ? prevEval : 0;
  const safeNext = Number.isFinite(nextEval) ? nextEval : 0;
  const delta = color === 'w' ? safeNext - safePrev : safePrev - safeNext;
  const advantageBefore = color === 'w' ? safePrev : -safePrev;

  if (isMate) return { tag: '#', label: 'Mat!', cls: 'badge-brilliant', reason: 'Şah mat! GG.' };
  if (isStalemate) return { tag: '???', label: 'PAT (Stalemate)!', cls: 'badge-stalemate', reason: 'YOU STALEMATED! NOBODY SURVIVES THAT!' };
  if (isForced) return { tag: '□', label: 'Zorunlu Hamle', cls: 'badge-forced', reason: 'Tek yasal hamle buydu.' };
  if (isSacrifice && advantageBefore < 7.5 && delta >= -1.0) {
    const isQueen = movedType === 'q' || (san || '').startsWith('Q');
    return { tag: '!!', label: 'Parlak Hamle', cls: 'badge-brilliant', reason: isQueen ? 'HE SACRIFICES... THE QUEEEN!' : 'HE SACRIFICES... THE ROOOOOK!!' };
  }
  if (san.includes('!!')) {
    const isQueen = movedType === 'q' || (san || '').startsWith('Q');
    return { tag: '!!', label: 'Parlak Hamle', cls: 'badge-brilliant', reason: isQueen ? 'HE SACRIFICES... THE QUEEEN!' : 'HE SACRIFICES... THE ROOOOOK!!' };
  }
  if (advantageBefore <= -10 && !isStalemate) return null;
  if (missedMateOne) return { tag: '??', label: 'Mat Kaçtı!', cls: 'badge-blunder', reason: '1 hamlede mat vardı ama başka hamle yaptın!' };
  if (san.includes('??') || delta <= -2.6) return { tag: '??', label: 'Büyük Hata (Blunder)', cls: 'badge-blunder', reason: 'Ciddi materyal veya pozisyon kaybı!' };
  if (san.includes('?') || (delta > -2.6 && delta <= -1.4)) return { tag: '?', label: 'Hata (Mistake)', cls: 'badge-mistake', reason: 'Rakibe net avantaj veren hata.' };
  if (san.includes('?!') || (delta > -1.4 && delta <= -0.75)) return { tag: '?!', label: 'Şüpheli Hamle', cls: 'badge-inacc', reason: 'A little bit of hope chess!' };
  if (san.includes('!') || delta >= 1.1) return { tag: '!', label: 'İyi Hamle', cls: 'badge-good', reason: 'Güçlü ve doğru hamle.' };
  return null;
}

function assignLevyClipsToFrames() {
  let openingPlayed = false;
  let bobbyPlayed = false;
  let hamzaFirstBlunderUsed = false;
  let bossArcStage = 0;
  const poolHistory = {};

  const pickLocalNoRepeat = (keys) => {
    const id = keys.join('|');
    if (keys.length <= 1) return keys[0];
    const candidates = keys.filter(k => k !== poolHistory[id]);
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    poolHistory[id] = chosen;
    return chosen;
  };

  for (let i = 1; i < studyFrames.length; i++) {
    const f = studyFrames[i];
    const prevF = studyFrames[i - 1];
    const prevEval = Number.isFinite(prevF?.evalScore) ? prevF.evalScore : 0;
    const curEval = Number.isFinite(f.evalScore) ? f.evalScore : 0;
    const evalDrop = f.color === 'w' ? prevEval - curEval : curEval - prevEval;
    const playerEval = f.color === 'w' ? curEval : -curEval;
    const playerName = f.color === 'w' ? (studyHeaders.White || '') : (studyHeaders.Black || '');
    const pLower = playerName.toLowerCase();
    const isHamza = pLower.includes('fearlessgofret');
    const isPapales = pLower.includes('papales90');

    f.assignedClipKey = null;
    f.assignedIsEvil = false;
    f.laserMode = 'none';

    if (!f.badge) {
      if (!openingPlayed && i >= 2 && i <= 5) { openingPlayed = true; f.assignedClipKey = 'randomOpening'; }
      else if (!bobbyPlayed && i >= 6 && Math.random() < 0.08) { bobbyPlayed = true; f.assignedClipKey = 'bobbyChesser'; }
      else if (i > 5 && Math.random() < 0.05) { f.assignedClipKey = 'normalVoice'; }
      continue;
    }

    const tag = f.badge.tag;
    const isExtremeBlunder = Boolean(f.isStalemate || f.missedMateOne || evalDrop >= 5.0);

    if (tag === '???' || f.isStalemate) {
      f.assignedClipKey = pickLocalNoRepeat(['stalemate1', 'stalemate2']);
      f.assignedIsEvil = true;
      f.laserMode = 'after';
    } else if (tag === '??') {
      f.assignedIsEvil = true;
      if (f.missedMateOne) {
        f.assignedClipKey = pickLocalNoRepeat(['stalemate2', 'normalBlunder', 'certifiedBlunder']);
        f.laserMode = 'delayed';
      } else if (isHamza && !hamzaFirstBlunderUsed) {
        hamzaFirstBlunderUsed = true;
        f.assignedClipKey = 'blunderHamza';
        if (isExtremeBlunder) f.laserMode = 'delayed';
      } else if ((isHamza || isPapales) && Math.random() < 0.10) {
        f.assignedClipKey = 'blunderOzel';
        if (isExtremeBlunder) f.laserMode = 'delayed';
      } else if (bossArcStage === 0) {
        bossArcStage = 1;
        f.assignedClipKey = 'bossStart';
        if (isExtremeBlunder) f.laserMode = 'delayed';
      } else if (bossArcStage === 1) {
        bossArcStage = 2;
        f.assignedClipKey = 'bossV2';
        if (isExtremeBlunder) f.laserMode = 'delayed';
      } else {
        const pool = ['normalBlunder', 'certifiedBlunder'];
        if (isHamza) pool.push('blunderHamza');
        f.assignedClipKey = pickLocalNoRepeat(pool);
        if (isExtremeBlunder) f.laserMode = 'delayed';
      }
    } else if (tag === '!!') {
      const isQueenSac = f.movedType === 'q' || (f.san || '').startsWith('Q');
      f.assignedClipKey = isQueenSac ? 'sacrificeQueen' : 'sacrificeRook';
      f.badge = { ...f.badge, reason: isQueenSac ? 'HE SACRIFICES... THE QUEEEN!' : 'HE SACRIFICES... THE ROOOOOK!!' };
    } else if (tag === '!') {
      if (playerEval >= 6.0 || playerEval >= 90) f.assignedClipKey = 'hopeless';
      else if (playerEval >= 1.5) f.assignedClipKey = 'hope';
      else f.assignedClipKey = 'normalVoice';
    } else if (tag === '?!' || tag === '?') {
      f.assignedClipKey = pickLocalNoRepeat(['mistake1', 'mistake2', 'damn']);
    }
  }

  const lastF = studyFrames[studyFrames.length - 1];
  if (lastF && studyHeaders.Result === '1/2-1/2' && !lastF.isStalemate && !lastF.isMate && !lastF.assignedClipKey) {
    lastF.assignedClipKey = 'draw';
  }
}

function parseSANMove(grid, color, rawSan) {
  const clean = rawSan.replace(/[+#!?]+$/g, '');
  const backRank = color === 'w' ? 7 : 0;
  if (clean === 'O-O' || clean === '0-0') {
    const next = cloneGrid(grid);
    next[backRank][6] = `${color}k`; next[backRank][4] = null; next[backRank][5] = `${color}r`; next[backRank][7] = null;
    return { nextGrid: next, from: { r: backRank, c: 4 }, to: { r: backRank, c: 6 }, movedType: 'k', captured: null, isCastle: true };
  }
  if (clean === 'O-O-O' || clean === '0-0-0') {
    const next = cloneGrid(grid);
    next[backRank][2] = `${color}k`; next[backRank][4] = null; next[backRank][3] = `${color}r`; next[backRank][0] = null;
    return { nextGrid: next, from: { r: backRank, c: 4 }, to: { r: backRank, c: 2 }, movedType: 'k', captured: null, isCastle: true };
  }
  let promoType = null, body = clean;
  const promoMatch = body.match(/=([QRBN])/i);
  if (promoMatch) { promoType = promoMatch[1].toLowerCase(); body = body.replace(/=[QRBN]/i, ''); }
  const destMatch = body.match(/([a-h])([1-8])$/);
  if (!destMatch) return null;
  const toC = FILES.indexOf(destMatch[1]), toR = 8 - Number(destMatch[2]);
  const prefix = body.slice(0, -2).replace('x', '');
  let pieceType = 'p', disambig = prefix;
  if (prefix && 'KQRBN'.includes(prefix[0])) { pieceType = prefix[0].toLowerCase(); disambig = prefix.slice(1); }
  let fromFile = null, fromRank = null;
  for (const ch of disambig) {
    if (ch >= 'a' && ch <= 'h') fromFile = FILES.indexOf(ch);
    if (ch >= '1' && ch <= '8') fromRank = 8 - Number(ch);
  }
  const candidates = [];
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    if (grid[r][c] !== `${color}${pieceType}`) continue;
    if (fromFile !== null && c !== fromFile) continue;
    if (fromRank !== null && r !== fromRank) continue;
    if (pieceType === 'p') {
      const dir = color === 'w' ? -1 : 1, startRow = color === 'w' ? 6 : 1;
      if (c === toC && !grid[toR][toC]) {
        if (r + dir === toR) candidates.push({ r, c });
        else if (r === startRow && r + dir * 2 === toR && !grid[r + dir][c]) candidates.push({ r, c });
      } else if (Math.abs(c - toC) === 1 && r + dir === toR) {
        if (grid[toR][toC] && grid[toR][toC][0] !== color) candidates.push({ r, c });
        else if (!grid[toR][toC] && grid[r][toC] === `${color === 'w' ? 'b' : 'w'}p`) candidates.push({ r, c, ep: true });
      }
    } else if (getPseudoLegalMovesForSquare(grid, r, c).some(m => m.r === toR && m.c === toC)) {
      candidates.push({ r, c });
    }
  }
  let chosen = candidates[0];
  if (candidates.length > 1) {
    const enemy = color === 'w' ? 'b' : 'w';
    chosen = candidates.find(cand => {
      const test = cloneGrid(grid);
      test[toR][toC] = test[cand.r][cand.c]; test[cand.r][cand.c] = null;
      const kp = findKing(test, color);
      return kp && !isSquareAttacked(test, kp.r, kp.c, enemy);
    }) || candidates[0];
  }
  if (!chosen) return null;
  const next = cloneGrid(grid);
  const captured = chosen.ep ? next[chosen.r][toC] : next[toR][toC];
  if (chosen.ep) next[chosen.r][toC] = null;
  next[toR][toC] = `${color}${promoType || pieceType}`;
  next[chosen.r][chosen.c] = null;
  return { nextGrid: next, from: { r: chosen.r, c: chosen.c }, to: { r: toR, c: toC }, movedType: pieceType, captured, isCastle: false };
}

function stripNestedParens(str) {
  let result = '', depth = 0;
  for (const ch of str) { if (ch === '(') depth++; else if (ch === ')') depth = Math.max(0, depth - 1); else if (depth === 0) result += ch; }
  return result;
}

async function parseAndLoadPGN(pgnText) {
  const headers = {};
  const headerRegex = /\[(\w+)\s+"([^"]*)"\]/g;
  let hm;
  while ((hm = headerRegex.exec(pgnText)) !== null) headers[hm[1]] = hm[2];

  let moveSection = pgnText.replace(/\[[^\]]*\]/g, ' ').replace(/\{[^}]*\}/g, ' ').replace(/;[^\n]*/g, ' ').replace(/\$\d+/g, ' ');
  moveSection = stripNestedParens(moveSection).replace(/\b\d+\.(\.\.)?/g, ' ');
  const tokens = moveSection.split(/\s+/).map(t => t.trim()).filter(t => t && !['1-0','0-1','1/2-1/2','*','½-½'].includes(t));

  let curGrid = cloneGrid(START_FEN_ROWS);
  let curTurn = 'w';
  const pgnCastling = { wK: true, wQ: true, bK: true, bQ: true };

  const frames = [{
    board: cloneGrid(curGrid), turn: 'w', fen: gridToFEN(curGrid, 'w', pgnCastling),
    san: 'Başlangıç', from: null, to: null, movedType: null, captured: null, isCastle: false, isCheck: false,
    badge: null, evalScore: 0, bestMove: null, assignedClipKey: null, assignedIsEvil: false, laserMode: 'none'
  }];

  for (const token of tokens) {
    const legalCount = getAllLegalMoves(curGrid, curTurn).length;
    const hadMateOne = hasMateInOne(curGrid, curTurn);
    const prevEval = staticMaterialEval(curGrid);
    const parsed = parseSANMove(curGrid, curTurn, token);
    if (!parsed) continue;

    const movingPiece = curGrid[parsed.from.r]?.[parsed.from.c];
    if (movingPiece) updateCastlingRightsOnObj(pgnCastling, parsed.from, parsed.to, movingPiece);

    const enemy = curTurn === 'w' ? 'b' : 'w';
    const nextEval = staticMaterialEval(parsed.nextGrid);
    const isCheck = isColorInCheck(parsed.nextGrid, enemy);
    const isMate = isColorInCheckmate(parsed.nextGrid, enemy);
    const isStalemate = isColorInStalemate(parsed.nextGrid, enemy);
    const isForced = legalCount === 1 && !isMate && !isStalemate;
    const missedMateOne = hadMateOne && !isMate;
    const movedVal = PIECE_VALUES[parsed.movedType] || 0;
    const capturedVal = parsed.captured ? (PIECE_VALUES[parsed.captured[1]] || 0) : 0;
    const isSacrifice = movedVal >= 5 && movedVal > capturedVal && isSquareAttacked(parsed.nextGrid, parsed.to.r, parsed.to.c, enemy);
    const badge = classifyMove(curTurn, token, prevEval, nextEval, isMate, isStalemate, isForced, isSacrifice, missedMateOne, parsed.movedType);

    frames.push({
      board: parsed.nextGrid, turn: enemy, fen: gridToFEN(parsed.nextGrid, enemy, pgnCastling),
      san: token, color: curTurn, from: parsed.from, to: parsed.to, movedType: parsed.movedType,
      captured: parsed.captured, isCastle: parsed.isCastle, isCheck, badge, evalScore: nextEval,
      isStalemate, missedMateOne, isSacrifice, isForced, isMate, bestMove: null,
      assignedClipKey: null, assignedIsEvil: false, laserMode: 'none'
    });

    curGrid = parsed.nextGrid;
    curTurn = enemy;
  }

  if (frames.length <= 1) return false;

  const myRunId = ++analysisRunId;
  stopStudyAutoPlay(); stopLevyAudio(); clearLaserEffects();
  studyFrames = frames; studyHeaders = headers; studyIndex = 0; lastPlayedFrameIndex = -1;

  const commentEl = document.getElementById('move-comment-box');
  if (stockfishWorker && stockfishReady) {
    setStudyControlsLocked(true);
    updateStudyHeaderAndSummary(); renderStudyMoveList(); applyStudyFrame(0, false);

    const total = studyFrames.length - 1;
    let resPrev = await evaluateFenWithStockfish(studyFrames[0].fen, 120);
    if (myRunId !== analysisRunId) return false;
    if (resPrev && Number.isFinite(resPrev.score)) studyFrames[0].evalScore = resPrev.score;

    for (let i = 1; i < studyFrames.length; i++) {
      if (myRunId !== analysisRunId) return false;
      if (commentEl) commentEl.textContent = `Stockfish analiz ediyor... %${Math.round((i / total) * 100)} (${i}/${total})`;
      const prevF = studyFrames[i - 1], f = studyFrames[i];
      const resNext = await evaluateFenWithStockfish(f.fen, 120);
      if (myRunId !== analysisRunId) return false;
      if (resNext && Number.isFinite(resNext.score)) f.evalScore = resNext.score;
      if (resPrev && resPrev.bestMoveUci) f.bestMove = uciToMoveObj(resPrev.bestMoveUci);
      f.badge = classifyMove(f.color, f.san, prevF.evalScore, f.evalScore, f.isMate, f.isStalemate, f.isForced, f.isSacrifice, f.missedMateOne, f.movedType);
      resPrev = resNext;
    }

    if (myRunId !== analysisRunId) return false;
    assignLevyClipsToFrames(); setStudyControlsLocked(false);
    updateStudyHeaderAndSummary(); renderStudyMoveList(); applyStudyFrame(0, false);
  } else {
    assignLevyClipsToFrames(); setStudyControlsLocked(false);
    updateStudyHeaderAndSummary(); renderStudyMoveList(); applyStudyFrame(0, false);
  }
  return true;
}

function updateStudyHeaderAndSummary() {
  const counts = { '!!': 0, '!': 0, '?!': 0, '?': 0, '??': 0, '???': 0 };
  const acc = { w: [], b: [] };
  for (let i = 1; i < studyFrames.length; i++) {
    const f = studyFrames[i], prev = studyFrames[i - 1];
    if (f.badge && counts[f.badge.tag] !== undefined) counts[f.badge.tag]++;
    const delta = f.color === 'w' ? (f.evalScore || 0) - (prev.evalScore || 0) : (prev.evalScore || 0) - (f.evalScore || 0);
    acc[f.color].push(Math.max(0, Math.min(100, 100 + Math.min(0, delta) * 18)));
  }
  const avg = arr => arr.length ? (arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(1) : '100.0';
  const ecoRaw = studyHeaders.ECO ? (ECO_OPENINGS[studyHeaders.ECO] || studyHeaders.ECO) : '';
  const playersEl = document.getElementById('study-players');
  playersEl.innerHTML =
    `⚪ <b>${escapeHtml(studyHeaders.White || 'Beyaz')}</b> — Doğruluk: <b>%${avg(acc.w)}</b><br>` +
    `⚫ <b>${escapeHtml(studyHeaders.Black || 'Siyah')}</b> — Doğruluk: <b>%${avg(acc.b)}</b>` +
    (ecoRaw ? `<div style="margin-top:4px;color:#38bdf8;font-size:10.5px;">📖 ${escapeHtml(ecoRaw)}</div>` : '');
  playersEl.classList.remove('hidden');

  const summaryEl = document.getElementById('study-summary');
  summaryEl.innerHTML =
    `<span>!! <b>${counts['!!']}</b></span><span>! <b>${counts['!']}</b></span>` +
    `<span>?! <b>${counts['?!']}</b></span><span>? <b>${counts['?']}</b></span>` +
    `<span>?? <b>${counts['??']}</b></span><span style="color:#c084fc">??? <b>${counts['???']}</b></span>`;
  summaryEl.classList.remove('hidden');
}

function renderStudyMoveList() {
  const listEl = document.getElementById('pgn-move-list');
  listEl.innerHTML = '';
  for (let i = 1; i < studyFrames.length; i += 2) {
    const numEl = document.createElement('div');
    numEl.className = 'pgn-num'; numEl.textContent = `${Math.ceil(i / 2)}.`;
    listEl.appendChild(numEl);
    [i, i + 1].forEach(idx => {
      const cell = document.createElement('div');
      if (idx < studyFrames.length) {
        const f = studyFrames[idx];
        cell.className = 'pgn-ply'; cell.dataset.idx = idx;
        cell.innerHTML = `<span>${escapeHtml(f.san)}</span>${f.badge ? `<span class="ply-tag ${f.badge.cls}">${escapeHtml(f.badge.tag)}</span>` : ''}`;
        cell.addEventListener('click', () => { if (!isStudyAnalyzing) { stopStudyAutoPlay(); applyStudyFrame(idx, true); } });
      }
      listEl.appendChild(cell);
    });
  }
}

function triggerLevyForFrame(frame, frameIdx) {
  if (!frame || frameIdx === lastPlayedFrameIndex) { scheduleNextStudyMove(650); return; }
  lastPlayedFrameIndex = frameIdx;

  if (frame.isCastle) playChessSound('castle', 0.45);
  else if (frame.captured) playChessSound('eating_a_piece', 0.45);
  else playChessSound('moving', 0.45);

  const afterSpeech = () => scheduleNextStudyMove(1000);

  if (frame.badge?.tag === '#') {
    stopLevyAudio(); setLevyState(false, 'CHECKMATE! GAME OVER!');
    playChessSound('checkmate', 0.75); scheduleNextStudyMove(1200); return;
  }

  const clipKey = frame.assignedClipKey;
  if (!clipKey || !LEVY_CLIP_DATA[clipKey]) {
    stopLevyAudio(); setLevyState(false, frame.badge?.reason || '');
    scheduleNextStudyMove(650); return;
  }

  const isEvil = Boolean(frame.assignedIsEvil);
  setLevyState(isEvil, LEVY_CLIP_DATA[clipKey].text);

  if (frame.laserMode === 'after') {
    playLevyClip(clipKey, 'laser', () => {
      if (frame.to) fireLaserAtSquare(frame.to.r, frame.to.c, frameIdx);
      afterSpeech();
    });
    return;
  }
  if (frame.laserMode === 'delayed' && frame.to) {
    delayedLaserTimer = setTimeout(() => { delayedLaserTimer = null; fireLaserAtSquare(frame.to.r, frame.to.c, frameIdx); }, 900);
  }
  playLevyClip(clipKey, isEvil ? 'blunder' : 'brilliant', afterSpeech);
}

function scrollMoveListToActive(el) {
  const listEl = document.getElementById('pgn-move-list');
  if (!listEl || !el) return;
  const elTop = el.offsetTop - listEl.offsetTop, elBottom = elTop + el.offsetHeight;
  if (elTop < listEl.scrollTop) listEl.scrollTop = elTop;
  else if (elBottom > listEl.scrollTop + listEl.clientHeight) listEl.scrollTop = elBottom - listEl.clientHeight;
}

function applyStudyFrame(idx, triggerEffects = true) {
  if (studyFrames.length === 0) return;
  clearLaserEffects();
  if (triggerEffects) stopLevyAudio();

  studyIndex = Math.max(0, Math.min(studyFrames.length - 1, idx));
  const frame = studyFrames[studyIndex];
  board = cloneGrid(frame.board); turn = frame.turn;

  arrows = [];
  if (userSettings.studyArrow && frame.from && frame.to) {
    arrows.push({ from: frame.from, to: frame.to, color: 'yellow' });
    if (frame.bestMove && (frame.badge?.tag === '?' || frame.badge?.tag === '??')) {
      arrows.push({ from: frame.bestMove.from, to: frame.bestMove.to, color: 'green' });
    }
  }
  lastMoveHighlight = frame.from && frame.to ? { from: frame.from, to: frame.to, badge: frame.badge } : null;

  const commentEl = document.getElementById('move-comment-box');
  if (commentEl && !isStudyAnalyzing) {
    if (studyIndex === 0) commentEl.textContent = 'Başlangıç pozisyonu';
    else if (frame.badge) commentEl.innerHTML = `<span class="ply-tag ${frame.badge.cls}">${escapeHtml(frame.badge.tag)}</span><div><b>${escapeHtml(frame.san)} — ${escapeHtml(frame.badge.label)}</b><div style="font-size:11px;color:#a1a1aa;font-weight:400">${escapeHtml(frame.badge.reason || '')}</div></div>`;
    else commentEl.textContent = `${Math.ceil(studyIndex / 2)}. ${frame.color === 'w' ? 'Beyaz' : 'Siyah'}: ${frame.san}`;
  }

  document.querySelectorAll('.pgn-ply').forEach(el => {
    const active = Number(el.dataset.idx) === studyIndex;
    el.classList.toggle('active', active);
    if (active) scrollMoveListToActive(el);
  });

  renderBoard(frame.evalScore);
  if (triggerEffects && frame.from && frame.to) animateSlideMove(frame.from, frame.to);
  if (triggerEffects) {
    if (studyIndex === 0) { lastPlayedFrameIndex = 0; setLevyState(false, ''); }
    else triggerLevyForFrame(frame, studyIndex);
  }
}

/* ---------------- LEVY'YE KARŞI (STOCKFISH) ---------------- */
async function scheduleLevyMove() {
  if (appMode !== 'vs_levy' || isLevyThinking || isCrashoutRunning) return;
  if (turn !== levySide) return;

  isLevyThinking = true;
  setLevyState(false, 'Thinking...');

  let chosen = null;
  const sfRes = await evaluateFenWithStockfish(gridToFEN(board, levySide, castlingRights), 180);
  if (appMode !== 'vs_levy' || isCrashoutRunning) { isLevyThinking = false; return; }

  if (sfRes?.bestMoveUci) {
    const m = uciToMoveObj(sfRes.bestMoveUci);
    if (m && board[m.from.r]?.[m.from.c]?.[0] === levySide && !isKing(board[m.to.r]?.[m.to.c])) {
      chosen = m;
    }
  }
  if (!chosen) {
    const legal = getAllLegalMoves(board, levySide);
    if (legal.length > 0) chosen = legal[Math.floor(Math.random() * legal.length)];
  }

  isLevyThinking = false;
  if (!chosen) return;

  const movingPiece = board[chosen.from.r][chosen.from.c];
  const wasCapture = Boolean(board[chosen.to.r][chosen.to.c]);
  const castleInfo = tryExecuteCastling(chosen.from, chosen.to, movingPiece);

  pushUndoState();
  if (castleInfo) {
    board[castleInfo.kingTo.r][castleInfo.kingTo.c] = movingPiece; board[castleInfo.kingFrom.r][castleInfo.kingFrom.c] = null;
    board[castleInfo.rookTo.r][castleInfo.rookTo.c] = `${levySide}r`; board[castleInfo.rookFrom.r][castleInfo.rookFrom.c] = null;
    updateCastlingRightsOnMove(castleInfo.kingFrom, castleInfo.kingTo, movingPiece);
    lastMoveHighlight = { from: castleInfo.kingFrom, to: castleInfo.kingTo };
    playChessSound('castle');
  } else {
    const finalPiece = movingPiece[1] === 'p' && (chosen.to.r === 0 || chosen.to.r === 7) ? `${levySide}q` : movingPiece;
    board[chosen.to.r][chosen.to.c] = finalPiece; board[chosen.from.r][chosen.from.c] = null;
    updateCastlingRightsOnMove(chosen.from, chosen.to, movingPiece);
    lastMoveHighlight = { from: { ...chosen.from }, to: { ...chosen.to } };
    playChessSound(wasCapture ? 'eating_a_piece' : 'moving');
  }

  const userSide = levySide === 'w' ? 'b' : 'w';
  turn = userSide;
  renderBoard();
  animateSlideMove(chosen.from, chosen.to);

  if (isColorInCheckmate(board, userSide)) {
    setLevyState(false, 'CHECKMATE! Too easy.');
    playChessSound('checkmate');
    return;
  }
  if (isColorInStalemate(board, userSide)) {
    triggerLevyStalemateCrashout(chosen.to);
    return;
  }
  if (isColorInCheck(board, userSide)) {
    playChessSound('check');
    setLevyState(false, 'Check! Watch your king.');
    playLevyClip('hope', 'brilliant');
  } else if (wasCapture) {
    setLevyState(false, 'Free piece!');
    playLevyClip('hopeless', 'brilliant');
  } else {
    setLevyState(false, 'Your turn.');
  }
}

/* ---------------- FEN, EXPORT PGN & PROMOTION ---------------- */
function boardToFEN() { return gridToFEN(board, turn, castlingRights); }

function loadFEN(fenText) {
  const cleaned = fenText.trim(); if (!cleaned) return false;
  const parts = cleaned.split(/\s+/), rows = parts[0].split('/'); if (rows.length !== 8) return false;
  const validTypes = new Set(['p','n','b','r','q','k']), nextBoard = [];
  for (let r = 0; r < 8; r++) {
    const row = [];
    for (const ch of rows[r]) {
      if (ch >= '1' && ch <= '8') for (let i = 0; i < Number(ch); i++) row.push(null);
      else { const lower = ch.toLowerCase(); if (!validTypes.has(lower)) return false; row.push(`${ch === ch.toUpperCase() ? 'w' : 'b'}${lower}`); }
    }
    if (row.length !== 8) return false; nextBoard.push(row);
  }
  pushUndoState(); board = nextBoard; turn = parts[1] === 'b' ? 'b' : 'w';
  if (parts[2] && parts[2] !== '-') castlingRights = { wK: parts[2].includes('K'), wQ: parts[2].includes('Q'), bK: parts[2].includes('k'), bQ: parts[2].includes('q') };
  else resetCastlingRights();
  manualMatedSquares.clear(); selectedSquare = null; arrows = []; renderBoard(); return true;
}

function promptPromotion(color, callback) {
  const overlay = document.getElementById('promo-overlay'), choices = document.getElementById('promo-choices');
  choices.innerHTML = '';
  ['q','r','b','n'].forEach(type => {
    const btn = document.createElement('button');
    btn.className = 'promo-choice-btn'; btn.type = 'button';
    btn.innerHTML = `<img src="${PIECE_IMAGES[color + type]}" alt="${type}">`;
    btn.addEventListener('click', () => { overlay.classList.add('hidden'); callback(type); });
    choices.appendChild(btn);
  });
  overlay.classList.remove('hidden');
}

function createPieceImg(code, className, isFallen = false) {
  const img = document.createElement('img');
  img.src = PIECE_IMAGES[code]; img.alt = code;
  img.className = isFallen ? `${className} fallen-king` : className; img.draggable = false; return img;
}

function initPalettes() {
  const whiteEl = document.getElementById('white-palette'), blackEl = document.getElementById('black-palette');
  ['p','n','b','r','q'].forEach(t => { whiteEl.appendChild(createPaletteItem('w' + t)); blackEl.appendChild(createPaletteItem('b' + t)); });
}

function createPaletteItem(code) {
  const el = document.createElement('div');
  el.className = `palette-item ${code[0]}`; el.appendChild(createPieceImg(code, 'palette-piece-img'));
  el.addEventListener('click', () => {
    const alreadyActive = el.classList.contains('active');
    document.querySelectorAll('.palette-item').forEach(i => i.classList.remove('active'));
    if (alreadyActive) { selectedPieceCode = null; setToolMode('move'); return; }
    setToolMode('place'); el.classList.add('active'); selectedPieceCode = code; selectedSquare = null;
  });
  return el;
}

function setToolMode(newMode) {
  toolMode = newMode;
  document.getElementById('tool-move').classList.toggle('active', toolMode === 'move');
  document.getElementById('tool-erase').classList.toggle('active', toolMode === 'erase');
  document.getElementById('tool-mate').classList.toggle('active', toolMode === 'mate');
  if (toolMode !== 'place') { document.querySelectorAll('.palette-item').forEach(i => i.classList.remove('active')); selectedPieceCode = null; }
}

function showFloatingPiece(code, x, y, isFallen = false) {
  floatingPieceEl.innerHTML = ''; floatingPieceEl.appendChild(createPieceImg(code, 'floating-piece-img', isFallen));
  floatingPieceEl.className = `floating-piece ${code[0]}`; floatingPieceEl.style.left = `${x}px`; floatingPieceEl.style.top = `${y}px`; floatingPieceEl.style.display = 'flex';
}
function hideFloatingPiece() { floatingPieceEl.style.display = 'none'; floatingPieceEl.innerHTML = ''; }

function tryExecuteCastling(from, to, movingPiece) {
  if (!isKing(movingPiece)) return null;
  const color = movingPiece[0], backRank = color === 'w' ? 7 : 0;
  if (from.r !== backRank || from.c !== 4 || to.r !== backRank) return null;
  if (to.c === 6 || (to.c === 7 && board[backRank][7] === `${color}r`)) {
    if ((color === 'w' ? castlingRights.wK : castlingRights.bK) && board[backRank][7] === `${color}r` && !board[backRank][5] && !board[backRank][6])
      return { kingFrom: { r: backRank, c: 4 }, kingTo: { r: backRank, c: 6 }, rookFrom: { r: backRank, c: 7 }, rookTo: { r: backRank, c: 5 }, san: 'O-O' };
  }
  if (to.c === 2 || (to.c === 0 && board[backRank][0] === `${color}r`)) {
    if ((color === 'w' ? castlingRights.wQ : castlingRights.bQ) && board[backRank][0] === `${color}r` && !board[backRank][1] && !board[backRank][2] && !board[backRank][3])
      return { kingFrom: { r: backRank, c: 4 }, kingTo: { r: backRank, c: 2 }, rookFrom: { r: backRank, c: 0 }, rookTo: { r: backRank, c: 3 }, san: 'O-O-O' };
  }
  return null;
}

function finalizeMoveEffects(from, to, movingPiece, wasCapture, isCastle, sanStr) {
  const enemyColor = movingPiece[0] === 'w' ? 'b' : 'w';
  turn = enemyColor; selectedSquare = null;
  const isMate = isColorInCheckmate(board, enemyColor);
  const isStale = isColorInStalemate(board, enemyColor);
  const isCheck = isColorInCheck(board, enemyColor);
  if (sanStr) offlineMoveHistory.push(sanStr + (isMate ? '#' : isCheck ? '+' : ''));
  playChessSound(isCastle ? 'castle' : (wasCapture ? 'eating_a_piece' : 'moving'));
  if (isMate) playChessSound('checkmate'); else if (isCheck) playChessSound('check');

  if (isStale) {
    lastMoveHighlight = { from: { ...from }, to: { ...to }, badge: { tag: '???', cls: 'badge-stalemate' } };
    renderBoard();
    if (appMode === 'vs_levy') {
      triggerLevyStalemateCrashout(to);
      return;
    }
    const clipKey = Math.random() < 0.5 ? 'stalemate1' : 'stalemate2';
    setLevyState(true, LEVY_CLIP_DATA[clipKey].text);
    playLevyClip(clipKey, 'laser', () => fireLaserAtSquare(to.r, to.c));
    return;
  }

  lastMoveHighlight = { from: { ...from }, to: { ...to } };
  renderBoard();

  if (appMode === 'vs_levy' && turn === levySide && !isMate) {
    setTimeout(() => scheduleLevyMove(), 450);
  }
}

function executeMove(from, to) {
  if (appMode === 'study' || isCrashoutRunning || (from.r === to.r && from.c === to.c)) return;
  if (appMode === 'vs_levy' && isLevyThinking) return;

  const movingPiece = board[from.r][from.c]; if (!movingPiece) return;
  if (appMode === 'vs_levy' && isKing(movingPiece)) return;

  const castleInfo = tryExecuteCastling(from, to, movingPiece);
  if (castleInfo) {
    pushUndoState();
    board[castleInfo.kingTo.r][castleInfo.kingTo.c] = movingPiece; board[castleInfo.kingFrom.r][castleInfo.kingFrom.c] = null;
    board[castleInfo.rookTo.r][castleInfo.rookTo.c] = `${movingPiece[0]}r`; board[castleInfo.rookFrom.r][castleInfo.rookFrom.c] = null;
    updateCastlingRightsOnMove(castleInfo.kingFrom, castleInfo.kingTo, movingPiece);
    finalizeMoveEffects(castleInfo.kingFrom, castleInfo.kingTo, movingPiece, false, true, castleInfo.san); return;
  }
  if (isKing(board[to.r][to.c])) { selectedSquare = null; renderBoard(); return; }
  const isPromo = movingPiece[1] === 'p' && ((movingPiece[0] === 'w' && to.r === 0) || (movingPiece[0] === 'b' && to.r === 7));
  const doMove = (finalType) => {
    pushUndoState();
    const wasCapture = Boolean(board[to.r][to.c]), finalPiece = `${movingPiece[0]}${finalType}`;
    board[to.r][to.c] = finalPiece; board[from.r][from.c] = null;
    updateCastlingRightsOnMove(from, to, movingPiece);
    const pLetter = movingPiece[1] === 'p' ? '' : movingPiece[1].toUpperCase();
    const san = `${pLetter}${wasCapture ? (pLetter ? 'x' : FILES[from.c] + 'x') : ''}${FILES[to.c]}${8 - to.r}${isPromo ? '=' + finalType.toUpperCase() : ''}`;
    finalizeMoveEffects(from, to, finalPiece, wasCapture, false, san);
  };
  if (isPromo) promptPromotion(movingPiece[0], doMove); else doMove(movingPiece[1]);
}

function placePieceAt(r, c, code) {
  if (appMode === 'study' || isKing(code) || isKing(board[r][c]) || board[r][c] === code) return;
  pushUndoState(); board[r][c] = code; manualMatedSquares.delete(sqKey(r, c)); playChessSound('moving'); renderBoard();
}
function erasePieceAt(r, c) {
  if (appMode === 'study' || !board[r][c] || isKing(board[r][c])) return;
  pushUndoState(); board[r][c] = null; manualMatedSquares.delete(sqKey(r, c)); selectedSquare = null; playChessSound('eating_a_piece'); renderBoard();
}
function toggleManualMate(r, c) {
  if (appMode === 'study' || !isKing(board[r][c])) return;
  pushUndoState(); const key = sqKey(r, c);
  if (manualMatedSquares.has(key)) manualMatedSquares.delete(key); else { manualMatedSquares.add(key); playChessSound('checkmate'); }
  renderBoard();
}

function getSquareFromClientXY(clientX, clientY) {
  const rect = boardEl.getBoundingClientRect();
  if (clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom) return null;
  return fromDisplayCoords(Math.min(7, Math.max(0, Math.floor(((clientY - rect.top) / rect.height) * 8))), Math.min(7, Math.max(0, Math.floor(((clientX - rect.left) / rect.width) * 8))));
}

function renderBoard(overrideEvalScore = null) {
  boardEl.innerHTML = ''; renderOuterCoords(); updateCapturedPieces();
  const matedSet = getMatedSquareSet();
  for (let dr = 0; dr < 8; dr++) for (let dc = 0; dc < 8; dc++) {
    const { r, c } = fromDisplayCoords(dr, dc);
    const sq = document.createElement('div');
    const isLight = (r + c) % 2 === 0, key = sqKey(r, c), isMatedSquare = matedSet.has(key);
    const isLastMove = lastMoveHighlight && ((lastMoveHighlight.from.r === r && lastMoveHighlight.from.c === c) || (lastMoveHighlight.to.r === r && lastMoveHighlight.to.c === c));
    sq.className = `square ${isLight ? 'light' : 'dark'}${isLastMove ? ' last-move' : ''}${isMatedSquare ? ' checkmate' : ''}`;
    sq.dataset.r = r; sq.dataset.c = c;
    const isHiddenByDrag = isDraggingPiece && dragSource && dragSource.r === r && dragSource.c === c;
    if (!isHiddenByDrag && selectedSquare && selectedSquare.r === r && selectedSquare.c === c) sq.classList.add('selected');
    if (lastMoveHighlight?.badge && lastMoveHighlight.to.r === r && lastMoveHighlight.to.c === c) {
      const badgeEl = document.createElement('span');
      badgeEl.className = `move-badge ${lastMoveHighlight.badge.cls}`;
      badgeEl.textContent = lastMoveHighlight.badge.tag;
      if (lastMoveHighlight.badge.tag === '???') {
        badgeEl.addEventListener('mouseenter', () => setLevyState(true));
        badgeEl.addEventListener('mouseleave', () => setLevyState(false));
      }
      sq.appendChild(badgeEl);
    }
    const code = board[r][c];
    if (code && !isHiddenByDrag) sq.appendChild(createPieceImg(code, `piece ${code[0]}`, isMatedSquare && isKing(code)));
    sq.addEventListener('mousedown', (e) => {
      if (e.button === 2) { rightDragStart = { r, c }; return; }
      if (e.button !== 0 || appMode === 'study' || isCrashoutRunning) return;
      if (arrows.length > 0) { arrows = []; renderArrows(); }
      if (toolMode === 'mate') { toggleManualMate(r, c); return; }
      if (toolMode === 'erase') { erasePieceAt(r, c); return; }
      if (toolMode === 'place' && selectedPieceCode) { placePieceAt(r, c, selectedPieceCode); return; }
      if (selectedSquare && !(selectedSquare.r === r && selectedSquare.c === c)) { executeMove(selectedSquare, { r, c }); return; }
      if (board[r][c]) { dragSource = { r, c }; isDraggingPiece = false; }
    });
    boardEl.appendChild(sq);
  }
  turnDotEl.className = `turn-dot ${turn === 'w' ? 'white' : 'black'}`;
  turnLabelEl.textContent = turn === 'w' ? 'Sıra: Beyaz' : 'Sıra: Siyah';
  updateEvalBar(overrideEvalScore); renderArrows();
  if (fenInputEl) fenInputEl.value = boardToFEN();
}

window.addEventListener('mousemove', (e) => {
  if (!dragSource || toolMode !== 'move' || appMode === 'study') return;
  const pieceCode = board[dragSource.r][dragSource.c]; if (!pieceCode) return;
  if (!isDraggingPiece) { isDraggingPiece = true; renderBoard(); }
  showFloatingPiece(pieceCode, e.clientX, e.clientY, getMatedSquareSet().has(sqKey(dragSource.r, dragSource.c)) && isKing(pieceCode));
});

window.addEventListener('mouseup', (e) => {
  if (e.button === 2 && rightDragStart) {
    const target = getSquareFromClientXY(e.clientX, e.clientY);
    if (target && (rightDragStart.r !== target.r || rightDragStart.c !== target.c)) {
      const idx = arrows.findIndex(a => a.from.r === rightDragStart.r && a.from.c === rightDragStart.c && a.to.r === target.r && a.to.c === target.c);
      if (idx >= 0) arrows.splice(idx, 1); else arrows.push({ from: { ...rightDragStart }, to: target, color: 'yellow' });
      renderArrows();
    }
    rightDragStart = null; return;
  }
  if (e.button === 0 && dragSource) {
    const origin = { ...dragSource }, target = getSquareFromClientXY(e.clientX, e.clientY), wasDragging = isDraggingPiece;
    dragSource = null; isDraggingPiece = false; hideFloatingPiece();
    if (appMode === 'study') { renderBoard(studyFrames[studyIndex]?.evalScore ?? null); return; }
    if (target) {
      if (wasDragging && (target.r !== origin.r || target.c !== origin.c)) executeMove(origin, target);
      else if (!wasDragging) {
        const same = selectedSquare && selectedSquare.r === target.r && selectedSquare.c === target.c;
        if (board[target.r][target.c] && (!selectedSquare || same)) { selectedSquare = same ? null : { r: target.r, c: target.c }; renderBoard(); }
        else if (selectedSquare) executeMove(selectedSquare, target);
        else renderBoard();
      } else renderBoard();
    } else renderBoard();
  }
});

window.addEventListener('keydown', (e) => {
  if (!currentUser) return;
  const isTyping = ['INPUT','TEXTAREA'].includes(document.activeElement?.tagName);
  if (e.key === 'Escape') {
    if (!document.getElementById('settings-overlay').classList.contains('hidden')) { document.getElementById('settings-overlay').classList.add('hidden'); return; }
    if (modeOverlayEl.classList.contains('open')) { e.preventDefault(); toggleModeMenu(false); return; }
  }
  if (!isTyping && (e.key === '"' || e.key === 'é' || e.code === 'Backquote')) { e.preventDefault(); if (appMode !== 'study') setSpawnMenuOpen(!spawnMenuOpen); return; }
  if (!isTyping && (e.key === 'f' || e.key === 'F')) { e.preventDefault(); toggleModeMenu(); return; }
  if (!isTyping && appMode === 'study' && !isStudyAnalyzing && studyFrames.length > 0) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); stopStudyAutoPlay(); if (studyIndex > 0) applyStudyFrame(studyIndex - 1, true); return; }
    if (e.key === 'ArrowRight') { e.preventDefault(); stopStudyAutoPlay(); if (studyIndex < studyFrames.length - 1) applyStudyFrame(studyIndex + 1, true); return; }
  }
  if (!isTyping && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); }
  else if (!isTyping && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); }
});

function renderArrows() {
  arrowLayerEl.innerHTML = '';
  arrows.forEach(({ from, to, color }) => {
    const fromDisp = toDisplayCoords(from.r, from.c), toDisp = toDisplayCoords(to.r, to.c);
    const x1 = fromDisp.dc * 100 + 50, y1 = fromDisp.dr * 100 + 50;
    const x2 = toDisp.dc * 100 + 50, y2 = toDisp.dr * 100 + 50;
    const dCol = Math.abs(toDisp.dc - fromDisp.dc), dRow = Math.abs(toDisp.dr - fromDisp.dr);
    const isKnight = (dCol === 1 && dRow === 2) || (dCol === 2 && dRow === 1);
    const fill = color === 'green' ? 'rgba(34, 197, 94, 0.88)' : 'rgba(234, 179, 8, 0.88)';
    const stroke = color === 'green' ? 'rgba(20, 83, 45, 0.9)' : 'rgba(180, 120, 0, 0.9)';
    if (isKnight) {
      const cornerX = dRow === 2 ? x1 : x2, cornerY = dRow === 2 ? y2 : y1;
      const ux2 = Math.sign(x2 - cornerX), uy2 = Math.sign(y2 - cornerY);
      const tipX = x2 - ux2 * 6, tipY = y2 - uy2 * 6, neckX = tipX - ux2 * 36, neckY = tipY - uy2 * 36;
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', `M ${x1} ${y1} L ${cornerX} ${cornerY} L ${neckX} ${neckY}`);
      path.setAttribute('fill', 'none'); path.setAttribute('stroke', fill); path.setAttribute('stroke-width', '22');
      arrowLayerEl.appendChild(path);
      const px = -uy2, py = ux2;
      const head = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
      head.setAttribute('points', `${neckX + px * 26},${neckY + py * 26} ${tipX},${tipY} ${neckX - px * 26},${neckY - py * 26}`);
      head.setAttribute('fill', fill); arrowLayerEl.appendChild(head); return;
    }
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy);
    if (len < 1) return;
    const ux = dx / len, uy = dy / len, px = -uy, py = ux;
    const tipX = x2 - ux * 6, tipY = y2 - uy * 6, baseX = tipX - ux * 38, baseY = tipY - uy * 38;
    const poly = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
    poly.setAttribute('points', `${x1+px*11},${y1+py*11} ${baseX+px*11},${baseY+py*11} ${baseX+px*28},${baseY+py*28} ${tipX},${tipY} ${baseX-px*28},${baseY-py*28} ${baseX-px*11},${baseY-py*11} ${x1-px*11},${y1-py*11}`);
    poly.setAttribute('fill', fill); poly.setAttribute('stroke', stroke); poly.setAttribute('stroke-width', '2'); poly.setAttribute('stroke-linejoin', 'round');
    arrowLayerEl.appendChild(poly);
  });
}

function updateEvalBar(overrideScore = null) {
  const score = Number.isFinite(overrideScore) ? overrideScore : staticMaterialEval(board);
  const clamped = Math.max(-15, Math.min(15, score));
  const percent = ((clamped + 15) / 30) * 100;
  evalFillEl.style.height = `${percent}%`;
  evalScoreEl.textContent = Math.abs(score) >= 90 ? (score > 0 ? '#W' : '#B') : (score >= 0 ? '+' : '') + score.toFixed(1);
  evalScoreEl.style.color = percent > 12 ? '#18181b' : '#f4f4f5';
}

/* ---------------- BUTON BAĞLANTILARI ---------------- */
document.getElementById('tool-move').addEventListener('click', () => setToolMode('move'));
document.getElementById('tool-erase').addEventListener('click', () => setToolMode('erase'));
document.getElementById('tool-mate').addEventListener('click', () => setToolMode('mate'));
document.getElementById('turn-toggle').addEventListener('click', () => { pushUndoState(); turn = turn === 'w' ? 'b' : 'w'; renderBoard(); if (appMode === 'vs_levy' && turn === levySide) scheduleLevyMove(); });
document.getElementById('flip-board').addEventListener('click', () => { flipped = !flipped; renderBoard(); });
undoBtn.addEventListener('click', undo); redoBtn.addEventListener('click', redo);
document.getElementById('clear-arrows').addEventListener('click', () => { arrows = []; renderArrows(); });

document.getElementById('export-pgn-btn').addEventListener('click', async () => {
  if (offlineMoveHistory.length === 0) return;
  let pgn = `[Event "PapalesChess"]\n[White "${currentUser || 'Beyaz'}"]\n[Black "Rakip"]\n\n`;
  for (let i = 0; i < offlineMoveHistory.length; i += 2) pgn += `${Math.floor(i / 2) + 1}. ${offlineMoveHistory[i]} ${offlineMoveHistory[i + 1] || ''} `;
  try { await navigator.clipboard.writeText(pgn.trim()); } catch (_) {}
});

document.getElementById('fen-load').addEventListener('click', () => {
  if (!loadFEN(fenInputEl.value)) { fenInputEl.style.borderColor = '#ef4444'; setTimeout(() => { fenInputEl.style.borderColor = ''; }, 900); }
});
document.getElementById('fen-copy').addEventListener('click', async () => {
  const fen = boardToFEN(); fenInputEl.value = fen;
  try { await navigator.clipboard.writeText(fen); } catch (_) {}
});
document.getElementById('reset-board').addEventListener('click', () => {
  pushUndoState(); board = cloneGrid(START_FEN_ROWS); turn = 'w'; offlineMoveHistory = [];
  resetCastlingRights(); manualMatedSquares.clear(); selectedSquare = null; arrows = []; lastMoveHighlight = null;
  setToolMode('move'); playChessSound('game_start'); renderBoard();
  if (appMode === 'vs_levy' && turn === levySide) scheduleLevyMove();
});
document.getElementById('empty-board').addEventListener('click', () => {
  pushUndoState();
  board = Array.from({ length: 8 }, (_, r) => Array.from({ length: 8 }, (__, c) => (isKing(board[r][c]) ? board[r][c] : null)));
  turn = 'w'; offlineMoveHistory = []; resetCastlingRights(); manualMatedSquares.clear(); selectedSquare = null; arrows = []; lastMoveHighlight = null;
  setToolMode('move'); renderBoard();
});

document.getElementById('pgn-load-btn').addEventListener('click', async () => {
  stopStudyAutoPlay();
  const pgnArea = document.getElementById('pgn-input');
  const ok = await parseAndLoadPGN(pgnArea.value);
  if (!ok && pgnArea.value.trim()) { pgnArea.style.borderColor = '#ef4444'; setTimeout(() => { pgnArea.style.borderColor = ''; }, 900); }
});
document.getElementById('study-flip-btn').addEventListener('click', () => { flipped = !flipped; clearLaserEffects(); renderBoard(studyFrames[studyIndex]?.evalScore ?? null); });
document.getElementById('nav-first').addEventListener('click', () => { if (!isStudyAnalyzing) { stopStudyAutoPlay(); stopLevyAudio(); applyStudyFrame(0, false); setLevyState(false, ''); } });
document.getElementById('nav-prev').addEventListener('click', () => { if (!isStudyAnalyzing && studyIndex > 0) { stopStudyAutoPlay(); applyStudyFrame(studyIndex - 1, true); } });
document.getElementById('nav-next').addEventListener('click', () => { if (!isStudyAnalyzing && studyIndex < studyFrames.length - 1) { stopStudyAutoPlay(); applyStudyFrame(studyIndex + 1, true); } });
document.getElementById('nav-last').addEventListener('click', () => { if (!isStudyAnalyzing && studyFrames.length > 0) { stopStudyAutoPlay(); applyStudyFrame(studyFrames.length - 1, true); } });
document.getElementById('nav-play').addEventListener('click', () => {
  if (isStudyAnalyzing || studyFrames.length === 0) return;
  if (isAutoPlaying) { stopStudyAutoPlay(); stopLevyAudio(); clearLaserEffects(); return; }
  isAutoPlaying = true; document.getElementById('nav-play').textContent = '⏸';
  if (studyIndex >= studyFrames.length - 1) applyStudyFrame(0, false);
  scheduleNextStudyMove(300);
});

initStockfish();
preloadLevySounds();
loadSettings();
initAuth();
initPalettes();
updateHistoryButtons();
bindModeSelectors();
syncModeCardsUI();
renderBoard();
