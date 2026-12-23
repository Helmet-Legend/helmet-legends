import React, { useState, useMemo, useEffect } from "react";
import { X, Search, BookOpen } from "lucide-react";
import { colors, fonts, radii } from "../styles/tokens";
import { GLOSSARY_TERMS_DE } from "../data/glossaryData";
import { normalizeText } from "../utils/smartSearch";

export default function GlossaryModal({ isOpen, onClose, onJumpToChapter, terms, subtitle }) {
  const [query, setQuery] = useState("");
  const glossaryTerms = terms || GLOSSARY_TERMS_DE;

  const filtered = useMemo(() => {
    const q = normalizeText(query);
    if (!q) return glossaryTerms;
    return glossaryTerms.filter(
      (item) =>
        normalizeText(item.term).includes(q) ||
        normalizeText(item.def).includes(q) ||
        normalizeText(item.ref).includes(q)
    );
  }, [query, glossaryTerms]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Glossaire technique"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 60,
        background: "rgba(0, 0, 0, 0.72)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: 680,
          maxHeight: "82vh",
          background: colors.background,
          borderTopLeftRadius: radii.lg,
          borderTopRightRadius: radii.lg,
          border: `1px solid ${colors.border}`,
          borderBottom: "none",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            padding: "14px 16px",
            borderBottom: `1px solid ${colors.border}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontFamily: fonts.serif, fontSize: 22, color: colors.textPrimary }}>
              Glossaire de l'Expert
            </h2>
            <p style={{ margin: "2px 0 0", fontSize: 11, color: colors.accentLight }}>
              {glossaryTerms.length} termes techniques{subtitle ? ` • ${subtitle}` : ""}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Fermer le glossaire"
            style={{
              width: 38,
              height: 38,
              borderRadius: radii.md,
              background: colors.surface,
              border: `1px solid ${colors.border}`,
              color: colors.textPrimary,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: "12px 16px", borderBottom: `1px solid ${colors.border}` }}>
          <div style={{ position: "relative" }}>
            <Search
              size={15}
              color={colors.textSecondary}
              style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }}
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filtrer un terme (ex. Zaponlack, Bördelung, Toning)..."
              style={{
                width: "100%",
                padding: "10px 12px 10px 36px",
                borderRadius: 10,
                background: colors.surface,
                border: `1px solid ${colors.border}`,
                color: colors.textPrimary,
                fontSize: 13,
                outline: "none",
              }}
            />
          </div>
        </div>

        <div style={{ overflowY: "auto", padding: "12px 16px 24px", display: "flex", flexDirection: "column", gap: 10 }}>
          {filtered.map((item) => (
            <div
              key={item.term}
              style={{
                padding: 12,
                borderRadius: 10,
                background: colors.surface,
                border: `1px solid ${colors.border}`,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <strong style={{ fontSize: 13.5, color: colors.textPrimary }}>{item.term}</strong>
                <span style={{ fontSize: 10.5, color: colors.accentLight, whiteSpace: "nowrap" }}>{item.ref}</span>
              </div>
              <p style={{ margin: 0, fontSize: 12.5, color: colors.textSecondary, lineHeight: 1.45 }}>
                {item.def}
              </p>
              {onJumpToChapter && (
                <button
                  onClick={() => {
                    onJumpToChapter(item.chapterId);
                    onClose();
                  }}
                  style={{
                    marginTop: 8,
                    padding: 0,
                    background: "transparent",
                    border: "none",
                    color: colors.accentLight,
                    fontSize: 11.5,
                    fontWeight: 600,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    cursor: "pointer",
                  }}
                >
                  <BookOpen size={12} /> Voir dans le chapitre →
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
