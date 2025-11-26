// Configuração de jogo
const GAME = document.getElementById('game');
const coupleEl = document.getElementById('couple');
const countEl = document.getElementById('count');
const modal = document.getElementById('modal');
const downloadBtn = document.getElementById('download');
const rsvpBtn = document.getElementById('rsvp');

let collected = 0;
const TOTAL = 5;

const TILE_SIZE = 30;
let gameWidth, gameHeight, gridCols, gridRows;
let snake = [];
let food = { x: 0, y: 0 };
let dx = 1, dy = 0;
let nextDx = dx, nextDy = dy;
let gameLoopInterval;
const GAME_SPEED = 150;

// Variáveis para toque
let touchStartX = 0;
let touchStartY = 0;

function updateGridSize() {
  gameWidth = GAME.clientWidth;
  gameHeight = GAME.clientHeight - 90;
  gridCols = Math.floor(gameWidth / TILE_SIZE);
  gridRows = Math.floor(gameHeight / TILE_SIZE);
}

function initGameState() {
  snake = [{ x: Math.floor(gridCols / 2), y: Math.floor(gridRows / 2) }];
  dx = 1; dy = 0;
  nextDx = dx; nextDy = dy;
  collected = 0;
  countEl.innerText = collected;
}

function draw() {
  // Limpa corpo + comida
  document.querySelectorAll('.snake-segment, .food').forEach(el => el.remove());

  // Cabeça (casal)
  coupleEl.style.left = snake[0].x * TILE_SIZE + 'px';
  coupleEl.style.top = snake[0].y * TILE_SIZE + 'px';

  // Corpo (casais anteriores)
  for (let i = 1; i < snake.length; i++) {
    const segment = document.createElement('div');
    segment.className = 'snake-segment';
    segment.innerText = "❤";
    segment.style.left = snake[i].x * TILE_SIZE + "px";
    segment.style.top = snake[i].y * TILE_SIZE + "px";
    GAME.appendChild(segment);
  }

  // Comida (coração)
  const foodEl = document.createElement('div');
  foodEl.className = 'food';
  foodEl.innerText = "💖";
  foodEl.style.left = food.x * TILE_SIZE + "px";
  foodEl.style.top = food.y * TILE_SIZE + "px";
    GAME.appendChild(foodEl);
}

function placeFood() {
  let newFood;
  do {
    newFood = {
      x: Math.floor(Math.random() * gridCols),
      y: Math.floor(Math.random() * gridRows)
    };
  } while (snake.some(s => s.x === newFood.x && s.y === newFood.y));
  food = newFood;
}

function changeDirection(newDx, newDy) {
  if (dx !== -newDx || dy !== -newDy) {
    nextDx = newDx;
    nextDy = newDy;
  }
}

function handleKeyDown(e) {
  switch (e.key) {
    case 'ArrowUp': case 'w': changeDirection(0, -1); break;
    case 'ArrowDown': case 's': changeDirection(0, 1); break;
    case 'ArrowLeft': case 'a': changeDirection(-1, 0); break;
    case 'ArrowRight': case 'd': changeDirection(1, 0); break;
  }
}

GAME.addEventListener('touchstart', e => {
  touchStartX = e.touches[0].clientX;
  touchStartY = e.touches[0].clientY;
});

GAME.addEventListener('touchmove', e => {
  e.preventDefault();
});

GAME.addEventListener('touchend', e => {
  const touchEndX = e.changedTouches[0].clientX;
  const touchEndY = e.changedTouches[0].clientY;
  const dxp = touchEndX - touchStartX;
  const dyp = touchEndY - touchStartY;
  if (Math.abs(dxp) > Math.abs(dyp)) {
    if (dxp > 0) changeDirection(1, 0);
    else changeDirection(-1, 0);
  } else {
    if (dyp > 0) changeDirection(0, 1);
    else changeDirection(0, -1);
  }
});

