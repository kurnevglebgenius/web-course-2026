import { getDb } from './db.js';

const select = `SELECT t.*, c.name AS category, c.type
  FROM transactions t JOIN categories c ON c.id = t.category_id`;
const types = ['income', 'expense'];

function fail(status, message) {
  throw Object.assign(new Error(message), { status });
}

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function categories() {
  return getDb().prepare('SELECT * FROM categories ORDER BY id').all();
}

export function addCategory(body) {
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  if (!name || !types.includes(body.type)) fail(400, 'Укажите название и тип категории.');
  const db = getDb();
  const result = db.prepare('INSERT INTO categories(name, type) VALUES (?, ?)').run(name, body.type);
  return { id: Number(result.lastInsertRowid), name, type: body.type };
}

export function transactions({ category_id, type, from, to }) {
  const where = [];
  const values = [];
  function add(condition, value) {
    where.push(condition);
    values.push(value);
  }
  if (category_id) {
    const id = Number(category_id);
    if (!Number.isSafeInteger(id) || id < 1) fail(400, 'Неверный ID категории.');
    add('t.category_id = ?', id);
  }
  if (type) {
    if (!types.includes(type)) fail(400, 'Неверный тип операции.');
    add('c.type = ?', type);
  }
  if (from && !validDate(from) || to && !validDate(to) || from && to && from > to) {
    fail(400, 'Проверьте диапазон дат.');
  }
  if (from) add('t.date >= ?', from);
  if (to) add('t.date <= ?', to);
  const conditions = where.length ? ' WHERE ' + where.join(' AND ') : '';
  return getDb().prepare(select + conditions + ' ORDER BY t.date DESC, t.id DESC').all(...values);
}

export function transaction(id) {
  const row = getDb().prepare(select + ' WHERE t.id = ?').get(Number(id));
  if (!row) fail(404, 'Операция не найдена.');
  return row;
}

function readOperation(body) {
  const { amount, category_id, date, comment = '' } = body || {};
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) fail(400, 'Сумма должна быть больше нуля.');
  if (!Number.isSafeInteger(category_id) || !getDb().prepare('SELECT id FROM categories WHERE id = ?').get(category_id)) {
    fail(400, 'Категория не существует.');
  }
  if (!validDate(date) || typeof comment !== 'string') fail(400, 'Проверьте дату и комментарий.');
  return [amount, category_id, date, comment.trim()];
}

export function addTransaction(body) {
  const values = readOperation(body);
  const result = getDb().prepare('INSERT INTO transactions(amount, category_id, date, comment) VALUES (?, ?, ?, ?)').run(...values);
  return transaction(Number(result.lastInsertRowid));
}

export function updateTransaction(id, body) {
  transaction(id);
  const values = readOperation(body);
  getDb().prepare('UPDATE transactions SET amount = ?, category_id = ?, date = ?, comment = ? WHERE id = ?').run(...values, Number(id));
  return transaction(id);
}

export function deleteTransaction(id) {
  const result = getDb().prepare('DELETE FROM transactions WHERE id = ?').run(Number(id));
  if (!result.changes) fail(404, 'Операция не найдена.');
}
