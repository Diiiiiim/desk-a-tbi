/**
 * Page Administration — Borne Kiosque Éducative
 * Accès protégé par code PIN.
 * Fonctions : gestion résidents, éducateurs, activités, menus.
 */
import { useState, useRef } from "react";
import { useLocation } from "wouter";
import PinDialog from "@/components/PinDialog";
import PhotoCircle from "@/components/PhotoCircle";
import { useData } from "@/contexts/DataContext";
import type { Activite, Evenement, TimelineMoment } from "@/contexts/DataContext";
import { supabase } from "@/lib/supabase";
import { useKiosk } from "@/contexts/KioskContext";
import { Lock, Maximize } from "lucide-react";

import Ic, { MsgText } from "@/components/Ic";
type AdminTab = "residents" | "educateurs" | "activites" | "evenements" | "agenda" | "menus" | "parametres";

// ─── Utilitaire : upload fichier → Supabase Storage (bucket "media") ──────────
// Retourne l'URL publique de l'image. Fallback en base64 si l'upload échoue.
async function readFileAsDataURL(file: File): Promise<string> {
  try {
    const ext = file.name.split(".").pop() || "jpg";
    const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

    const { error } = await supabase.storage.from("media").upload(path, file, {
      cacheControl: "31536000",
      upsert: false,
    });

    if (error) throw error;

    const { data } = supabase.storage.from("media").getPublicUrl(path);
    return data.publicUrl;
  } catch (err) {
    console.error("Upload Supabase Storage échoué, fallback base64 :", err);
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }
}

// ─── Sous-composant : onglet Résidents ────────────────────────────────────────
function TabResidents() {
  const { data, addResident, updateResident, removeResident } = useData();
  const [prenom, setPrenom] = useState("");
  const [photo, setPhoto] = useState("");
  const [dateNaissance, setDateNaissance] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function handlePhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) setPhoto(await readFileAsDataURL(file));
  }

  function handleSave() {
    if (!prenom.trim()) return;
    if (editId) {
      updateResident(editId, { prenom: prenom.trim(), photo, dateNaissance });
      setEditId(null);
    } else {
      addResident(prenom.trim(), photo, dateNaissance);
    }
    setPrenom("");
    setPhoto("");
    setDateNaissance("");
  }

  function startEdit(id: string) {
    const r = data.residents.find(r => r.id === id);
    if (!r) return;
    setEditId(id);
    setPrenom(r.prenom);
    setPhoto(r.photo);
    setDateNaissance(r.dateNaissance || "");
  }

  return (
    <div style={{ display: "flex", gap: "1.5rem", height: "100%", overflow: "hidden" }}>
      {/* Formulaire */}
      <div className="kiosque-card" style={{ width: 320, flexShrink: 0, display: "flex", flexDirection: "column", gap: "1rem" }}>
        <h3 style={styles.formTitle}>{editId ? "Modifier résident" : "Ajouter résident"}</h3>
        <input
          style={styles.input}
          placeholder="Prénom"
          value={prenom}
          onChange={e => setPrenom(e.target.value)}
        />
        <input
          style={styles.input}
          type="date"
          placeholder="Date de naissance"
          value={dateNaissance}
          onChange={e => setDateNaissance(e.target.value)}
        />
        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          <button style={styles.btnSecondary} onClick={() => fileRef.current?.click()}>
            <Ic n="camera" /> Choisir une photo
          </button>
          <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handlePhoto} />
          {photo && <img src={photo} alt="preview" style={{ width: 80, height: 80, borderRadius: "50%", objectFit: "cover", alignSelf: "center" }} />}
        </div>
        <button style={styles.btnPrimary} onClick={handleSave}>
          {editId ? <><Ic n="check" /> Enregistrer</> : <><Ic n="plus" /> Ajouter</>}
        </button>
        {editId && (
          <button style={styles.btnDanger} onClick={() => { setEditId(null); setPrenom(""); setPhoto(""); }}>
            Annuler
          </button>
        )}
      </div>

      {/* Liste */}
      <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        {data.residents.map(r => (
          <div key={r.id} className="kiosque-card" style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <PhotoCircle photo={r.photo} prenom={r.prenom} size={64} />
            <span style={styles.listName}>{r.prenom}</span>
            <div style={{ marginLeft: "auto", display: "flex", gap: "0.5rem" }}>
              <button style={styles.btnEdit} onClick={() => startEdit(r.id)}><Ic n="pencil" /> Modifier</button>
              <button style={styles.btnDanger} onClick={() => removeResident(r.id)}><Ic n="trash" /> Supprimer</button>
            </div>
          </div>
        ))}
        {data.residents.length === 0 && <EmptyState text="Aucun résident enregistré" />}
      </div>
    </div>
  );
}

// ─── Sous-composant : onglet Éducateurs ───────────────────────────────────────
function TabEducateurs() {
  const { data, addEducateur, updateEducateur, removeEducateur, toggleEducateurPresence } = useData();
  const [prenom, setPrenom] = useState("");
  const [photo, setPhoto] = useState("");
  const [dateNaissance, setDateNaissance] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function handlePhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) setPhoto(await readFileAsDataURL(file));
  }

  function handleSave() {
    if (!prenom.trim()) return;
    if (editId) {
      updateEducateur(editId, { prenom: prenom.trim(), photo, dateNaissance });
      setEditId(null);
    } else {
      addEducateur(prenom.trim(), photo, dateNaissance);
    }
    setPrenom("");
    setPhoto("");
    setDateNaissance("");
  }

  function startEdit(id: string) {
    const e = data.educateurs.find(e => e.id === id);
    if (!e) return;
    setEditId(id);
    setPrenom(e.prenom);
    setPhoto(e.photo);
    setDateNaissance(e.dateNaissance || "");
  }

  return (
    <div style={{ display: "flex", gap: "1.5rem", height: "100%", overflow: "hidden" }}>
      <div className="kiosque-card" style={{ width: 320, flexShrink: 0, display: "flex", flexDirection: "column", gap: "1rem" }}>
        <h3 style={styles.formTitle}>{editId ? "Modifier éducateur" : "Ajouter éducateur"}</h3>
        <input style={styles.input} placeholder="Prénom" value={prenom} onChange={e => setPrenom(e.target.value)} />
        <input style={styles.input} type="date" placeholder="Date de naissance" value={dateNaissance} onChange={e => setDateNaissance(e.target.value)} />
        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          <button style={styles.btnSecondary} onClick={() => fileRef.current?.click()}><Ic n="camera" /> Choisir une photo</button>
          <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handlePhoto} />
          {photo && <img src={photo} alt="preview" style={{ width: 80, height: 80, borderRadius: "50%", objectFit: "cover", alignSelf: "center" }} />}
        </div>
        <button style={styles.btnPrimary} onClick={handleSave}>{editId ? <><Ic n="check" /> Enregistrer</> : <><Ic n="plus" /> Ajouter</>}</button>
        {editId && <button style={styles.btnDanger} onClick={() => { setEditId(null); setPrenom(""); setPhoto(""); }}>Annuler</button>}
      </div>

      <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        {data.educateurs.map(e => (
          <div key={e.id} className="kiosque-card" style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <PhotoCircle photo={e.photo} prenom={e.prenom} size={64} borderColor="#E65100" />
            <span style={styles.listName}>{e.prenom}</span>
            <button
              onClick={() => toggleEducateurPresence(e.id)}
              style={{
                ...styles.btnSecondary,
                background: e.presentAujourdhui ? "#2E7D32" : "var(--n22)",
                border: `2px solid ${e.presentAujourdhui ? "#2E7D32" : "var(--n35)"}`,
                marginLeft: "auto",
              }}
            >
              {e.presentAujourdhui ? <><Ic n="check" /> Présent</> : <><Ic n="circle" /> Absent</>}
            </button>
            <button style={styles.btnEdit} onClick={() => startEdit(e.id)}><Ic n="pencil" /></button>
            <button style={styles.btnDanger} onClick={() => removeEducateur(e.id)}><Ic n="trash" /></button>
          </div>
        ))}
        {data.educateurs.length === 0 && <EmptyState text="Aucun éducateur enregistré" />}
      </div>
    </div>
  );
}

// ─── Sous-composant : onglet Activités ────────────────────────────────────────
const JOURS_SEMAINE = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"] as const;

