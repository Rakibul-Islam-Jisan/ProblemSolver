import { useState, useRef, useEffect } from "react";

const STORAGE_KEY = "qsolve_cards";

function loadCards() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

function saveCards(cards) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
  } catch {
    console.warn("localStorage quota exceeded — try removing large images.");
  }
}

export default function App() {
  const [cards, setCards]           = useState(loadCards);
  const [showForm, setShowForm]     = useState(false);
  const [question, setQuestion]     = useState("");
  const [preview, setPreview]       = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [dragOver, setDragOver]     = useState(false);
  const fileRef = useRef();

  // ✅ Auto-save to localStorage whenever cards change
  useEffect(() => {
    saveCards(cards);
  }, [cards]);

  const handleImg = (file) => {
    if (!file || !file.type.startsWith("image/")) return;
    const r = new FileReader();
    r.onload = e => setPreview(e.target.result);
    r.readAsDataURL(file);
  };

  const handleAdd = () => {
    if (!question.trim()) return;
    setCards(prev => [{
      id: Date.now(),
      question: question.trim(),
      image: preview,
      date: new Date().toLocaleDateString("en-GB", {
        day: "2-digit", month: "short", year: "numeric",
      }),
    }, ...prev]);
    setQuestion(""); setPreview(null); setShowForm(false);
  };

  const removeCard = (id) => {
    setCards(c => c.filter(x => x.id !== id));
    if (expandedId === id) setExpandedId(null);
  };

  const withImg = cards.filter(c => c.image).length;

  return (
    <div className="app-root">

      {/* ── Ambient mesh background ── */}
      <div className="mesh-bg" />
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />

      {/* ════ HEADER ════ */}
      <header className="glass-header">
        <div className="header-inner">

          {/* Logo mark */}
          <div className="logo-group">
            <div className="logo-mark neu-raised">
              <span className="logo-letter">Q</span>
              <div className="logo-ring" />
            </div>
            <div className="logo-text">
              <h1 className="brand-name">QSolve</h1>
              <p className="brand-sub">Question · Solution Tracker</p>
            </div>
          </div>

          {/* Header stats */}
          <div className="header-stats">
            <div className="stat-glass">
              <span className="stat-num">{cards.length}</span>
              <span className="stat-lbl">total</span>
            </div>
            <div className="stat-glass">
              <span className="stat-num">{withImg}</span>
              <span className="stat-lbl">with img</span>
            </div>
          </div>

          {/* Add button */}
          <button
            onClick={() => setShowForm(s => !s)}
            className={`add-btn ${showForm ? "add-btn--cancel" : ""}`}
          >
            <span className="add-btn-icon">{showForm ? "✕" : "+"}</span>
            <span className="add-btn-label">{showForm ? "Cancel" : "New Entry"}</span>
          </button>
        </div>

        <div className="header-glow-line" />
      </header>

      {/* ════ MAIN ════ */}
      <main className="main-content">

        {/* ── ADD FORM ── */}
        {showForm && (
          <div className="form-wrap form-enter">
            <div className="glass-form">

              {/* Form top bar */}
              <div className="form-topbar">
                <div className="form-title-row">
                  <div className="accent-pill" />
                  <span className="form-title">Add New Entry</span>
                </div>
                <span className="form-hint">Fill in your question and solution</span>
              </div>

              {/* Question field */}
              <div className="field-group">
                <label className="field-label">
                  Question <span className="required-dot">*</span>
                </label>
                <div className="neu-input-wrap">
                  <textarea
                    value={question}
                    onChange={e => setQuestion(e.target.value)}
                    onKeyDown={e => { if (e.ctrlKey && e.key === "Enter") handleAdd(); }}
                    placeholder="Write your question here..."
                    rows={3}
                    className="neu-textarea"
                  />
                </div>
                <p className="field-hint">Ctrl + Enter to save quickly</p>
              </div>

              {/* Image upload */}
              <div className="field-group">
                <label className="field-label">Solution Image <span className="optional-tag">optional</span></label>
                <div
                  onDrop={e => { e.preventDefault(); setDragOver(false); handleImg(e.dataTransfer.files[0]); }}
                  onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onClick={() => fileRef.current.click()}
                  className={`drop-zone ${dragOver ? "drop-zone--active" : ""}`}
                >
                  {preview ? (
                    <div className="preview-wrap">
                      <img src={preview} alt="preview" className="preview-img" />
                      <button
                        className="preview-remove"
                        onClick={e => { e.stopPropagation(); setPreview(null); }}
                      >✕</button>
                    </div>
                  ) : (
                    <div className="drop-idle">
                      <div className="drop-icon neu-icon-btn">📸</div>
                      <p className="drop-main">Drag & drop or click to upload</p>
                      <p className="drop-sub">PNG · JPG · WEBP · max 10MB</p>
                    </div>
                  )}
                  <input ref={fileRef} type="file" accept="image/*" className="hidden-input" onChange={e => handleImg(e.target.files[0])} />
                </div>
              </div>

              {/* Buttons */}
              <div className="form-actions">
                <button
                  onClick={handleAdd}
                  disabled={!question.trim()}
                  className="btn-save"
                >
                  <span>Save Entry</span>
                  <span className="btn-arrow">→</span>
                </button>
                <button
                  onClick={() => { setShowForm(false); setQuestion(""); setPreview(null); }}
                  className="btn-cancel"
                >
                  Discard
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── EMPTY STATE ── */}
        {cards.length === 0 && !showForm && (
          <div className="empty-state">
            <div className="empty-icon-wrap neu-raised-lg">
              <span className="empty-icon">📚</span>
            </div>
            <h2 className="empty-title">No Entries Yet</h2>
            <p className="empty-sub">Start by adding your first question and solution</p>
            <button className="empty-cta" onClick={() => setShowForm(true)}>
              + Add First Entry
            </button>
          </div>
        )}

        {/* ── CARDS ── */}
        <div className="cards-grid">
          {cards.map((card, idx) => (
            <div key={card.id} className="card-enter">
              <div className="glass-card">

                {/* Card top accent */}
                {idx === 0 && <div className="card-top-accent" />}

                {/* Card header row */}
                <div
                  className="card-header"
                  onClick={() => setExpandedId(expandedId === card.id ? null : card.id)}
                >
                  {/* Index badge */}
                  <div className="index-badge neu-inset">
                    <span className="index-num">{String(idx + 1).padStart(2, "0")}</span>
                  </div>

                  {/* Question preview */}
                  <div className="card-content">
                    <p className="card-question">{card.question}</p>
                    <div className="card-meta">
                      <span className="meta-date">{card.date}</span>
                      {card.image
                        ? <span className="badge badge--img">📎 Image Attached</span>
                        : <span className="badge badge--text">✏️ Text Only</span>
                      }
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="card-actions">
                    <button
                      className="action-btn action-btn--delete"
                      onClick={e => { e.stopPropagation(); removeCard(card.id); }}
                    >✕</button>
                    <button
                      className="action-btn action-btn--expand"
                      style={{ transform: expandedId === card.id ? "rotate(180deg)" : "rotate(0deg)" }}
                    >↓</button>
                  </div>
                </div>

                {/* Expanded solution */}
                {expandedId === card.id && (
                  <div className="card-solution">
                    <div className="solution-header">
                      <span className="solution-label">Solution</span>
                      <div className="solution-divider" />
                    </div>
                    {card.image ? (
                      <div className="solution-img-wrap neu-inset-lg">
                        <img src={card.image} alt="solution" className="solution-img" />
                      </div>
                    ) : (
                      <div className="no-solution neu-inset">
                        <span className="no-sol-icon">🖼️</span>
                        <p className="no-sol-text">No image attached to this entry</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* ════ FOOTER ════ */}
      <footer className="footer">
        <p className="footer-text">QSolve &nbsp;·&nbsp; Premium Dark UI &nbsp;·&nbsp; Built with ♥</p>
      </footer>
    </div>
  );
}
