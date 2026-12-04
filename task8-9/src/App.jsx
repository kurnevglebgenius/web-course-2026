import { useCallback, useEffect, useMemo, useState } from 'react';
import TodoForm from './TodoForm.jsx';
import Filters from './Filters.jsx';
import Stats from './Stats.jsx';
import TodoList from './TodoList.jsx';

const filters = [
  { id: 'all', label: 'Все', matches: () => true },
  { id: 'active', label: 'Активные', matches: (task) => !task.completed },
  { id: 'completed', label: 'Завершённые', matches: (task) => task.completed }
];

const sorts = [
  { id: 'newest', label: 'Сначала новые', compare: (a, b) => b.createdAt - a.createdAt },
  { id: 'oldest', label: 'Сначала старые', compare: (a, b) => a.createdAt - b.createdAt },
  { id: 'alphabet', label: 'По алфавиту', compare: (a, b) => a.text.localeCompare(b.text, 'ru') }
];

const storageKey = 'web-course-2026:todo-react';

function readTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (!Array.isArray(saved)) return [];
    return saved.filter((task) =>
      task && typeof task.id === 'string' && typeof task.text === 'string'
      && typeof task.completed === 'boolean' && Number.isFinite(task.createdAt)
    );
  } catch {
    return [];
  }
}

export default function App() {
  const [tasks, setTasks] = useState(readTasks);
  const [filterId, setFilterId] = useState('all');
  const [sortId, setSortId] = useState('newest');
  const [sortNotice, setSortNotice] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(tasks));
    } catch {
      console.warn('Браузер не смог сохранить задачи.');
    }
  }, [tasks]);

  const addTask = useCallback((text, completed) => {
    const task = { id: crypto.randomUUID(), text, completed, createdAt: Date.now() };
    setTasks((current) => [...current, task]);
  }, []);

  const toggleTask = useCallback((id) => {
    setTasks((current) => current.map((task) =>
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  }, []);

  const deleteTask = useCallback((id) => {
    setTasks((current) => current.filter((task) => task.id !== id));
  }, []);

  const visibleTasks = useMemo(() => {
    const filter = filters.find((option) => option.id === filterId);
    const sort = sorts.find((option) => option.id === sortId);
    const filtered = tasks.filter(filter.matches);
    return filtered.sort(sort.compare);
  }, [tasks, filterId, sortId]);

  function changeSort(event) {
    const selected = event.target.selectedOptions[0];
    setSortId(selected.value);
    setSortNotice('Порядок задач: ' + selected.textContent);
  }

  return (
    <main>
      <a href={import.meta.env.PROD ? '../../index.html' : 'https://kurnevglebgenius.github.io/web-course-2026/'}>← Все лабораторные</a>
      <h1>Список задач</h1>
      <TodoForm onAdd={addTask} />
      <Stats tasks={tasks} />
      <Filters options={filters} selected={filterId} onChange={setFilterId} />
      <label htmlFor="sort">Сортировка</label>
      <select id="sort" value={sortId} onChange={changeSort}>
        {sorts.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
      </select>
      <p className="visually-hidden" role="status">{sortNotice}</p>
      <TodoList tasks={visibleTasks} onToggle={toggleTask} onDelete={deleteTask} />
    </main>
  );
}
