// @vitest-environment node
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { afterAll, expect, test } from 'vitest';

const folder = new URL('../../task4/', import.meta.url);
const { window } = new JSDOM('', { runScripts: 'outside-only' });
window.eval(readFileSync(new URL('model.js', folder), 'utf8'));
const game = window.createGame();
afterAll(() => window.close());

test.each([
  ['1234', 4, 0],
  ['4321', 0, 4],
  ['5678', 0, 0],
  ['1243', 2, 2]
])('секрет 1234 и попытка %s дают %i быков и %i коров', (guess, bulls, cows) => {
  expect(game.countBullsAndCows('1234', guess)).toEqual({ bulls, cows });
});

test('валидация принимает четыре разные цифры и отклоняет неверные попытки', () => {
  expect(game.validateGuess('0123')).toBe('');
  for (const invalid of ['123', '1a34', '1123']) {
    expect(game.validateGuess(invalid)).not.toBe('');
  }
});
