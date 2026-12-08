import React from "react";
import PrimaryButton from "./PrimaryButton";

// --- BOUTON SECONDAIRE (Refonte "Musée Sombre") ---
// Enveloppe fine autour de PrimaryButton (variant="secondary") pour
// exposer le composant nommé demandé par le design system, sans
// dupliquer les styles.
export default function SecondaryButton(props) {
  return <PrimaryButton {...props} variant="secondary" />;
}