function TabActivites() {
  const { data, addActivite, updateActivite, removeActivite } = useData();
  const [nom, setNom] = useState("");
  const [horaire, setHoraire] = useState<"matin" | "apres-midi" | "journee">("matin");
  const [pictogramme, setPictogramme] = useState("");
  const [residentIds, setResidentIds] = useState<string[]>([]);
  const [educateurIds, setEducateurIds] = useState<string[]>([]);
  const [editId, setEditId] = useState<string | null>(null);
  const [typeRecurrence, setTypeRecurrence] = useState<"ponctuelle" | "recurrente">("ponctuelle");
  const [joursSemaine, setJoursSemaine] = useState<string[]>([]);
  const [dateActivite, setDateActivite] = useState(() => new Date().toISOString().split("T")[0]);
  const fileRef = useRef<HTMLInputElement>(null);

  async function handlePicto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) setPictogramme(await readFileAsDataURL(file));
  }

  function toggleId(arr: string[], id: string): string[] {
    return arr.includes(id) ? arr.filter(x => x !== id) : [...arr, id];
  }

  function toggleJour(j: string) {
    setJoursSemaine(prev => prev.includes(j) ? prev.filter(x => x !== j) : [...prev, j]);
  }

  function handleSave() {
    if (!nom.trim()) return;
    if (typeRecurrence === "recurrente" && joursSemaine.length === 0) {
      alert("Sélectionnez au moins un jour pour une activité récurrente");
      return;
    }
    const activite: Omit<Activite, "id"> = {
      nom: nom.trim(), horaire, pictogramme, residentIds, educateurIds,
      typeRecurrence,
      joursSemaine: joursSemaine as Activite["joursSemaine"],
      actif: true,
      dateActivite: typeRecurrence === "ponctuelle" ? dateActivite : null,
    };
    if (editId) {
      updateActivite(editId, activite);
      setEditId(null);
    } else {
      addActivite(activite);
    }
    resetForm();
  }

  function resetForm() {
    setNom(""); setHoraire("matin"); setPictogramme(""); setResidentIds([]); setEducateurIds([]);
    setTypeRecurrence("ponctuelle"); setJoursSemaine([]);
    setDateActivite(new Date().toISOString().split("T")[0]);
  }

  function startEdit(id: string) {
    const a = data.activites.find(a => a.id === id);
    if (!a) return;
    setEditId(id); setNom(a.nom); setHoraire(a.horaire);
    setPictogramme(a.pictogramme); setResidentIds(a.residentIds); setEducateurIds(a.educateurIds);
    setTypeRecurrence(a.typeRecurrence); setJoursSemaine(a.joursSemaine);
    setDateActivite(a.dateActivite || new Date().toISOString().split("T")[0]);
  }

  function handleClone(id: string) {
    const a = data.activites.find(x => x.id === id);
    if (a) {
      addActivite({
        nom: a.nom + " (copie)", horaire: a.horaire, pictogramme: a.pictogramme,
        residentIds: a.residentIds, educateurIds: a.educateurIds,
        typeRecurrence: a.typeRecurrence, joursSemaine: a.joursSemaine,
        actif: true, dateActivite: a.dateActivite,
      });
    }
  }

  // Tri : récurrentes d'abord (groupées), puis ponctuelles par date
  const activitesTriees = [...data.activites].sort((a, b) => {
    if (a.typeRecurrence !== b.typeRecurrence) return a.typeRecurrence === "recurrente" ? -1 : 1;
    if (a.typeRecurrence === "ponctuelle") return (a.dateActivite || "").localeCompare(b.dateActivite || "");
    return a.nom.localeCompare(b.nom);
  });

  return (
    <div style={{ display: "flex", gap: "1.5rem", height: "100%", overflow: "hidden" }}>
      {/* Formulaire */}
      <div className="kiosque-card" style={{ width: 380, flexShrink: 0, display: "flex", flexDirection: "column", gap: "0.8rem", overflowY: "auto" }}>
        <h3 style={styles.formTitle}>{editId ? "Modifier activité" : "Ajouter activité"}</h3>
        <input style={styles.input} placeholder="Nom de l'activité" value={nom} onChange={e => setNom(e.target.value)} />

        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          {(["matin", "apres-midi", "journee"] as const).map(h => (
            <button
              key={h}
              style={{ ...styles.btnSecondary, flex: h === "journee" ? "1 1 100%" : 1, background: horaire === h ? "#1565C0" : "var(--n22)", border: `2px solid ${horaire === h ? "#1565C0" : "var(--n35)"}` }}
              onClick={() => setHoraire(h)}
            >
              {h === "matin" ? <><Ic n="clock" /> 10h–12h</> : h === "apres-midi" ? <><Ic n="clock" /> 14h–16h</> : <><Ic n="sun" /> Toute la journée</>}
            </button>
          ))}
        </div>

        {/* Type de récurrence */}
        <div>
          <div style={styles.subLabel}>Fréquence</div>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button
              style={{ ...styles.btnSecondary, flex: 1, background: typeRecurrence === "ponctuelle" ? "#FFD600" : "var(--n22)", color: typeRecurrence === "ponctuelle" ? "#0D1B2A" : "var(--text)", border: `2px solid ${typeRecurrence === "ponctuelle" ? "#FFD600" : "var(--n35)"}` }}
              onClick={() => setTypeRecurrence("ponctuelle")}
            >
              <Ic n="calendar" /> Date précise
            </button>
            <button
              style={{ ...styles.btnSecondary, flex: 1, background: typeRecurrence === "recurrente" ? "#FFD600" : "var(--n22)", color: typeRecurrence === "recurrente" ? "#0D1B2A" : "var(--text)", border: `2px solid ${typeRecurrence === "recurrente" ? "#FFD600" : "var(--n35)"}` }}
              onClick={() => setTypeRecurrence("recurrente")}
            >
              <Ic n="repeat" /> Récurrente
            </button>
          </div>
        </div>

        {typeRecurrence === "ponctuelle" ? (
          <div>
            <div style={styles.subLabel}>Date</div>
            <input type="date" style={styles.input} value={dateActivite} onChange={e => setDateActivite(e.target.value)} />
          </div>
        ) : (
          <div>
            <div style={styles.subLabel}>Jours de la semaine</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
              {JOURS_SEMAINE.map(j => (
                <button
                  key={j}
                  style={{ ...styles.chip, background: joursSemaine.includes(j) ? "#FFD600" : "var(--n22)", color: joursSemaine.includes(j) ? "#0D1B2A" : "var(--text)" }}
                  onClick={() => toggleJour(j)}
                >
                  {j.slice(0, 3).charAt(0).toUpperCase() + j.slice(1, 3)}
                </button>
              ))}
            </div>
          </div>
        )}

        <button style={styles.btnSecondary} onClick={() => fileRef.current?.click()}><Ic n="image" /> Pictogramme</button>
        <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handlePicto} />
        {pictogramme && <img src={pictogramme} alt="picto" style={{ width: 70, height: 70, objectFit: "contain", alignSelf: "center", borderRadius: "0.5rem" }} />}

        <div>
          <div style={styles.subLabel}>Résidents participants</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
            {data.residents.map(r => (
              <button
                key={r.id}
                style={{ ...styles.chip, background: residentIds.includes(r.id) ? "#FFD600" : "var(--n22)", color: residentIds.includes(r.id) ? "#0D1B2A" : "var(--text)" }}
                onClick={() => setResidentIds(toggleId(residentIds, r.id))}
              >
                {r.prenom}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div style={styles.subLabel}>Éducateurs encadrants</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
            {data.educateurs.map(e => (
              <button
                key={e.id}
                style={{ ...styles.chip, background: educateurIds.includes(e.id) ? "#E65100" : "var(--n22)", color: educateurIds.includes(e.id) ? "#fff" : "var(--text)" }}
                onClick={() => setEducateurIds(toggleId(educateurIds, e.id))}
              >
                {e.prenom}
              </button>
            ))}
          </div>
        </div>

        <button style={styles.btnPrimary} onClick={handleSave}>{editId ? <><Ic n="check" /> Enregistrer</> : <><Ic n="plus" /> Ajouter</>}</button>
        {editId && <button style={styles.btnDanger} onClick={() => { setEditId(null); resetForm(); }}>Annuler</button>}
      </div>

      {/* Liste */}
      <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        {activitesTriees.map(a => (
          <div key={a.id} className="kiosque-card" style={{ display: "flex", alignItems: "center", gap: "1rem", opacity: a.actif ? 1 : 0.55 }}>
            {a.pictogramme && <img src={a.pictogramme} alt={a.nom} style={{ width: 56, height: 56, objectFit: "contain", borderRadius: "0.5rem", flexShrink: 0 }} />}
            <div style={{ flex: 1 }}>
              <div style={styles.listName}>
                {a.nom} {!a.actif && <span style={{ fontSize: "0.75rem", color: "var(--cffb74d)" }}>(désactivée)</span>}
              </div>
              <div style={{ fontSize: "0.9rem", color: "var(--n65)" }}>
                {a.horaire === "matin" ? <><Ic n="clock" /> 10h–12h</> : a.horaire === "apres-midi" ? <><Ic n="clock" /> 14h–16h</> : <><Ic n="sun" /> Toute la journée</>} ·{" "}
                {a.typeRecurrence === "recurrente"
                  ? <><Ic n="repeat" /> {a.joursSemaine.map(j => j.slice(0, 3)).join(", ")}</>
                  : <><Ic n="calendar" /> {a.dateActivite}</>}
                {" · "}{a.residentIds.length} résident(s) · {a.educateurIds.length} éducateur(s)
              </div>
            </div>
            <button
              style={{ ...styles.btnSmall, background: a.actif ? "#4CAF50" : "var(--n35)" }}
              onClick={() => updateActivite(a.id, { actif: !a.actif })}
              title={a.actif ? "Désactiver" : "Activer"}
            >
              {a.actif ? <Ic n="check" /> : <Ic n="x" />}
            </button>
            <button style={styles.btnEdit} onClick={() => startEdit(a.id)}><Ic n="pencil" /> Modifier</button>
            <button style={styles.btnSmall} onClick={() => handleClone(a.id)} title="Dupliquer"><Ic n="copy" /></button>
            <button style={styles.btnDanger} onClick={() => removeActivite(a.id)}><Ic n="trash" /></button>
          </div>
        ))}
        {activitesTriees.length === 0 && <EmptyState text="Aucune activité programmée" />}
      </div>
    </div>
  );
}

// ─── Sous-composant : onglet Événements ───────────────────────────────────────
function TabEvenements() {
  const { data, addEvenement, updateEvenement, removeEvenement } = useData();
  const [titre, setTitre] = useState("");
  const [date, setDate] = useState("");
  const [description, setDescription] = useState("");
  const [photo, setPhoto] = useState("");
  const [residentIds, setResidentIds] = useState<string[]>([]);
  const [educateurIds, setEducateurIds] = useState<string[]>([]);
  const [editId, setEditId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function handlePhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) setPhoto(await readFileAsDataURL(file));
  }

  function toggleId(arr: string[], id: string): string[] {
    return arr.includes(id) ? arr.filter(x => x !== id) : [...arr, id];
  }

  function handleSave() {
    if (!titre.trim() || !date) return;
    const evenement: Omit<Evenement, "id"> = { titre: titre.trim(), date, description, photo, residentIds, educateurIds };
    if (editId) {
      updateEvenement(editId, evenement);
      setEditId(null);
    } else {
      addEvenement(evenement);
    }
    resetForm();
  }

  function resetForm() {
    setTitre(""); setDate(""); setDescription(""); setPhoto(""); setResidentIds([]); setEducateurIds([]);
  }

  function startEdit(id: string) {
    const e = data.evenements.find(e => e.id === id);
    if (!e) return;
    setEditId(id); setTitre(e.titre); setDate(e.date);
    setDescription(e.description); setPhoto(e.photo); setResidentIds(e.residentIds); setEducateurIds(e.educateurIds);
  }

  return (
    <div style={{ display: "flex", gap: "1.5rem", height: "100%", overflow: "hidden" }}>
      {/* Formulaire */}
      <div className="kiosque-card" style={{ width: 360, flexShrink: 0, display: "flex", flexDirection: "column", gap: "0.8rem", overflowY: "auto" }}>
        <h3 style={styles.formTitle}>{editId ? "Modifier information" : "Ajouter information"}</h3>
        <input style={styles.input} placeholder="Titre de l'événement" value={titre} onChange={e => setTitre(e.target.value)} />
        <input style={styles.input} type="date" value={date} onChange={e => setDate(e.target.value)} />
        <textarea style={{ ...styles.input, minHeight: 80, fontFamily: "'Baloo 2', sans-serif" }} placeholder="Description" value={description} onChange={e => setDescription(e.target.value)} />

        <button style={styles.btnSecondary} onClick={() => fileRef.current?.click()}><Ic n="camera" /> Photo de l'événement</button>
        <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handlePhoto} />
        {photo && <img src={photo} alt="preview" style={{ width: "100%", height: 120, objectFit: "cover", borderRadius: "0.5rem" }} />}

        <div>
          <div style={styles.subLabel}>Résidents participants</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
            {data.residents.map(r => (
              <button
                key={r.id}
                style={{ ...styles.chip, background: residentIds.includes(r.id) ? "#FFD600" : "var(--n22)", color: residentIds.includes(r.id) ? "#0D1B2A" : "var(--text)" }}
                onClick={() => setResidentIds(toggleId(residentIds, r.id))}
              >
                {r.prenom}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div style={styles.subLabel}>Éducateurs encadrants</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
            {data.educateurs.map(e => (
              <button
                key={e.id}
                style={{ ...styles.chip, background: educateurIds.includes(e.id) ? "#E65100" : "var(--n22)", color: educateurIds.includes(e.id) ? "#fff" : "var(--text)" }}
                onClick={() => setEducateurIds(toggleId(educateurIds, e.id))}
              >
                {e.prenom}
              </button>
            ))}
          </div>
        </div>

        <button style={styles.btnPrimary} onClick={handleSave}>{editId ? <><Ic n="check" /> Enregistrer</> : <><Ic n="plus" /> Ajouter</>}</button>
        {editId && <button style={styles.btnDanger} onClick={() => { setEditId(null); resetForm(); }}>Annuler</button>}
      </div>

      {/* Liste */}
      <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        {data.evenements.map(e => (
          <div key={e.id} className="kiosque-card" style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            {e.photo && <img src={e.photo} alt={e.titre} style={{ width: 56, height: 56, objectFit: "cover", borderRadius: "0.5rem", flexShrink: 0 }} />}
            <div style={{ flex: 1 }}>
              <div style={styles.listName}>{e.titre}</div>
              <div style={{ fontSize: "0.9rem", color: "var(--n65)" }}>
                <Ic n="calendar" /> {e.date} · {e.residentIds.length} résident(s) · {e.educateurIds.length} éducateur(s)
              </div>
            </div>
            <button style={styles.btnEdit} onClick={() => startEdit(e.id)}><Ic n="pencil" /> Modifier</button>
            <button style={styles.btnDanger} onClick={() => removeEvenement(e.id)}><Ic n="trash" /></button>
          </div>
        ))}
        {data.evenements.length === 0 && <EmptyState text="Aucune information programmée" />}
      </div>
    </div>
  );
}

// ─── Sous-composant : onglet Agenda personnel (par résident) ─────────────────
function TabAgenda() {
  const { data, addAgendaEvenement, updateAgendaEvenement, removeAgendaEvenement } = useData();
  const [residentId, setResidentId] = useState("");
  const [categorie, setCategorie] = useState<"evenement" | "loisir">("evenement");
  const [titre, setTitre] = useState("");
  const [emoji, setEmoji] = useState("📌");
  const [photoUrl, setPhotoUrl] = useState("");
  const [dateDebut, setDateDebut] = useState(() => new Date().toISOString().split("T")[0]);
  const [dateFin, setDateFin] = useState("");
  const [description, setDescription] = useState("");
  const [lienUrl, setLienUrl] = useState("");
  const [lienLabel, setLienLabel] = useState("");
  const [editId, setEditId] = useState<string | null>(null);

  function resetForm() {
    setResidentId(""); setCategorie("evenement"); setTitre(""); setEmoji("📌"); setPhotoUrl("");
    setDateDebut(new Date().toISOString().split("T")[0]); setDateFin(""); setDescription("");
    setLienUrl(""); setLienLabel("");
    setEditId(null);
  }

  function handleSave() {
    if (!residentId || !titre.trim()) return;
    const ev = {
      residentId, categorie, titre: titre.trim(), emoji, photoUrl,
      dateDebut: categorie === "evenement" ? dateDebut : null,
      dateFin: categorie === "evenement" ? (dateFin || null) : null,
      description: description.trim(),
      lienUrl: lienUrl.trim(), lienLabel: lienLabel.trim() || (lienUrl.trim() ? "▶️ Voir / Écouter" : ""),
    };
    if (editId) {
      updateAgendaEvenement(editId, ev);
    } else {
      addAgendaEvenement(ev);
    }
    resetForm();
  }

  function startEdit(id: string) {
    const ev = data.agenda.find(a => a.id === id);
    if (!ev) return;
    setEditId(id); setResidentId(ev.residentId); setCategorie(ev.categorie); setTitre(ev.titre); setEmoji(ev.emoji); setPhotoUrl(ev.photoUrl);
    setDateDebut(ev.dateDebut || new Date().toISOString().split("T")[0]); setDateFin(ev.dateFin || ""); setDescription(ev.description);
    setLienUrl(ev.lienUrl); setLienLabel(ev.lienLabel);
  }

  // Tri : par catégorie (événements d'abord), puis par date pour les événements, par titre pour les loisirs
  const agendaTrie = [...data.agenda].sort((a, b) => {
    if (a.categorie !== b.categorie) return a.categorie === "evenement" ? -1 : 1;
    if (a.categorie === "evenement") return (a.dateDebut || "").localeCompare(b.dateDebut || "");
    return a.titre.localeCompare(b.titre);
  });

  return (
    <div style={{ display: "flex", gap: "1.5rem", height: "100%", overflow: "hidden" }}>
      {/* Formulaire */}
      <div className="kiosque-card" style={{ width: 380, flexShrink: 0, display: "flex", flexDirection: "column", gap: "0.8rem", overflowY: "auto" }}>
        <h3 style={styles.formTitle}>{editId ? "Modifier l'élément" : "Ajouter un élément personnel"}</h3>

        <div>
          <div style={styles.subLabel}>Résident concerné</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
            {data.residents.map(r => (
              <button
                key={r.id}
                style={{ ...styles.chip, background: residentId === r.id ? "#FFD600" : "var(--n22)", color: residentId === r.id ? "#0D1B2A" : "var(--text)" }}
                onClick={() => setResidentId(r.id)}
              >
                {r.prenom}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div style={styles.subLabel}>Catégorie</div>
          <select
            style={styles.input}
            value={categorie}
            onChange={e => setCategorie(e.target.value as "evenement" | "loisir")}
          >
            <option value="evenement">Événement (avec date)</option>
            <option value="loisir">Loisir / Divertissement</option>
          </select>
        </div>

        <input style={styles.input} placeholder="Titre (ex : Retour en famille)" value={titre} onChange={e => setTitre(e.target.value)} />

        <div>
          <div style={styles.subLabel}>Icône ou photo</div>
          <MomentIconPicker
            emoji={emoji}
            photoUrl={photoUrl}
            onEmojiChange={setEmoji}
            onPhotoChange={setPhotoUrl}
          />
        </div>

        {categorie === "evenement" && (
          <div style={{ display: "flex", gap: "0.6rem" }}>
            <div style={{ flex: 1 }}>
              <div style={styles.subLabel}>Date de début</div>
              <input type="date" style={styles.input} value={dateDebut} onChange={e => setDateDebut(e.target.value)} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={styles.subLabel}>Date de fin (optionnel)</div>
              <input type="date" style={styles.input} value={dateFin} onChange={e => setDateFin(e.target.value)} min={dateDebut} />
            </div>
          </div>
        )}

        <textarea
          style={{ ...styles.input, minHeight: 70, resize: "vertical" }}
          placeholder="Description (optionnel)"
          value={description}
          onChange={e => setDescription(e.target.value)}
        />

        <div>
          <div style={styles.subLabel}>Lien externe (optionnel) — vidéo YouTube, musique...</div>
          <input
            style={styles.input}
            placeholder="https://youtube.com/..."
            value={lienUrl}
            onChange={e => setLienUrl(e.target.value)}
          />
          {lienUrl.trim() && (
            <input
              style={{ ...styles.input, marginTop: "0.5rem" }}
              placeholder="Texte du bouton (ex : Voir la vidéo)"
              value={lienLabel}
              onChange={e => setLienLabel(e.target.value)}
            />
          )}
        </div>

        <button style={styles.btnPrimary} onClick={handleSave}>{editId ? <><Ic n="check" /> Enregistrer</> : <><Ic n="plus" /> Ajouter</>}</button>
        {editId && <button style={styles.btnDanger} onClick={resetForm}>Annuler</button>}
      </div>

      {/* Liste */}
      <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        {agendaTrie.map(ev => {
          const resident = data.residents.find(r => r.id === ev.residentId);
          return (
            <div key={ev.id} className="kiosque-card" style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
              {ev.photoUrl ? (
                <img src={ev.photoUrl} alt={ev.titre} style={{ width: 52, height: 52, objectFit: "cover", borderRadius: "0.5rem", flexShrink: 0 }} />
              ) : (
                <div style={{ fontSize: "2rem", flexShrink: 0 }}>{ev.emoji}</div>
              )}
              <div style={{ flex: 1 }}>
                <div style={styles.listName}>
                  {ev.titre} — <span style={{ color: "var(--cffd600)" }}>{resident?.prenom || "?"}</span>
                  {" "}
                  <span
                    style={{
                      fontSize: "0.7rem",
                      fontWeight: 700,
                      color: ev.categorie === "evenement" ? "#4FC3F7" : "#CE93D8",
                      background: ev.categorie === "evenement" ? "var(--k25-5-220)" : "var(--k25-5-300)",
                      padding: "0.15rem 0.5rem",
                      borderRadius: "0.4rem",
                    }}
                  >
                    {ev.categorie === "evenement" ? <><Ic n="calendar" /> Événement</> : <><Ic n="music" /> Loisir</>}
                  </span>
                  {ev.lienUrl && <span style={{ marginLeft: "0.5rem", fontSize: "0.8rem", color: "var(--c4fc3f7)" }}><Ic n="link" /> lien</span>}
                </div>
                <div style={{ fontSize: "0.9rem", color: "var(--n65)" }}>
                  {ev.categorie === "evenement" && ev.dateDebut && (
                    <><Ic n="calendar" /> {ev.dateDebut}{ev.dateFin && ev.dateFin !== ev.dateDebut ? ` → ${ev.dateFin}` : ""}{ev.description && " · "}</>
                  )}
                  {ev.description}
                </div>
              </div>
              <button style={styles.btnEdit} onClick={() => startEdit(ev.id)}><Ic n="pencil" /> Modifier</button>
              <button style={styles.btnDanger} onClick={() => removeAgendaEvenement(ev.id)}><Ic n="trash" /></button>
            </div>
          );
        })}
        {agendaTrie.length === 0 && <EmptyState text="Aucun élément personnel programmé" />}
      </div>
    </div>
  );
}

type MenuField = "imageRepas" | "imageFeculent" | "imageLegume" | "imageAccompagnement" | "imageDessert";
type DescField = "descriptionRepas" | "descriptionFeculent" | "descriptionLegume" | "descriptionAccompagnement" | "descriptionDessert";

const MENU_CATEGORIES: { field: MenuField; descField: DescField; label: string; emoji: string; optional: boolean }[] = [
  { field: "imageRepas", descField: "descriptionRepas", label: "Plat principal", emoji: "🍖", optional: false },
  { field: "imageFeculent", descField: "descriptionFeculent", label: "Féculent", emoji: "🍚", optional: true },
  { field: "imageLegume", descField: "descriptionLegume", label: "Légume", emoji: "🥦", optional: true },
  { field: "imageAccompagnement", descField: "descriptionAccompagnement", label: "Accompagnement", emoji: "🥗", optional: true },
  { field: "imageDessert", descField: "descriptionDessert", label: "Dessert", emoji: "🍮", optional: true },
];

type MenuData = ReturnType<typeof useData>["data"]["menus"];
type UpdateMenuFn = ReturnType<typeof useData>["updateMenu"];

// ─── Sous-composant externe : un slot d'image (photo + bouton + description) ─
function CategorySlot({
  type, field, descField, label, emoji, optional, menus, updateMenu,
}: {
  type: "midi" | "soir"; field: MenuField; descField: DescField; label: string; emoji: string; optional: boolean;
  menus: MenuData; updateMenu: UpdateMenuFn;
}) {
  const menu = menus[type];
  const imageUrl = menu[field];
  const descValue = menu[descField];
  const inputId = `menu-${type}-${field}`;

  async function handleImg(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) updateMenu(type, { [field]: await readFileAsDataURL(file) });
    e.target.value = "";
  }

  return (
    <div style={{ flex: "1 1 180px", minWidth: 170, display: "flex", flexDirection: "column", gap: "0.5rem" }}>
      <div style={styles.subLabel}>{emoji} {label}{optional ? " (optionnel)" : ""}</div>
      {imageUrl ? (
        <img src={imageUrl} alt={label} style={{ width: "100%", height: 110, objectFit: "cover", borderRadius: "0.75rem" }} />
      ) : (
        <div style={{ width: "100%", height: 110, borderRadius: "0.75rem", background: "var(--n20)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2rem", color: "var(--n40)" }}>
          {emoji}
        </div>
      )}
      <label htmlFor={inputId} style={{ ...styles.btnSecondary, textAlign: "center", display: "block", cursor: "pointer" }}>
        <Ic n="camera" /> {imageUrl ? "Changer" : "Ajouter"}
      </label>
      <input id={inputId} type="file" accept="image/*" style={{ display: "none" }} onChange={handleImg} />
      {optional && imageUrl && (
        <button style={styles.btnDanger} onClick={() => updateMenu(type, { [field]: "" })}><Ic n="trash" /> Retirer</button>
      )}
      <textarea
        style={{ ...styles.input, minHeight: "56px", resize: "vertical", fontSize: "0.85rem" }}
        placeholder="Description lue à voix haute (ex : Poulet rôti)"
        value={descValue}
        onChange={e => updateMenu(type, { [descField]: e.target.value })}
      />
    </div>
  );
}

// ─── Sous-composant externe : une section menu complète (midi ou soir) ───────
function MenuSection({
  type, label, menus, updateMenu,
}: {
  type: "midi" | "soir"; label: string; menus: MenuData; updateMenu: UpdateMenuFn;
}) {
  const menu = menus[type];
  return (
    <div className="kiosque-card" style={{ flex: 1, display: "flex", flexDirection: "column", gap: "1rem", minWidth: 0 }}>
      <h3 style={{ ...styles.formTitle, color: type === "midi" ? "#81C784" : "#CE93D8" }}>{label}</h3>

      <div style={{ display: "flex", gap: "0.8rem", flexWrap: "wrap" }}>
        {MENU_CATEGORIES.map(cat => (
          <CategorySlot
            key={cat.field}
            type={type}
            field={cat.field}
            descField={cat.descField}
            label={cat.label}
            emoji={cat.emoji}
            optional={cat.optional}
            menus={menus}
            updateMenu={updateMenu}
          />
        ))}
      </div>

      {/* Description globale — repli si aucune description par aliment n'est utilisée */}
      <div>
        <div style={styles.subLabel}>Description globale (optionnel, repli si les champs ci-dessus sont vides)</div>
        <textarea
          style={{...styles.input, minHeight: "60px", resize: "vertical"}}
          placeholder="Ex : Poulet rôti, riz, haricots verts, compote..."
          value={menu.description}
          onChange={e => updateMenu(type, { description: e.target.value })}
        />
      </div>
    </div>
  );
}

function TabMenus() {
  const { data, updateMenu } = useData();

  return (
    <div style={{ display: "flex", gap: "1.5rem", height: "100%", overflowY: "auto", flexWrap: "wrap" }}>
      <MenuSection type="midi" label="Menu du midi" menus={data.menus} updateMenu={updateMenu} />
      <MenuSection type="soir" label="Menu du soir" menus={data.menus} updateMenu={updateMenu} />
    </div>
  );
}

// ─── Composant vide ───────────────────────────────────────────────────────────
function EmptyState({ text }: { text: string }) {
  return (
    <div style={{ padding: "2rem", textAlign: "center", color: "var(--n55)", fontFamily: "'Baloo 2', sans-serif", fontWeight: 600, fontSize: "1.1rem" }}>
      {text}
    </div>
  );
}

// ─── Styles partagés ──────────────────────────────────────────────────────────
const cardStyle: React.CSSProperties = {
  background: "var(--n16)",
  border: "2px solid var(--n30)",
  borderRadius: "1rem",
  padding: "1.5rem",
  display: "flex",
  flexDirection: "column",
  gap: "1rem",
  maxWidth: 500,
};

const styles = {
  formTitle: {
    fontFamily: "'Baloo 2', sans-serif",
    fontWeight: 800,
    fontSize: "1.2rem",
    color: "var(--cffd600)",
    margin: 0,
  } as React.CSSProperties,
  input: {
    background: "var(--n22)",
    border: "2px solid var(--n35)",
    borderRadius: "0.6rem",
    color: "var(--text)",
    fontFamily: "'Baloo 2', sans-serif",
    fontWeight: 600,
    fontSize: "1rem",
    padding: "0.6rem 0.9rem",
    width: "100%",
    outline: "none",
  } as React.CSSProperties,
  btnPrimary: {
    background: "#FFD600",
    color: "#0D1B2A",
    fontFamily: "'Baloo 2', sans-serif",
    fontWeight: 800,
    fontSize: "1rem",
    border: "none",
    borderRadius: "0.6rem",
    padding: "0.7rem 1rem",
    cursor: "pointer",
    width: "100%",
  } as React.CSSProperties,
  btnSecondary: {
    background: "var(--n22)",
    color: "var(--text)",
    fontFamily: "'Baloo 2', sans-serif",
    fontWeight: 700,
    fontSize: "0.95rem",
    border: "2px solid var(--n35)",
    borderRadius: "0.6rem",
    padding: "0.6rem 1rem",
    cursor: "pointer",
    width: "100%",
  } as React.CSSProperties,
  btnDanger: {
    background: "#C62828",
    color: "#fff",
    fontFamily: "'Baloo 2', sans-serif",
    fontWeight: 700,
    fontSize: "0.9rem",
    border: "none",
    borderRadius: "0.6rem",
    padding: "0.5rem 0.8rem",
    cursor: "pointer",
  } as React.CSSProperties,
  btnEdit: {
    background: "#1565C0",
    color: "#fff",
    fontFamily: "'Baloo 2', sans-serif",
    fontWeight: 700,
    fontSize: "0.9rem",
    border: "none",
    borderRadius: "0.6rem",
    padding: "0.5rem 0.8rem",
    cursor: "pointer",
  } as React.CSSProperties,
  listName: {
    fontFamily: "'Baloo 2', sans-serif",
    fontWeight: 700,
    fontSize: "1.1rem",
    color: "var(--text)",
  } as React.CSSProperties,
  subLabel: {
    fontFamily: "'Baloo 2', sans-serif",
    fontWeight: 700,
    fontSize: "0.85rem",
    color: "var(--n65)",
    textTransform: "uppercase" as const,
    letterSpacing: "0.05em",
    marginBottom: "0.3rem",
  } as React.CSSProperties,
  chip: {
    fontFamily: "'Baloo 2', sans-serif",
    fontWeight: 700,
    fontSize: "0.85rem",
    border: "none",
    borderRadius: "2rem",
    padding: "0.3rem 0.8rem",
    cursor: "pointer",
  } as React.CSSProperties,
  tabContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
  } as React.CSSProperties,
  formGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "0.8rem",
  } as React.CSSProperties,
  btnSmall: {
    background: "#1565C0",
    color: "#fff",
    fontFamily: "'Baloo 2', sans-serif",
    fontWeight: 700,
    fontSize: "0.8rem",
    border: "none",
    borderRadius: "0.4rem",
    padding: "0.4rem 0.6rem",
    cursor: "pointer",
  } as React.CSSProperties,
};

// ─── Sous-composant : édition de la ligne du temps ────────────────────────────
// Emojis prédéfinis pour les moments de la journée — couvre les cas usuels
const TIMELINE_EMOJIS = [
  "🌅", "🚿", "🥐", "🎨", "🍽️", "😴", "🍪", "🧸", "🛋️", "🛏️",
  "🚶", "🎲", "📺", "🛁", "🥤", "🦷", "👕", "🚌", "🏫", "💊",
  "🎵", "📚", "⚽", "🧘", "☀️", "🌙", "⏰",
];

function EmojiPicker({ value, onChange }: { value: string; onChange: (emoji: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ position: "relative", flexShrink: 0 }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          width: 52,
          height: 52,
          fontSize: "1.6rem",
          background: "var(--n22)",
          border: "2px solid var(--n35)",
          borderRadius: "0.6rem",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {value || "⏰"}
      </button>
      {open && (
        <>
          <div
            onClick={() => setOpen(false)}
            style={{ position: "fixed", inset: 0, zIndex: 99 }}
          />
          <div
            style={{
              position: "absolute",
              top: "100%",
              left: 0,
              marginTop: "0.4rem",
              zIndex: 100,
              background: "var(--n18)",
              border: "2px solid var(--n35)",
              borderRadius: "0.7rem",
              padding: "0.6rem",
              display: "grid",
              gridTemplateColumns: "repeat(6, 1fr)",
              gap: "0.3rem",
              width: 280,
              boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
            }}
          >
            {TIMELINE_EMOJIS.map(e => (
              <button
                key={e}
                onClick={() => { onChange(e); setOpen(false); }}
                style={{
                  fontSize: "1.4rem",
                  background: e === value ? "var(--k32-6-95)" : "transparent",
                  border: "none",
                  borderRadius: "0.4rem",
                  padding: "0.4rem",
                  cursor: "pointer",
                }}
              >
                {e}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ─── Sous-composant : icône d'un moment — emoji OU photo personnalisée ───────
function MomentIconPicker({
  emoji, photoUrl, onEmojiChange, onPhotoChange,
}: { emoji: string; photoUrl: string; onEmojiChange: (e: string) => void; onPhotoChange: (url: string) => void }) {
  const inputId = `moment-photo-${Math.random().toString(36).slice(2, 9)}`;
  const usesPhoto = !!photoUrl;

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) onPhotoChange(await readFileAsDataURL(file));
    e.target.value = "";
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem", flexShrink: 0 }}>
      <div style={{ display: "flex", gap: "0.4rem" }}>
        {/* Aperçu : emoji ou photo */}
        <div
          style={{
            width: 52,
            height: 52,
            borderRadius: "0.6rem",
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: usesPhoto ? undefined : "1.6rem",
            background: "var(--n22)",
            border: "2px solid var(--n35)",
            flexShrink: 0,
          }}
        >
          {usesPhoto ? (
            <img src={photoUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            emoji || "⏰"
          )}
        </div>

        {!usesPhoto && <EmojiPicker value={emoji} onChange={onEmojiChange} />}

        {usesPhoto && (
          <button onClick={() => onPhotoChange("")} style={{ ...styles.btnDanger, width: 52, height: 52, padding: 0 }} title="Retirer la photo">
            <Ic n="x" />
          </button>
        )}
      </div>

      <label
        htmlFor={inputId}
        style={{
          fontFamily: "'Baloo 2', sans-serif",
          fontWeight: 700,
          fontSize: "0.75rem",
          color: "var(--c90caf9)",
          textAlign: "center",
          cursor: "pointer",
          background: "var(--n22)",
          border: "2px solid var(--n35)",
          borderRadius: "0.5rem",
          padding: "0.4rem 0.6rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "0.3rem",
          transition: "background 120ms ease-out, border-color 120ms ease-out",
        }}
        onMouseEnter={e => {
          e.currentTarget.style.background = "var(--k28-5-220)";
          e.currentTarget.style.borderColor = "#90CAF9";
        }}
        onMouseLeave={e => {
          e.currentTarget.style.background = "var(--n22)";
          e.currentTarget.style.borderColor = "var(--n35)";
        }}
      >
        <Ic n="camera" /> {usesPhoto ? "Changer la photo" : "Utiliser une photo"}
      </label>
      <input id={inputId} type="file" accept="image/*" style={{ display: "none" }} onChange={handleUpload} />
    </div>
  );
}

function TimelineEditor() {
  const { data, addTimelineMoment, updateTimelineMoment, removeTimelineMoment } = useData();
  const moments = [...data.timeline].sort((a, b) => a.heure.localeCompare(b.heure));

  const [nouvelleHeure, setNouvelleHeure] = useState("12:00");
  const [nouveauLabel, setNouveauLabel] = useState("");
  const [nouvelEmoji, setNouvelEmoji] = useState("⏰");
  const [nouvellePhoto, setNouvellePhoto] = useState("");

  function handleAdd() {
    if (!nouveauLabel.trim()) return;
    const maxOrdre = moments.reduce((max, m) => Math.max(max, m.ordre), 0);
    addTimelineMoment({ heure: nouvelleHeure, label: nouveauLabel.trim(), emoji: nouvelEmoji || "⏰", photoUrl: nouvellePhoto, ordre: maxOrdre + 1 });
    setNouveauLabel("");
    setNouvelEmoji("⏰");
    setNouvellePhoto("");
  }

  return (
    <div style={{ ...cardStyle, maxWidth: 640 }}>
      <h4 style={{ fontFamily: "'Baloo 2', sans-serif", fontWeight: 700, fontSize: "1.1rem", color: "var(--text)", margin: 0 }}>
        <Ic n="clock" /> Ligne du temps de la journée
      </h4>
      <p style={{ fontFamily: "'Baloo 2', sans-serif", fontWeight: 500, fontSize: "0.85rem", color: "var(--n60)", margin: 0 }}>
        Définissez les moments clés de la journée (lever, repas, activités...). Affichés sur le widget "Ma journée".
      </p>

      {/* Liste des moments existants */}
      <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
        {moments.map(m => (
          <div
            key={m.id}
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "0.5rem",
              background: "var(--n20)",
              border: "1px solid var(--n32)",
              borderRadius: "0.6rem",
              padding: "0.6rem 0.7rem",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
              <input
                type="time"
                value={m.heure}
                onChange={e => updateTimelineMoment(m.id, { heure: e.target.value })}
                style={{ ...styles.input, width: "auto", flex: "0 0 110px", padding: "0.5rem" }}
              />
              <MomentIconPicker
                emoji={m.emoji}
                photoUrl={m.photoUrl}
                onEmojiChange={emoji => updateTimelineMoment(m.id, { emoji })}
                onPhotoChange={photoUrl => updateTimelineMoment(m.id, { photoUrl })}
              />
              <button
                onClick={() => removeTimelineMoment(m.id)}
                style={{ ...styles.btnDanger, flexShrink: 0, marginLeft: "auto" }}
              >
                <Ic n="trash" />
              </button>
            </div>
            <input
              type="text"
              value={m.label}
              onChange={e => updateTimelineMoment(m.id, { label: e.target.value })}
              style={{ ...styles.input, width: "100%", padding: "0.6rem" }}
              placeholder="Nom du moment"
            />
          </div>
        ))}

        {moments.length === 0 && (
          <div style={{ fontFamily: "'Baloo 2', sans-serif", color: "var(--n55)", fontSize: "0.9rem" }}>
            Aucun moment configuré pour le moment.
          </div>
        )}
      </div>

      {/* Ajout d'un nouveau moment */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "0.5rem",
          background: "var(--k18-5-145)",
          border: "1px solid var(--k35-8-145)",
          borderRadius: "0.6rem",
          padding: "0.7rem",
        }}
      >
        <div style={{ fontFamily: "'Baloo 2', sans-serif", fontWeight: 700, fontSize: "0.85rem", color: "var(--ca5d6a7)" }}>
          <Ic n="plus" /> Nouveau moment
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
          <input
            type="time"
            value={nouvelleHeure}
            onChange={e => setNouvelleHeure(e.target.value)}
            style={{ ...styles.input, width: "auto", flex: "0 0 110px", padding: "0.5rem" }}
          />
          <MomentIconPicker
            emoji={nouvelEmoji}
            photoUrl={nouvellePhoto}
            onEmojiChange={setNouvelEmoji}
            onPhotoChange={setNouvellePhoto}
          />
        </div>
        <input
          type="text"
          value={nouveauLabel}
          onChange={e => setNouveauLabel(e.target.value)}
          onKeyDown={e => e.key === "Enter" && handleAdd()}
          placeholder="Ex : Goûter"
          style={{ ...styles.input, width: "100%", padding: "0.7rem", fontSize: "1.05rem" }}
        />
        <button onClick={handleAdd} style={{ ...styles.btnPrimary, width: "100%" }}>
          <Ic n="plus" /> Ajouter ce moment
        </button>
      </div>
    </div>
  );
}

// ─── Sous-composant : interrupteur on/off pour un widget de l'accueil ────────
// Conçu pour être réutilisé facilement pour de futurs widgets.
function WidgetToggleRow({
  emoji, label, checked, onChange,
}: { emoji: string; label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        background: "var(--n20)",
        border: "1px solid var(--n32)",
        borderRadius: "0.6rem",
        padding: "0.7rem 1rem",
      }}
    >
      <span style={{ fontFamily: "'Baloo 2', sans-serif", fontWeight: 700, fontSize: "1rem", color: "var(--text)" }}>
        <Ic n={emoji} /> {label}
      </span>
      <button
        onClick={() => onChange(!checked)}
        style={{
          width: 56,
          height: 30,
          borderRadius: 999,
          border: "none",
          background: checked ? "#4CAF50" : "var(--n32)",
          position: "relative",
          cursor: "pointer",
          transition: "background 150ms",
          flexShrink: 0,
        }}
        aria-label={`${checked ? "Désactiver" : "Activer"} le widget ${label}`}
      >
        <span
          style={{
            position: "absolute",
            top: 3,
            left: checked ? 29 : 3,
            width: 24,
            height: 24,
            borderRadius: "50%",
            background: "#fff",
            transition: "left 150ms",
            boxShadow: "0 1px 3px rgba(0,0,0,0.3)",
          }}
        />
      </button>
    </div>
  );
}

// ─── Sous-composant : onglet Paramètres ──────────────────────────────────────
interface VilleResult {
  name: string;
  admin1?: string;
  country: string;
  latitude: number;
  longitude: number;
}

function TabParametres() {
  const { data, updateNomFoyer, updateCodePin, updateVille, updateWidgets, updateTheme } = useData();
  const { active: kioskActive, enter: enterKiosk, exit: exitKiosk } = useKiosk();
  const [, navigateAdmin] = useLocation();
  const [nomFoyer, setNomFoyer] = useState(data.nomFoyer);
  const [pinActuel, setPinActuel] = useState("");
  const [pinNouveau, setPinNouveau] = useState("");
  const [pinConfirm, setPinConfirm] = useState("");
  const [msgNom, setMsgNom] = useState<string | null>(null);
  const [msgPin, setMsgPin] = useState<string | null>(null);
  const [msgVille, setMsgVille] = useState<string | null>(null);
  const [villeQuery, setVilleQuery] = useState(data.ville);
  const [villeResults, setVilleResults] = useState<VilleResult[]>([]);
  const [searchingVille, setSearchingVille] = useState(false);

  async function handleSaveNom() {
    if (!nomFoyer.trim()) return;
    await updateNomFoyer(nomFoyer.trim());
    setMsgNom("✅ Nom enregistré !");
    setTimeout(() => setMsgNom(null), 3000);
  }

  async function handleSearchVille() {
    const q = villeQuery.trim();
    if (!q) return;
    setSearchingVille(true);
    setVilleResults([]);
    try {
      // 1ère tentative en français
      let res = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=8&language=fr&format=json`
      );
      let json = await res.json();

      // Fallback : si rien trouvé en français, on retente sans paramètre de langue
      if (!json.results || json.results.length === 0) {
        res = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=8&format=json`
        );
        json = await res.json();
      }

      setVilleResults(json.results || []);
      if (!json.results || json.results.length === 0) {
        setMsgVille("❌ Aucune ville trouvée — essayez avec moins de lettres ou sans accent");
        setTimeout(() => setMsgVille(null), 4000);
      }
    } catch {
      setMsgVille("❌ Erreur de connexion au service météo");
      setTimeout(() => setMsgVille(null), 3000);
    } finally {
      setSearchingVille(false);
    }
  }

  async function handleSelectVille(v: VilleResult) {
    await updateVille(v.name, v.latitude, v.longitude);
    setVilleQuery(v.name);
    setVilleResults([]);
    setMsgVille(`✅ Ville météo réglée sur ${v.name}`);
    setTimeout(() => setMsgVille(null), 3000);
  }

  async function handleSavePin() {
    if (pinActuel !== data.codePin) {
      setMsgPin("❌ Code PIN actuel incorrect");
      setTimeout(() => setMsgPin(null), 3000);
      return;
    }
    if (pinNouveau.length < 4) {
      setMsgPin("❌ Le nouveau PIN doit contenir au moins 4 chiffres");
      setTimeout(() => setMsgPin(null), 3000);
      return;
    }
    if (pinNouveau !== pinConfirm) {
      setMsgPin("❌ Les deux nouveaux PIN ne correspondent pas");
      setTimeout(() => setMsgPin(null), 3000);
      return;
    }
    await updateCodePin(pinNouveau);
    setPinActuel(""); setPinNouveau(""); setPinConfirm("");
    setMsgPin("✅ Code PIN modifié avec succès !");
    setTimeout(() => setMsgPin(null), 3000);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2rem", overflowY: "auto", paddingBottom: "2rem" }}>
      <h3 style={{ fontFamily: "'Baloo 2', sans-serif", fontWeight: 800, fontSize: "1.3rem", color: "var(--cffd600)", margin: 0 }}>
        <Ic n="settings" /> Paramètres du Foyer
      </h3>

      {/* Thème d'affichage */}
      <div style={cardStyle}>
        <h4 style={{ fontFamily: "'Baloo 2', sans-serif", fontWeight: 700, fontSize: "1.1rem", color: "var(--text)", margin: 0, display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <Ic n="sun" /> Thème d'affichage
        </h4>
        <p style={{ fontFamily: "'Baloo 2', sans-serif", fontSize: "0.9rem", color: "var(--n65)", margin: "0.4rem 0 0.8rem" }}>
          Sombre, clair, ou automatique (clair de 7h à 19h, sombre le reste du temps).
        </p>
        <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
          {([["sombre", "moon", "Sombre"], ["clair", "sun", "Clair"], ["auto", "clock", "Automatique"]] as const).map(([v, ic, lab]) => (
            <button
              key={v}
              onClick={() => updateTheme(v)}
              style={{
                fontFamily: "'Baloo 2', sans-serif", fontWeight: 700, fontSize: "1rem", cursor: "pointer",
                padding: "0.6rem 1.2rem", borderRadius: "0.75rem",
                display: "inline-flex", alignItems: "center", gap: "0.4rem",
                background: data.theme === v ? "#1565C0" : "var(--n22)",
                color: data.theme === v ? "#fff" : "var(--text)",
                border: `2px solid ${data.theme === v ? "#1565C0" : "var(--n35)"}`,
              }}
            >
              <Ic n={ic} /> {lab}
            </button>
          ))}
        </div>
      </div>

      {/* Mode kiosque verrouillé */}
      <div style={cardStyle}>
        <h4 style={{ fontFamily: "'Baloo 2', sans-serif", fontWeight: 700, fontSize: "1.1rem", color: "var(--text)", margin: 0, display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <Lock size={20} /> Mode kiosque verrouillé
        </h4>
        <p style={{ fontFamily: "'Baloo 2', sans-serif", fontWeight: 500, fontSize: "0.95rem", color: "var(--n85)", margin: 0, lineHeight: 1.5 }}>
          Passe cet appareil en plein écran, garde l'écran allumé et bloque le clic droit, le zoom,
          le bouton retour et les raccourcis clavier courants. Le bouton Administration disparaît.
          Pour quitter : appuyer 5 fois rapidement dans le coin supérieur droit de l'écran, puis saisir le code PIN.
        </p>
        <p style={{ fontFamily: "'Baloo 2', sans-serif", fontWeight: 500, fontSize: "0.85rem", color: "var(--n65)", margin: 0, lineHeight: 1.5 }}>
          Le réglage est propre à cet appareil. Pour un verrouillage complet sous Windows,
          lance aussi le navigateur en mode kiosque (voir le README).
        </p>
        {kioskActive ? (
          <button onClick={exitKiosk} style={styles.btnDanger}>
            Quitter le mode kiosque
          </button>
        ) : (
          <button
            onClick={() => { enterKiosk(); navigateAdmin("/"); }}
            style={{ ...styles.btnPrimary, display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}
          >
            <Maximize size={18} /> Activer le mode kiosque
          </button>
        )}
      </div>

      {/* Nom du foyer */}
      <div style={cardStyle}>
        <h4 style={{ fontFamily: "'Baloo 2', sans-serif", fontWeight: 700, fontSize: "1.1rem", color: "var(--text)", margin: 0 }}>
          <Ic n="home" /> Nom de la borne
        </h4>
        <input
          type="text"
          value={nomFoyer}
          onChange={e => setNomFoyer(e.target.value)}
          style={styles.input}
          placeholder="Nom du foyer"
        />
        <button onClick={handleSaveNom} style={styles.btnPrimary}>
          <Ic n="save" /> Enregistrer le nom
        </button>
        {msgNom && (
          <div style={{ fontFamily: "'Baloo 2', sans-serif", fontWeight: 700, color: msgNom.startsWith("✅") ? "#81C784" : "#EF9A9A" }}>
            <MsgText text={msgNom} />
          </div>
        )}
      </div>

      {/* Ville météo */}
      <div style={cardStyle}>
        <h4 style={{ fontFamily: "'Baloo 2', sans-serif", fontWeight: 700, fontSize: "1.1rem", color: "var(--text)", margin: 0 }}>
          <Ic n="cloudsun" /> Ville pour la météo
        </h4>
        <div style={{ display: "flex", gap: "0.6rem", width: "100%" }}>
          <input
            type="text"
            value={villeQuery}
            onChange={e => setVilleQuery(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleSearchVille()}
            style={{ ...styles.input, flex: "1 1 auto", minWidth: 0, width: "auto", fontSize: "1.1rem" }}
            placeholder="Ex: Bruxelles, Tournai, Mons..."
            autoComplete="off"
          />
          <button
            onClick={handleSearchVille}
            disabled={searchingVille}
            style={{ ...styles.btnPrimary, flex: "0 0 auto", width: "auto", paddingLeft: "1.4rem", paddingRight: "1.4rem" }}
          >
            {searchingVille ? <Ic n="loader" /> : <><Ic n="search" /> Chercher</>}
          </button>
        </div>

        {villeResults.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
            {villeResults.map((v, i) => (
              <button
                key={i}
                onClick={() => handleSelectVille(v)}
                style={{
                  textAlign: "left",
                  background: "var(--n20)",
                  border: "1px solid var(--n32)",
                  borderRadius: "0.5rem",
                  padding: "0.6rem 0.9rem",
                  color: "var(--text)",
                  fontFamily: "'Baloo 2', sans-serif",
                  fontWeight: 600,
                  fontSize: "0.95rem",
                  cursor: "pointer",
                }}
              >
                <Ic n="mappin" /> {v.name}{v.admin1 ? `, ${v.admin1}` : ""} ({v.country})
              </button>
            ))}
          </div>
        )}

        <div style={{ fontFamily: "'Baloo 2', sans-serif", fontWeight: 600, fontSize: "0.9rem", color: "var(--n65)" }}>
          Ville actuelle : <strong style={{ color: "var(--cffd600)" }}>{data.ville}</strong>
        </div>

        {msgVille && (
          <div style={{ fontFamily: "'Baloo 2', sans-serif", fontWeight: 700, color: msgVille.startsWith("✅") ? "#81C784" : "#EF9A9A" }}>
            <MsgText text={msgVille} />
          </div>
        )}
      </div>

      {/* Widgets de l'accueil */}
      <div style={cardStyle}>
        <h4 style={{ fontFamily: "'Baloo 2', sans-serif", fontWeight: 700, fontSize: "1.1rem", color: "var(--text)", margin: 0 }}>
          <Ic n="puzzle" /> Widgets de l'accueil
        </h4>
        <p style={{ fontFamily: "'Baloo 2', sans-serif", fontWeight: 500, fontSize: "0.85rem", color: "var(--n60)", margin: 0 }}>
          Active ou désactive les widgets affichés sur l'écran d'accueil.
        </p>

        <WidgetToggleRow
          emoji="cloudsun"
          label="Météo"
          checked={data.widgetMeteoActif}
          onChange={v => updateWidgets({ widgetMeteoActif: v })}
        />
        <WidgetToggleRow
          emoji="cake"
          label="Anniversaires"
          checked={data.widgetAnniversaireActif}
          onChange={v => updateWidgets({ widgetAnniversaireActif: v })}
        />
        <WidgetToggleRow
          emoji="clock"
          label="Ma journée (ligne du temps)"
          checked={data.widgetTimelineActif}
          onChange={v => updateWidgets({ widgetTimelineActif: v })}
        />
        <WidgetToggleRow
          emoji="calendardays"
          label="Mon agenda (événements personnels)"
          checked={data.widgetAgendaActif}
          onChange={v => updateWidgets({ widgetAgendaActif: v })}
        />
      </div>

      {/* Ligne du temps — gestion des moments */}
      <TimelineEditor />

      {/* Changement de PIN */}
      <div style={cardStyle}>
        <h4 style={{ fontFamily: "'Baloo 2', sans-serif", fontWeight: 700, fontSize: "1.1rem", color: "var(--text)", margin: 0 }}>
          <Ic n="lock" /> Changer le code PIN
        </h4>
        <label style={{ fontFamily: "'Baloo 2', sans-serif", fontWeight: 600, fontSize: "0.9rem", color: "var(--n65)", marginBottom: "-0.5rem" }}>
          Code PIN actuel
        </label>
        <input
          type="password"
          value={pinActuel}
          onChange={e => setPinActuel(e.target.value.replace(/\D/g, ""))}
          maxLength={8}
          placeholder="••••"
          style={styles.input}
        />
        <label style={{ fontFamily: "'Baloo 2', sans-serif", fontWeight: 600, fontSize: "0.9rem", color: "var(--n65)", marginBottom: "-0.5rem" }}>
          Nouveau code PIN
        </label>
        <input
          type="password"
          value={pinNouveau}
          onChange={e => setPinNouveau(e.target.value.replace(/\D/g, ""))}
          maxLength={8}
          placeholder="Min. 4 chiffres"
          style={styles.input}
        />
        <label style={{ fontFamily: "'Baloo 2', sans-serif", fontWeight: 600, fontSize: "0.9rem", color: "var(--n65)", marginBottom: "-0.5rem" }}>
          Confirmer le nouveau PIN
        </label>
        <input
          type="password"
          value={pinConfirm}
          onChange={e => setPinConfirm(e.target.value.replace(/\D/g, ""))}
          maxLength={8}
          placeholder="Répétez le nouveau PIN"
          style={styles.input}
        />
        <button onClick={handleSavePin} style={styles.btnPrimary}>
          <Ic n="lock" /> Changer le PIN
        </button>
        {msgPin && (
          <div style={{ fontFamily: "'Baloo 2', sans-serif", fontWeight: 700, color: msgPin.startsWith("✅") ? "#81C784" : "#EF9A9A" }}>
            <MsgText text={msgPin} />
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Page principale Admin ────────────────────────────────────────────────────
export default function Admin() {
  const [, navigate] = useLocation();
  const [authenticated, setAuthenticated] = useState(false);
  const [showPin, setShowPin] = useState(true);
  const [activeTab, setActiveTab] = useState<AdminTab>("residents");

  if (!authenticated) {
    if (showPin) {
      return (
        <PinDialog
          onSuccess={() => { setAuthenticated(true); setShowPin(false); }}
          onCancel={() => navigate("/")}
        />
      );
    }
    return null;
  }

  const TABS: { id: AdminTab; label: string; icon: string }[] = [
    { id: "residents", label: "Résidents", icon: "user" },
    { id: "educateurs", label: "Éducateurs", icon: "users" },
    { id: "activites", label: "Activités", icon: "palette" },
    { id: "evenements", label: "Informations", icon: "calendar" },
    { id: "agenda", label: "Mon espace", icon: "calendardays" },
    { id: "menus", label: "Menus", icon: "utensils" },
    { id: "parametres", label: "Paramètres", icon: "settings" },
  ];

  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        background: "var(--n13)",
      }}
    >
      {/* En-tête admin */}
      <div
        style={{
          background: "var(--n16)",
          borderBottom: "2px solid var(--n30)",
          height: 70,
          display: "flex",
          alignItems: "center",
          padding: "0 1.5rem",
          gap: "1rem",
          flexShrink: 0,
        }}
      >
        <button
          onClick={() => navigate("/")}
          style={{
            background: "var(--n22)",
            border: "2px solid var(--n35)",
            borderRadius: "0.75rem",
            color: "var(--text)",
            fontFamily: "'Baloo 2', sans-serif",
            fontWeight: 700,
            fontSize: "1rem",
            padding: "0.5rem 1rem",
            cursor: "pointer",
          }}
        >
          <Ic n="arrowleft" /> Accueil
        </button>

        <span
          style={{
            fontFamily: "'Baloo 2', sans-serif",
            fontWeight: 800,
            fontSize: "1.5rem",
            color: "var(--cffd600)",
          }}
        >
          <Ic n="lock" /> Administration
        </span>

        {/* Onglets */}
        <div style={{ marginLeft: "auto", display: "flex", gap: "0.5rem" }}>
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                background: activeTab === tab.id ? "#FFD600" : "var(--n22)",
                color: activeTab === tab.id ? "#0D1B2A" : "var(--text)",
                fontFamily: "'Baloo 2', sans-serif",
                fontWeight: 800,
                fontSize: "1rem",
                border: "none",
                borderRadius: "0.75rem",
                padding: "0.5rem 1.2rem",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "0.4rem",
              }}
            >
              <Ic n={tab.icon} /> {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Contenu de l'onglet */}
      <div
        className="page-enter"
        style={{
          flex: 1,
          padding: "1.25rem",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {activeTab === "residents" && <TabResidents />}
        {activeTab === "educateurs" && <TabEducateurs />}
        {activeTab === "activites" && <TabActivites />}
        {activeTab === "evenements" && <TabEvenements />}
        {activeTab === "agenda" && <TabAgenda />}
        {activeTab === "menus" && <TabMenus />}
        {activeTab === "parametres" && <TabParametres />}
      </div>
    </div>
  );
}
