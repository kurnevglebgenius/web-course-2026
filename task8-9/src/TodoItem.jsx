import { memo } from 'react';

const TodoItem = memo(function TodoItem({ task, onToggle, onDelete }) {
  return (
    <li>
      <label className={task.completed ? 'completed' : undefined}>
        <input type="checkbox" checked={task.completed} onChange={() => onToggle(task.id)} />
        <span>{task.text}</span>
      </label>
      <button type="button" onClick={() => onDelete(task.id)} aria-label={'Удалить ' + task.text}>
        Удалить
      </button>
    </li>
  );
});

export default TodoItem;
