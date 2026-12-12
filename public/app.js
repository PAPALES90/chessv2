const PIECE_UNICODE = {
  wk: '♔', wq: '♕', wr: '♖', wb: '♗', wn: '♘', wp: '♙',
  bk: '♚', bq: '♛', br: '♜', bb: '♝', bn: '♞', bp: '♟'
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
  ['br','bn','bb','bq','bk','bb','bn','br'],
  ['bp','bp','bp','bp','bp','bp','bp','bp'],
  [null,null,null,null,null,null,null,null],
  [null,null,null,null,null,null,null,null],
  [null,null,null,null,null,null,null,null],
  [null,null,null,null,null,null,null,null],
  ['wp','wp','wp','wp','wp','wp','wp','wp'],
  ['wr','wn','wb','wq','wk','wb','wn','wr']
];

let board = cloneGrid(START_FEN_ROWS);
let mode = 'move'; // 'move' | 'place'
let selectedPieceCode = null;
let selectedSquare = null; // { r, c }
let dragSource = null; // { r, c }
let isDraggingPiece = false;
let arrows = []; // { from: {r,c}, to: {r,c} }
let rightDragStart = null;

const boardEl = document.getElementById('board');
const arrowLayerEl = document.getElementById('arrow-layer');
const evalFillEl = document.getElementById('eval-fill');
const evalScoreEl = document.getElementById('eval-score');
const floatingPieceEl = document.getElementById('floating-piece');

function cloneGrid(grid) {
  return grid.map(row => [...row]);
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
  el.textContent = PIECE_UNICODE[code];
  el.title = code;
  el.addEventListener('click', () => {
    const alreadyActive = el.classList.contains('active');
    document.querySelectorAll('.palette-item').forEach(i => i.classList.remove('active'));
    if (alreadyActive) {
      selectedPieceCode = null;
      setMode('move');
      return;
    }
    el.classList.add('active');
    selectedPieceCode = code;
    selectedSquare = null;
    setMode('place');
  });
  return el;
}

function setMode(newMode) {
  mode = newMode;
  document.getElementById('tool-move').classList.toggle('active', mode === 'move');
  if (mode !== 'place') {
    document.querySelectorAll('.palette-item').forEach(i => i.classList.remove('active'));
    selectedPieceCode = null;
  }
}

function showFloatingPiece(code, x, y) {
  floatingPieceEl.textContent = PIECE_UNICODE[code];
  floatingPieceEl.className = `floating-piece ${code[0]}`;
  floatingPieceEl.style.left = `${x}px`;
  floatingPieceEl.style.top = `${y}px`;
  floatingPieceEl.style.display = 'flex';
}

function hideFloatingPiece() {
  floatingPieceEl.style.display = 'none';
  floatingPieceEl.textContent = '';
}

function executeMove(from, to) {
  if (from.r === to.r && from.c === to.c) return;
  const movingPiece = board[from.r][from.c];
  if (!movingPiece) return;

  board[to.r][to.c] = movingPiece;
  board[from.r][from.c] = null;
  selectedSquare = null;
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
  const c = Math.min(7, Math.max(0, Math.floor(((clientX - rect.left) / rect.width) * 8)));
  const r = Math.min(7, Math.max(0, Math.floor(((clientY - rect.top) / rect.height) * 8)));
  return { r, c };
}

