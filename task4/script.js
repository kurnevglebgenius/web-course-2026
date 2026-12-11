function createView() {
  const form = document.querySelector('#guess-form');
  const input = document.querySelector('#guess-input');
  const checkButton = document.querySelector('#check-button');
  const restartButton = document.querySelector('#restart-button');
  const historyList = document.querySelector('#history');
  const attempts = document.querySelector('#attempt-count');
  const message = document.querySelector('#message');
  const emptyHistory = document.querySelector('#empty-history');

  function render({ history, won }) {
    historyList.replaceChildren(...history.map((attempt) => {
      const row = document.createElement('li');
      row.textContent = `${attempt.guess} — Быки: ${attempt.bulls} · Коровы: ${attempt.cows}`;
      return row;
    }));
    attempts.textContent = history.length;
    emptyHistory.hidden = history.length > 0;
    input.disabled = won;
    checkButton.disabled = won;
  }

  function showMessage(text, kind = '') {
    message.textContent = text;
    message.className = kind ? 'message ' + kind : 'message';
    if (kind === 'error') input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }

  return { form, input, restartButton, render, showMessage };
}

function initGame() {
  const game = createGame();
  const view = createView();

  function showNewGame() {
    view.input.value = '';
    view.showMessage('Число загадано. Сделайте первую попытку.');
    view.render(game.state());
    view.input.focus();
  }

  view.form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (game.state().won) return;

    const { error, bulls, cows } = game.play(view.input.value);
    if (error) {
      view.showMessage(error, 'error');
      view.input.focus();
      return;
    }

    const { history, won } = game.state();
    view.input.value = '';
    view.render({ history, won });
    if (won) {
      view.showMessage(`Победа! Угадано за ${history.length} попыток`, 'success');
      view.restartButton.focus();
    } else {
      view.showMessage(`Быки: ${bulls}. Коровы: ${cows}. Попробуйте ещё.`);
      view.input.focus();
    }
  });

  view.input.addEventListener('input', () => {
    if (view.input.hasAttribute('aria-invalid')) {
      view.showMessage('Четыре разные цифры. Начальный ноль допустим.');
    }
  });

  view.restartButton.addEventListener('click', () => {
    game.reset();
    showNewGame();
  });
  showNewGame();
}

initGame();