function moveSnake() {
  dx = nextDx;
  dy = nextDy;

  const head = { x: snake[0].x + dx, y: snake[0].y + dy };

  // Colisão com limites
  if (head.x < 0 || head.x >= gridCols || head.y < 0 || head.y >= gridRows) {
    gameOver(false);
    return;
  }

  // Colisão com corpo
  if (snake.some((seg, idx) => idx !== 0 && seg.x === head.x && seg.y === head.y)) {
    gameOver(false);
    return;
  }

  snake.unshift(head);

  // Comer comida?
  if (head.x === food.x && head.y === food.y) {
    collected++;
    countEl.innerText = collected;
    playBeep(400 + Math.random() * 300, 0.08);
    if (collected >= TOTAL) {
      gameOver(true);
      return;
    } else {
      placeFood();
    }
  } else {
    snake.pop();
  }

  draw();
}

function startGame() {
  clearInterval(gameLoopInterval);
  updateGridSize();
  initGameState();
  placeFood();
  draw();
  document.addEventListener('keydown', handleKeyDown);
  gameLoopInterval = setInterval(moveSnake, GAME_SPEED);
}

function gameOver(win) {
  clearInterval(gameLoopInterval);
  document.removeEventListener('keydown', handleKeyDown);
  if (win) {
    showInvite();
  } else {
    alert('Game Over! Tente novamente para coletar os corações.');
    startGame();
  }
}

function playBeep(freq, vol) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.value = freq;
    g.gain.value = vol;
    o.connect(g);
    g.connect(ctx.destination);
    o.start();
    setTimeout(() => { o.stop(); ctx.close(); }, 120);
  } catch (e) { /* ignore */ }
}

function showInvite() {
  modal.style.display = 'flex';
}

rsvpBtn.addEventListener('click', () => {
  alert('Obrigado! Sua confirmação foi registrada (demonstração).');
});

downloadBtn.addEventListener('click', () => {
  const canvas = document.getElementById('exportCanvas');
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff8f4';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  roundRect(ctx, 60, 60, canvas.width - 120, canvas.height - 120, 20, true, false);

  ctx.font = '48px serif';
  ctx.fillStyle = '#c06c84';
  ctx.fillText('Você está convidado!', 120, 160);

  ctx.font = 'bold 36px serif';
  ctx.fillStyle = '#3b2f2f';
  ctx.fillText('Denis & Ingrid', 120, 230);

  ctx.font = '24px serif';
  ctx.fillStyle = '#5b4146';
  ctx.fillText('12 de Abril de 2026 — Igreja das Flores, Campinas', 120, 280);

  const msg = 'Venha celebrar conosco. Sua presença tornará nosso dia ainda mais especial.';
  wrapText(ctx, msg, 120, 340, canvas.width - 260, 26);

  ctx.font = '18px serif';
  ctx.fillStyle = '#80606a';
  ctx.fillText('RSVP: link-ou-contato-aqui', 120, canvas.height - 100);

  for (let i = 0; i < 6; i++) {
    drawHeart(ctx, canvas.width - 180 + Math.sin(i) * 30, 140 + i * 38, 14 + i % 3 * 6);
  }

  const url = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = url;
  a.download = 'convite-casamento.png';
  document.body.appendChild(a);
  a.click();
  a.remove();
});

function roundRect(ctx, x, y, w, h, r, fill = false, stroke = true) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  if (fill) ctx.fill();
  if (stroke) ctx.stroke();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + ' ';
    const metrics = ctx.measureText(testLine);
    const testWidth = metrics.width;
    if (testWidth > maxWidth && n > 0) {
      ctx.fillText(line, x, y);
      line = words[n] + ' ';
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line, x, y);
}

function drawHeart(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 20, size / 20);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-10, -12, -20, -6, -20, 2);
  ctx.bezierCurveTo(-20, 14, -4, 24, 0, 32);
  ctx.bezierCurveTo(4, 24, 20, 14, 20, 2);
  ctx.bezierCurveTo(20, -6, 10, -12, 0, 0);
  ctx.closePath();
  ctx.fillStyle = '#f67280';
  ctx.fill();
  ctx.restore();
}

window.addEventListener('load', startGame);
window.addEventListener('resize', startGame);