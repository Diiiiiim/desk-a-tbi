/**
 * MenuPage — Page menu midi ou soir
 * Affiche jusqu'à 4 catégories du repas (plat, féculent, légume, accompagnement)
 * + dessert optionnel, en grille adaptative.
 */
import { useState } from "react";
import CommunicationBar from "@/components/CommunicationBar";
import KiosqueHeader from "@/components/KiosqueHeader";
import { useData } from "@/contexts/DataContext";

import Ic from "@/components/Ic";
import ClockDial from "@/components/ClockDial";
interface MenuPageProps {
  type: "midi" | "soir";
}

interface Categorie {
  key: "imageRepas" | "imageFeculent" | "imageLegume" | "imageAccompagnement" | "imageDessert";
  descKey: "descriptionRepas" | "descriptionFeculent" | "descriptionLegume" | "descriptionAccompagnement" | "descriptionDessert";
  label: string;
  emoji: string;
  fallbackEmoji: string;
}

const CATEGORIES: Categorie[] = [
  { key: "imageRepas", descKey: "descriptionRepas", label: "Plat principal", emoji: "🍖", fallbackEmoji: "🍽️" },
  { key: "imageFeculent", descKey: "descriptionFeculent", label: "Féculent", emoji: "🍚", fallbackEmoji: "🍚" },
  { key: "imageLegume", descKey: "descriptionLegume", label: "Légume", emoji: "🥦", fallbackEmoji: "🥦" },
  { key: "imageAccompagnement", descKey: "descriptionAccompagnement", label: "Accompagnement", emoji: "🥗", fallbackEmoji: "🥗" },
  { key: "imageDessert", descKey: "descriptionDessert", label: "Dessert", emoji: "🍮", fallbackEmoji: "🍮" },
];

