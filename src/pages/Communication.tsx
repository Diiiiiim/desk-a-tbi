/**
 * Page Communication — Borne Kiosque Éducative
 * Deux sous-onglets : "J'aimerais..." et "J'ai mal..."
 * Synthèse vocale pour les phrases complètes
 * Pictogrammes sur chaque choix
 */
import { useState } from "react";
import CommunicationBar from "@/components/CommunicationBar";
import KiosqueHeader from "@/components/KiosqueHeader";

import Ic from "@/components/Ic";
type SubTab = "aimerais" | "mal";

const AIMERAIS_CHOICES = [
  { label: "sortir", emoji: "🚶" },
  { label: "aller dans ma chambre", emoji: "🛏️" },
  { label: "prendre un bain", emoji: "🛁" },
  { label: "regarder la télévision", emoji: "📺" },
  { label: "jouer", emoji: "🎲" },
  { label: "manger", emoji: "🍽️" },
  { label: "boire", emoji: "🥤" },
  { label: "me reposer", emoji: "😴" },
];

const MAL_CHOICES = [
  { label: "à la tête", emoji: "🤕" },
  { label: "au bras", emoji: "💪" },
  { label: "au ventre", emoji: "🤢" },
  { label: "à la jambe", emoji: "🦵" },
  { label: "au dos", emoji: "🙇" },
  { label: "à la main", emoji: "🤚" },
  { label: "au pied", emoji: "🦶" },
  { label: "à la gorge", emoji: "🥵" },
];

function speak(text: string) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "fr-FR";
  utterance.rate = 0.9;
  utterance.pitch = 1;
  utterance.volume = 1;
  window.speechSynthesis.speak(utterance);
}

