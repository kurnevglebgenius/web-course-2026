function createGooseGame() {
  const size = 20;
  const directions = {
    ArrowUp: { x: 0, y: -1 },
    ArrowDown: { x: 0, y: 1 },
    ArrowLeft: { x: -1, y: 0 },
    ArrowRight: { x: 1, y: 0 }
  };

  let snake, direction, nextDirection, apple, score;

  function reset() {
    snake = [{ x: 9, y: 10 }, { x: 8, y: 10 }, { x: 7, y: 10 }];
    direction = directions.ArrowRight;
    nextDirection = direction;
    score = 0;
    apple = spawnApple();
  }

  function spawnApple() {
    const free = [];
    for (let y = 0; y < size; y += 1) {
      for (let x = 0; x < size; x += 1) {
        if (!snake.some((part) => part.x === x && part.y === y)) free.push({ x, y });
      }
    }
    return free[Math.floor(Math.random() * free.length)];
  }

  function checkCollision(head, body) {
    return head.x < 0 || head.x >= size || head.y < 0 || head.y >= size
      || body.some((part) => part.x === head.x && part.y === head.y);
  }

  function update() {
    direction = nextDirection;
    const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };
    const eats = head.x === apple.x && head.y === apple.y;
    // Если роста нет, последняя клетка хвоста успевает освободиться.
    const body = eats ? snake : snake.slice(0, -1);
    if (checkCollision(head, body)) return 'Игра окончена.';

    snake.unshift(head);
    if (eats) {
      score += 1;
      apple = spawnApple();
      if (!apple) return 'Игра окончена. Поле заполнено!';
    } else {
      snake.pop();
    }
    return '';
  }

  function turnTo(key) {
    const turn = directions[key];
    if (turn.x + direction.x === 0 && turn.y + direction.y === 0) return;
    nextDirection = turn;
  }

  reset();
  return {
    reset, update, turnTo,
    hasDirection: (key) => Object.hasOwn(directions, key),
    state: () => ({ snake, direction, apple, score })
  };
}

function createGooseView() {
  const canvas = document.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const scoreText = document.querySelector('#score');
  const statusText = document.querySelector('#status');
  const start = document.querySelector('#start');
  const screen = document.querySelector('.screen');
  const cell = 20;

  function draw({ snake, direction, apple, score }) {
    scoreText.textContent = 'Булочки: ' + score;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    snake.forEach((part, index) => {
      drawGoose(part, index === 0, direction);
    });
    if (apple) drawBun(apple);
  }

  function dot(x, y, radius, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawGoose(part, isHead, direction) {
    const x = part.x * cell + cell / 2;
    const y = part.y * cell + cell / 2;
    ctx.save();
    ctx.translate(x, y);
    if (isHead) ctx.rotate(Math.atan2(direction.y, direction.x));

    // Координаты рисунка отсчитываются от центра клетки.
    dot(-3, 2, 6, isHead ? '#fff3d4' : '#f6d79a');
    dot(3, -3, 4.5, '#fff3d4');
    ctx.fillStyle = '#eea13c';
    ctx.fillRect(6, -3, 4, 3);
    dot(4, -4, 1, '#222923');
    ctx.restore();
  }

  function drawBun(apple) {
    const x = apple.x * cell + cell / 2;
    const y = apple.y * cell + cell / 2;
    dot(x, y, 7.5, '#ef9d37');
    dot(x - 2, y - 2, 4, '#ffd47c');
    dot(x + 2, y + 2, 2, '#9d551f');
  }

  function showStart() {
    screen.classList.remove('is-over');
    start.disabled = true;
    statusText.textContent = 'Гусь вышел за булочками.';
  }

  function finish(message, score) {
    screen.classList.add('is-over');
    statusText.textContent = message + ' Итоговый счёт: ' + score + '.';
    start.textContent = 'Начать заново';
    start.disabled = false;
  }

  return { start, draw, showStart, finish };
}

function initGoose() {
  const game = createGooseGame();
  const view = createGooseView();
  const moveInterval = 150;
  let lastMoveTime;
  let running = false;

  function frame(time) {
    if (time - lastMoveTime >= moveInterval) {
      lastMoveTime = time - (time - lastMoveTime) % moveInterval;
      const result = game.update();
      const state = game.state();
      view.draw(state);
      if (result) {
        running = false;
        view.finish(result, state.score);
      }
    }
    if (running) requestAnimationFrame(frame);
  }

  document.addEventListener('keydown', (event) => {
    if (!running || !game.hasDirection(event.key)) return;
    event.preventDefault();
    game.turnTo(event.key);
  });

  document.querySelectorAll('[data-key]').forEach((button) => {
    button.addEventListener('click', () => {
      if (running) game.turnTo(button.dataset.key);
    });
  });

  view.start.addEventListener('click', () => {
    game.reset();
    view.draw(game.state());
    view.showStart();
    running = true;
    lastMoveTime = performance.now();
    requestAnimationFrame(frame);
  });

  view.draw(game.state());
}

initGoose();
