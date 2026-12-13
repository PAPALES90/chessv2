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

let board = cloneGrid(START_FEN_ROWS);
let turn = 'w'; // 'w' | 'b'
let flipped = false;
let mode = 'move'; // 'move' | 'place' | 'erase' | 'mate'
let selectedPieceCode = null;
let selectedSquare = null; // { r, c }
let dragSource = null; // { r, c }
let isDraggingPiece = false;
let arrows = []; // { from: {r,c}, to: {r,c} }
let rightDragStart = null;
let manualMatedSquares = new Set(); // "r,c"

let undoStack = [];
let redoStack = [];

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
  if (undoStack.length === 0) return;
  redoStack.push(snapshotState());
  const prev = undoStack.pop();
  restoreState(prev);
}

function redo() {
  if (redoStack.length === 0) return;
  undoStack.push(snapshotState());
  const next = redoStack.pop();
  restoreState(next);
}

function updateHistoryButtons() {
  undoBtn.disabled = undoStack.length === 0;
  redoBtn.disabled = redoStack.length === 0;
}

function findKing(grid, color) {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (grid[r][c] === `${color}k`) {
        return { r, c };
      }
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
    if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
      if (grid[nr][nc] === `${byColor}n`) return true;
    }
  }

  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = targetR + dr;
      const nc = targetC + dc;
      if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
        if (grid[nr][nc] === `${byColor}k`) return true;
      }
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

function hasAnyLegalEscape(grid, color) {
  const enemy = color === 'w' ? 'b' : 'w';
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = grid[r][c];
      if (!piece || piece[0] !== color) continue;

      const candidates = getPseudoLegalMovesForSquare(grid, r, c);
      for (const m of candidates) {
        const copy = cloneGrid(grid);
        copy[m.r][m.c] = piece;
        copy[r][c] = null;
        const kingPos = findKing(copy, color);
        if (kingPos && !isSquareAttacked(copy, kingPos.r, kingPos.c, enemy)) {
          return true;
        }
      }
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

  for (const key of manualMatedSquares) {
    const [r, c] = key.split(',').map(Number);
    if (isKing(board[r]?.[c])) {
      mated.add(key);
    } else {
      manualMatedSquares.delete(key);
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
        const ch = code[0] === 'w' ? code[1].toUpperCase() : code[1].toLowerCase();
        rowStr += ch;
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
        const count = Number(ch);
        for (let i = 0; i < count; i++) row.push(null);
      } else {
        const lower = ch.toLowerCase();
        if (!validTypes.has(lower)) return false;
        const color = ch === ch.toUpperCase() ? 'w' : 'b';
        row.push(`${color}${lower}`);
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
  const types = ['p', 'n', 'b', 'r', 'q', 'k'];

  types.forEach(t => {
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
      setMode('move');
      return;
    }
    setMode('place');
    el.classList.add('active');
    selectedPieceCode = code;
    selectedSquare = null;
  });
  return el;
}

function setMode(newMode) {
  mode = newMode;
  document.getElementById('tool-move').classList.toggle('active', mode === 'move');
  document.getElementById('tool-erase').classList.toggle('active', mode === 'erase');
  document.getElementById('tool-mate').classList.toggle('active', mode === 'mate');

  if (mode !== 'place') {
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

function executeMove(from, to) {
  if (from.r === to.r && from.c === to.c) return;
  const movingPiece = board[from.r][from.c];
  if (!movingPiece) return;

  if (isKing(board[to.r][to.c])) {
    selectedSquare = null;
    renderBoard();
    return;
  }

  pushUndoState();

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
  renderBoard();
}

function placePieceAt(r, c, code) {
  if (isKing(board[r][c])) return;
  if (board[r][c] === code) return;

  pushUndoState();
  board[r][c] = code;
  manualMatedSquares.delete(sqKey(r, c));
  renderBoard();
}

function erasePieceAt(r, c) {
  if (!board[r][c]) return;
  pushUndoState();
  board[r][c] = null;
  manualMatedSquares.delete(sqKey(r, c));
  selectedSquare = null;
  renderBoard();
}

function toggleManualMate(r, c) {
  if (!isKing(board[r][c])) return;
  pushUndoState();
  const key = sqKey(r, c);
  if (manualMatedSquares.has(key)) {
    manualMatedSquares.delete(key);
  } else {
    manualMatedSquares.add(key);
  }
  renderBoard();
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

function updateTurnUI() {
  turnDotEl.className = `turn-dot ${turn === 'w' ? 'white' : 'black'}`;
  turnLabelEl.textContent = turn === 'w' ? 'Sıra: Beyaz' : 'Sıra: Siyah';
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

      sq.className = `square ${isLight ? 'light' : 'dark'}${isMatedSquare ? ' checkmate' : ''}`;
      sq.dataset.r = r;
      sq.dataset.c = c;

      const isHiddenByDrag =
        isDraggingPiece && dragSource && dragSource.r === r && dragSource.c === c;

      if (!isHiddenByDrag && selectedSquare && selectedSquare.r === r && selectedSquare.c === c) {
        sq.classList.add('selected');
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
        }

        if (mode === 'mate') {
          toggleManualMate(r, c);
          return;
        }

        if (mode === 'erase') {
          erasePieceAt(r, c);
          return;
        }

        if (mode === 'place' && selectedPieceCode) {
          placePieceAt(r, c, selectedPieceCode);
          return;
        }

        if (selectedSquare && !(selectedSquare.r === r && selectedSquare.c === c)) {
          executeMove(selectedSquare, { r, c });
          return;
        }

        if (board[r][c]) {
          dragSource = { r, c };
          isDraggingPiece = false;
        }
      });

      boardEl.appendChild(sq);
    }
  }

  updateTurnUI();
  updateEvalBar();
  renderArrows();
  fenInputEl.value = boardToFEN();
}

