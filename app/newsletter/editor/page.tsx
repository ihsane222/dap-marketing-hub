"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Sparkles,
  GripVertical,
  Pencil,
  Trash2,
  Plus,
  ChevronDown,
  Eye,
  Smartphone,
  Monitor,
  Send,
  Save,
  Mail,
  X,
  Check,
  Image,
  Type,
  Columns,
  Quote,
  Users,
  Minus,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";
import type {
  Bloc,
  BlocType,
  BlocHero,
  BlocArticle,
  BlocConseil,
  BlocCTA,
  BlocSeparateur,
  BlocTexte,
  BlocDeuxColonnes,
  BlocTemoignage,
  BlocEquipe,
  Segment,
  Langue,
} from "@/lib/newsletter/types";
import { BLOC_LABELS } from "@/lib/newsletter/types";
import { cn, generateId } from "@/lib/utils";

// ─── Icons par type de bloc ───────────────────────────────────────────────────

const BLOC_ICONS: Record<BlocType, React.ReactNode> = {
  hero: <Image className="w-4 h-4" />,
  article: <Type className="w-4 h-4" />,
  conseil: <Sparkles className="w-4 h-4" />,
  cta: <ArrowRight className="w-4 h-4" />,
  separateur: <Minus className="w-4 h-4" />,
  texte: <Type className="w-4 h-4" />,
  "deux-colonnes": <Columns className="w-4 h-4" />,
  temoignage: <Quote className="w-4 h-4" />,
  equipe: <Users className="w-4 h-4" />,
};

const BLOC_BADGE_COLORS: Record<BlocType, string> = {
  hero: "bg-purple-100 text-purple-700",
  article: "bg-blue-100 text-blue-700",
  conseil: "bg-amber-100 text-amber-700",
  cta: "bg-green-100 text-green-700",
  separateur: "bg-gray-100 text-gray-600",
  texte: "bg-slate-100 text-slate-700",
  "deux-colonnes": "bg-indigo-100 text-indigo-700",
  temoignage: "bg-pink-100 text-pink-700",
  equipe: "bg-teal-100 text-teal-700",
};

// ─── Mock content par type (pour "Générer par IA") ──────────────────────────

const MOCK_CONTENT: Record<BlocType, Partial<Bloc>> = {
  hero: {
    titre: "Protégez votre avenir avec DAP",
    sousTitre: "Découvrez nos solutions d'assurance sur mesure pour particuliers et entreprises",
    ctaTexte: "En savoir plus",
    ctaUrl: "https://dap.be",
    imageUrl: "",
  } as Partial<BlocHero>,
  article: {
    titre: "Cyber-risques : 5 réflexes pour protéger votre PME",
    contenu:
      "Les cyberattaques touchent désormais 1 PME sur 3 en Belgique. Voici les 5 mesures essentielles pour vous prémunir : sauvegarde régulière, authentification forte, formation du personnel, mise à jour des systèmes, et bien sûr, une assurance cyber adaptée.",
    lienTexte: "Lire l'article complet",
    lienUrl: "https://dap.be/blog/cyber-risques",
    imageUrl: "",
  } as Partial<BlocArticle>,
  conseil: {
    icone: "🏠",
    titre: "Conseil habitation du mois",
    contenu:
      "Avant l'hiver, pensez à faire vérifier votre chaudière et à purger vos radiateurs. Un bon entretien réduit les risques de sinistre et peut même diminuer votre prime d'assurance incendie.",
  } as Partial<BlocConseil>,
  cta: {
    texte: "Demandez votre devis gratuit",
    url: "https://dap.be/devis",
    couleur: "#1B4F72",
  } as Partial<BlocCTA>,
  separateur: {} as Partial<BlocSeparateur>,
  texte: {
    contenu:
      "Chez Degauquier & Partners, nous accompagnons les familles et les entreprises belges depuis plus de 30 ans. Notre approche personnalisée et notre indépendance nous permettent de vous proposer les meilleures solutions du marché.",
  } as Partial<BlocTexte>,
  "deux-colonnes": {
    gauche: {
      titre: "Pour les particuliers",
      contenu:
        "Habitation, auto, famille, hospitalisation... Nous analysons vos besoins et comparons les offres pour vous trouver la couverture optimale.",
    },
    droite: {
      titre: "Pour les entreprises",
      contenu:
        "RC professionnelle, flotte auto, assurance groupe, cyber... Des solutions sur mesure pour protéger votre activité et vos collaborateurs.",
    },
  } as Partial<BlocDeuxColonnes>,
  temoignage: {
    citation:
      "Grâce à DAP, nous avons optimisé nos couvertures tout en réduisant notre budget assurance de 15%. Un accompagnement vraiment professionnel.",
    auteur: "Marc Dupont",
    role: "Gérant, Dupont & Fils SPRL",
    etoiles: 5,
  } as Partial<BlocTemoignage>,
  equipe: {
    nom: "Sophie Lambert",
    role: "Gestionnaire sinistres",
    message:
      "Je suis à votre disposition pour toute question concernant vos dossiers sinistres. N'hésitez pas à me contacter directement !",
    photoUrl: "",
  } as Partial<BlocEquipe>,
};

// ─── Suggestions IA pour l'objet ─────────────────────────────────────────────

const SUBJECT_SUGGESTIONS = [
  "Newsletter Mars 2026 — Vos assurances au printemps",
  "DAP Infos — Cyber-risques & conseils habitation",
  "Protégez votre patrimoine — Les actus DAP",
  "5 conseils pour réduire vos primes d'assurance",
  "DAP — Votre partenaire assurance ce mois-ci",
];

// ─── Créer un bloc vide ──────────────────────────────────────────────────────