export default function MenuPage({ type }: MenuPageProps) {
  const { data } = useData();
  const menu = data.menus[type];
  const isMidi = type === "midi";
  const [playingKey, setPlayingKey] = useState<string | null>(null);

  const title = isMidi
    ? <span style={{ display: "inline-flex", alignItems: "center", gap: "0.6rem" }}><ClockDial picto="meal" from={12} to={13} color="#43A047" size={46} />Menu du midi</span>
    : <span style={{ display: "inline-flex", alignItems: "center", gap: "0.6rem" }}><ClockDial picto="meal" from={18} to={19} color="#8E24AA" size={46} />Menu du soir</span>;
  const accentColor = isMidi ? "#2E7D32" : "#4A148C";
  const horaire = isMidi ? "12h – 13h" : "18h – 19h";

  const handleTextToSpeech = (text: string, key: string) => {
    if (playingKey === key) {
      window.speechSynthesis.cancel();
      setPlayingKey(null);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "fr-FR";
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 1;
    utterance.onstart = () => setPlayingKey(key);
    utterance.onend = () => setPlayingKey(null);
    utterance.onerror = () => setPlayingKey(null);
    window.speechSynthesis.speak(utterance);
  };

  // Catégories qui ont une image renseignée (le plat principal s'affiche toujours)
  const categoriesActives = CATEGORIES.filter(
    c => c.key === "imageRepas" || menu[c.key]
  );

  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        background: "var(--n13)",
        position: "relative",
      }}
    >
      <div style={{ position: "absolute", inset: 0, background: "var(--overlay)", zIndex: 0, pointerEvents: "none" }} />
      <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", height: "100%" }}>
        <KiosqueHeader title={title} showBack />

        <main
          className="page-enter"
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "1.5rem 2rem",
            gap: "1.2rem",
            overflow: "hidden",
          }}
        >
          {/* Horaire */}
          <div
            style={{
              fontFamily: "'Baloo 2', sans-serif",
              fontWeight: 800,
              fontSize: "clamp(1.2rem, 2.2vw, 1.8rem)",
              color: accentColor === "#2E7D32" ? "#81C784" : "#CE93D8",
              background: `${accentColor}22`,
              border: `2px solid ${accentColor}`,
              borderRadius: "0.75rem",
              padding: "0.4rem 1.5rem",
              flexShrink: 0,
            }}
          >
            <Ic n="clock" /> Repas de {horaire}
          </div>

          {/* Grille des catégories */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: `repeat(${Math.min(categoriesActives.length, 5)}, 1fr)`,
              gap: "1.2rem",
              justifyContent: "center",
              alignItems: "stretch",
              width: "100%",
              maxWidth: "1400px",
              flex: 1,
              minHeight: 0,
              overflow: "hidden",
            }}
          >
            {categoriesActives.map(cat => {
              const imageUrl = menu[cat.key];
              const descText = menu[cat.descKey];
              const isDessert = cat.key === "imageDessert";
              const isCatPlaying = playingKey === cat.key;
              return (
                <div
                  key={cat.key}
                  className="kiosque-card"
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "0.6rem",
                    borderLeft: `6px solid ${isDessert ? "#FFD600" : accentColor}`,
                    overflow: "hidden",
                    minHeight: 0,
                    padding: "1rem",
                  }}
                >
                  <div
                    style={{
                      fontFamily: "'Baloo 2', sans-serif",
                      fontWeight: 800,
                      fontSize: "clamp(0.95rem, 1.6vw, 1.3rem)",
                      color: "var(--cffd600)",
                      textAlign: "center",
                    }}
                  >
                    {cat.emoji} {cat.label}
                  </div>
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={cat.label}
                      style={{
                        flex: 1,
                        maxHeight: "100%",
                        width: "100%",
                        objectFit: "cover",
                        borderRadius: "0.75rem",
                        minHeight: 0,
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        flex: 1,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "3rem",
                        color: "var(--n40)",
                        width: "100%",
                      }}
                    >
                      {cat.fallbackEmoji}
                    </div>
                  )}
                  {descText && (
                    <div
                      onClick={() => handleTextToSpeech(descText, cat.key)}
                      style={{
                        fontFamily: "'Baloo 2', sans-serif",
                        fontWeight: 600,
                        fontSize: "clamp(0.8rem, 1.3vw, 1rem)",
                        color: isCatPlaying ? "#fff" : "var(--text)",
                        textAlign: "center",
                        padding: "0.5rem 0.8rem",
                        background: isCatPlaying ? "var(--k32-6-95)" : "var(--n20)",
                        borderRadius: "0.5rem",
                        width: "100%",
                        cursor: "pointer",
                        transition: "all 0.25s ease",
                        border: isCatPlaying ? "2px solid #FFD600" : "2px solid transparent",
                        userSelect: "none",
                        flexShrink: 0,
                      }}
                      title="Cliquez pour écouter"
                    >
                      {isCatPlaying ? <><Ic n="volume2" /> Lecture...</> : <><Ic n="volume1" /> {descText}</>}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Description globale (repli si aucune description par aliment renseignée) */}
          {menu.description && !categoriesActives.some(c => menu[c.descKey]) && (
            <div
              onClick={() => handleTextToSpeech(menu.description, "global")}
              style={{
                fontFamily: "'Baloo 2', sans-serif",
                fontWeight: 600,
                fontSize: "clamp(1rem, 1.8vw, 1.4rem)",
                color: playingKey === "global" ? "#fff" : "var(--text)",
                textAlign: "center",
                padding: "0.75rem 1.5rem",
                background: playingKey === "global" ? "var(--n30)" : "var(--n22)",
                borderRadius: "0.5rem",
                maxWidth: "1100px",
                width: "100%",
                cursor: "pointer",
                transition: "all 0.3s ease",
                border: playingKey === "global" ? "2px solid #FFD600" : "2px solid transparent",
                userSelect: "none",
                flexShrink: 0,
              }}
              title="Cliquez pour écouter"
            >
              {playingKey === "global" ? <><Ic n="volume2" /> Lecture...</> : <><Ic n="volume1" /> {menu.description}</>}
            </div>
          )}
        </main>

        <CommunicationBar />
      </div>
    </div>
  );
}
