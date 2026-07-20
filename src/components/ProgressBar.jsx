// A Shared ProgressBar component
function ProgressBar({ percent, color = "#7b49bd" }) {
  return (
    <div className="progress-track">
      <div
        className="progress-fill"
        style={{ width: `${Math.min(100, Math.max(0, percent))}%`, background: color }}
      />
    </div>
  );
}

export default ProgressBar;