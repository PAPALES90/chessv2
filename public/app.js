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

const NOTATION_PREFIX = {
  k: 'K',
  q: 'Q',
  r: 'R',
  b: 'B',
  n: 'N',
  p: ''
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

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

let board = cloneGrid(START_FEN_ROWS);
let mode = 'move'; // 'move' | 'place' | 'erase'
let selectedPieceCode = null;
let selectedSquare = null; // { r, c }
let dragSource = null; // { r, c }
let didDragMove = false;
let arrows = []; // { from: {r,c}, to: {r,c} }
let rightDragStart = null;
let moveHistory = [];

const boardEl = document.getElementById('board');
const arrowLayerEl = document.getElementById('arrow-layer');
const evalFillEl = document.getElementById('eval-fill');
const evalScoreEl = document.getElementById('eval-score');
const moveHistoryEl = document.getElementById('move-history');

function cloneGrid(grid) {
  return grid.map(row => [...row]);
}

function squareName(r, c) {
  return `${FILES[c]}${8 - r}`;
}

function formatMove(pieceCode, from, to, capturedCode) {
  const color = pieceCode[0] === 'w' ? 'B' : 'S';
  const type = pieceCode[1];
  const prefix = NOTATION_PREFIX[type];
  const target = squareName(to.r, to.c);

  if (capturedCode) {
    const captureBase = type === 'p' ? `${FILES[from.c]}x` : `${prefix}x`;
    return `${color}: ${captureBase}${target} (${squareName(from.r, from.c)}→${target})`;
  }
  return `${color}: ${prefix}${target} (${squareName(from.r, from.c)}→${target})`;
}

function renderHistory() {
  moveHistoryEl.innerHTML = '';
  moveHistory.forEach((entry) => {
    const li = document.createElement('li');
    li.textContent = entry;
    moveHistoryEl.appendChild(li);
  });
  moveHistoryEl.scrollTop = moveHistoryEl.scrollHeight;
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
  document.getElementById('tool-erase').classList.toggle('active', mode === 'erase');
  if (mode !== 'place') {
    document.querySelectorAll('.palette-item').forEach(i => i.classList.remove('active'));
    selectedPieceCode = null;
  }
}

function executeMove(from, to) {
  if (from.r === to.r && from.c === to.c) return;
  const movingPiece = board[from.r][from.c];
  if (!movingPiece) return;

  const targetPiece = board[to.r][to.c];
  board[to.r][to.c] = movingPiece;
  board[from.r][from.c] = null;
  selectedSquare = null;

  moveHistory.push(formatMove(movingPiece, from, to, targetPiece));
  renderHistory();
  renderBoard();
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

      if (selectedSquare && selectedSquare.r === r && selectedSquare.c === c) {
        sq.classList.add('selected');
      }

      const code = board[r][c];
      if (code) {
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

        if (mode === 'erase') {
          if (board[r][c]) {
            board[r][c] = null;
            renderBoard();
          }
          return;
        }

        if (mode === 'place' && selectedPieceCode) {
          board[r][c] = selectedPieceCode;
          renderBoard();
          return;
        }

        // 'move' modu: sürükleme başlatma veya tıklama ile oynatma
        didDragMove = false;
        if (selectedSquare) {
          if (selectedSquare.r === r && selectedSquare.c === c) {
            selectedSquare = null;
            renderBoard();
          } else {
            executeMove(selectedSquare, { r, c });
          }
        } else if (board[r][c]) {
          dragSource = { r, c };
        }
      });

      sq.addEventListener('mouseup', (e) => {
        if (e.button === 2 && rightDragStart) {
          if (rightDragStart.r !== r || rightDragStart.c !== c) {
            arrows.push({ from: rightDragStart, to: { r, c } });
            renderArrows();
          }
          rightDragStart = null;
          return;
        }

        if (e.button === 0 && dragSource) {
          if (dragSource.r !== r || dragSource.c !== c) {
            didDragMove = true;
            executeMove(dragSource, { r, c });
          } else if (!didDragMove) {
            selectedSquare = { r, c };
            renderBoard();
          }
          dragSource = null;
        }
      });

      boardEl.appendChild(sq);
    }
  }

  updateEvalBar();
  renderArrows();
}

window.addEventListener('mouseup', () => {
  dragSource = null;
  rightDragStart = null;
});

function renderArrows() {
  arrowLayerEl.innerHTML = `
    <defs>
      <marker id="arrowhead" markerWidth="4" markerHeight="4" refX="2.2" refY="2" orient="auto">
        <polygon points="0 0, 4 2, 0 4" fill="rgba(234, 179, 8, 0.85)" />
      </marker>
    </defs>
  `;

  arrows.forEach(({ from, to }) => {
    const x1 = from.c * 100 + 50;
    const y1 = from.r * 100 + 50;
    const x2 = to.c * 100 + 50;
    const y2 = to.r * 100 + 50;

    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', x1);
    line.setAttribute('y1', y1);
    line.setAttribute('x2', x2);
    line.setAttribute('y2', y2);
    line.setAttribute('stroke', 'rgba(234, 179, 8, 0.85)');
    line.setAttribute('stroke-width', '14');
    line.setAttribute('stroke-linecap', 'round');
    line.setAttribute('marker-end', 'url(#arrowhead)');
    arrowLayerEl.appendChild(line);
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
document.getElementById('tool-erase').addEventListener('click', () => setMode('erase'));
document.getElementById('clear-arrows').addEventListener('click', () => {
  arrows = [];
  renderArrows();
});
document.getElementById('clear-history').addEventListener('click', () => {
  moveHistory = [];
  renderHistory();
});
document.getElementById('reset-board').addEventListener('click', () => {
  board = cloneGrid(START_FEN_ROWS);
  selectedSquare = null;
  arrows = [];
  moveHistory = [];
  renderHistory();
  renderBoard();
});
document.getElementById('empty-board').addEventListener('click', () => {
  board = Array.from({ length: 8 }, () => Array(8).fill(null));
  selectedSquare = null;
  arrows = [];
  moveHistory = [];
  renderHistory();
  renderBoard();
});

initPalettes();
renderBoard();