window.addEventListener('mousemove', (e) => {
  if (!dragSource || mode !== 'move') return;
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
      if (existingIndex >= 0) {
        arrows.splice(existingIndex, 1);
      } else {
        arrows.push({ from: { ...rightDragStart }, to: target });
      }
      renderArrows();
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

window.addEventListener('keydown', (e) => {
  if (document.activeElement === fenInputEl) return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
    e.preventDefault();
    if (e.shiftKey) {
      redo();
    } else {
      undo();
    }
  } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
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
  let score = 0;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const code = board[r][c];
      if (!code) continue;

      const color = code[0];
      const type = code[1];
      let val = PIECE_VALUES[type] || 0;

      const centerDist = Math.abs(3.5 - r) + Math.abs(3.5 - c);
      val += Math.max(0, (4 - centerDist) * 0.08);

      score += color === 'w' ? val : -val;
    }
  }

  const clamped = Math.max(-15, Math.min(15, score));
  const percent = ((clamped + 15) / 30) * 100;

  evalFillEl.style.height = `${percent}%`;
  const formatted = (score >= 0 ? '+' : '') + score.toFixed(1);
  evalScoreEl.textContent = formatted;
  evalScoreEl.style.color = percent > 12 ? '#18181b' : '#f4f4f5';
}

document.getElementById('tool-move').addEventListener('click', () => setMode('move'));
document.getElementById('tool-erase').addEventListener('click', () => setMode('erase'));
document.getElementById('tool-mate').addEventListener('click', () => setMode('mate'));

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
    setTimeout(() => {
      fenInputEl.style.borderColor = '';
    }, 900);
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
    setTimeout(() => {
      btn.textContent = oldText;
    }, 1000);
  } catch (_) {}
});

document.getElementById('reset-board').addEventListener('click', () => {
  pushUndoState();
  board = cloneGrid(START_FEN_ROWS);
  turn = 'w';
  manualMatedSquares.clear();
  selectedSquare = null;
  arrows = [];
  setMode('move');
  renderBoard();
});

document.getElementById('empty-board').addEventListener('click', () => {
  pushUndoState();
  board = Array.from({ length: 8 }, () => Array(8).fill(null));
  turn = 'w';
  manualMatedSquares.clear();
  selectedSquare = null;
  arrows = [];
  setMode('move');
  renderBoard();
});

initPalettes();
updateHistoryButtons();
renderBoard();
