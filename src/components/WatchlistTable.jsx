import { useMemo } from "react";
import { ExternalLink, Gem } from "lucide-react";
import {
  filterHelmetListings,
  analyzeBestOpportunity,
} from "../utils/helmetFilter";
import { colors, fonts } from "../styles/tokens";
import EmptyState from "./EmptyState";

// Tableau de veille "opportunités" : reçoit une liste brute d'annonces
// (voir la forme attendue en en-tête de src/utils/helmetFilter.js) et un
// index de référence optionnel (le contenu de
// DATABASE_ULTIME_NORMALISEE.json), applique les critères stricts
// d'expertise, puis n'affiche que les annonces retenues — triées par
// meilleur rapport rareté/prix — avec une courte analyse en dessous.
//
// Ce composant est purement présentationnel : il ne va chercher aucune
// annonce lui-même. C'est à l'appelant de lui fournir le tableau
// `listings` (import manuel, futur connecteur vers un flux externe...).
export default function WatchlistTable({ listings = [], referenceDatabase = [], lang = "fr" }) {
  const isFr = lang === "fr";

  const evaluations = useMemo(
    () => filterHelmetListings(listings, referenceDatabase),
    [listings, referenceDatabase]
  );

  const opportunities = useMemo(
    () =>
      evaluations
        .filter((e) => e.passed)
        .sort((a, b) => b.valueScore - a.valueScore),
    [evaluations]
  );

  const analysis = useMemo(() => analyzeBestOpportunity(evaluations), [evaluations]);

  const rejectedCount = evaluations.length - opportunities.length;

  return (
    <div
      style={{
        background: colors.surface,
        border: `1px solid ${colors.border}`,
        borderRadius: 16,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          padding: 20,
          borderBottom: `1px solid ${colors.border}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
        }}
      >
        <p style={{ fontSize: 10, textTransform: "uppercase", fontWeight: 800, color: colors.accent, letterSpacing: 1.5, margin: 0 }}>
          {isFr ? "Opportunités retenues" : "Retained opportunities"}
        </p>
        {evaluations.length > 0 && (
          <p style={{ fontSize: 10, fontStyle: "italic", color: colors.textTertiary, margin: 0 }}>
            {opportunities.length}/{evaluations.length}{" "}
            {isFr ? "annonces conformes" : "matching listings"}
          </p>
        )}
      </div>

      {opportunities.length === 0 ? (
        <EmptyState
          icon={Gem}
          title={isFr ? "Aucune opportunité" : "No opportunity"}
          description={
            isFr
              ? "Aucune annonce ne passe les critères stricts pour le moment."
              : "No listing currently passes the strict criteria."
          }
        />
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", fontSize: 12, borderCollapse: "collapse" }}>
            <thead>
              <tr
                style={{
                  fontSize: 9,
                  textTransform: "uppercase",
                  fontWeight: 800,
                  color: colors.accentLight,
                  letterSpacing: 1.5,
                  borderBottom: `1px solid ${colors.border}`,
                }}
              >
                <th style={{ textAlign: "left", padding: 12 }}>{isFr ? "Modèle" : "Model"}</th>
                <th style={{ textAlign: "left", padding: 12 }}>{isFr ? "Vendeur" : "Seller"}</th>
                <th style={{ textAlign: "left", padding: 12 }}>{isFr ? "Localisation" : "Location"}</th>
                <th style={{ textAlign: "right", padding: 12 }}>{isFr ? "Prix" : "Price"}</th>
                <th style={{ textAlign: "left", padding: 12 }}>{isFr ? "État des insignes" : "Insignia condition"}</th>
                <th style={{ textAlign: "center", padding: 12 }}>{isFr ? "Lien" : "Link"}</th>
              </tr>
            </thead>
            <tbody>
              {opportunities.map(({ listing, rarityScore }) => (
                <tr
                  key={listing.id}
                  style={{ borderBottom: `1px solid ${colors.border}` }}
                >
                  <td style={{ padding: 12, fontWeight: 700, color: colors.textPrimary, fontFamily: fonts.fontSans }}>
                    {listing.model} {listing.manufacturer || ""}
                    {rarityScore >= 40 && (
                      <Gem size={11} style={{ display: "inline", marginLeft: 6, color: colors.accent }} />
                    )}
                  </td>
                  <td style={{ padding: 12, color: colors.textSecondary }}>{listing.seller || "—"}</td>
                  <td style={{ padding: 12, color: colors.textSecondary }}>{listing.location || "—"}</td>
                  <td style={{ padding: 12, textAlign: "right", fontWeight: 700, color: colors.accent }}>
                    {listing.price} €
                  </td>
                  <td style={{ padding: 12, color: colors.textSecondary }}>
                    {listing.decal?.type || "—"}
                    {listing.decal?.condition ? ` (${listing.decal.condition})` : ""}
                  </td>
                  <td style={{ padding: 12, textAlign: "center" }}>
                    {listing.url ? (
                      <a
                        href={listing.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: colors.accent, display: "inline-flex" }}
                      >
                        <ExternalLink size={14} />
                      </a>
                    ) : (
                      "—"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {rejectedCount > 0 && (
        <p style={{ padding: "0 20px 12px", fontSize: 10, fontStyle: "italic", color: colors.textTertiary, margin: 0 }}>
          {rejectedCount} {isFr ? "annonce(s) écartée(s) par les critères." : "listing(s) excluded by the criteria."}
        </p>
      )}

      <div style={{ padding: 20, borderTop: `1px solid ${colors.border}`, background: colors.surfaceSecondary }}>
        <p style={{ fontSize: 9, textTransform: "uppercase", fontWeight: 800, color: colors.accentLight, letterSpacing: 1.5, marginBottom: 8 }}>
          {isFr ? "Analyse" : "Analysis"}
        </p>
        <p style={{ fontSize: 12, fontStyle: "italic", lineHeight: 1.6, color: colors.textPrimary, margin: 0 }}>{analysis}</p>
      </div>
    </div>
  );
}