export default function Communication() {
  const [activeTab, setActiveTab] = useState<SubTab>("aimerais");
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);

  function handleChoice(choice: { label: string; emoji: string }) {
    setSelectedChoice(choice.label);
    const fullPhrase = activeTab === "aimerais"
      ? `J'aimerais ${choice.label}`
      : `J'ai mal ${choice.label}`;
    speak(fullPhrase);
    setTimeout(() => setSelectedChoice(null), 2000);
  }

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
        <KiosqueHeader title={<><Ic n="message" /> Communication</>} showBack />

        {/* Sous-onglets agrandis et centrés */}
        <div
          style={{
            display: "flex",
            gap: "clamp(1rem, 3vh, 4rem)",
            padding: "clamp(0.6rem, 2vh, 4rem)",
            justifyContent: "center",
            borderBottom: "2px solid var(--n35)",
          }}
        >
          <button
            onClick={() => setActiveTab("aimerais")}
            style={{
              background: activeTab === "aimerais" ? "#FFD600" : "var(--n22)",
              color: activeTab === "aimerais" ? "#0D1B2A" : "var(--text)",
              fontFamily: "'Baloo 2', sans-serif",
              fontWeight: 800,
              fontSize: "clamp(1.2rem, 3.4vh, 4rem)",
              border: "none",
              borderRadius: "1rem",
              padding: "clamp(0.6rem, 2vh, 3rem) clamp(1.5rem, 4vh, 6rem)",
              cursor: "pointer",
              transition: "all 120ms ease-out",
              minWidth: "300px",
              textAlign: "center",
            }}
            onPointerDown={e => {
              (e.currentTarget as HTMLButtonElement).style.transform = "scale(0.95)";
            }}
            onPointerUp={e => {
              (e.currentTarget as HTMLButtonElement).style.transform = "scale(1)";
            }}
          >
            <Ic n="sparkles" /> J'aimerais...
          </button>
          <button
            onClick={() => setActiveTab("mal")}
            style={{
              background: activeTab === "mal" ? "#FF6B6B" : "var(--n22)",
              color: activeTab === "mal" ? "#fff" : "var(--text)",
              fontFamily: "'Baloo 2', sans-serif",
              fontWeight: 800,
              fontSize: "clamp(1.2rem, 3.4vh, 4rem)",
              border: "none",
              borderRadius: "1rem",
              padding: "clamp(0.6rem, 2vh, 3rem) clamp(1.5rem, 4vh, 6rem)",
              cursor: "pointer",
              transition: "all 120ms ease-out",
              minWidth: "300px",
              textAlign: "center",
            }}
            onPointerDown={e => {
              (e.currentTarget as HTMLButtonElement).style.transform = "scale(0.95)";
            }}
            onPointerUp={e => {
              (e.currentTarget as HTMLButtonElement).style.transform = "scale(1)";
            }}
          >
            J'ai mal...
          </button>
        </div>

        {/* Contenu des onglets */}
        <main
          className="page-enter"
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "flex-start",
            padding: "clamp(0.6rem, 2vh, 4rem)",
            overflow: "auto",
            minHeight: 0,
          }}
        >
          {activeTab === "aimerais" ? (
            <div style={{ width: "100%", maxWidth: "min(2200px, 94vw)", margin: "auto 0" }}>
              <div
                style={{
                  fontFamily: "'Baloo 2', sans-serif",
                  fontWeight: 800,
                  fontSize: "clamp(1.6rem, 4.5vh, 5rem)",
                  color: "var(--cffd600)",
                  marginBottom: "clamp(0.6rem, 2.5vh, 5rem)",
                  textAlign: "center",
                }}
              >
                J'aimerais...
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(clamp(160px, 24vh, 440px), 1fr))",
                  gap: "clamp(0.7rem, 2vh, 3rem)",
                }}
              >
                {AIMERAIS_CHOICES.map(choice => (
                  <button
                    key={choice.label}
                    onClick={() => handleChoice(choice)}
                    style={{
                      background: selectedChoice === choice.label
                        ? "linear-gradient(135deg, #FFD600 0%, #FFC107 100%)"
                        : "var(--n22)",
                      color: selectedChoice === choice.label ? "#0D1B2A" : "var(--text)",
                      fontFamily: "'Baloo 2', sans-serif",
                      fontWeight: 700,
                      fontSize: "clamp(1rem, 2.6vh, 3rem)",
                      border: "2px solid var(--n35)",
                      borderRadius: "1.2rem",
                      padding: "clamp(0.7rem, 2.6vh, 4rem) 1rem",
                      cursor: "pointer",
                      transition: "all 120ms ease-out",
                      textTransform: "capitalize",
                      boxShadow: selectedChoice === choice.label
                        ? "0 6px 20px rgba(255, 214, 0, 0.4)"
                        : "0 2px 8px rgba(0, 0, 0, 0.3)",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: "clamp(0.3rem, 1vh, 1.6rem)",
                    }}
                    onPointerDown={e => {
                      (e.currentTarget as HTMLButtonElement).style.transform = "scale(0.95)";
                    }}
                    onPointerUp={e => {
                      (e.currentTarget as HTMLButtonElement).style.transform = "scale(1)";
                    }}
                  >
                    <span style={{ fontSize: "clamp(1.8rem, 5.5vh, 6rem)", lineHeight: 1.1 }}>{choice.emoji}</span>
                    <span>{choice.label}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div style={{ width: "100%", maxWidth: "min(2200px, 94vw)", margin: "auto 0" }}>
              <div
                style={{
                  fontFamily: "'Baloo 2', sans-serif",
                  fontWeight: 800,
                  fontSize: "clamp(1.6rem, 4.5vh, 5rem)",
                  color: "var(--cff6b6b)",
                  marginBottom: "clamp(0.6rem, 2.5vh, 5rem)",
                  textAlign: "center",
                }}
              >
                J'ai mal...
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(clamp(160px, 24vh, 440px), 1fr))",
                  gap: "clamp(0.7rem, 2vh, 3rem)",
                }}
              >
                {MAL_CHOICES.map(choice => (
                  <button
                    key={choice.label}
                    onClick={() => handleChoice(choice)}
                    style={{
                      background: selectedChoice === choice.label
                        ? "linear-gradient(135deg, #FF6B6B 0%, #FF5252 100%)"
                        : "var(--n22)",
                      color: selectedChoice === choice.label ? "#fff" : "var(--text)",
                      fontFamily: "'Baloo 2', sans-serif",
                      fontWeight: 700,
                      fontSize: "clamp(1rem, 2.6vh, 3rem)",
                      border: "2px solid var(--n35)",
                      borderRadius: "1.2rem",
                      padding: "clamp(0.7rem, 2.6vh, 4rem) 1rem",
                      cursor: "pointer",
                      transition: "all 120ms ease-out",
                      textTransform: "capitalize",
                      boxShadow: selectedChoice === choice.label
                        ? "0 6px 20px rgba(255, 107, 107, 0.4)"
                        : "0 2px 8px rgba(0, 0, 0, 0.3)",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: "clamp(0.3rem, 1vh, 1.6rem)",
                    }}
                    onPointerDown={e => {
                      (e.currentTarget as HTMLButtonElement).style.transform = "scale(0.95)";
                    }}
                    onPointerUp={e => {
                      (e.currentTarget as HTMLButtonElement).style.transform = "scale(1)";
                    }}
                  >
                    <span style={{ fontSize: "clamp(1.8rem, 5.5vh, 6rem)", lineHeight: 1.1 }}>{choice.emoji}</span>
                    <span>{choice.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </main>

        <CommunicationBar />
      </div>
    </div>
  );
}
