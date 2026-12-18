import { request } from './api.js';
import { fillCategories, showEntries } from './ui.js';

const operation = document.querySelector('#operation');
const category = document.querySelector('#category');
const filters = document.querySelector('#filters');
const status = document.querySelector('#status');
const entries = document.querySelector('#entries');
const summary = document.querySelector('#summary');
const formTitle = document.querySelector('#form-title');
const cancel = document.querySelector('#cancel');
const preference = 'zen-express-filters';
let categories = [];
let editing = null;

async function show(action) {
  status.textContent = 'Загрузка…';
  try {
    await action();
    status.textContent = '';
  } catch (error) {
    status.textContent = error.message;
  }
}

function updateCategorySelect() {
  const type = operation.elements.type.value;
  fillCategories(operation.elements.category_id, categories.filter((item) => item.type === type));
}

async function loadCategories() {
  categories = await request('/categories');
  updateCategorySelect();
  fillCategories(filters.elements.category_id, categories, true);
}

function edit(row) {
  editing = row.id;
  operation.elements.type.value = row.type;
  updateCategorySelect();
  for (const name of ['amount', 'category_id', 'date', 'comment']) {
    operation.elements[name].value = row[name] ?? '';
  }
  formTitle.textContent = 'Редактирование операции';
  cancel.hidden = false;
  operation.elements.amount.focus();
}

function resetOperation() {
  editing = null;
  operation.reset();
  updateCategorySelect();
  formTitle.textContent = 'Новая операция';
  cancel.hidden = true;
}

async function loadEntries() {
  const query = new URLSearchParams();
  for (const [key, value] of new FormData(filters)) {
    if (value) query.set(key, value);
  }
  try { localStorage.setItem(preference, query.toString()); } catch { /* Настройки необязательны. */ }
  const rows = await request('/transactions?' + query);
  showEntries(entries, summary, rows, edit, (id) => show(async () => {
    await request('/transactions/' + id, 'DELETE');
    if (editing === id) resetOperation();
    await loadEntries();
  }));
}

operation.elements.type.addEventListener('change', updateCategorySelect);
cancel.addEventListener('click', resetOperation);
operation.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(operation));
  data.amount = Number(data.amount);
  data.category_id = Number(data.category_id);
  delete data.type;
  show(async () => {
    await request(editing ? '/transactions/' + editing : '/transactions', editing ? 'PUT' : 'POST', data);
    resetOperation();
    await loadEntries();
  });
});

category.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(category));
  data.name = data.name.trim();
  if (!data.name) {
    status.textContent = 'Введите название категории.';
    return;
  }
  show(async () => {
    const created = await request('/categories', 'POST', data);
    category.reset();
    await loadCategories();
    operation.elements.type.value = created.type;
    updateCategorySelect();
    operation.elements.category_id.value = created.id;
  });
});

filters.addEventListener('submit', (event) => {
  event.preventDefault();
  show(loadEntries);
});
filters.addEventListener('reset', () => setTimeout(() => show(loadEntries), 0));

show(async () => {
  await loadCategories();
  try {
    const saved = new URLSearchParams(localStorage.getItem(preference));
    for (const key of ['type', 'category_id', 'from', 'to']) {
      if (saved.has(key)) filters.elements[key].value = saved.get(key);
    }
  } catch { /* Без сохранённых настроек используется общий список. */ }
  await loadEntries();
});
