
/**
 * FoyerSuspended — Affiché quand un foyer a été mis en pause par le Super Admin
 */
import Ic from "@/components/Ic";
interface FoyerSuspendedProps {
  nom: string | null;
}

export default function FoyerSuspended({ nom }: FoyerSuspendedProps) {
  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--n13)",
        gap: "1.5rem",
        padding: "2rem",
        textAlign: "center",
      }}
    >
      <div style={{ fontSize: "4rem" }}><Ic n="pause" /></div>
      <h1
        style={{
          fontFamily: "'Baloo 2', sans-serif",
          fontWeight: 800,
          fontSize: "1.8rem",
          color: "var(--cffd600)",
          margin: 0,
        }}
      >
        Service suspendu
      </h1>
      <p
        style={{
          fontFamily: "'Baloo 2', sans-serif",
          fontWeight: 600,
          color: "var(--n65)",
          maxWidth: 480,
        }}
      >
        {nom ? <>L'accès pour <strong style={{ color: "var(--text)" }}>{nom}</strong> est temporairement suspendu.</> : "Ce service est temporairement suspendu."}
        <br />
        Contactez <strong style={{ color: "var(--text)" }}>Goemaere Dimitri</strong> pour plus d'informations.
      </p>
    </div>
  );
}
