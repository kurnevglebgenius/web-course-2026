export default function Filters({ options, selected, onChange }) {
  return (
    <div className="filters" role="group" aria-label="Фильтр задач">
      {options.map(({ id, label }) => (
        <button key={id} type="button" aria-pressed={selected === id} onClick={() => onChange(id)}>
          {label}
        </button>
      ))}
    </div>
  );
}
