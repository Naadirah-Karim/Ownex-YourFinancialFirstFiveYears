import { useState, useEffect, useRef } from "react";
import { gsap } from "gsap";
import { GUIDES, GLOSSARY } from "../data/learnContent";
import GuideCard    from "../components/GuideCard";
import GuideArticle from "../components/GuideArticle";
import GlossaryList from "../components/GlossaryList";
import { IconSearch } from "../components/Icons";
import "../styles/LearnHubPage.css";

//LearnHubPage
function LearnHubPage() {
  const [tab, setTab] = useState("guides")
  const [search, setSearch] = useState("")
  const [activeGuide, setActiveGuide] = useState(null)
  const [glossaryFilter, setGlossaryFilter] = useState("All")
  const gridRef = useRef(null)

  const q = search.toLowerCase()
  const filteredGuides = GUIDES.filter(g =>
    !q || g.title.toLowerCase().includes(q) || g.desc.toLowerCase().includes(q) || g.tag.toLowerCase().includes(q)
  );
  const filteredGlossary = GLOSSARY.filter(g => {
    const matchSearch = !q || g.term.toLowerCase().includes(q) || g.def.toLowerCase().includes(q)
    const matchCategory = glossaryFilter === "All" || g.category === glossaryFilter
    return matchSearch && matchCategory
  });

// Simple markdown renderer for guide content
// GSAP Animations
  useEffect(() => {
    if (activeGuide !== null || !gridRef.current) return
    gsap.fromTo(
      gridRef.current.querySelectorAll(".guide-card"),
      { opacity: 0, 
        y: 20 
      },
      { opacity: 1, 
        y: 0, 
        duration: 0.4, 
        stagger: 0.08, 
        ease: "power2.out" 
      }
    )
  }, [tab, activeGuide])

  if (activeGuide !== null) {
    return <GuideArticle guide={GUIDES[activeGuide]} onBack={() => setActiveGuide(null)} />
  }

  return (
    <div className="learn-page">
      <div className="page-header">
        <h1>Financial Learning Hub</h1>
        <p>Learn at your own pace. Build your financial confidence.</p>
      </div>

      <div className="search-wrapper">
        <IconSearch className="search-icon" />
        <input type="text" className="search-input"
          placeholder="Search topics, terms, or guides..."
          value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="tabs">
        <button className={`tab ${tab==="guides"?"active":""}`}   onClick={() => setTab("guides")}>Financial Guides</button>
        <button className={`tab ${tab==="glossary"?"active":""}`} onClick={() => setTab("glossary")}>Glossary</button>
      </div>

      {tab === "guides" && (
        <div className="guides-grid" ref={gridRef}>
          {filteredGuides.map((guide) => (
            <GuideCard key={guide.title} guide={guide} onClick={() => setActiveGuide(GUIDES.indexOf(guide))} />
          ))}
          {filteredGuides.length === 0 && <p className="empty">No guides match your search.</p>}
        </div>
      )}

      {tab === "glossary" && (
        <GlossaryList items={filteredGlossary} activeCategory={glossaryFilter} onCategoryChange={setGlossaryFilter} />
      )}
    </div>
  );
}

export default LearnHubPage;
