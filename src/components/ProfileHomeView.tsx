import { useState, type FormEvent } from "react";
import {
  Archive,
  ArrowRight,
  BookOpen,
  Copy,
  Loader2,
  LogOut,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";
import heroDeskImg from "../assets/images/hero_study_workspace_1798485701285.jpg";
import type { StudyProfile } from "../types";
import { EtudeLabMark } from "./EtudeLabMark";

interface ProfileHomeViewProps {
  userDisplayName: string;
  userEmail: string;
  profiles: StudyProfile[];
  onEnterProfile: (profileId: string) => void;
  onCreateProfile: (
    data: Omit<StudyProfile, "id" | "ownerId" | "createdAt" | "updatedAt">
  ) => Promise<void>;
  onUpdateProfile: (
    profileId: string,
    patch: Partial<StudyProfile>
  ) => Promise<void>;
  onDeleteProfile: (profileId: string) => Promise<void>;
  onSignOut: () => void;
}

const SPINE_PALETTES = [
  { band: "#1E5C3E", soft: "#DDEAE1", ink: "#174B32" }, // Forest Emerald
  { band: "#2F4E46", soft: "#E1ECE8", ink: "#1F3831" }, // Oxblood Leather
  { band: "#2D4A3D", soft: "#E3ECE6", ink: "#1D382C" }, // Aged Cognac
  { band: "#2A3E4E", soft: "#E2E9EE", ink: "#1D2C38" }, // Library Slate
  { band: "#2F5E43", soft: "#DFECE4", ink: "#1F422E" }, // Botanical Moss
  { band: "#3A4954", soft: "#E3E9EC", ink: "#27333B" }, // Plum Binding
];

const EMPTY_FORM = {
  name: "",
  studyLevel: "Université / Licence",
  specialty: "",
  institution: "",
  language: "Français",
  pedagogicalLevel: "Intermédiaire" as StudyProfile["pedagogicalLevel"],
  learningStyle: "Mixte" as StudyProfile["learningStyle"],
  depth: "Normal" as StudyProfile["depth"],
  helpLevel: "Indices progressifs" as StudyProfile["helpLevel"],
  rhythm: "Révision régulière" as StudyProfile["rhythm"],
  goals: "",
  subjectsText: "",
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "E";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function ProfileHomeView({
  userDisplayName,
  userEmail,
  profiles,
  onEnterProfile,
  onCreateProfile,
  onUpdateProfile,
  onDeleteProfile,
  onSignOut,
}: ProfileHomeViewProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const visibleProfiles = profiles.filter((p) => (showArchived ? true : !p.archived));
  const archivedCount = profiles.filter((p) => p.archived).length;
  const firstName = userDisplayName.trim().split(/\s+/)[0] || userEmail.split("@")[0];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError("Donnez un nom à votre espace d'étude.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onCreateProfile({
        name: form.name.trim(),
        studyLevel: form.studyLevel,
        specialty: form.specialty.trim() || "Général",
        institution: form.institution.trim(),
        language: form.language,
        pedagogicalLevel: form.pedagogicalLevel,
        learningStyle: form.learningStyle,
        depth: form.depth,
        helpLevel: form.helpLevel,
        rhythm: form.rhythm,
        goals: form.goals.trim(),
        archived: false,
        isDefault: profiles.length === 0,
        subjects: form.subjectsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      });
      setForm(EMPTY_FORM);
      setModalOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Impossible de créer le profil.");
    } finally {
      setSaving(false);
    }
  };

  const handleDuplicate = async (p: StudyProfile) => {
    await onCreateProfile({
      name: `${p.name} (copie)`,
      studyLevel: p.studyLevel,
      specialty: p.specialty,
      institution: p.institution,
      language: p.language,
      pedagogicalLevel: p.pedagogicalLevel,
      learningStyle: p.learningStyle,
      depth: p.depth,
      helpLevel: p.helpLevel,
      rhythm: p.rhythm,
      goals: p.goals,
      archived: false,
      isDefault: false,
      subjects: p.subjects || [],
    });
  };

  return (
    <div className="etudelab-canvas relative min-h-screen text-[#16201A] flex flex-col">
      <div
        aria-hidden="true"
        className="etudelab-canvas-grid pointer-events-none fixed inset-0 z-0 opacity-75"
      />
      {/* Minimal serene floating Liquid Glass header */}
      <header className="relative z-10 w-full max-w-[1240px] mx-auto px-5 sm:px-8 pt-5 pb-3">
        <div className="lg-panel rounded-full px-5 h-16 flex items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-white/65 border border-white/85 flex items-center justify-center shadow-[inset_0_1px_2px_rgba(255,255,255,0.9)]">
              <EtudeLabMark className="w-6 h-5" />
            </div>
            <span className="text-[18px] font-semibold tracking-tight text-[#16201A]">
              ÉtudeLab
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="hidden sm:inline text-[#4B5950] truncate max-w-[240px]">
              {userEmail}
            </span>
            <button
              type="button"
              onClick={onSignOut}
              className="liquid-glass-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[#2D3C33] hover:text-[#8E2424] transition cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Déconnexion</span>
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1 w-full max-w-[1240px] mx-auto px-5 sm:px-8 pb-16 pt-4 space-y-8 animate-soft-reveal">
        {/* Liquid Glass hero banner */}
        <section className="relative overflow-hidden rounded-[34px] border border-white/65 bg-[#122018] min-h-[240px] flex items-end shadow-[0_24px_60px_rgba(14,34,24,0.16)]">
          <img
            src={heroDeskImg}
            alt="Bureau en bois ensoleillé donnant sur un jardin verdoyant"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#0F1B14]/90 via-[#0F1B14]/70 to-[#0F1B14]/30"
            aria-hidden="true"
          />
          <div className="relative z-10 w-full p-7 sm:p-10 lg:p-12 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2.5 max-w-xl">
              <p className="text-xs font-medium text-[#D8E9DC] tracking-wide">
                Bonjour{firstName ? `, ${firstName}` : ""}
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-semibold leading-tight text-[#F6F9F6]">
                Quel espace d’étude ouvrez-vous aujourd’hui ?
              </h1>
              <p className="text-sm text-[#E1EBE4]/90 leading-relaxed">
                Chaque profil garde ses propres cours, notes personnelles, quiz, professeur IA et suivi de progression dans un espace totalement séparé.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setError(null);
                setModalOpen(true);
              }}
              className="lg-btn-primary inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-sm font-medium transition cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Nouveau profil</span>
            </button>
          </div>
        </section>

        {/* Profiles grid */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#16201A]">
                Vos profils d’étude
              </h2>
              <p className="text-xs text-[#4B5950] mt-0.5 tabular-nums">
                {profiles.filter((p) => !p.archived).length} actif{profiles.filter((p) => !p.archived).length > 1 ? "s" : ""}
                {archivedCount > 0 && ` · ${archivedCount} archivé${archivedCount > 1 ? "s" : ""}`}
              </p>
            </div>

            {archivedCount > 0 && (
              <button
                type="button"
                onClick={() => setShowArchived((s) => !s)}
                className="text-xs font-medium text-[#4B5950] hover:text-[#16201A] underline underline-offset-4 cursor-pointer"
              >
                {showArchived ? "Masquer les archivés" : `Voir les archivés (${archivedCount})`}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleProfiles.map((profile, idx) => {
              const palette = SPINE_PALETTES[idx % SPINE_PALETTES.length];
              return (
                <article
                  key={profile.id}
                  className={`group bg-[#F6F9F6] border border-[#C6D1C8] hover:border-[#BEB09A] rounded-2xl overflow-hidden flex flex-col justify-between transition-all shadow-[0_4px_16px_rgba(35,28,21,0.05)] hover:shadow-[0_12px_30px_rgba(35,28,21,0.09)] ${
                    profile.archived ? "opacity-75" : ""
                  }`}
                >
                  {/* Tactile book-binding top color band */}
                  <div
                    className="h-2 w-full"
                    style={{ backgroundColor: palette.band }}
                    aria-hidden="true"
                  />

                  <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div
                          className="w-12 h-12 rounded-xl flex items-center justify-center font-display text-base font-bold shrink-0"
                          style={{
                            backgroundColor: palette.soft,
                            color: palette.ink,
                          }}
                        >
                          {getInitials(profile.name)}
                        </div>
                        <div className="text-[11px] text-[#5F6E64] text-right">
                          {profile.isDefault && <span>Principal</span>}
                          {profile.isDefault && profile.archived && <span> · </span>}
                          {profile.archived && <span>Archivé</span>}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <h3 className="font-display text-xl font-semibold text-[#16201A] leading-snug">
                          {profile.name}
                        </h3>
                        <p className="text-xs text-[#4B5950]">
                          {profile.specialty}
                          <span aria-hidden="true"> · </span>
                          {profile.studyLevel}
                        </p>
                      </div>

                      {profile.subjects && profile.subjects.length > 0 && (
                        <p className="text-xs text-[#5F6E64] leading-relaxed line-clamp-2">
                          {profile.subjects.join(" · ")}
                        </p>
                      )}

                      {profile.goals && (
                        <p className="text-xs italic text-[#4B5950] line-clamp-2 border-t border-[#E2EAE4] pt-3">
                          « {profile.goals} »
                        </p>
                      )}
                    </div>

                    <div className="space-y-3 pt-2">
                      <button
                        type="button"
                        onClick={() => onEnterProfile(profile.id)}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white transition cursor-pointer"
                        style={{ backgroundColor: palette.band }}
                      >
                        <BookOpen className="w-4 h-4" />
                        <span>Ouvrir cet espace</span>
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                      </button>

                      <div className="flex items-center justify-between gap-2 text-[11px] text-[#5F6E64] pt-1">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => handleDuplicate(profile)}
                            className="inline-flex items-center gap-1 hover:text-[#16201A] cursor-pointer"
                          >
                            <Copy className="w-3 h-3" />
                            <span>Dupliquer</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateProfile(profile.id, { archived: !profile.archived })
                            }
                            className="inline-flex items-center gap-1 hover:text-[#16201A] cursor-pointer"
                          >
                            {profile.archived ? (
                              <>
                                <RotateCcw className="w-3 h-3" />
                                <span>Restaurer</span>
                              </>
                            ) : (
                              <>
                                <Archive className="w-3 h-3" />
                                <span>Archiver</span>
                              </>
                            )}
                          </button>
                        </div>

                        {profiles.length > 1 &&
                          (confirmDeleteId === profile.id ? (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="hover:text-[#16201A] cursor-pointer"
                              >
                                Non
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setConfirmDeleteId(null);
                                  onDeleteProfile(profile.id);
                                }}
                                className="font-semibold text-[#A82C2C] hover:underline cursor-pointer"
                              >
                                Supprimer
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(profile.id)}
                              className="p-1 hover:text-[#A82C2C] transition cursor-pointer"
                              aria-label={`Supprimer ${profile.name}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          ))}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}

            {/* Inviting "+ Créer un profil" card */}
            <button
              type="button"
              onClick={() => {
                setError(null);
                setModalOpen(true);
              }}
              className="min-h-[260px] rounded-2xl border-2 border-dashed border-[#D1C4AE] hover:border-[#145937] bg-[#FAF6EE]/60 hover:bg-[#F6F9F6] p-8 flex flex-col items-center justify-center text-center gap-3 transition-all group cursor-pointer"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#DDEAE1] text-[#145937] flex items-center justify-center group-hover:scale-105 transition-transform">
                <Plus className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <p className="font-display text-lg font-semibold text-[#16201A]">
                  Créer un nouveau profil
                </p>
                <p className="text-xs text-[#4B5950] max-w-[240px]">
                  Séparez une autre formation, une langue, un concours ou une matière personnelle.
                </p>
              </div>
            </button>
          </div>
        </section>
      </main>

      {/* Clean Create Profile Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F1B14]/55 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-profile-title"
        >
          <div className="w-full max-w-xl lg-panel rounded-[28px] shadow-[0_24px_60px_rgba(24,18,12,0.28)] overflow-hidden animate-portal-bloom">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#D9E2DB]">
              <div>
                <h2
                  id="create-profile-title"
                  className="font-display text-lg font-semibold text-[#16201A]"
                >
                  Créer un espace d’étude
                </h2>
                <p className="text-xs text-[#4B5950]">
                  Il aura sa propre bibliothèque et ses propres réglages IA.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-[#4B5950] hover:bg-[#E2EAE4] hover:text-[#16201A] cursor-pointer"
                aria-label="Fermer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {error && (
                <div className="px-3 py-2 rounded-lg bg-[#FBF2F2] border border-[#E5B8B8] text-xs text-[#8E2424]">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block text-xs font-medium text-[#2E3C33]">
                  Nom du profil *
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Ex : Licence IA, Médecine, Anglais"
                    className="mt-1 w-full px-3 py-2.5 text-sm bg-[#EBF0EC] border border-[#C5D0C7] rounded-lg text-[#16201A] placeholder:text-[#647369] focus:outline-none focus:border-[#145937] focus:bg-[#F6F9F6]"
                  />
                </label>

                <label className="block text-xs font-medium text-[#2E3C33]">
                  Spécialité / filière
                  <input
                    value={form.specialty}
                    onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                    placeholder="Ex : Machine Learning"
                    className="mt-1 w-full px-3 py-2.5 text-sm bg-[#EBF0EC] border border-[#C5D0C7] rounded-lg text-[#16201A] placeholder:text-[#647369] focus:outline-none focus:border-[#145937] focus:bg-[#F6F9F6]"
                  />
                </label>

                <label className="block text-xs font-medium text-[#2E3C33]">
                  Niveau d’études
                  <select
                    value={form.studyLevel}
                    onChange={(e) => setForm({ ...form, studyLevel: e.target.value })}
                    className="mt-1 w-full px-3 py-2.5 text-sm bg-[#EBF0EC] border border-[#C5D0C7] rounded-lg text-[#16201A] focus:outline-none focus:border-[#145937]"
                  >
                    <option>Collège</option>
                    <option>Lycée</option>
                    <option>Université / Licence</option>
                    <option>Master</option>
                    <option>Formation professionnelle</option>
                    <option>Apprentissage personnel</option>
                  </select>
                </label>

                <label className="block text-xs font-medium text-[#2E3C33]">
                  Niveau pédagogique de l’IA
                  <select
                    value={form.pedagogicalLevel}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        pedagogicalLevel: e.target.value as StudyProfile["pedagogicalLevel"],
                      })
                    }
                    className="mt-1 w-full px-3 py-2.5 text-sm bg-[#EBF0EC] border border-[#C5D0C7] rounded-lg text-[#16201A] focus:outline-none focus:border-[#145937]"
                  >
                    <option>Débutant</option>
                    <option>Intermédiaire</option>
                    <option>Avancé</option>
                  </select>
                </label>

                <label className="block text-xs font-medium text-[#2E3C33]">
                  Langue des explications
                  <select
                    value={form.language}
                    onChange={(e) => setForm({ ...form, language: e.target.value })}
                    className="mt-1 w-full px-3 py-2.5 text-sm bg-[#EBF0EC] border border-[#C5D0C7] rounded-lg text-[#16201A] focus:outline-none focus:border-[#145937]"
                  >
                    <option>Français</option>
                    <option>English</option>
                    <option>Español</option>
                    <option>العربية</option>
                  </select>
                </label>

                <label className="block text-xs font-medium text-[#2E3C33]">
                  Établissement (optionnel)
                  <input
                    value={form.institution}
                    onChange={(e) => setForm({ ...form, institution: e.target.value })}
                    placeholder="Ex : Université, lycée, autodidacte"
                    className="mt-1 w-full px-3 py-2.5 text-sm bg-[#EBF0EC] border border-[#C5D0C7] rounded-lg text-[#16201A] placeholder:text-[#647369] focus:outline-none focus:border-[#145937] focus:bg-[#F6F9F6]"
                  />
                </label>
              </div>

              <label className="block text-xs font-medium text-[#2E3C33]">
                Matières (séparées par des virgules)
                <input
                  value={form.subjectsText}
                  onChange={(e) => setForm({ ...form, subjectsText: e.target.value })}
                  placeholder="Ex : Maths, Algorithmique, Physique"
                  className="mt-1 w-full px-3 py-2.5 text-sm bg-[#EBF0EC] border border-[#C5D0C7] rounded-lg text-[#16201A] placeholder:text-[#647369] focus:outline-none focus:border-[#145937] focus:bg-[#F6F9F6]"
                />
              </label>

              <label className="block text-xs font-medium text-[#2E3C33]">
                Objectif principal (optionnel)
                <textarea
                  rows={2}
                  value={form.goals}
                  onChange={(e) => setForm({ ...form, goals: e.target.value })}
                  placeholder="Ex : Réussir mes partiels de juin, maîtriser les bases du Python…"
                  className="mt-1 w-full px-3 py-2 text-sm bg-[#EBF0EC] border border-[#C5D0C7] rounded-lg text-[#16201A] placeholder:text-[#647369] focus:outline-none focus:border-[#145937] focus:bg-[#F6F9F6]"
                />
              </label>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#D9E2DB]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-[#4B5950] hover:text-[#16201A] cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-b from-[#2A9860] to-[#145937] hover:from-[#258B57] hover:to-[#0F472B] text-white text-xs font-semibold disabled:opacity-60 cursor-pointer"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Créer et ouvrir</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
