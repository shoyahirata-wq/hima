const GRID = 3;
const TILE_SIZE = 100;
const IMAGE_SIZE = TILE_SIZE * GRID; // 300px

let tiles = [];     // tiles[boardPos] = tileNumber (8 = blank)
let blankPos = 8;
let moveCount = 0;
let timerInterval = null;
let seconds = 0;
let gameStarted = false;
let currentEmoji = '🐱';
let emojiImageUrl = '';

const board       = document.getElementById('board');
const movesEl     = document.getElementById('moves');
const timerEl     = document.getElementById('timer');
const shuffleBtn  = document.getElementById('shuffleBtn');
const winOverlay  = document.getElementById('winOverlay');
const winMessage  = document.getElementById('winMessage');
const playAgainBtn = document.getElementById('playAgainBtn');
const previewCanvas = document.getElementById('previewCanvas');

// --- Emoji image generation ---

function generateEmojiImage(emoji) {
  const canvas = document.createElement('canvas');
  canvas.width = IMAGE_SIZE;
  canvas.height = IMAGE_SIZE;
  const ctx = canvas.getContext('2d');
  ctx.font = `${IMAGE_SIZE * 0.85}px serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(emoji, IMAGE_SIZE / 2, IMAGE_SIZE / 2);
  return canvas.toDataURL();
}

function updatePreview() {
  const ctx = previewCanvas.getContext('2d');
  const size = previewCanvas.width;
  ctx.clearRect(0, 0, size, size);
  ctx.font = `${size * 0.85}px serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(currentEmoji, size / 2, size / 2);
}

// --- Tile / game logic ---

function initTiles() {
  tiles = Array.from({ length: GRID * GRID }, (_, i) => i);
  blankPos = GRID * GRID - 1;
}

function getNeighbors(pos) {
  const row = Math.floor(pos / GRID);
  const col = pos % GRID;
  const neighbors = [];
  if (row > 0)          neighbors.push(pos - GRID);
  if (row < GRID - 1)   neighbors.push(pos + GRID);
  if (col > 0)          neighbors.push(pos - 1);
  if (col < GRID - 1)   neighbors.push(pos + 1);
  return neighbors;
}

function swapTiles(a, b) {
  [tiles[a], tiles[b]] = [tiles[b], tiles[a]];
}

function shuffle() {
  initTiles();
  // 200回ランダムな合法手を繰り返してシャッフル（必ず解ける状態になる）
  let prevBlank = -1;
  for (let i = 0; i < 200; i++) {
    const neighbors = getNeighbors(blankPos).filter(n => n !== prevBlank);
    const chosen = neighbors[Math.floor(Math.random() * neighbors.length)];
    prevBlank = blankPos;
    swapTiles(chosen, blankPos);
    blankPos = chosen;
  }
  moveCount = 0;
  movesEl.textContent = '0';
  resetTimer();
  gameStarted = false;
  render();
}

function handleTileClick(pos) {
  if (!getNeighbors(blankPos).includes(pos)) return;

  if (!gameStarted) {
    startTimer();
    gameStarted = true;
  }

  swapTiles(pos, blankPos);
  blankPos = pos;
  moveCount++;
  movesEl.textContent = moveCount;
  render();

  if (checkWin()) {
    stopTimer();
    showWin();
  }
}

function checkWin() {
  return tiles.every((val, idx) => val === idx);
}

// --- Rendering ---

function render() {
  board.innerHTML = '';
  tiles.forEach((tileNum, pos) => {
    const div = document.createElement('div');
    const isBlank = tileNum === GRID * GRID - 1;
    div.className = 'tile' + (isBlank ? ' blank' : '');

    if (!isBlank) {
      const tileRow = Math.floor(tileNum / GRID);
      const tileCol = tileNum % GRID;
      div.style.backgroundImage = `url(${emojiImageUrl})`;
      div.style.backgroundSize = `${IMAGE_SIZE}px ${IMAGE_SIZE}px`;
      div.style.backgroundPosition = `-${tileCol * TILE_SIZE}px -${tileRow * TILE_SIZE}px`;
      div.addEventListener('click', () => handleTileClick(pos));
    }

    board.appendChild(div);
  });
}

// --- Timer ---

function startTimer() {
  timerInterval = setInterval(() => {
    seconds++;
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    timerEl.textContent = `${m}:${s.toString().padStart(2, '0')}`;
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
}

function resetTimer() {
  stopTimer();
  seconds = 0;
  timerEl.textContent = '0:00';
}

// --- Win screen ---

function showWin() {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  winMessage.textContent = `手数: ${moveCount}回 ／ 時間: ${m}:${s.toString().padStart(2, '0')}`;
  winOverlay.classList.remove('hidden');
}

// --- Event listeners ---

document.querySelectorAll('.animal-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.animal-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentEmoji = btn.dataset.emoji;
    emojiImageUrl = generateEmojiImage(currentEmoji);
    updatePreview();
    shuffle();
  });
});

shuffleBtn.addEventListener('click', shuffle);

playAgainBtn.addEventListener('click', () => {
  winOverlay.classList.add('hidden');
  shuffle();
});

// --- Init ---
emojiImageUrl = generateEmojiImage(currentEmoji);
updatePreview();
shuffle();
