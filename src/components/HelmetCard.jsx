import React from "react";
import { Download, MoreHorizontal, Shield, Trash2, Loader2 } from "lucide-react";
import { colors } from "../styles/tokens";
import StatusBadge from "./StatusBadge";

// Carte de collection. Accepte les anciennes props (image/model/code/status)
// et les props objet utilisées par Registry V3.
export default function HelmetCard({
  helmet,
  image,
  model,
  code,
  status,
  statusLabel,
  documented,
  onClick,
  onMenuClick,
  onDelete,
  onDownloadPDF,
  isDownloading = false,
  lang = "fr",
}) {
  const item = helmet || {};
  const displayImage = image || item.image_url_main || item.image || null;
  const displayModel = model || item.model || (lang === "fr" ? "Modèle non précisé" : "Unspecified model");
  const displayCode = code || [item.manufacturer, item.lot_number || item.lotNumber, item.branch].filter(Boolean).join(" • ");
  const isDocumented = documented ?? !!(item.manufacturer && (item.lot_number || item.lotNumber) && displayImage);
  const badgeStatus = status || (isDocumented ? "success" : "warning");
  const badgeLabel = statusLabel || (isDocumented
    ? (lang === "fr" ? "Documenté" : "Documented")
    : (lang === "fr" ? "À compléter" : "Incomplete"));

  const stop = (event, callback) => {
    event.stopPropagation();
    callback?.();
  };

  return (
    <article
      onClick={onClick}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onClick?.();
        }
      }}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      className="transition-all duration-200 active:scale-[0.98] cursor-pointer"
      style={{
        background: colors.surface,
        border: `1px solid ${colors.border}`,
        borderRadius: "16px",
        overflow: "hidden",
        minWidth: 0,
      }}
    >
      <div style={{ position: "relative", aspectRatio: "4 / 3", background: colors.surfaceElevated }}>
        {displayImage ? (
          <img
            src={displayImage}
            alt={displayModel}
            loading="lazy"
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : (
          <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Shield size={30} color={colors.textTertiary} />
          </div>
        )}
        {onMenuClick && (
          <button
            type="button"
            onClick={(event) => stop(event, onMenuClick)}
            style={{ position: "absolute", top: 8, right: 8, width: 30, height: 30, borderRadius: "50%", background: "rgba(0,0,0,0.58)", display: "flex", alignItems: "center", justifyContent: "center", border: "none" }}
            aria-label={lang === "fr" ? "Options" : "Options"}
          >
            <MoreHorizontal size={17} color={colors.textPrimary} />
          </button>
        )}
      </div>
      <div style={{ padding: "12px" }}>
        <div style={{ fontSize: "15px", fontWeight: 700, color: colors.textPrimary, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{displayModel}</div>
        <div style={{ fontSize: "11px", color: colors.textSecondary, margin: "4px 0 9px", minHeight: 15, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {displayCode || (lang === "fr" ? "Informations à compléter" : "Details to complete")}
        </div>
        <StatusBadge status={badgeStatus} label={badgeLabel} />
        {(onDownloadPDF || onDelete) && (
          <div style={{ display: "flex", gap: 7, marginTop: 10 }}>
            {onDownloadPDF && (
              <button type="button" onClick={(event) => stop(event, onDownloadPDF)} disabled={isDownloading}
                style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 5, padding: "8px 5px", borderRadius: 8, border: `1px solid ${colors.border}`, background: colors.surfaceElevated, color: colors.accentLight, fontSize: 11, fontWeight: 600 }}>
                {isDownloading ? <Loader2 size={13} className="animate-spin" /> : <Download size={13} />}
                PDF
              </button>
            )}
            {onDelete && (
              <button type="button" onClick={(event) => stop(event, onDelete)}
                style={{ width: 34, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 8, border: `1px solid ${colors.border}`, background: colors.surfaceElevated, color: colors.warning }}
                aria-label={lang === "fr" ? "Supprimer le casque" : "Delete helmet"}>
                <Trash2 size={14} />
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
