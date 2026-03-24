"use client";

import { useState, useRef, useEffect } from "react";
import { Sparkles, Copy, RefreshCw, Check, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type Pilier = "conseil" | "vie" | "decryptage";
type Cible = "Particulier" | "Indépendant" | "PME" | "Dirigeant";
type Ton = "Pédagogique" | "Corporate" | "Décontracté" | "Inspirant";
type Format = "Texte simple" | "Carrousel" | "Sondage" | "Script vidéo";
type Langue = "FR" | "NL" | "EN";
type CtaOption = "dap.be" | "0800/50 558" | "Rendez-vous" | "Recrutement" | "Personnalisé";

interface Variant {
  id: number;
  title: string;
  content: string;
  hashtags: string;
  tone: string;
}

/* ------------------------------------------------------------------ */
/*  Mock data                                                          */
/* ------------------------------------------------------------------ */

const MOCK_VARIANTS: Variant[] = [
  {
    id: 1,
    title: "Cyber-risques : votre PME est-elle vraiment protégée ?",
    content:
      "63% des PME belges ont subi au moins une cyberattaque en 2025.\n\nPourtant, la majorité n'a toujours pas de couverture adaptée.\n\nCe que couvre une cyber-assurance :\n\n— Frais de gestion de crise et forensic\n— Perte d'exploitation liée à l'interruption IT\n— Responsabilité civile données personnelles\n— Frais de notification RGPD\n— Cyber-extorsion et ransomware\n\nChez DAP, nous travaillons avec AIG, Allianz et Baloise pour des solutions dès 500€/an.\n\n📞 0800/50 558 — Analyse gratuite de vos cyber-risques.",
    hashtags: "#cyberassurance #PME #courtierdap #belgique #cybersécurité #RGPD",
    tone: "Ton pédagogique",
  },
  {
    id: 2,
    title: "Protection cyber : l'expertise DAP au service des PME",
    content:
      "La transformation digitale des entreprises belges s'accélère. Les risques aussi.\n\nEn tant que courtier indépendant depuis 1948, DAP accompagne les PME dans la maîtrise de leurs risques numériques.\n\nNotre approche :\n\n— Audit personnalisé de votre exposition cyber\n— Comparaison des offres de nos partenaires assureurs\n— Couverture sur mesure adaptée à votre secteur\n— Accompagnement en cas de sinistre\n\nProtégez votre entreprise avant qu'il ne soit trop tard.\n\n👉 dap.be/cyber",
    hashtags: "#cyberassurance #DAP #belgique #PME #courtierdap #risquesnumériques",
    tone: "Ton corporate",
  },
  {
    id: 3,
    title: "Votre mot de passe c'est encore 123456 ?",
    content:
      "On ne juge pas. Mais on s'inquiète un peu. 😅\n\nParce que les cyberattaques ne visent plus seulement les grandes entreprises. En 2025, 63% des PME belges ont été touchées.\n\nLa bonne nouvelle ? Une cyber-assurance, ça existe. Et ça couvre :\n\n— La perte de revenus si vos systèmes tombent\n— Les frais si des données clients fuitent\n— L'aide d'experts pour gérer la crise\n\nLe tout dès 500€/an.\n\nOn en parle ?\n\n📞 0800/50 558\n\n(Et changez ce mot de passe.)",
    hashtags: "#cyber #PME #courtierdap #belgique #sécurité #digital",
    tone: "Ton décontracté",
  },
];

/* ------------------------------------------------------------------ */
/*  Pilier config                                                      */
/* ------------------------------------------------------------------ */

const PILIERS: { value: Pilier; label: string; color: string; bg: string; bgActive: string }[] = [
  { value: "conseil", label: "Conseil Pratique", color: "text-dap-conseil", bg: "bg-dap-conseil/10", bgActive: "bg-dap-conseil" },
  { value: "vie", label: "Vie de DAP", color: "text-dap-vie", bg: "bg-dap-vie/10", bgActive: "bg-dap-vie" },
  { value: "decryptage", label: "Décryptage", color: "text-dap-decryptage", bg: "bg-dap-decryptage/10", bgActive: "bg-dap-decryptage" },
];

const CIBLES: Cible[] = ["Particulier", "Indépendant", "PME", "Dirigeant"];
const TONS: Ton[] = ["Pédagogique", "Corporate", "Décontracté", "Inspirant"];
const FORMATS: Format[] = ["Texte simple", "Carrousel", "Sondage", "Script vidéo"];
const LANGUES: Langue[] = ["FR", "NL", "EN"];
const CTA_OPTIONS: CtaOption[] = ["dap.be", "0800/50 558", "Rendez-vous", "Recrutement", "Personnalisé"];

const LENGTH_STOPS = [
  { label: "Court", value: 500 },
  { label: "Moyen", value: 1000 },
  { label: "Long", value: 1500 },
];

/* ------------------------------------------------------------------ */
/*  Small reusable bits                                                */
/* ------------------------------------------------------------------ */

function SkeletonVariantCard() {
  return (
    <div className="card p-0 overflow-hidden animate-pulse">
      <div className="p-4 space-y-3">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-full bg-gray-200" />
          <div className="space-y-1.5">
            <div className="h-4 w-36 rounded bg-gray-200" />
            <div className="h-3 w-48 rounded bg-gray-200" />
          </div>
        </div>
        <div className="space-y-2 pt-2">
          <div className="h-3.5 w-full rounded bg-gray-200" />
          <div className="h-3.5 w-5/6 rounded bg-gray-200" />
          <div className="h-3.5 w-4/6 rounded bg-gray-200" />
          <div className="h-3.5 w-full rounded bg-gray-200" />
          <div className="h-3.5 w-3/4 rounded bg-gray-200" />
        </div>
        <div className="h-3.5 w-2/3 rounded bg-gray-200 mt-3" />
      </div>
      <div className="border-t border-gray-100 p-4 space-y-3">
        <div className="h-3 w-24 rounded bg-gray-200" />
        <div className="h-3 w-40 rounded bg-gray-200" />
        <div className="flex gap-2">
          <div className="h-9 flex-1 rounded-lg bg-gray-200" />
          <div className="h-9 flex-1 rounded-lg bg-gray-200" />
          <div className="h-9 flex-1 rounded-lg bg-gray-200" />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main page component                                                */
/* ------------------------------------------------------------------ */

export default function GeneratorPage() {
  /* --- state: form --- */
  const [idea, setIdea] = useState("");
  const [pilier, setPilier] = useState<Pilier>("conseil");
  const [cibles, setCibles] = useState<Cible[]>(["PME"]);
  const [ton, setTon] = useState<Ton>("Pédagogique");
  const [format, setFormat] = useState<Format>("Texte simple");
  const [longueur, setLongueur] = useState(1); // index in LENGTH_STOPS
  const [langue, setLangue] = useState<Langue>("FR");
  const [ctaEnabled, setCtaEnabled] = useState(true);
  const [ctaOption, setCtaOption] = useState<CtaOption>("dap.be");
  const [ctaCustom, setCtaCustom] = useState("");
  const [hashtagMode, setHashtagMode] = useState<"auto" | "manuel">("auto");
  const [hashtagManual, setHashtagManual] = useState("");

  /* --- state: results --- */
  const [loading, setLoading] = useState(false);
  const [variants, setVariants] = useState<Variant[]>([]);
  const [activeTab, setActiveTab] = useState(0);
  const [editInstructions, setEditInstructions] = useState<Record<number, string>>({});

  /* --- state: action popover --- */
  const [openPopover, setOpenPopover] = useState<number | null>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  /* --- textarea auto-grow --- */
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ta = textareaRef.current;
    if (ta) {
      ta.style.height = "auto";
      ta.style.height = `${Math.max(ta.scrollHeight, 120)}px`;
    }
  }, [idea]);

  /* close popover on outside click */
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setOpenPopover(null);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  /* --- cible toggle --- */
  const toggleCible = (c: Cible) =>
    setCibles((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]
    );

  /* --- pilier label mapping --- */
  const pilierLabel: Record<Pilier, string> = {
    conseil: "Conseil Pratique",
    vie: "Vie de DAP",
    decryptage: "Décryptage",
  };

  /* --- generate --- */
  const handleGenerate = async () => {
    if (!idea.trim()) {
      toast.error("Veuillez décrire votre idée de contenu.");
      return;
    }
    setLoading(true);
    setVariants([]);
    setActiveTab(0);
    setEditInstructions({});

    try {
      const ctaValue = !ctaEnabled
        ? null
        : ctaOption === "Personnalisé"
          ? ctaCustom || null
          : ctaOption;

      const res = await fetch("/api/content/generate-custom", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idea,
          pillar: pilierLabel[pilier],
          target: cibles.join(", "),
          tone: ton,
          format,
          length: LENGTH_STOPS[longueur].value,
          language: langue,
          cta: ctaValue,
          hashtags: hashtagMode === "manuel" ? hashtagManual || null : null,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Erreur serveur" }));
        throw new Error(err.error || `Erreur ${res.status}`);
      }

      const data = await res.json();
      const mapped: Variant[] = (data.variants || []).map(
        (v: { titre?: string; contenu?: string; hashtags?: string; style?: string }, i: number) => ({
          id: i + 1,
          title: v.titre || `Variante ${i + 1}`,
          content: v.contenu || "",
          hashtags: v.hashtags || "",
          tone: v.style || `Variante ${i + 1}`,
        })
      );

      if (mapped.length === 0) {
        toast.error("Aucune variante générée. Réessayez.");
      } else {
        setVariants(mapped);
        setTimeout(() => {
          resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 100);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Erreur lors de la génération";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  /* --- copy --- */
  const handleCopy = async (v: Variant) => {
    const text = `${v.content}\n\n${v.hashtags}`;
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Texte copié !");
    } catch {
      toast.error("Impossible de copier le texte.");
    }
  };

  /* --- select action --- */
  const handleSelectAction = (action: string, variantId: number) => {
    setOpenPopover(null);
    switch (action) {
      case "calendar":
        toast.success("Publication ajoutée au calendrier.");
        break;
      case "draft":
        toast.success("Brouillon sauvegardé.");
        break;
      case "copy": {
        const v = variants.find((x) => x.id === variantId);
        if (v) handleCopy(v);
        break;
      }
    }
  };

  /* --- regenerate a single variant --- */
  const handleRegenerate = async (variantId: number) => {
    const v = variants.find((x) => x.id === variantId);
    if (!v) return;
    toast.info(`Régénération de la variante ${variantId}...`);

    try {
      const res = await fetch("/api/content/regenerate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          postId: "",
          currentContent: `${v.content}\n\n${v.hashtags}`,
          instruction: "Propose une réécriture différente en gardant le même sujet et les mêmes paramètres.",
        }),
      });
      if (!res.ok) throw new Error("Erreur lors de la régénération");
      const data = await res.json();
      if (data.result) {
        setVariants((prev) =>
          prev.map((x) =>
            x.id === variantId
              ? { ...x, title: data.result.titre || x.title, content: data.result.contenu || x.content, hashtags: data.result.hashtags || x.hashtags }
              : x
          )
        );
        toast.success("Variante régénérée !");
      }
    } catch {
      toast.error("Erreur lors de la régénération.");
    }
  };

  /* --- apply edit instruction to a variant --- */
  const handleApplyEdit = async (variantId: number) => {
    const instruction = editInstructions[variantId];
    if (!instruction?.trim()) return;
    const v = variants.find((x) => x.id === variantId);
    if (!v) return;
    toast.info("Application de la modification...");

    try {
      const res = await fetch("/api/content/regenerate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          postId: "",
          currentContent: `${v.content}\n\n${v.hashtags}`,
          instruction,
        }),
      });
      if (!res.ok) throw new Error("Erreur");
      const data = await res.json();
      if (data.result) {
        setVariants((prev) =>
          prev.map((x) =>
            x.id === variantId
              ? { ...x, title: data.result.titre || x.title, content: data.result.contenu || x.content, hashtags: data.result.hashtags || x.hashtags }
              : x
          )
        );
        toast.success("Modification appliquée !");
      }
      setEditInstructions((prev) => ({ ...prev, [variantId]: "" }));
    } catch {
      toast.error("Erreur lors de la modification.");
    }
  };

  /* ---------------------------------------------------------------- */
  /*  Render                                                           */
  /* ---------------------------------------------------------------- */

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-dap-text">Générateur</h1>
        <p className="mt-1 text-gray-500">
          Créez du contenu LinkedIn sur mesure
        </p>
      </div>

      {/* Main input */}
      <div>
        <textarea
          ref={textareaRef}
          value={idea}
          onChange={(e) => setIdea(e.target.value)}
          placeholder="Quelle est votre idée ? Ex: On a signé un partenariat avec Baloise pour une nouvelle offre cyber PME"
          className="input min-h-[120px] resize-none text-base leading-relaxed"
          rows={4}
        />
      </div>

      {/* Filter grid */}
      <div className="bg-gray-50 rounded-xl p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 1 — Pilier */}
          <div>
            <label className="label">Pilier</label>
            <div className="flex gap-2">
              {PILIERS.map((p) => {
                const active = pilier === p.value;
                return (
                  <button
                    key={p.value}
                    onClick={() => setPilier(p.value)}
                    className={cn(
                      "flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      active
                        ? `${p.bgActive} text-white`
                        : `${p.bg} ${p.color} hover:opacity-80`
                    )}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2 — Cible */}
          <div>
            <label className="label">Cible</label>
            <div className="flex flex-wrap gap-2">
              {CIBLES.map((c) => {
                const active = cibles.includes(c);
                return (
                  <button
                    key={c}
                    onClick={() => toggleCible(c)}
                    className={cn(
                      "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      active
                        ? "bg-dap-primary text-white"
                        : "bg-dap-primary/10 text-dap-primary hover:opacity-80"
                    )}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3 — Ton */}
          <div>
            <label className="label">Ton</label>
            <div className="relative">
              <select
                value={ton}
                onChange={(e) => setTon(e.target.value as Ton)}
                className="input appearance-none pr-10"
              >
                {TONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
            </div>
          </div>

          {/* 4 — Format */}
          <div>
            <label className="label">Format suggéré</label>
            <div className="relative">
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as Format)}
                className="input appearance-none pr-10"
              >
                {FORMATS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
            </div>
          </div>

          {/* 5 — Longueur */}
          <div>
            <label className="label">
              Longueur —{" "}
              <span className="font-semibold text-dap-primary">
                {LENGTH_STOPS[longueur].label} ({LENGTH_STOPS[longueur].value} car.)
              </span>
            </label>
            <input
              type="range"
              min={0}
              max={2}
              step={1}
              value={longueur}
              onChange={(e) => setLongueur(Number(e.target.value))}
              className="w-full accent-dap-primary h-2 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              {LENGTH_STOPS.map((s) => (
                <span key={s.label}>{s.label}</span>
              ))}
            </div>
          </div>

          {/* 6 — Langue */}
          <div>
            <label className="label">Langue</label>
            <div className="flex gap-2">
              {LANGUES.map((l) => {
                const active = langue === l;
                return (
                  <button
                    key={l}
                    onClick={() => setLangue(l)}
                    className={cn(
                      "rounded-lg px-4 py-2 text-sm font-medium transition-colors",
                      active
                        ? "bg-dap-primary text-white"
                        : "bg-dap-primary/10 text-dap-primary hover:opacity-80"
                    )}
                  >
                    {l}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 7 — CTA */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-gray-700">
                Inclure un CTA
              </label>
              <button
                onClick={() => setCtaEnabled(!ctaEnabled)}
                className={cn(
                  "relative inline-flex h-6 w-11 items-center rounded-full transition-colors",
                  ctaEnabled ? "bg-dap-primary" : "bg-gray-300"
                )}
              >
                <span
                  className={cn(
                    "inline-block h-4 w-4 transform rounded-full bg-white transition-transform",
                    ctaEnabled ? "translate-x-6" : "translate-x-1"
                  )}
                />
              </button>
            </div>
            {ctaEnabled && (
              <div className="space-y-2">
                <div className="relative">
                  <select
                    value={ctaOption}
                    onChange={(e) => setCtaOption(e.target.value as CtaOption)}
                    className="input appearance-none pr-10"
                  >
                    {CTA_OPTIONS.map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={16}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                </div>
                {ctaOption === "Personnalisé" && (
                  <input
                    type="text"
                    value={ctaCustom}
                    onChange={(e) => setCtaCustom(e.target.value)}
                    placeholder="Votre CTA personnalisé..."
                    className="input"
                  />
                )}
              </div>
            )}
          </div>

          {/* 8 — Hashtags */}
          <div>
            <label className="label">Hashtags</label>
            <div className="flex gap-2 mb-2">
              {(["auto", "manuel"] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setHashtagMode(mode)}
                  className={cn(
                    "rounded-lg px-4 py-2 text-sm font-medium transition-colors capitalize",
                    hashtagMode === mode
                      ? "bg-dap-primary text-white"
                      : "bg-dap-primary/10 text-dap-primary hover:opacity-80"
                  )}
                >
                  {mode === "auto" ? "Auto" : "Manuel"}
                </button>
              ))}
            </div>
            {hashtagMode === "manuel" && (
              <input
                type="text"
                value={hashtagManual}
                onChange={(e) => setHashtagManual(e.target.value)}
                placeholder="#courtier #assurance #belgique"
                className="input"
              />
            )}
          </div>
        </div>
      </div>

      {/* Generate button */}
      <div>
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="btn-primary w-full sm:w-auto text-base px-8 py-3"
        >
          {loading ? (
            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          ) : (
            <Sparkles size={20} />
          )}
          {loading ? "Claude génère vos 3 variantes..." : "Générer 3 variantes"}
        </button>
        {loading && (
          <p className="text-sm text-gray-500 mt-2 animate-pulse">
            L&apos;IA génère vos variantes...
          </p>
        )}
      </div>

      {/* Results area */}
      {(loading || variants.length > 0) && (
        <div ref={resultsRef} className="space-y-6">
          <h2 className="text-lg font-semibold text-dap-text">Résultats</h2>

          {/* Mobile tabs */}
          {!loading && variants.length > 0 && (
            <div className="flex gap-1 rounded-lg bg-gray-100 p-1 lg:hidden">
              {variants.map((v, i) => (
                <button
                  key={v.id}
                  onClick={() => setActiveTab(i)}
                  className={cn(
                    "flex-1 rounded-md py-2 text-sm font-medium transition-colors",
                    activeTab === i
                      ? "bg-white text-dap-primary shadow-sm"
                      : "text-gray-500 hover:text-gray-700"
                  )}
                >
                  Variante {v.id}
                </button>
              ))}
            </div>
          )}

          {/* Cards grid */}
          {loading ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <SkeletonVariantCard />
              <SkeletonVariantCard />
              <SkeletonVariantCard />
            </div>
          ) : (
            <>
              {/* Desktop: 3 columns */}
              <div className="hidden lg:grid lg:grid-cols-3 gap-6">
                {variants.map((v) => (
                  <VariantCard
                    key={v.id}
                    variant={v}
                    editInstruction={editInstructions[v.id] ?? ""}
                    onEditChange={(val) =>
                      setEditInstructions((prev) => ({ ...prev, [v.id]: val }))
                    }
                    onApplyEdit={() => handleApplyEdit(v.id)}
                    onCopy={() => handleCopy(v)}
                    onRegenerate={() => handleRegenerate(v.id)}
                    onSelectAction={(action) => handleSelectAction(action, v.id)}
                    popoverOpen={openPopover === v.id}
                    onTogglePopover={() =>
                      setOpenPopover((prev) => (prev === v.id ? null : v.id))
                    }
                    popoverRef={openPopover === v.id ? popoverRef : undefined}
                  />
                ))}
              </div>

              {/* Mobile: single tab */}
              <div className="lg:hidden">
                {variants[activeTab] && (
                  <VariantCard
                    variant={variants[activeTab]}
                    editInstruction={editInstructions[variants[activeTab].id] ?? ""}
                    onEditChange={(val) =>
                      setEditInstructions((prev) => ({
                        ...prev,
                        [variants[activeTab].id]: val,
                      }))
                    }
                    onApplyEdit={() => handleApplyEdit(variants[activeTab].id)}
                    onCopy={() => handleCopy(variants[activeTab])}
                    onRegenerate={() => handleRegenerate(variants[activeTab].id)}
                    onSelectAction={(action) =>
                      handleSelectAction(action, variants[activeTab].id)
                    }
                    popoverOpen={openPopover === variants[activeTab].id}
                    onTogglePopover={() =>
                      setOpenPopover((prev) =>
                        prev === variants[activeTab].id
                          ? null
                          : variants[activeTab].id
                      )
                    }
                    popoverRef={
                      openPopover === variants[activeTab].id
                        ? popoverRef
                        : undefined
                    }
                  />
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Variant Card                                                       */
/* ------------------------------------------------------------------ */

interface VariantCardProps {
  variant: Variant;
  editInstruction: string;
  onEditChange: (val: string) => void;
  onApplyEdit: () => void;
  onCopy: () => void;
  onRegenerate: () => void;
  onSelectAction: (action: string) => void;
  popoverOpen: boolean;
  onTogglePopover: () => void;
  popoverRef?: React.Ref<HTMLDivElement>;
}

function VariantCard({
  variant,
  editInstruction,
  onEditChange,
  onApplyEdit,
  onCopy,
  onRegenerate,
  onSelectAction,
  popoverOpen,
  onTogglePopover,
  popoverRef,
}: VariantCardProps) {
  const fullText = `${variant.content}\n\n${variant.hashtags}`;
  const charCount = fullText.length;

  return (
    <div className="card overflow-hidden">
      {/* LinkedIn preview */}
      <div className="border-b border-gray-100">
        <div className="flex items-center gap-3 px-4 pt-4 pb-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-dap-primary text-white text-xs font-bold">
            DAP
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">
              Degauquier &amp; Partners
            </p>
            <p className="text-xs text-gray-500">
              Groupe de courtage &middot; 130 collaborateurs
            </p>
          </div>
        </div>
        <div className="px-4 pb-4">
          <p className="whitespace-pre-line text-sm text-gray-800 leading-relaxed">
            {variant.content}
          </p>
          <p className="mt-3 text-sm text-dap-secondary">{variant.hashtags}</p>
        </div>
      </div>

      {/* Actions area */}
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>{charCount} caractères</span>
          <span>Variante {variant.id} — {variant.tone}</span>
        </div>

        {/* Buttons */}
        <div className="flex gap-2 relative">
          <div className="relative flex-1">
            <button
              onClick={onTogglePopover}
              className="btn-primary w-full text-xs py-2"
            >
              <Check size={14} />
              Sélectionner
            </button>

            {/* Popover */}
            {popoverOpen && (
              <div
                ref={popoverRef}
                className="absolute bottom-full mb-2 left-0 w-56 rounded-lg border border-gray-200 bg-white shadow-lg z-20 py-1"
              >
                <div className="px-3 py-2">
                  <label className="text-xs font-medium text-gray-500">
                    Ajouter au calendrier
                  </label>
                  <input
                    type="date"
                    className="input mt-1 text-xs"
                    onChange={() => onSelectAction("calendar")}
                  />
                </div>
                <button
                  onClick={() => onSelectAction("draft")}
                  className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Sauvegarder en brouillon
                </button>
                <button
                  onClick={() => onSelectAction("copy")}
                  className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Copier dans le presse-papier
                </button>
              </div>
            )}
          </div>

          <button onClick={onRegenerate} className="btn-secondary text-xs py-2 px-3">
            <RefreshCw size={14} />
            Régénérer
          </button>

          <button onClick={onCopy} className="btn-ghost text-xs py-2 px-3">
            <Copy size={14} />
            Copier
          </button>
        </div>

        {/* Edit instruction */}
        <div className="flex gap-2">
          <input
            type="text"
            value={editInstruction}
            onChange={(e) => onEditChange(e.target.value)}
            placeholder="Instruction de modification..."
            className="input text-xs flex-1"
            onKeyDown={(e) => {
              if (e.key === "Enter") onApplyEdit();
            }}
          />
          <button
            onClick={onApplyEdit}
            disabled={!editInstruction.trim()}
            className="btn-secondary text-xs py-1.5 px-3 shrink-0 disabled:opacity-40"
          >
            Appliquer
          </button>
        </div>
      </div>
    </div>
  );
}
