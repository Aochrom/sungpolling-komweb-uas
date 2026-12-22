export default function BarChart({ options = [] }) {
  const total = options.reduce((sum, item) => sum + Number(item.voteCount ?? item.votes ?? item.vote_count ?? item.count ?? 0), 0);

  if (!options.length) return <div className="empty-chart">NO OPTIONS TO DISPLAY</div>;

  return (
    <div className="chart-list">
      {options.map((option, index) => {
        const count = Number(option.voteCount ?? option.votes ?? option.vote_count ?? option.count ?? 0);
        const percent = total ? Math.round((count / total) * 100) : 0;
        return (
          <div className="chart-row" key={option.id || option.option_id || index}>
            <div className="chart-meta">
              <span>{String(index + 1).padStart(2, '0')} / {option.option_text || option.text || option.label || `OPTION ${index + 1}`}</span>
              <strong>{percent}% <small>({count})</small></strong>
            </div>
            <div className="chart-track"><div className="chart-fill" style={{ width: `${percent}%` }} /></div>
          </div>
        );
      })}
    </div>
  );
}
