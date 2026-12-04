import TodoItem from './TodoItem.jsx';

export default function TodoList({ tasks, onToggle, onDelete }) {
  if (tasks.length === 0) return <p>В этом списке пока нет задач.</p>;

  return (
    <ul className="tasks">
      {tasks.map((task) => (
        <TodoItem key={task.id} task={task} onToggle={onToggle} onDelete={onDelete} />
      ))}
    </ul>
  );
}
