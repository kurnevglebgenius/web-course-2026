import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test, vi } from 'vitest';
import App from '../../task8-9/src/App.jsx';
import TodoForm from '../../task8-9/src/TodoForm.jsx';
import TodoItem from '../../task8-9/src/TodoItem.jsx';

afterEach(() => {
  cleanup();
  localStorage.clear();
});

test('форма передаёт очищенный текст и выбранный тип', async () => {
  const onAdd = vi.fn();
  const user = userEvent.setup();
  render(<TodoForm onAdd={onAdd} />);
  await user.selectOptions(screen.getByRole('combobox'), 'completed');
  await user.type(screen.getByRole('textbox'), '  Купить хлеб  {Enter}');
  expect(onAdd).toHaveBeenCalledWith('Купить хлеб', true);
});

test('форма отклоняет пустой текст', async () => {
  const onAdd = vi.fn();
  render(<TodoForm onAdd={onAdd} />);
  await userEvent.click(screen.getByRole('button', { name: 'Добавить' }));
  expect(onAdd).not.toHaveBeenCalled();
});

test('строка задачи передаёт свой id при отметке и удалении', async () => {
  const onToggle = vi.fn();
  const onDelete = vi.fn();
  const user = userEvent.setup();
  render(<TodoItem task={{ id: 'todo-1', text: 'Читать', completed: false }} onToggle={onToggle} onDelete={onDelete} />);
  await user.click(screen.getByRole('checkbox', { name: 'Читать' }));
  await user.click(screen.getByRole('button', { name: 'Удалить Читать' }));
  expect(onToggle).toHaveBeenCalledWith('todo-1');
  expect(onDelete).toHaveBeenCalledWith('todo-1');
});

test('BDD: Given две задачи; When завершаю одну и выбираю фильтр; Then видна только завершённая', async () => {
  // Given — обе задачи активны и видны.
  localStorage.setItem('web-course-2026:todo-react', JSON.stringify([
    { id: '1', text: 'Читать', completed: false, createdAt: 1 },
    { id: '2', text: 'Писать', completed: false, createdAt: 2 }
  ]));
  const user = userEvent.setup();
  render(<App />);
  expect(screen.getAllByRole('checkbox')).toHaveLength(2);

  // When — завершаем одну задачу и выбираем фильтр.
  await user.click(screen.getByRole('checkbox', { name: 'Читать' }));
  await user.click(screen.getByRole('button', { name: 'Завершённые' }));

  // Then — видна только отмеченная задача.
  expect(screen.getByRole('checkbox', { name: 'Читать' }).checked).toBe(true);
  expect(screen.queryByRole('checkbox', { name: 'Писать' })).toBeNull();
});
