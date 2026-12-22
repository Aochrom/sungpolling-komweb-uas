export default function StatusBadge({ isOpen = true }) {
  return (
    <span className={`status-badge ${isOpen ? 'is-open' : 'is-closed'}`}>
      <i /> {isOpen ? 'VOTING LIVE' : 'VOTING CLOSED'}
    </span>
  );
}
