import { IconArrowLeft, IconTag, IconClock } from "./Icons";

//Full-page article view for a single financial guide.
//Renders the guide's markdown-like content string into the renderContent() / renderInline() helpers below.
//Inline markdown
function renderInline(text) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g)
  return parts.map((part, i) =>
    part.startsWith("**") && part.endsWith("**")
      ? <strong key={i}>{part.slice(2, -2)}</strong>
      : part
  );
}

// Block markdown renderer
function renderContent(text) {
  const lines = text.trim().split("\n")
  const elements = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    if (line.startsWith("## ")) {
      elements.push(<h2 key={i}>{line.slice(3)}</h2>)
    } else if (line.startsWith("### ")) {
      elements.push(<h3 key={i}>{line.slice(4)}</h3>)
    } else if (line.startsWith("| ")) {
    // Collect all pipe-prefixed lines as a table block
      const tableLines = []
      while (i < lines.length && lines[i].startsWith("|")) { tableLines.push(lines[i]); i++ }
      const headers = tableLines[0].split("|").filter(c => c.trim())
      // tableLines[1] is the separator row — skip it
      const rows    = tableLines.slice(2).map(r => r.split("|").filter(c => c.trim()))
      elements.push(
        <div key={`t${i}`} className="guide-table-wrapper">
          <table className="guide-table">
            <thead><tr>{headers.map((h,j) => <th key={j}>{h.trim()}</th>)}</tr></thead>
            <tbody>{rows.map((row,j) => <tr key={j}>{row.map((cell,k) => <td key={k}>{renderInline(cell.trim())}</td>)}</tr>)}</tbody>
          </table>
        </div>
      )
      continue
    } else if (line.startsWith("- ")) {
      const items = []
      while (i < lines.length && lines[i].startsWith("- ")) { items.push(lines[i].slice(2)); i++ }
      elements.push(<ul key={`u${i}`}>{items.map((it,j) => <li key={j}>{renderInline(it)}</li>)}</ul>)
      continue
    } else if (/^\d+\. /.test(line)) {
      const items = []
      while (i < lines.length && /^\d+\. /.test(lines[i])) { items.push(lines[i].replace(/^\d+\. /,"")); i++ }
      elements.push(<ol key={`o${i}`}>{items.map((it,j) => <li key={j}>{renderInline(it)}</li>)}</ol>)
      continue
    } else if (line.trim() === "") {
      elements.push(<div key={i} className="guide-spacer" />)
    } else {
      elements.push(<p key={i}>{renderInline(line)}</p>)
    }
    i++
  }
  return elements
}


function GuideArticle({ guide, onBack }) {
  return (
    <div className="learn-page">
      <button className="guide-back-btn" onClick={onBack}>
        <IconArrowLeft /> Back to Learn Hub
      </button>
      <div className="guide-article">
        <div className="guide-article-meta">
          <span className="guide-tag"><IconTag /> {guide.tag}</span>
          <span className="guide-time"><IconClock /> {guide.time}</span>
        </div>
        <div className="guide-article-body">{renderContent(guide.content)}</div>
      </div>
    </div>
  );
}

export default GuideArticle;
