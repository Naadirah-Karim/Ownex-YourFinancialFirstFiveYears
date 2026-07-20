import { useEffect, useRef } from "react"
import { gsap } from "gsap"
import { IconBookOpen } from "./Icons";
import { GLOSSARY_CATEGORIES } from "../data/learnContent";

//Renders the filterable glossary term list and Receives the already-filtered list of terms as a prop
function GlossaryList({ items, activeCategory, onCategoryChange }) {
  const listRef = useRef(null)

  // GSAP Animations
  useEffect(() => {
    if (!listRef.current) return
    const rows = listRef.current.querySelectorAll(".glossary-item")
    if (!rows.length) return
    gsap.fromTo(
      rows,
      { opacity: 0, 
        x: -16 
      },
      { opacity: 1, 
        x: 0, 
        duration: 0.35, 
        stagger: 0.04, 
        ease: "power2.out" 
      }
    );
  }, [items])

  return (
    <>
      {/* Category filter pills */}
      <div className="glossary-filter-row">
        {GLOSSARY_CATEGORIES.map(cat => (
          <button key={cat}
            className={`glossary-filter-btn ${activeCategory === cat ? "active" : ""}`}
            onClick={() => onCategoryChange(cat)}>
            {cat}
          </button>
        ))}
      </div>
      
      {/* Term list */}
      <div className="glossary-list" ref={listRef}>
        {items.length === 0 && <p className="empty">No terms match your search.</p>}
        {items.map((item, i) => (
          <div key={i} className="glossary-item">
            <div className="glossary-item-header">
              <div className="glossary-term"><IconBookOpen /> <span>{item.term}</span></div>
              <span className="glossary-category">{item.category}</span>
            </div>
            <div className="glossary-def">{item.def}</div>
          </div>
        ))}
      </div>
    </>
  );
}

export default GlossaryList;