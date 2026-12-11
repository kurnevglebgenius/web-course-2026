function createSimon() {
  const sequence = [];
  let position = 0;
  let ready = false;

  function nextRound(buttonCount) {
    ready = false;
    position = 0;
    sequence.push(Math.floor(Math.random() * buttonCount));
    return sequence;
  }

  function play(number) {
    if (!ready) return 'wait';
    if (number !== sequence[position]) {
      ready = false;
      return 'lost';
    }
    position += 1;
    return position === sequence.length ? 'next' : 'continue';
  }

  return {
    nextRound,
    play,
    clear: () => { sequence.length = 0; },
    allowInput: () => { ready = true; },
    level: () => sequence.length
  };
}

function createSimonView() {
  const buttons = document.querySelectorAll('.board button');
  const start = document.querySelector('#start');
  const level = document.querySelector('#level');
  const statusText = document.querySelector('#status');

  function allowInput(allowed) {
    buttons.forEach((button) => { button.disabled = !allowed; });
  }

  function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function showSequence(sequence) {
    allowInput(false);
    level.textContent = 'Уровень: ' + sequence.length;
    statusText.textContent = 'Смотрите на кнопки.';
    for (const number of sequence) {
      await delay(250);
      buttons[number].classList.add('active');
      await delay(500);
      buttons[number].classList.remove('active');
    }
    statusText.textContent = 'Повторите последовательность.';
    allowInput(true);
  }

  function finish(result) {
    allowInput(false);
    statusText.textContent = 'Вы дошли до уровня ' + result + '.';
    start.disabled = false;
  }

  return { buttons, start, showSequence, finish };
}

function initSimon() {
  const game = createSimon();
  const view = createSimonView();

  async function nextRound() {
    await view.showSequence(game.nextRound(view.buttons.length));
    game.allowInput();
  }

  view.start.addEventListener('click', () => {
    view.start.disabled = true;
    game.clear();
    nextRound();
  });

  view.buttons.forEach((button, number) => {
    button.addEventListener('click', () => {
      const result = game.play(number);
      if (result === 'lost') view.finish(game.level());
      if (result === 'next') nextRound();
    });
  });
}

initSimon();