function renderBoard() {
  boardEl.innerHTML = '';

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const sq = document.createElement('div');
      const isLight = (r + c) % 2 === 0;
      sq.className = `square ${isLight ? 'light' : 'dark'}`;
      sq.dataset.r = r;
      sq.dataset.c = c;

      const isHiddenByDrag =
        isDraggingPiece && dragSource && dragSource.r === r && dragSource.c === c;

      if (!isHiddenByDrag && selectedSquare && selectedSquare.r === r && selectedSquare.c === c) {
        sq.classList.add('selected');
      }

      const code = board[r][c];
      if (code && !isHiddenByDrag) {
        const piece = document.createElement('span');
        piece.className = `piece ${code[0]}`;
        piece.textContent = PIECE_UNICODE[code];
        sq.appendChild(piece);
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

        if (mode === 'place' && selectedPieceCode) {
          board[r][c] = selectedPieceCode;
          renderBoard();
          return;
        }

        // 'move' modu: önce seçili kare varsa hedefe oyna, yoksa sürükleme başlat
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

  updateEvalBar();
  renderArrows();
}

window.addEventListener('mousemove', (e) => {
  if (!dragSource || mode !== 'move') return;
  const pieceCode = board[dragSource.r][dragSource.c];
  if (!pieceCode) return;

  if (!isDraggingPiece) {
    isDraggingPiece = true;
    renderBoard();
  }
  showFloatingPiece(pieceCode, e.clientX, e.clientY);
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
    const target = getSquareFromClientXY(e.clientX, e.clientY);
    const wasDragging = isDraggingPiece;

    dragSource = null;
    isDraggingPiece = false;
    hideFloatingPiece();

    if (target && (target.r !== undefined && target.c !== undefined)) {
      const sameSquare =
        selectedSquare && selectedSquare.r === target.r && selectedSquare.c === target.c;
      const clickedSourceAgain =
        !wasDragging &&
        board[target.r][target.c] &&
        (!selectedSquare || (selectedSquare.r === target.r && selectedSquare.c === target.c));

      if (wasDragging) {
        if (target.r !== Math.floor(((e.clientY - boardEl.getBoundingClientRect().top) / boardEl.getBoundingClientRect().height) * 8) || true) {
          // Zaten target hesaplandı
        }
        // Sürükleme bırakıldı
        const src = getSquareFromClientXY(e.clientX, e.clientY);
        renderBoard();
        if (src) {
          // Kaynak kareyi bulmak için önceki değeri tutalım
        }
      } else if (clickedSourceAgain) {
        selectedSquare = sameSquare ? null : { r: target.r, c: target.c };
        renderBoard();
      } else if (selectedSquare) {
        executeMove(selectedSquare, target);
      }
    } else {
      renderBoard();
    }
  }
});

// Sürükleme bırakma mantığını tek ve net hale getirelim
let activeDragOrigin = null;

boardEl.addEventListener('mousedown', (e) => {
  if (e.button !== 0 || mode !== 'move') return;
  const sq = getSquareFromClientXY(e.clientX, e.clientY);
  if (!sq) return;
  if (!selectedSquare && board[sq.r][sq.c]) {
    activeDragOrigin = { r: sq.r, c: sq.c };
  }
}, true);

window.addEventListener('mouseup', (e) => {
  if (e.button !== 0 || !activeDragOrigin) return;
  const origin = activeDragOrigin;
  activeDragOrigin = null;

  const dropSq = getSquareFromClientXY(e.clientX, e.clientY);
  if (dropSq && (dropSq.r !== origin.r || dropSq.c !== origin.c)) {
    executeMove(origin, dropSq);
  }
});

function renderArrows() {
  arrowLayerEl.innerHTML = '';

  arrows.forEach(({ from, to }) => {
    const x1 = from.c * 100 + 50;
    const y1 = from.r * 100 + 50;
    const x2 = to.c * 100 + 50;
    const y2 = to.r * 100 + 50;

    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 1) return;

    const ux = dx / len;
    const uy = dy / len;
    const px = -uy;
    const py = ux;

    // Tek parça temiz ok geometrisi (gövde + üçgen uç)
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
  evalScoreEl.style.color = percent > 50 ? '#18181b' : '#f4f4f5';
}

document.getElementById('tool-move').addEventListener('click', () => setMode('move'));
document.getElementById('clear-arrows').addEventListener('click', () => {
  arrows = [];
  renderArrows();
});
document.getElementById('reset-board').addEventListener('click', () => {
  board = cloneGrid(START_FEN_ROWS);
  selectedSquare = null;
  arrows = [];
  renderBoard();
});
document.getElementById('empty-board').addEventListener('click', () => {
  board = Array.from({ length: 8 }, () => Array(8).fill(null));
  selectedSquare = null;
  arrows = [];
  renderBoard();
});

initPalettes();
renderBoard();
