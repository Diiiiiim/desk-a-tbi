
/**
 * FoyerSelector — Page racine ("/") sans slug
 * Ne liste plus les foyers pour des raisons de sécurité/confidentialité
 * (un foyer ne doit pas pouvoir voir ni accéder à l'écran d'un autre foyer).
 * Affiche simplement un écran neutre.
 */
import Ic from "@/components/Ic";
export default function FoyerSelector() {
  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "oklch(0.13 0.04 240)",
        gap: "1.5rem",
        padding: "2rem",
        textAlign: "center",
      }}
    >
      <div style={{ fontSize: "3.5rem" }}><Ic n="home" /></div>
      <h1
        style={{
          fontFamily: "'Baloo 2', sans-serif",
          fontWeight: 800,
          fontSize: "2rem",
          color: "#FFD600",
          margin: 0,
        }}
      >
        Desk-A TBI
      </h1>
      <p
        style={{
          fontFamily: "'Baloo 2', sans-serif",
          fontWeight: 600,
          color: "oklch(0.65 0.02 240)",
          maxWidth: 420,
        }}
      >
        Cette application est accessible uniquement via l'adresse fournie par votre établissement.
      </p>
    </div>
  );
}
