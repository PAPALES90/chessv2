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
let lastMoveHighlight = null; // { from: {r,c}, to: {r,c}, badge?: {...} }

let undoStack = [];
let redoStack = [];

// Online durum
const socket = typeof io !== 'undefined' ? io() : null;
let onlineRoomCode = null;
let onlineMyColor = null; // 'w' | 'b' | 'spectator'

// Araştırma (PGN) durum
let studyFrames = [];
let studyIndex = 0;

// DOM Referansları
const modeOverlayEl = document.getElementById('mode-overlay');
const spawnDrawerEl = document.getElementById('spawn-drawer');
const toggleSpawnBtn = document.getElementById('toggle-spawn-btn');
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

/* ---------------- " TUŞU İLE SPAWN MENÜSÜ ---------------- */
function setSpawnMenuOpen(open) {
  if (appMode === 'study') open = false;
  spawnMenuOpen = open;
  spawnDrawerEl.classList.toggle('open', spawnMenuOpen);
  toggleSpawnBtn.classList.toggle('active', spawnMenuOpen);
  if (!spawnMenuOpen) {
    setToolMode('move');
  }
}

toggleSpawnBtn.addEventListener('click', () => {
  if (appMode === 'study') return;
  setSpawnMenuOpen(!spawnMenuOpen);
});

/* ---------------- F TUŞU MOD MENÜSÜ ---------------- */
function toggleModeMenu(forceState) {
  const isOpen = modeOverlayEl.classList.contains('open');
  const next = typeof forceState === 'boolean' ? forceState : !isOpen;
  modeOverlayEl.classList.toggle('open', next);
  modeOverlayEl.setAttribute('aria-hidden', String(!next));
}

function switchAppMode(newAppMode) {
  appMode = newAppMode;
  document.querySelectorAll('.mode-card').forEach(card => {
    card.classList.toggle('active', card.dataset.selectMode === appMode);
  });

  document.getElementById('panel-online').classList.toggle('hidden', appMode !== 'online');
  document.getElementById('panel-offline').classList.toggle('hidden', appMode !== 'offline');
  document.getElementById('panel-study').classList.toggle('hidden', appMode !== 'study');
  toggleSpawnBtn.classList.toggle('hidden', appMode === 'study');

  if (appMode === 'study') {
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

  if (appMode === 'study') {
    if (studyFrames.length > 0) {
      applyStudyFrame(studyIndex);
    } else {
      lastMoveHighlight = null;
      renderBoard();
    }
  } else {
    lastMoveHighlight = null;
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
    manualMatedSquares: [...manualMatedSquares]
  };
}

function restoreState(snap) {
  board = cloneGrid(snap.board);
  turn = snap.turn;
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

/* ---------------- SATRANÇ KURALLARI & MAT ---------------- */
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

/* ---------------- EVAL & PGN ANALİZ MOTORU ---------------- */
function evaluateGrid(grid) {
  let score = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const code = grid[r][c];
      if (!code) continue;
      const color = code[0];
      const type = code[1];
      let val = PIECE_VALUES[type] || 0;
      const centerDist = Math.abs(3.5 - r) + Math.abs(3.5 - c);
      val += Math.max(0, (4 - centerDist) * 0.08);
      score += color === 'w' ? val : -val;
    }
  }
  return score;
}

