import { useState } from 'react';
import TodoForm from './TodoForm.jsx';
import Filters from './Filters.jsx';
import Stats from './Stats.jsx';
import TodoList from './TodoList.jsx';

const filters = [
  { id: 'all', label: 'Все', matches: () => true },
  { id: 'active', label: 'Активные', matches: (task) => !task.completed },
  { id: 'completed', label: 'Завершённые', matches: (task) => task.completed }
];

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [filterId, setFilterId] = useState('all');

  function addTask(text, completed) {
    const task = { id: crypto.randomUUID(), text, completed, createdAt: Date.now() };
    setTasks((current) => [...current, task]);
  }

  function toggleTask(id) {
    setTasks((current) => current.map((task) =>
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  }

  function deleteTask(id) {
    setTasks((current) => current.filter((task) => task.id !== id));
  }

  const filter = filters.find((option) => option.id === filterId);
  const visibleTasks = tasks.filter(filter.matches);

  return (
    <main>
      <a href="../index.html">← Все лабораторные</a>
      <h1>Список задач</h1>
      <TodoForm onAdd={addTask} />
      <Stats tasks={tasks} />
      <Filters options={filters} selected={filterId} onChange={setFilterId} />
      <TodoList tasks={visibleTasks} onToggle={toggleTask} onDelete={deleteTask} />
    </main>
  );
}
