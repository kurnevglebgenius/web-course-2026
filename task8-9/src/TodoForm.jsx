import { useState } from 'react';

export default function TodoForm({ onAdd }) {
  const [text, setText] = useState('');
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    const title = text.trim();
    if (!title) {
      setError('Введите название задачи.');
      return;
    }
    onAdd(title, completed);
    setText('');
    setCompleted(false);
    setError('');
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="task-title">Новая задача</label>
      <input id="task-title" value={text} onChange={(event) => {
        setText(event.target.value);
        setError('');
      }} />
      <label htmlFor="task-state">Статус новой задачи</label>
      <select id="task-state" value={completed ? 'completed' : 'active'}
        onChange={(event) => setCompleted(event.target.value === 'completed')}>
        <option value="active">Невыполненная</option>
        <option value="completed">Выполненная</option>
      </select>
      <button type="submit">Добавить</button>
      {error && <p className="error" role="alert">{error}</p>}
    </form>
  );
}
