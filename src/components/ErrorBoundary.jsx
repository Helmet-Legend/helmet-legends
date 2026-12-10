import React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { colors, fonts, radii } from "../styles/tokens";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || "Erreur inattendue",
    };
  }

  componentDidCatch(error, info) {
    console.error("Helmet Legends ErrorBoundary:", error, info);
  }

  handleReload = () => {
    this.setState({ hasError: false, errorMessage: "" });
    if (typeof window !== "undefined" && window.location) {
      window.location.reload();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          style={{
            minHeight: "100vh",
            background: colors.background,
            color: colors.textPrimary,
            fontFamily: fonts.sans,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
          }}
        >
          <div
            style={{
              maxWidth: 420,
              width: "100%",
              background: colors.surface,
              border: `1px solid ${colors.border}`,
              borderRadius: radii.lg,
              padding: 24,
              textAlign: "center",
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: "50%",
                background: colors.warningBg,
                border: `1px solid ${colors.warningBorder}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 14px",
              }}
            >
              <AlertTriangle size={22} color={colors.warning} />
            </div>
            <h1
              style={{
                margin: "0 0 8px",
                fontFamily: fonts.serif,
                fontSize: 24,
                color: colors.textPrimary,
              }}
            >
              Une interruption est survenue
            </h1>
            <p
              style={{
                margin: "0 0 18px",
                fontSize: 13,
                color: colors.textSecondary,
                lineHeight: 1.5,
              }}
            >
              Le module n'a pas pu se charger (connexion instable ou mise à jour en cours). Vos données restent sauvegardées.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              style={{
                width: "100%",
                padding: "12px 16px",
                borderRadius: radii.md,
                background: colors.accent,
                color: colors.background,
                fontWeight: 700,
                fontSize: 13.5,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
              }}
            >
              <RefreshCw size={15} />
              Recharger l'application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