function classifyMove(color, san, prevEval, nextEval, isMate, isSacrifice) {
  const delta = color === 'w' ? nextEval - prevEval : prevEval - nextEval;

  if (isMate) {
    return { tag: '#', label: 'Mat!', cls: 'badge-brilliant' };
  }
  if (isSacrifice && delta >= -1.8) {
    return { tag: '!!', label: 'Parlak Feda', cls: 'badge-brilliant' };
  }
  if (san.includes('!!')) return { tag: '!!', label: 'Parlak Hamle', cls: 'badge-brilliant' };
  if (san.includes('??') || delta <= -3.2) return { tag: '??', label: 'Büyük Hata (Blunder)', cls: 'badge-blunder' };
  if (san.includes('?!') || (delta > -2.0 && delta <= -1.1)) return { tag: '?!', label: 'Şüpheli Hamle', cls: 'badge-inacc' };
  if (san.includes('?') || delta <= -2.0) return { tag: '?', label: 'Hata (Mistake)', cls: 'badge-mistake' };
  if (san.includes('!') || delta >= 1.2) return { tag: '!', label: 'İyi Hamle', cls: 'badge-good' };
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

function parseAndLoadPGN(pgnText) {
  const headers = {};
  const headerRegex = /\[(\w+)\s+"([^"]*)"\]/g;
  let hm;
  while ((hm = headerRegex.exec(pgnText)) !== null) {
    headers[hm[1]] = hm[2];
  }

  const moveSection = pgnText
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/\{[^}]*\}/g, ' ')
    .replace(/\([^)]*\)/g, ' ');

  const tokens = moveSection
    .split(/\s+/)
    .map(t => t.trim())
    .filter(t => t && !/^\d+\.(\.\.)?$/.test(t) && !['1-0', '0-1', '1/2-1/2', '*'].includes(t));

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
      evalScore: evaluateGrid(curGrid)
    }
  ];

  for (const token of tokens) {
    const prevEval = evaluateGrid(curGrid);
    const parsed = parseSANMove(curGrid, curTurn, token);
    if (!parsed) break;

    const enemy = curTurn === 'w' ? 'b' : 'w';
    const nextEval = evaluateGrid(parsed.nextGrid);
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
    playersEl.innerHTML = `⚪ <b>${headers.White || 'Beyaz'}</b> (${headers.WhiteElo || '?'})<br>⚫ <b>${headers.Black || 'Siyah'}</b> (${headers.BlackElo || '?'})`;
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
  arrows = [];
  lastMoveHighlight = frame.from && frame.to
    ? { from: frame.from, to: frame.to, badge: frame.badge }
    : null;

  const commentEl = document.getElementById('move-comment-box');
  if (studyIndex === 0) {
    commentEl.textContent = 'Başlangıç pozisyonu';
  } else if (frame.badge) {
    commentEl.innerHTML = `<span class="ply-tag ${frame.badge.cls}">${frame.badge.tag}</span> <span>${frame.san} — ${frame.badge.label}</span>`;
  } else {
    commentEl.textContent = `${Math.ceil(studyIndex / 2)}. ${frame.color === 'w' ? 'Beyaz' : 'Siyah'}: ${frame.san}`;
  }

  document.querySelectorAll('.pgn-ply').forEach(el => {
    const active = Number(el.dataset.idx) === studyIndex;
    el.classList.toggle('active', active);
    if (active) el.scrollIntoView({ block: 'nearest' });
  });

  renderBoard();
}

/* ---------------- ONLINE (SOCKET.IO) ---------------- */
function broadcastOnlineState() {
  if (appMode !== 'online' || !socket || !onlineRoomCode) return;
  socket.emit('sync-state', {
    board,
    turn,
    arrows,
    lastMoveHighlight,
    manualMatedSquares: [...manualMatedSquares]
  });
}

if (socket) {
  socket.on('player-joined', ({ color }) => {
    document.getElementById('online-status-text').textContent = `Oda: ${onlineRoomCode} • Rakip bağlandı`;
    if (color === 'b') broadcastOnlineState();
  });

  socket.on('player-left', () => {
    document.getElementById('online-status-text').textContent = `Oda: ${onlineRoomCode} • Rakip ayrıldı`;
  });

  socket.on('state-updated', (payload) => {
    if (appMode !== 'online') return;
    board = cloneGrid(payload.board);
    turn = payload.turn;
    arrows = payload.arrows || [];
    lastMoveHighlight = payload.lastMoveHighlight || null;
    manualMatedSquares = new Set(payload.manualMatedSquares || []);
    renderBoard();
  });
}

document.getElementById('create-room-btn').addEventListener('click', () => {
  if (!socket) return;
  socket.emit('create-room', null, (res) => {
    if (!res?.ok) return;
    onlineRoomCode = res.code;
    onlineMyColor = res.color;
    flipped = false;
    board = cloneGrid(START_FEN_ROWS);
    turn = 'w';
    manualMatedSquares.clear();
    lastMoveHighlight = null;
    document.getElementById('room-code-input').value = res.code;
    document.getElementById('online-status-text').textContent = `Oda: ${res.code} • Bekleniyor`;
    document.getElementById('online-role-badge').textContent = 'Beyaz';
    renderBoard();
  });
});

document.getElementById('join-room-btn').addEventListener('click', () => {
  if (!socket) return;
  const code = document.getElementById('room-code-input').value;
  socket.emit('join-room', code, (res) => {
    if (!res?.ok) {
      document.getElementById('online-status-text').textContent = res?.error || 'Bağlanamadı';
      return;
    }
    onlineRoomCode = res.code;
    onlineMyColor = res.color;
    flipped = res.color === 'b';
    document.getElementById('online-status-text').textContent = `Oda: ${res.code} • Bağlı`;
    document.getElementById('online-role-badge').textContent =
      res.color === 'w' ? 'Beyaz' : res.color === 'b' ? 'Siyah' : 'İzleyici';
    renderBoard();
  });
});

document.getElementById('online-flip-btn').addEventListener('click', () => {
  flipped = !flipped;
  renderBoard();
});

document.getElementById('online-clear-arrows').addEventListener('click', () => {
  arrows = [];
  renderArrows();
  broadcastOnlineState();
});

