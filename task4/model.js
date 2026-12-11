function createGame() {
  let secret;
  let history;
  let won;

  function generateSecret() {
    const digits = '0123456789'.split('');
    return Array.from({ length: 4 }, () => {
      const index = Math.floor(Math.random() * digits.length);
      return digits.splice(index, 1)[0];
    }).join('');
  }

  function validateGuess(guess) {
    if (guess.length !== 4) return 'Введите ровно 4 цифры.';
    if (!/^[0-9]{4}$/.test(guess)) return 'Используйте только цифры от 0 до 9.';
    if (new Set(guess).size !== 4) return 'Все четыре цифры должны быть разными.';
    return '';
  }

  function countBullsAndCows(number, guess) {
    let bulls = 0;
    let cows = 0;
    [...guess].forEach((digit, index) => {
      if (digit === number[index]) bulls += 1;
      else if (number.includes(digit)) cows += 1;
    });
    return { bulls, cows };
  }

  function reset() {
    secret = generateSecret();
    history = [];
    won = false;
  }

  function play(guess) {
    const error = validateGuess(guess);
    if (error) return { error };

    const { bulls, cows } = countBullsAndCows(secret, guess);
    history.push({ guess, bulls, cows });
    won = bulls === 4;
    return { bulls, cows };
  }

  function state() {
    return { history, won };
  }

  reset();
  return { reset, play, state, validateGuess, countBullsAndCows };
}
