/**
 * KioskContext — Mode kiosque verrouillé (par appareil)
 *
 * Quand il est actif :
 *  - plein écran + écran maintenu allumé (Wake Lock)
 *  - clic droit, sélection, glisser-déposer, zoom (pincement / Ctrl+molette) et
 *    raccourcis clavier courants (F5, Ctrl+R/W/T/N/L/P/S, Alt+flèches, F12...) bloqués
 *  - bouton « retour » du navigateur neutralisé
 *  - le mode est mémorisé sur l'appareil (localStorage) et survit à un rechargement
 *  - la sortie passe par une zone cachée (5 appuis rapides en haut à droite) puis le code PIN
 *
 * Limite : un navigateur ne peut pas verrouiller le système. Sous Windows, il faut en plus
 * lancer le navigateur en mode kiosque (voir README) pour un verrouillage complet.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "tobi_kiosk_mode";

interface KioskContextValue {
  active: boolean;
  enter: () => void;
  exit: () => void;
}

const KioskContext = createContext<KioskContextValue>({
  active: false,
  enter: () => {},
  exit: () => {},
});

export function useKiosk() {
  return useContext(KioskContext);
}

function readStored(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function writeStored(value: boolean) {
  try {
    if (value) window.localStorage.setItem(STORAGE_KEY, "1");
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* stockage indisponible : le mode reste actif pour la session en cours */
  }
}

async function requestFullscreen() {
  const el = document.documentElement as HTMLElement & {
    webkitRequestFullscreen?: () => Promise<void> | void;
  };
  try {
    if (document.fullscreenElement) return;
    if (el.requestFullscreen) await el.requestFullscreen();
    else if (el.webkitRequestFullscreen) await el.webkitRequestFullscreen();
  } catch {
    /* refusé (pas de geste utilisateur) ou non supporté : on réessaiera au prochain appui */
  }
}

// Verrouille le paysage (Android/Chrome, en plein écran). Non supporté sur iPhone/iPad Safari.
async function lockLandscape() {
  try {
    const o = screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> };
    await o?.lock?.("landscape");
  } catch {
    /* non supporté : KioskGuard affiche un message de rotation */
  }
}

function unlockOrientation() {
  try {
    screen.orientation?.unlock?.();
  } catch {
    /* ignore */
  }
}

async function enterLockedFullscreen() {
  await requestFullscreen();
  await lockLandscape();
}

async function leaveFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
  } catch {
    /* ignore */
  }
}

// Raccourcis qui permettraient de quitter la page ou d'ouvrir les outils du navigateur
function isBlockedShortcut(e: KeyboardEvent): boolean {
  const key = e.key.toLowerCase();
  if (key === "f5" || key === "f12" || key === "f11") return true;
  if (e.altKey && (key === "arrowleft" || key === "arrowright" || key === "home")) return true;
  if (e.ctrlKey || e.metaKey) {
    if (["r", "w", "t", "n", "l", "p", "s", "u", "o", "d", "h", "j", "+", "-", "=", "0"].includes(key)) return true;
    if (e.shiftKey && ["i", "j", "c", "n", "t", "delete"].includes(key)) return true;
  }
  return false;
}

export function KioskProvider({ children }: { children: React.ReactNode }) {
  const [active, setActive] = useState<boolean>(() => readStored());

  const enter = useCallback(() => {
    writeStored(true);
    setActive(true);
    // Appelé depuis un clic : le plein écran est autorisé ici
    void enterLockedFullscreen();
  }, []);

  const exit = useCallback(() => {
    writeStored(false);
    setActive(false);
    unlockOrientation();
    void leaveFullscreen();
  }, []);

  useEffect(() => {
    if (!active) return;

    const root = document.documentElement;
    root.classList.add("kiosk-mode");

    // Écran maintenu allumé
    let wakeLock: { release: () => Promise<void> } | null = null;
    let cancelled = false;
    async function acquireWakeLock() {
      try {
        const nav = navigator as Navigator & {
          wakeLock?: { request: (t: "screen") => Promise<{ release: () => Promise<void> }> };
        };
        if (!nav.wakeLock || document.visibilityState !== "visible") return;
        const lock = await nav.wakeLock.request("screen");
        if (cancelled) await lock.release();
        else wakeLock = lock;
      } catch {
        /* non supporté ou refusé */
      }
    }
    void acquireWakeLock();

    // Chromium : empêche la touche Échap de quitter le plein écran (un appui long reste possible)
    try {
      const kb = (navigator as Navigator & {
        keyboard?: { lock?: (keys: string[]) => Promise<void> };
      }).keyboard;
      void kb?.lock?.(["Escape"]);
    } catch {
      /* non supporté */
    }

    const onVisibility = () => {
      if (document.visibilityState === "visible") void acquireWakeLock();
    };

    // Retour plein écran au prochain appui si l'appareil en est sorti
    const onPointerDown = () => {
      if (!document.fullscreenElement) void enterLockedFullscreen();
    };

    const prevent = (e: Event) => e.preventDefault();
    const onKeyDown = (e: KeyboardEvent) => {
      if (isBlockedShortcut(e)) e.preventDefault();
    };
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) e.preventDefault(); // zoom molette
    };
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 1) e.preventDefault(); // pincement
    };

    // Neutralise le bouton « retour » : on remet toujours une entrée d'historique
    history.pushState(null, "", window.location.href);
    const onPopState = () => history.pushState(null, "", window.location.href);

    document.addEventListener("visibilitychange", onVisibility);
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("contextmenu", prevent);
    document.addEventListener("selectstart", prevent);
    document.addEventListener("dragstart", prevent);
    document.addEventListener("gesturestart", prevent);
    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("wheel", onWheel, { passive: false });
    document.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("popstate", onPopState);

    return () => {
      cancelled = true;
      root.classList.remove("kiosk-mode");
      void wakeLock?.release();
      try {
        (navigator as Navigator & { keyboard?: { unlock?: () => void } }).keyboard?.unlock?.();
      } catch {
        /* ignore */
      }
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("contextmenu", prevent);
      document.removeEventListener("selectstart", prevent);
      document.removeEventListener("dragstart", prevent);
      document.removeEventListener("gesturestart", prevent);
      document.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("wheel", onWheel);
      document.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("popstate", onPopState);
    };
  }, [active]);

  const value = useMemo(() => ({ active, enter, exit }), [active, enter, exit]);
  return <KioskContext.Provider value={value}>{children}</KioskContext.Provider>;
}