document.getElementById('online-reset-btn').addEventListener('click', () => {
  board = cloneGrid(START_FEN_ROWS);
  turn = 'w';
  arrows = [];
  manualMatedSquares.clear();
  lastMoveHighlight = null;
  renderBoard();
  broadcastOnlineState();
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
  return `${rows.join('/')} ${turn} - - 0 1`;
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
  ['p', 'n', 'b', 'r', 'q', 'k'].forEach(t => {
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

function canSandboxEditInCurrentMode() {
  return appMode === 'offline' || appMode === 'online';
}

function canMovePieceInCurrentMode(pieceCode) {
  if (!pieceCode) return false;
  if (appMode === 'study') return false;
  // Hem Offline hem Online modda tüm taşlar serbestçe her yere hareket edebilir
  return true;
}

function executeMove(from, to) {
  if (from.r === to.r && from.c === to.c) return;
  const movingPiece = board[from.r][from.c];
  if (!canMovePieceInCurrentMode(movingPiece)) return;

  if (isKing(board[to.r][to.c])) {
    selectedSquare = null;
    renderBoard();
    return;
  }

  if (appMode === 'offline') pushUndoState();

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

  turn = movingPiece[0] === 'w' ? 'b' : 'w';
  selectedSquare = null;

  if (appMode === 'online') {
    lastMoveHighlight = { from: { ...from }, to: { ...to } };
    renderBoard();
    broadcastOnlineState();
  } else {
    renderBoard();
  }
}

function placePieceAt(r, c, code) {
  if (!canSandboxEditInCurrentMode()) return;
  if (isKing(board[r][c]) || board[r][c] === code) return;
  if (appMode === 'offline') pushUndoState();
  board[r][c] = code;
  manualMatedSquares.delete(sqKey(r, c));
  renderBoard();
  if (appMode === 'online') broadcastOnlineState();
}

function erasePieceAt(r, c) {
  if (!canSandboxEditInCurrentMode() || !board[r][c]) return;
  if (appMode === 'offline') pushUndoState();
  board[r][c] = null;
  manualMatedSquares.delete(sqKey(r, c));
  selectedSquare = null;
  renderBoard();
  if (appMode === 'online') broadcastOnlineState();
}

function toggleManualMate(r, c) {
  if (!canSandboxEditInCurrentMode() || !isKing(board[r][c])) return;
  if (appMode === 'offline') pushUndoState();
  const key = sqKey(r, c);
  if (manualMatedSquares.has(key)) manualMatedSquares.delete(key);
  else manualMatedSquares.add(key);
  renderBoard();
  if (appMode === 'online') broadcastOnlineState();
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

function renderBoard() {
  boardEl.innerHTML = '';
  renderOuterCoords();
  const matedSet = getMatedSquareSet();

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
        if (e.button === 2) {
          rightDragStart = { r, c };
          return;
        }
        if (e.button !== 0) return;

        if (arrows.length > 0) {
          arrows = [];
          renderArrows();
          if (appMode === 'online') broadcastOnlineState();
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
  updateEvalBar();
  renderArrows();
  if (fenInputEl) fenInputEl.value = boardToFEN();
}

window.addEventListener('mousemove', (e) => {
  if (!dragSource || toolMode !== 'move') return;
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
      if (appMode === 'online') broadcastOnlineState();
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

/* ---------------- KLAVYE KISAYOLLARI (", F, ESC, OK TUŞLARI, CTRL+Z) ---------------- */
window.addEventListener('keydown', (e) => {
  const tag = document.activeElement?.tagName;
  const isTyping = tag === 'INPUT' || tag === 'TEXTAREA';

  if (e.key === 'Escape' && modeOverlayEl.classList.contains('open')) {
    e.preventDefault();
    toggleModeMenu(false);
    return;
  }

  if (!isTyping && (e.key === '"' || e.code === 'Backquote')) {
    e.preventDefault();
    if (appMode !== 'study') {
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

function renderArrows() {
  arrowLayerEl.innerHTML = '';

  arrows.forEach(({ from, to }) => {
    const fromDisp = toDisplayCoords(from.r, from.c);
    const toDisp = toDisplayCoords(to.r, to.c);

    const x1 = fromDisp.dc * 100 + 50;
    const y1 = fromDisp.dr * 100 + 50;
    const x2 = toDisp.dc * 100 + 50;
    const y2 = toDisp.dr * 100 + 50;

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
    polygon.setAttribute('fill', 'rgba(234, 179, 8, 0.88)');
    polygon.setAttribute('stroke', 'rgba(180, 120, 0, 0.9)');
    polygon.setAttribute('stroke-width', '2');
    polygon.setAttribute('stroke-linejoin', 'round');

    arrowLayerEl.appendChild(polygon);
  });
}

function updateEvalBar() {
  const score = evaluateGrid(board);
  const clamped = Math.max(-15, Math.min(15, score));
  const percent = ((clamped + 15) / 30) * 100;

  evalFillEl.style.height = `${percent}%`;
  const formatted = (score >= 0 ? '+' : '') + score.toFixed(1);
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
  manualMatedSquares.clear();
  selectedSquare = null;
  arrows = [];
  setToolMode('move');
  renderBoard();
});

document.getElementById('empty-board').addEventListener('click', () => {
  pushUndoState();
  board = Array.from({ length: 8 }, () => Array(8).fill(null));
  turn = 'w';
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

initPalettes();
updateHistoryButtons();
renderBoard();
