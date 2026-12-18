export function fillCategories(select, categories, all = false) {
  const previous = select.value;
  select.replaceChildren();
  if (all) select.add(new Option('Все', ''));
  categories.forEach((item) => select.add(new Option(item.name, item.id)));
  if ([...select.options].some((option) => option.value === previous)) select.value = previous;
}

export function showEntries(list, summary, rows, edit, remove) {
  let income = 0;
  let expense = 0;
  list.replaceChildren();
  list.classList.toggle('empty', !rows.length);
  if (!rows.length) list.textContent = 'Нет операций по выбранным фильтрам.';
  rows.forEach((row) => {
    if (row.type === 'income') income += row.amount;
    else expense += row.amount;
    const card = document.createElement('article');
    const heading = document.createElement('h3');
    heading.textContent = row.category;
    const amount = document.createElement('strong');
    amount.className = row.type;
    amount.textContent = (row.type === 'income' ? '+' : '−') + row.amount.toFixed(2);
    const details = document.createElement('p');
    details.textContent = row.date + (row.comment ? ' · ' + row.comment : '');
    const update = document.createElement('button');
    update.textContent = 'Редактировать';
    update.addEventListener('click', () => edit(row));
    const del = document.createElement('button');
    del.textContent = 'Удалить';
    del.addEventListener('click', () => remove(row.id));
    card.append(heading, amount, details, update, del);
    list.append(card);
  });
  summary.querySelector('.income strong').textContent = income.toFixed(2);
  summary.querySelector('.expense strong').textContent = expense.toFixed(2);
  summary.querySelector('.balance strong').textContent = (income - expense).toFixed(2);
}
