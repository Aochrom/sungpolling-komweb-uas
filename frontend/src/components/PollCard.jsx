export default function PollCard({ index, option, selected, onClick, disabled }) {
  const label = option.option_text || option.text || option.label || `Option ${index + 1}`;
  return (
    <button
      type="button"
      className={`option-card ${selected ? 'selected' : ''}`}
      onClick={onClick}
      disabled={disabled}
    >
      <span className="option-index">{String(index + 1).padStart(2, '0')}</span>
      <span className="option-label">{label}</span>
      <span className="option-radio">{selected ? '●' : '○'}</span>
    </button>
  );
}
