/**
 * KioskGuard — Zone de sortie cachée du mode kiosque
 * 5 appuis rapides (4 s max) dans le coin haut droit → saisie du code PIN → sortie du mode.
 * Invisible et sans effet hors du mode kiosque.
 */
import { useRef, useState } from "react";
import { useKiosk } from "@/contexts/KioskContext";
import PinDialog from "@/components/PinDialog";

const TAPS_REQUIRED = 5;
const WINDOW_MS = 4000;

export default function KioskGuard() {
  const { active, exit } = useKiosk();
  const [askPin, setAskPin] = useState(false);
  const taps = useRef<number[]>([]);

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
      {askPin && (
        <PinDialog
          onSuccess={() => { setAskPin(false); exit(); }}
          onCancel={() => setAskPin(false)}
        />
      )}
    </>
  );
}
