import { IconTag, IconClock, IconArrowRight } from "./Icons";

function GuideCard({ guide, onClick }) {
  return (
    <div className="guide-card" onClick={onClick} role="button" tabIndex={0}
      onKeyDown={e => e.key === "Enter" && onClick()}>
      <div className="guide-card-tag">
        <IconTag /> <span>{guide.tag}</span>
      </div>
      <h3>{guide.title}</h3>
      <p>{guide.desc}</p>
      <div className="guide-footer">
        <span className="guide-time"><IconClock /> {guide.time}</span>
        <span className="guide-read-link">Read article <IconArrowRight /></span>
      </div>
    </div>
  );
}

export default GuideCard;