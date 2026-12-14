/**
 * KioskGuard — Zone de sortie cachée du mode kiosque
 * 5 appuis rapides (4 s max) dans le coin haut droit → saisie du code PIN → sortie du mode.
 * Invisible et sans effet hors du mode kiosque.
 */
import { useEffect, useRef, useState } from "react";
import { RotateCw } from "lucide-react";
import { useKiosk } from "@/contexts/KioskContext";
import PinDialog from "@/components/PinDialog";

const TAPS_REQUIRED = 5;
const WINDOW_MS = 4000;

export default function KioskGuard() {
  const { active, exit } = useKiosk();
  const [askPin, setAskPin] = useState(false);
  const taps = useRef<number[]>([]);
  const [portrait, setPortrait] = useState(false);

  // Appareils tactiles tenus à la verticale : on demande de tourner l'écran
  useEffect(() => {
    if (!active) return;
    const mq = window.matchMedia("(orientation: portrait) and (pointer: coarse)");
    const update = () => setPortrait(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [active]);

  if (!active) return null;

  function handleTap() {
    const now = Date.now();
    taps.current = [...taps.current.filter(t => now - t < WINDOW_MS), now];
    if (taps.current.length >= TAPS_REQUIRED) {
      taps.current = [];
      setAskPin(true);
    }
  }

  return (
    <>
      <div
        onPointerDown={handleTap}
        aria-hidden="true"
        style={{
          position: "fixed",
          top: 0,
          right: 0,
          width: 110,
          height: 110,
          zIndex: 900,
          background: "transparent",
        }}
      />
      {portrait && (
        <div
          style={{
            position: "fixed", inset: 0, zIndex: 800,
            background: "oklch(0.13 0.04 240)", color: "#FFD600",
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
            gap: "1.2rem", textAlign: "center", padding: "2rem",
            fontFamily: "'Baloo 2', sans-serif", fontWeight: 800, fontSize: "1.5rem",
          }}
        >
          <RotateCw size={64} />
          Tournez l'appareil en mode paysage
        </div>
      )}
      {askPin && (
        <PinDialog
          onSuccess={() => { setAskPin(false); exit(); }}
          onCancel={() => setAskPin(false)}
        />
      )}
    </>
  );
}