function createEmptyBloc(type: BlocType): Bloc {
  const id = generateId();
  switch (type) {
    case "hero":
      return { type, id, imageUrl: "", imageAlt: "", titre: "", sousTitre: "", ctaTexte: "", ctaUrl: "" };
    case "article":
      return { type, id, imageUrl: "", imageAlt: "", titre: "", contenu: "", lienTexte: "", lienUrl: "" };
    case "conseil":
      return { type, id, icone: "💡", titre: "", contenu: "" };
    case "cta":
      return { type, id, texte: "", url: "", couleur: "#1B4F72" };
    case "separateur":
      return { type, id };
    case "texte":
      return { type, id, contenu: "" };
    case "deux-colonnes":
      return { type, id, gauche: { titre: "", contenu: "" }, droite: { titre: "", contenu: "" } };
    case "temoignage":
      return { type, id, citation: "", auteur: "", role: "", etoiles: 5 };
    case "equipe":
      return { type, id, nom: "", role: "", message: "", photoUrl: "" };
  }
}

// ─── Bloc preview texte (résumé) ────────────────────────────────────────────

function getBlocPreview(bloc: Bloc): string {
  switch (bloc.type) {
    case "hero":
      return bloc.titre || "Héro sans titre";
    case "article":
      return bloc.titre || "Article sans titre";
    case "conseil":
      return `${bloc.icone} ${bloc.titre || "Conseil sans titre"}`;
    case "cta":
      return bloc.texte || "Bouton CTA";
    case "separateur":
      return "───────";
    case "texte":
      return bloc.contenu?.slice(0, 60) || "Texte vide";
    case "deux-colonnes":
      return `${bloc.gauche.titre || "Col. gauche"} | ${bloc.droite.titre || "Col. droite"}`;
    case "temoignage":
      return bloc.auteur ? `"${bloc.citation?.slice(0, 40)}…" — ${bloc.auteur}` : "Témoignage vide";
    case "equipe":
      return bloc.nom || "Membre d'équipe";
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// SORTABLE BLOCK ITEM
// ═══════════════════════════════════════════════════════════════════════════════

interface SortableBlocItemProps {
  bloc: Bloc;
  isEditing: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onSave: (updated: Bloc) => void;
  onCancel: () => void;
  onGenerateAI: () => void;
}

function SortableBlocItem({
  bloc,
  isEditing,
  onEdit,
  onDelete,
  onSave,
  onCancel,
  onGenerateAI,
}: SortableBlocItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: bloc.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 50 : "auto" as unknown as number,
  };

  const [draft, setDraft] = useState<Bloc>(bloc);
  const [regenPrompt, setRegenPrompt] = useState("");
  const [generating, setGenerating] = useState(false);

  // Sync draft when bloc changes externally
  useEffect(() => {
    setDraft(bloc);
  }, [bloc]);

  const handleGenerateAI = useCallback(async () => {
    setGenerating(true);
    try {
      const res = await fetch("/api/newsletter/generate-block", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          blockType: bloc.type,
          instruction: regenPrompt || undefined,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Erreur serveur" }));
        throw new Error(err.error || `Erreur ${res.status}`);
      }
      const data = await res.json();
      setDraft((prev) => ({ ...prev, ...data } as Bloc));
      toast.success("Contenu généré par IA");
    } catch (e: any) {
      toast.error(e.message || "Erreur lors de la génération IA");
    } finally {
      setGenerating(false);
    }
  }, [bloc.type, regenPrompt]);

  const updateDraft = (field: string, value: string | number) => {
    setDraft((prev) => {
      if (field.includes(".")) {
        const [parent, child] = field.split(".");
        return { ...prev, [parent]: { ...(prev as any)[parent], [child]: value } } as Bloc;
      }
      return { ...prev, [field]: value } as Bloc;
    });
  };

  return (
    <div ref={setNodeRef} style={style} className={cn("card mb-3 overflow-hidden", isDragging && "shadow-lg ring-2 ring-dap-secondary")}>
      {/* Header */}
      <div className="flex items-center gap-2 px-3 py-2.5 border-b border-gray-100">
        <button
          className="cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-600 touch-none"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="w-4 h-4" />
        </button>
        <span className={cn("badge text-xs", BLOC_BADGE_COLORS[bloc.type])}>
          {BLOC_ICONS[bloc.type]}
          <span className="ml-1">{BLOC_LABELS[bloc.type]}</span>
        </span>
        <span className="flex-1 text-sm text-gray-600 truncate ml-2">{getBlocPreview(bloc)}</span>
        <div className="flex items-center gap-1">
          <button
            onClick={onGenerateAI}
            className="btn-ghost p-1.5 text-amber-600 hover:text-amber-700 hover:bg-amber-50"
            title="Régénérer par IA"
          >
            <Sparkles className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onEdit}
            className="btn-ghost p-1.5"
            title="Éditer"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onDelete}
            className="btn-ghost p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50"
            title="Supprimer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Edit form (expanded) */}
      {isEditing && (
        <div className="p-4 bg-gray-50/50 space-y-4">
          <BlocEditForm bloc={draft} onChange={updateDraft} />

          {/* IA generation controls */}
          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-gray-200">
            <button
              onClick={handleGenerateAI}
              disabled={generating}
              className="btn-ghost text-xs text-amber-600 hover:bg-amber-50"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {generating ? "Génération..." : "Générer par IA"}
            </button>
            <div className="flex items-center gap-1.5 flex-1 min-w-[200px]">
              <input
                type="text"
                value={regenPrompt}
                onChange={(e) => setRegenPrompt(e.target.value)}
                placeholder="Instructions de modification..."
                className="input text-xs py-1.5"
              />
              <button
                onClick={() => {
                  handleGenerateAI();
                  setRegenPrompt("");
                }}
                className="btn-ghost text-xs px-2 py-1.5 whitespace-nowrap"
              >
                Appliquer
              </button>
            </div>
          </div>

          {/* Save / Cancel */}
          <div className="flex justify-end gap-2 pt-2">
            <button onClick={onCancel} className="btn-secondary text-xs py-1.5 px-3">
              Annuler
            </button>
            <button
              onClick={() => onSave(draft)}
              className="btn-primary text-xs py-1.5 px-3"
            >
              <Check className="w-3.5 h-3.5" />
              Sauvegarder
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// BLOCK EDIT FORMS
// ═══════════════════════════════════════════════════════════════════════════════

function BlocEditForm({
  bloc,
  onChange,
}: {
  bloc: Bloc;
  onChange: (field: string, value: string | number) => void;
}) {
  switch (bloc.type) {
    case "hero":
      return (
        <div className="space-y-3">
          <Field label="URL de l'image" value={bloc.imageUrl} onChange={(v) => onChange("imageUrl", v)} />
          <Field label="Titre" value={bloc.titre} onChange={(v) => onChange("titre", v)} />
          <Field label="Sous-titre" value={bloc.sousTitre} onChange={(v) => onChange("sousTitre", v)} />
          <div className="grid grid-cols-2 gap-3">
            <Field label="Texte du bouton" value={bloc.ctaTexte} onChange={(v) => onChange("ctaTexte", v)} />
            <Field label="URL du bouton" value={bloc.ctaUrl} onChange={(v) => onChange("ctaUrl", v)} />
          </div>
        </div>
      );
    case "article":
      return (
        <div className="space-y-3">
          <Field label="URL de l'image" value={bloc.imageUrl} onChange={(v) => onChange("imageUrl", v)} />
          <Field label="Titre" value={bloc.titre} onChange={(v) => onChange("titre", v)} />
          <FieldTextarea label="Contenu" value={bloc.contenu} onChange={(v) => onChange("contenu", v)} rows={4} />
          <div className="grid grid-cols-2 gap-3">
            <Field label="Texte du lien" value={bloc.lienTexte} onChange={(v) => onChange("lienTexte", v)} />
            <Field label="URL du lien" value={bloc.lienUrl} onChange={(v) => onChange("lienUrl", v)} />
          </div>
        </div>
      );
    case "conseil":
      return (
        <div className="space-y-3">
          <Field label="Icône (emoji)" value={bloc.icone} onChange={(v) => onChange("icone", v)} />
          <Field label="Titre" value={bloc.titre} onChange={(v) => onChange("titre", v)} />
          <FieldTextarea label="Contenu" value={bloc.contenu} onChange={(v) => onChange("contenu", v)} rows={3} />
        </div>
      );
    case "cta":
      return (
        <div className="space-y-3">
          <Field label="Texte du bouton" value={bloc.texte} onChange={(v) => onChange("texte", v)} />
          <Field label="URL" value={bloc.url} onChange={(v) => onChange("url", v)} />
          <div>
            <label className="label">Couleur</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={bloc.couleur}
                onChange={(e) => onChange("couleur", e.target.value)}
                className="w-10 h-10 rounded cursor-pointer border border-gray-300"
              />
              <input
                type="text"
                value={bloc.couleur}
                onChange={(e) => onChange("couleur", e.target.value)}
                className="input w-32"
              />
            </div>
          </div>
        </div>
      );
    case "separateur":
      return (
        <div className="text-sm text-gray-500 italic py-2">
          Ce bloc affiche un séparateur horizontal. Aucun champ à éditer.
        </div>
      );
    case "texte":
      return (
        <div className="space-y-3">
          <FieldTextarea label="Contenu" value={bloc.contenu} onChange={(v) => onChange("contenu", v)} rows={6} placeholder="Rédigez votre texte ici..." />
        </div>
      );
    case "deux-colonnes":
      return (
        <div className="space-y-3">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Colonne gauche</p>
          <Field label="Titre" value={bloc.gauche.titre} onChange={(v) => onChange("gauche.titre", v)} />
          <FieldTextarea label="Contenu" value={bloc.gauche.contenu} onChange={(v) => onChange("gauche.contenu", v)} rows={3} />
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide pt-2">Colonne droite</p>
          <Field label="Titre" value={bloc.droite.titre} onChange={(v) => onChange("droite.titre", v)} />
          <FieldTextarea label="Contenu" value={bloc.droite.contenu} onChange={(v) => onChange("droite.contenu", v)} rows={3} />
        </div>
      );
    case "temoignage":
      return (
        <div className="space-y-3">
          <FieldTextarea label="Citation" value={bloc.citation} onChange={(v) => onChange("citation", v)} rows={3} />
          <div className="grid grid-cols-2 gap-3">
            <Field label="Auteur" value={bloc.auteur} onChange={(v) => onChange("auteur", v)} />
            <Field label="Rôle / Fonction" value={bloc.role} onChange={(v) => onChange("role", v)} />
          </div>
          <div>
            <label className="label">Étoiles</label>
            <input
              type="number"
              min={1}
              max={5}
              value={bloc.etoiles}
              onChange={(e) => onChange("etoiles", parseInt(e.target.value) || 1)}
              className="input w-20"
            />
          </div>
        </div>
      );
    case "equipe":
      return (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Nom" value={bloc.nom} onChange={(v) => onChange("nom", v)} />
            <Field label="Rôle / Fonction" value={bloc.role} onChange={(v) => onChange("role", v)} />
          </div>
          <FieldTextarea label="Message" value={bloc.message} onChange={(v) => onChange("message", v)} rows={3} />
          <Field label="URL de la photo" value={bloc.photoUrl} onChange={(v) => onChange("photoUrl", v)} />
        </div>
      );
  }
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="label">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="input"
      />
    </div>
  );
}

function FieldTextarea({
  label,
  value,
  onChange,
  rows = 3,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="label">{label}</label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        placeholder={placeholder}
        className="input resize-y"
      />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// EMAIL PREVIEW
// ═══════════════════════════════════════════════════════════════════════════════

function EmailPreview({ blocks, mode }: { blocks: Bloc[]; mode: "desktop" | "mobile" }) {
  const width = mode === "desktop" ? "600px" : "360px";

  return (
    <div
      className="mx-auto bg-white shadow-sm border border-gray-200 rounded-lg overflow-hidden"
      style={{ maxWidth: width, fontFamily: "'Inter', Arial, sans-serif" }}
    >
      {/* Email header */}
      <div
        className="px-6 py-4 text-center"
        style={{ backgroundColor: "#1B4F72" }}
      >
        <div className="flex items-center justify-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white font-bold text-lg">
            D
          </div>
          <span className="text-white font-semibold text-lg">Degauquier & Partners</span>
        </div>
      </div>

      {/* Email body */}
      <div className="px-6 py-4 space-y-4" style={{ backgroundColor: "#ffffff" }}>
        {blocks.length === 0 && (
          <p className="text-center text-gray-400 py-8 text-sm">Ajoutez des blocs pour voir l'aperçu</p>
        )}
        {blocks.map((bloc) => (
          <PreviewBloc key={bloc.id} bloc={bloc} />
        ))}
      </div>

      {/* Email footer */}
      <div
        className="px-6 py-4 text-center text-xs text-gray-400 border-t border-gray-100"
        style={{ backgroundColor: "#f8f9f9" }}
      >
        <p className="font-medium text-gray-500">Degauquier & Partners</p>
        <p>Avenue Louise 54, 1050 Bruxelles</p>
        <p className="mt-2">
          <a href="https://dap.be" className="text-dap-secondary underline">Se désabonner</a>
          {" · "}
          <a href="https://dap.be" className="text-dap-secondary underline">Préférences</a>
        </p>
      </div>
    </div>
  );
}

function PreviewBloc({ bloc }: { bloc: Bloc }) {
  switch (bloc.type) {
    case "hero":
      return (
        <div className="text-center py-6">
          {bloc.imageUrl && (
            <div className="mb-4 rounded-lg overflow-hidden bg-gray-100 h-40 flex items-center justify-center">
              <Image className="w-8 h-8 text-gray-300" />
            </div>
          )}
          <h1 className="text-2xl font-bold text-dap-text mb-2">{bloc.titre || "Titre"}</h1>
          <p className="text-gray-500 mb-4">{bloc.sousTitre || "Sous-titre"}</p>
          {bloc.ctaTexte && (
            <a
              href={bloc.ctaUrl || "#"}
              className="inline-block px-6 py-2.5 rounded-lg text-white font-medium text-sm"
              style={{ backgroundColor: "#1B4F72" }}
            >
              {bloc.ctaTexte}
            </a>
          )}
        </div>
      );
    case "article":
      return (
        <div className="py-3">
          {bloc.imageUrl ? (
            <div className="mb-3 rounded-lg overflow-hidden bg-gray-100 h-32 flex items-center justify-center">
              <Image className="w-6 h-6 text-gray-300" />
            </div>
          ) : (
            <div className="mb-3 rounded-lg bg-gradient-to-r from-dap-primary/10 to-dap-secondary/10 h-24 flex items-center justify-center">
              <Type className="w-6 h-6 text-dap-primary/40" />
            </div>
          )}
          <h2 className="text-lg font-semibold text-dap-text mb-1">{bloc.titre || "Titre de l'article"}</h2>
          <p className="text-sm text-gray-600 mb-2 leading-relaxed">{bloc.contenu || "Contenu..."}</p>
          {bloc.lienTexte && (
            <a href={bloc.lienUrl || "#"} className="text-sm font-medium text-dap-secondary hover:underline inline-flex items-center gap-1">
              {bloc.lienTexte} <ArrowRight className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      );
    case "conseil":
      return (
        <div className="rounded-lg p-4" style={{ backgroundColor: "#FFF8E1", border: "1px solid #FFE082" }}>
          <div className="flex items-start gap-3">
            <span className="text-2xl">{bloc.icone || "💡"}</span>
            <div>
              <h3 className="font-semibold text-amber-900 mb-1">{bloc.titre || "Conseil"}</h3>
              <p className="text-sm text-amber-800 leading-relaxed">{bloc.contenu || "Contenu du conseil..."}</p>
            </div>
          </div>
        </div>
      );
    case "cta":
      return (
        <div className="text-center py-4">
          <a
            href={bloc.url || "#"}
            className="inline-block px-8 py-3 rounded-lg text-white font-medium text-sm"
            style={{ backgroundColor: bloc.couleur || "#1B4F72" }}
          >
            {bloc.texte || "Bouton"}
          </a>
        </div>
      );
    case "separateur":
      return <hr className="border-gray-200 my-2" />;
    case "texte":
      return (
        <div className="py-2">
          <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{bloc.contenu || "Texte..."}</p>
        </div>
      );
    case "deux-colonnes":
      return (
        <div className="grid grid-cols-2 gap-4 py-2">
          <div>
            <h3 className="font-semibold text-sm text-dap-text mb-1">{bloc.gauche.titre || "Colonne gauche"}</h3>
            <p className="text-xs text-gray-600 leading-relaxed">{bloc.gauche.contenu || "Contenu..."}</p>
          </div>
          <div>
            <h3 className="font-semibold text-sm text-dap-text mb-1">{bloc.droite.titre || "Colonne droite"}</h3>
            <p className="text-xs text-gray-600 leading-relaxed">{bloc.droite.contenu || "Contenu..."}</p>
          </div>
        </div>
      );
    case "temoignage":
      return (
        <div className="py-3 px-4 rounded-lg bg-gray-50 border border-gray-100">
          <div className="flex mb-2">
            {Array.from({ length: bloc.etoiles || 5 }).map((_, i) => (
              <span key={i} className="text-amber-400">★</span>
            ))}
            {Array.from({ length: 5 - (bloc.etoiles || 5) }).map((_, i) => (
              <span key={i} className="text-gray-300">★</span>
            ))}
          </div>
          <blockquote className="text-sm text-gray-700 italic leading-relaxed mb-2">
            &laquo; {bloc.citation || "Citation..."} &raquo;
          </blockquote>
          <p className="text-xs font-medium text-dap-text">{bloc.auteur || "Auteur"}</p>
          {bloc.role && <p className="text-xs text-gray-500">{bloc.role}</p>}
        </div>
      );
    case "equipe":
      return (
        <div className="flex items-start gap-3 py-3">
          <div className="w-12 h-12 rounded-full bg-dap-primary/10 flex items-center justify-center text-dap-primary font-bold text-lg flex-shrink-0">
            {bloc.nom ? bloc.nom.charAt(0).toUpperCase() : "?"}
          </div>
          <div>
            <p className="font-semibold text-sm text-dap-text">{bloc.nom || "Nom"}</p>
            <p className="text-xs text-gray-500 mb-1">{bloc.role || "Rôle"}</p>
            <p className="text-sm text-gray-600 leading-relaxed">{bloc.message || "Message..."}</p>
          </div>
        </div>
      );
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN PAGE COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════

const DEFAULT_BLOCKS: Bloc[] = [
  {
    type: "hero",
    id: generateId(),
    imageUrl: "",
    imageAlt: "",
    titre: "Votre newsletter DAP",
    sousTitre: "L'essentiel de l'assurance, chaque mois",
    ctaTexte: "Découvrir",
    ctaUrl: "https://dap.be",
  },
  {
    type: "article",
    id: generateId(),
    imageUrl: "",
    imageAlt: "",
    titre: "Conseil du mois",
    contenu: "Contenu à compléter...",
    lienTexte: "Lire la suite",
    lienUrl: "https://dap.be",
  },
  {
    type: "cta",
    id: generateId(),
    texte: "Prenez rendez-vous",
    url: "https://dap.be/contact",
    couleur: "#1B4F72",
  },
];

export default function EditorPage() {
  // ── State ────────────────────────────────────────────────────────────────
  const [blocks, setBlocks] = useState<Bloc[]>(DEFAULT_BLOCKS);
  const [editingBlockId, setEditingBlockId] = useState<string | null>(null);
  const [segment, setSegment] = useState<Segment>("Tous");
  const [langue, setLangue] = useState<Langue>("FR");
  const [objet, setObjet] = useState("");
  const [sendDate, setSendDate] = useState("");
  const [sendTime, setSendTime] = useState("09:00");
  const [sendNow, setSendNow] = useState(false);
  const [previewMode, setPreviewMode] = useState<"desktop" | "mobile">("desktop");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [confirmSendOpen, setConfirmSendOpen] = useState(false);
  const [addMenuOpen, setAddMenuOpen] = useState(false);
  const [subjectMenuOpen, setSubjectMenuOpen] = useState(false);
  const [testEmailOpen, setTestEmailOpen] = useState(false);
  const [testEmail, setTestEmail] = useState("");
  const [mobileTab, setMobileTab] = useState<"editor" | "preview">("editor");
  const [subjectSuggestions, setSubjectSuggestions] = useState<string[]>(SUBJECT_SUGGESTIONS);
  const [subjectLoading, setSubjectLoading] = useState(false);

  // Drawer state
  const [drawerSegment, setDrawerSegment] = useState<"B2B" | "B2C">("B2B");
  const [drawerTheme, setDrawerTheme] = useState("");
  const [drawerBlockCount, setDrawerBlockCount] = useState(5);
  const [drawerSubjects, setDrawerSubjects] = useState<string[]>([]);
  const [drawerTon, setDrawerTon] = useState("Pédagogique");
  const [drawerGenerating, setDrawerGenerating] = useState(false);

  const addMenuRef = useRef<HTMLDivElement>(null);
  const subjectMenuRef = useRef<HTMLDivElement>(null);

  // ── DnD sensors ──────────────────────────────────────────────────────────
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setBlocks((prev) => {
        const oldIndex = prev.findIndex((b) => b.id === active.id);
        const newIndex = prev.findIndex((b) => b.id === over.id);
        return arrayMove(prev, oldIndex, newIndex);
      });
    }
  }, []);

  // ── Block actions ────────────────────────────────────────────────────────
  const addBlock = useCallback((type: BlocType) => {
    const newBloc = createEmptyBloc(type);
    setBlocks((prev) => [...prev, newBloc]);
    setEditingBlockId(newBloc.id);
    setAddMenuOpen(false);
    toast.success(`Bloc "${BLOC_LABELS[type]}" ajouté`);
  }, []);

  const deleteBlock = useCallback((id: string) => {
    setBlocks((prev) => prev.filter((b) => b.id !== id));
    if (editingBlockId === id) setEditingBlockId(null);
    toast.success("Bloc supprimé");
  }, [editingBlockId]);

  const saveBlock = useCallback((updated: Bloc) => {
    setBlocks((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
    setEditingBlockId(null);
    toast.success("Bloc sauvegardé");
  }, []);

  const generateBlockAI = useCallback(async (id: string) => {
    const block = blocks.find((b) => b.id === id);
    if (!block) return;
    try {
      const res = await fetch("/api/newsletter/generate-block", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          blockType: block.type,
          segment,
          langue,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Erreur serveur" }));
        throw new Error(err.error || `Erreur ${res.status}`);
      }
      const data = await res.json();
      setBlocks((prev) =>
        prev.map((b) => (b.id !== id ? b : { ...b, ...data } as Bloc))
      );
      toast.success("Contenu régénéré par IA");
    } catch (e: any) {
      toast.error(e.message || "Erreur lors de la génération IA");
    }
  }, [blocks, segment, langue]);

  // ── Generate full newsletter ──────────────────────────────────────────────
  const generateFullNewsletter = useCallback(async () => {
    setDrawerGenerating(true);
    try {
      const res = await fetch("/api/newsletter/generate-newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          segment: drawerSegment,
          theme: drawerTheme,
          nbBlocs: drawerBlockCount,
          sujets: drawerSubjects,
          ton: drawerTon,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Erreur serveur" }));
        throw new Error(err.error || `Erreur ${res.status}`);
      }
      const data = await res.json();
      const newBlocks: Bloc[] = Array.isArray(data) ? data : data.blocks || data.blocs || [];
      if (newBlocks.length > 0) {
        setBlocks(newBlocks);
      }
      setDrawerOpen(false);
      toast.success("Newsletter générée !");
    } catch (e: any) {
      toast.error(e.message || "Erreur lors de la génération de la newsletter");
    } finally {
      setDrawerGenerating(false);
    }
  }, [drawerSegment, drawerTheme, drawerBlockCount, drawerSubjects, drawerTon]);

  // ── Close menus on outside click ──────────────────────────────────────────
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (addMenuRef.current && !addMenuRef.current.contains(e.target as Node)) {
        setAddMenuOpen(false);
      }
      if (subjectMenuRef.current && !subjectMenuRef.current.contains(e.target as Node)) {
        setSubjectMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // ── Subject suggestions subjects checkbox ──────────────────────────────────
  const DRAWER_SUBJECTS = [
    "Conseil habitation",
    "Actu réglementaire",
    "Produit du mois",
    "Témoignage client",
    "Recrutement",
    "Événement DAP",
  ];

  // ═══════════════════════════════════════════════════════════════════════════
  // RENDER
  // ═══════════════════════════════════════════════════════════════════════════

  return (
    <div className="-mx-4 -my-6 sm:-mx-6 lg:-mx-8 flex flex-col h-screen">
      {/* ── Top Configuration Bar ──────────────────────────────────────────── */}
      <div className="bg-white border-b border-gray-200 px-4 py-3 flex-shrink-0">
        <div className="flex flex-wrap items-center gap-4">
          {/* Objet */}
          <div className="flex-1 min-w-[250px]">
            <label className="text-xs font-medium text-gray-500 mb-1 block">Objet</label>
            <div className="flex items-center gap-1.5">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={objet}
                  onChange={(e) => setObjet(e.target.value)}
                  placeholder="Objet de la newsletter..."
                  maxLength={80}
                  className="input pr-14"
                />
                <span className={cn(
                  "absolute right-3 top-1/2 -translate-y-1/2 text-xs",
                  objet.length > 50 ? "text-amber-500" : "text-gray-400"
                )}>
                  {objet.length}/50
                </span>
              </div>
              <div className="relative" ref={subjectMenuRef}>
                <button
                  onClick={async () => {
                    const opening = !subjectMenuOpen;
                    setSubjectMenuOpen(opening);
                    if (opening) {
                      setSubjectLoading(true);
                      try {
                        const res = await fetch("/api/newsletter/generate-subject-lines", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ segment, newsletterSummary: objet, language: langue }),
                        });
                        if (!res.ok) {
                          const err = await res.json().catch(() => ({ error: "Erreur serveur" }));
                          throw new Error(err.error || `Erreur ${res.status}`);
                        }
                        const data = await res.json();
                        const list = data.subjects || data.suggestions || data;
                        setSubjectSuggestions(Array.isArray(list) ? list.map((s: any) => typeof s === "string" ? s : s.titre || s.subject || String(s)) : SUBJECT_SUGGESTIONS);
                      } catch (e: any) {
                        toast.error(e.message || "Erreur lors de la génération des suggestions");
                        setSubjectSuggestions(SUBJECT_SUGGESTIONS);
                      } finally {
                        setSubjectLoading(false);
                      }
                    }
                  }}
                  disabled={subjectLoading}
                  className="btn-ghost p-2 text-amber-600 hover:bg-amber-50"
                  title="Suggestions IA"
                >
                  <Sparkles className={cn("w-4 h-4", subjectLoading && "animate-spin")} />
                </button>
                {subjectMenuOpen && (
                  <div className="absolute right-0 top-full mt-1 w-80 bg-white border border-gray-200 rounded-lg shadow-lg z-50 py-1">
                    <p className="px-3 py-1.5 text-xs font-medium text-gray-500">Suggestions IA</p>
                    {subjectLoading ? (
                      <p className="px-3 py-4 text-sm text-gray-400 text-center">Génération en cours...</p>
                    ) : (
                      subjectSuggestions.map((s, i) => (
                        <button
                          key={i}
                          onClick={() => {
                            setObjet(s);
                            setSubjectMenuOpen(false);
                          }}
                          className="block w-full text-left px-3 py-2 text-sm hover:bg-gray-50 text-gray-700"
                        >
                          {s}
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Segment */}
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">Segment</label>
            <div className="flex rounded-lg border border-gray-300 overflow-hidden">
              {(["B2B", "B2C", "Tous"] as Segment[]).map((s) => (
                <button
                  key={s}
                  onClick={() => setSegment(s)}
                  className={cn(
                    "px-3 py-1.5 text-xs font-medium transition-colors",
                    segment === s
                      ? s === "B2B"
                        ? "bg-dap-b2b text-white"
                        : s === "B2C"
                        ? "bg-dap-b2c text-white"
                        : "bg-dap-primary text-white"
                      : "bg-white text-gray-600 hover:bg-gray-50"
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Langue */}
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">Langue</label>
            <div className="flex rounded-lg border border-gray-300 overflow-hidden">
              {(["FR", "NL", "EN"] as Langue[]).map((l) => (
                <button
                  key={l}
                  onClick={() => setLangue(l)}
                  className={cn(
                    "px-3 py-1.5 text-xs font-medium transition-colors",
                    langue === l ? "bg-dap-primary text-white" : "bg-white text-gray-600 hover:bg-gray-50"
                  )}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          {/* Date & Time */}
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">Envoi</label>
            <div className="flex items-center gap-2">
              {!sendNow && (
                <>
                  <input
                    type="date"
                    value={sendDate}
                    onChange={(e) => setSendDate(e.target.value)}
                    className="input w-36 text-xs"
                  />
                  <input
                    type="time"
                    value={sendTime}
                    onChange={(e) => setSendTime(e.target.value)}
                    className="input w-24 text-xs"
                  />
                </>
              )}
              <button
                onClick={() => setSendNow(!sendNow)}
                className={cn(
                  "text-xs px-3 py-1.5 rounded-lg font-medium transition-colors border",
                  sendNow
                    ? "bg-dap-accent text-white border-dap-accent"
                    : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
                )}
              >
                {sendNow ? "Maintenant" : "Programmer"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Mobile Tab Switcher ────────────────────────────────────────────── */}
      <div className="lg:hidden flex border-b border-gray-200 bg-white flex-shrink-0">
        <button
          onClick={() => setMobileTab("editor")}
          className={cn(
            "flex-1 py-2.5 text-sm font-medium text-center transition-colors",
            mobileTab === "editor" ? "text-dap-primary border-b-2 border-dap-primary" : "text-gray-500"
          )}
        >
          <Pencil className="w-4 h-4 inline mr-1.5" />
          Éditeur
        </button>
        <button
          onClick={() => setMobileTab("preview")}
          className={cn(
            "flex-1 py-2.5 text-sm font-medium text-center transition-colors",
            mobileTab === "preview" ? "text-dap-primary border-b-2 border-dap-primary" : "text-gray-500"
          )}
        >
          <Eye className="w-4 h-4 inline mr-1.5" />
          Aperçu
        </button>
      </div>

      {/* ── Two-panel layout ───────────────────────────────────────────────── */}
      <div className="flex-1 flex overflow-hidden">
        {/* LEFT: Block Editor */}
        <div
          className={cn(
            "flex flex-col overflow-hidden border-r border-gray-200 bg-gray-50/50",
            "lg:w-[60%] lg:block",
            mobileTab === "editor" ? "w-full" : "hidden"
          )}
        >
          {/* Toolbar */}
          <div className="flex items-center gap-2 px-4 py-2.5 border-b border-gray-200 bg-white flex-shrink-0">
            {/* Add block dropdown */}
            <div className="relative" ref={addMenuRef}>
              <button
                onClick={() => setAddMenuOpen(!addMenuOpen)}
                className="btn-secondary text-xs py-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                Ajouter un bloc
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {addMenuOpen && (
                <div className="absolute left-0 top-full mt-1 w-56 bg-white border border-gray-200 rounded-lg shadow-lg z-50 py-1">
                  {(Object.keys(BLOC_LABELS) as BlocType[]).map((type) => (
                    <button
                      key={type}
                      onClick={() => addBlock(type)}
                      className="flex items-center gap-2.5 w-full text-left px-3 py-2 text-sm hover:bg-gray-50 text-gray-700"
                    >
                      <span className={cn("p-1 rounded", BLOC_BADGE_COLORS[type])}>{BLOC_ICONS[type]}</span>
                      {BLOC_LABELS[type]}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={() => setDrawerOpen(true)}
              className="btn-primary text-xs py-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Générer newsletter complète
            </button>
          </div>

          {/* Block list */}
          <div className="flex-1 overflow-y-auto p-4">
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={blocks.map((b) => b.id)}
                strategy={verticalListSortingStrategy}
              >
                {blocks.map((bloc) => (
                  <SortableBlocItem
                    key={bloc.id}
                    bloc={bloc}
                    isEditing={editingBlockId === bloc.id}
                    onEdit={() =>
                      setEditingBlockId(editingBlockId === bloc.id ? null : bloc.id)
                    }
                    onDelete={() => deleteBlock(bloc.id)}
                    onSave={saveBlock}
                    onCancel={() => setEditingBlockId(null)}
                    onGenerateAI={() => generateBlockAI(bloc.id)}
                  />
                ))}
              </SortableContext>
            </DndContext>

            {blocks.length === 0 && (
              <div className="text-center py-12 text-gray-400">
                <Mail className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p className="text-sm">Aucun bloc. Ajoutez des blocs ou générez une newsletter complète.</p>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: Email Preview */}
        <div
          className={cn(
            "flex flex-col overflow-hidden bg-gray-100",
            "lg:w-[40%] lg:block",
            mobileTab === "preview" ? "w-full" : "hidden"
          )}
        >
          {/* Preview toolbar */}
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-gray-200 bg-white flex-shrink-0">
            <span className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
              <Eye className="w-4 h-4" />
              Aperçu
            </span>
            <div className="flex rounded-lg border border-gray-300 overflow-hidden">
              <button
                onClick={() => setPreviewMode("desktop")}
                className={cn(
                  "px-2.5 py-1 text-xs font-medium transition-colors flex items-center gap-1",
                  previewMode === "desktop"
                    ? "bg-dap-primary text-white"
                    : "bg-white text-gray-600 hover:bg-gray-50"
                )}
              >
                <Monitor className="w-3.5 h-3.5" />
                Desktop
              </button>
              <button
                onClick={() => setPreviewMode("mobile")}
                className={cn(
                  "px-2.5 py-1 text-xs font-medium transition-colors flex items-center gap-1",
                  previewMode === "mobile"
                    ? "bg-dap-primary text-white"
                    : "bg-white text-gray-600 hover:bg-gray-50"
                )}
              >
                <Smartphone className="w-3.5 h-3.5" />
                Mobile
              </button>
            </div>
          </div>

          {/* Preview content */}
          <div className="flex-1 overflow-y-auto p-6">
            <EmailPreview blocks={blocks} mode={previewMode} />
          </div>
        </div>
      </div>

      {/* ── Bottom Action Bar ──────────────────────────────────────────────── */}
      <div className="bg-white border-t border-gray-200 px-4 py-3 flex items-center justify-between flex-shrink-0">
        <span className="text-sm text-gray-500 font-medium">
          {blocks.length} bloc{blocks.length !== 1 ? "s" : ""}
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              localStorage.setItem('newsletter-draft', JSON.stringify({ blocks, segment, langue, objet }));
              toast.success("Brouillon sauvegardé");
            }}
            className="btn-secondary text-xs py-2"
          >
            <Save className="w-3.5 h-3.5" />
            Sauvegarder brouillon
          </button>

          {/* Test email */}
          <div className="relative">
            <button
              onClick={() => setTestEmailOpen(!testEmailOpen)}
              className="btn-secondary text-xs py-2"
            >
              <Mail className="w-3.5 h-3.5" />
              Envoyer un test
            </button>
            {testEmailOpen && (
              <div className="absolute bottom-full right-0 mb-2 w-72 bg-white border border-gray-200 rounded-lg shadow-lg p-3 z-50">
                <label className="label text-xs">Email de test</label>
                <div className="flex gap-2">
                  <input
                    type="email"
                    value={testEmail}
                    onChange={(e) => setTestEmail(e.target.value)}
                    placeholder="email@exemple.be"
                    className="input text-xs flex-1"
                  />
                  <button
                    onClick={async () => {
                      if (testEmail) {
                        try {
                          const res = await fetch('/api/newsletter/brevo/send-test', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ email: testEmail, blocks, subject: objet }),
                          });
                          if (!res.ok) throw new Error(await res.text());
                          toast.success(`Email de test envoyé à ${testEmail}`);
                        } catch (err: any) {
                          toast.error(err.message || "Erreur lors de l'envoi du test");
                        }
                        setTestEmailOpen(false);
                        setTestEmail("");
                      }
                    }}
                    className="btn-primary text-xs py-1.5 px-3"
                  >
                    <Send className="w-3 h-3" />
                  </button>
                </div>
              </div>
            )}
          </div>

          <button
            onClick={() => setConfirmSendOpen(true)}
            className="btn-primary text-xs py-2"
          >
            <Send className="w-3.5 h-3.5" />
            {sendNow ? "Envoyer maintenant" : "Programmer l'envoi"}
          </button>
        </div>
      </div>

      {/* ── Confirmation Modal ─────────────────────────────────────────────── */}
      {confirmSendOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-dap-text">Confirmer l'envoi</h3>
              <button onClick={() => setConfirmSendOpen(false)} className="btn-ghost p-1">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Objet</span>
                <span className="font-medium text-dap-text">{objet || "(non défini)"}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Segment</span>
                <span className={cn(
                  "badge text-xs",
                  segment === "B2B" ? "bg-orange-100 text-orange-700" :
                  segment === "B2C" ? "bg-blue-100 text-blue-700" :
                  "bg-dap-primary/10 text-dap-primary"
                )}>
                  {segment}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Destinataires</span>
                <span className="font-medium text-dap-text">
                  {segment === "B2B" ? "~420" : segment === "B2C" ? "~1 250" : "~1 670"} contacts
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Date</span>
                <span className="font-medium text-dap-text">
                  {sendNow ? "Immédiat" : sendDate ? `${sendDate} à ${sendTime}` : "(non programmé)"}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Langue</span>
                <span className="font-medium text-dap-text">{langue}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Blocs</span>
                <span className="font-medium text-dap-text">{blocks.length}</span>
              </div>
            </div>
            <div className="flex gap-2 justify-end">
              <button onClick={() => setConfirmSendOpen(false)} className="btn-secondary text-sm">
                Annuler
              </button>
              <button
                onClick={async () => {
                  try {
                    const res = await fetch('/api/newsletter/brevo/send', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ blocks, segment, subject: objet }),
                    });
                    if (!res.ok) throw new Error(await res.text());
                    setConfirmSendOpen(false);
                    toast.success(sendNow ? "Newsletter envoyée !" : "Newsletter programmée !");
                  } catch (err: any) {
                    toast.error(err.message || "Erreur lors de l'envoi");
                  }
                }}
                className="btn-primary text-sm"
              >
                <Send className="w-4 h-4" />
                {sendNow ? "Envoyer" : "Programmer"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Generate Drawer ────────────────────────────────────────────────── */}
      {drawerOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/30 z-40"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="fixed right-0 top-0 h-full w-full max-w-lg bg-white shadow-xl z-50 flex flex-col overflow-hidden animate-slide-in">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-dap-text flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500" />
                Générer newsletter complète
              </h2>
              <button onClick={() => setDrawerOpen(false)} className="btn-ghost p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {/* Segment cible */}
              <div>
                <label className="label">Segment cible</label>
                <div className="flex rounded-lg border border-gray-300 overflow-hidden w-fit">
                  {(["B2B", "B2C"] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() => setDrawerSegment(s)}
                      className={cn(
                        "px-4 py-2 text-sm font-medium transition-colors",
                        drawerSegment === s
                          ? s === "B2B"
                            ? "bg-dap-b2b text-white"
                            : "bg-dap-b2c text-white"
                          : "bg-white text-gray-600 hover:bg-gray-50"
                      )}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Thème du mois */}
              <div>
                <label className="label">Thème du mois</label>
                <textarea
                  value={drawerTheme}
                  onChange={(e) => setDrawerTheme(e.target.value)}
                  rows={3}
                  placeholder="Ex: Cyber-risques, prévention habitation, nouveaux produits..."
                  className="input resize-y"
                />
              </div>

              {/* Nombre de blocs */}
              <div>
                <label className="label">
                  Nombre de blocs : <span className="font-bold text-dap-primary">{drawerBlockCount}</span>
                </label>
                <input
                  type="range"
                  min={3}
                  max={8}
                  value={drawerBlockCount}
                  onChange={(e) => setDrawerBlockCount(parseInt(e.target.value))}
                  className="w-full accent-dap-primary"
                />
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                  <span>3</span>
                  <span>8</span>
                </div>
              </div>

              {/* Sujets */}
              <div>
                <label className="label">Sujets à inclure</label>
                <div className="grid grid-cols-2 gap-2">
                  {DRAWER_SUBJECTS.map((subj) => (
                    <label
                      key={subj}
                      className={cn(
                        "flex items-center gap-2 text-sm px-3 py-2 rounded-lg border cursor-pointer transition-colors",
                        drawerSubjects.includes(subj)
                          ? "border-dap-secondary bg-dap-secondary/5 text-dap-primary"
                          : "border-gray-200 text-gray-600 hover:bg-gray-50"
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={drawerSubjects.includes(subj)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setDrawerSubjects((p) => [...p, subj]);
                          } else {
                            setDrawerSubjects((p) => p.filter((s) => s !== subj));
                          }
                        }}
                        className="accent-dap-secondary"
                      />
                      {subj}
                    </label>
                  ))}
                </div>
              </div>

              {/* Ton */}
              <div>
                <label className="label">Ton</label>
                <select
                  value={drawerTon}
                  onChange={(e) => setDrawerTon(e.target.value)}
                  className="input"
                >
                  <option value="Pédagogique">Pédagogique</option>
                  <option value="Corporate">Corporate</option>
                  <option value="Décontracté">Décontracté</option>
                </select>
              </div>
            </div>

            {/* Drawer footer */}
            <div className="px-6 py-4 border-t border-gray-200 flex gap-2 justify-end">
              <button onClick={() => setDrawerOpen(false)} className="btn-secondary text-sm">
                Annuler
              </button>
              <button
                onClick={generateFullNewsletter}
                disabled={drawerGenerating}
                className="btn-primary text-sm"
              >
                {drawerGenerating ? (
                  <>
                    <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Génération en cours...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Générer
                  </>
                )}
              </button>
            </div>
          </div>
        </>
      )}

      {/* ── Inline styles for drawer animation ─────────────────────────────── */}
      <style jsx>{`
        @keyframes slideIn {
          from {
            transform: translateX(100%);
          }
          to {
            transform: translateX(0);
          }
        }
        .animate-slide-in {
          animation: slideIn 0.25s ease-out;
        }
      `}</style>
    </div>
  );
}
