"use client";

import { useState, useEffect, useMemo, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  PenSquare,
  Sparkles,
  Eye,
  Save,
  Upload,
  BarChart3,
  Hash,
  Type,
  AlignLeft,
  List,
  RefreshCw,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { analyzeSeo } from "@/lib/blog/seo-analyzer";
import type { BlogCategorie, CibleBlog } from "@/lib/blog/types";
import { BLOG_CATEGORIE_COLORS } from "@/lib/blog/types";

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const CATEGORIES: BlogCategorie[] = ["Conseil", "Actualité", "Réglementation", "Guide"];
const CIBLES: CibleBlog[] = ["B2B", "B2C", "Tous"];
const TONS = ["Expert accessible", "Didactique", "Journalistique", "Conversationnel"] as const;
type Ton = (typeof TONS)[number];

/* ------------------------------------------------------------------ */
/*  Simple markdown-to-HTML renderer                                   */
/* ------------------------------------------------------------------ */

function markdownToHtml(md: string): string {
  let html = md
    // Headings
    .replace(/^### (.+)$/gm, '<h3 class="text-lg font-semibold text-gray-800 mt-5 mb-2">$1</h3>')
    .replace(/^## (.+)$/gm, '<h2 class="text-xl font-bold text-[#1B4F72] mt-6 mb-3">$1</h2>')
    .replace(/^# (.+)$/gm, '<h1 class="text-2xl font-bold text-[#1B4F72] mt-6 mb-4">$1</h1>')
    // Bold & italic
    .replace(/\*\*\*(.+?)\*\*\*/g, "<strong><em>$1</em></strong>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    // Links
    .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" class="text-[#2E86C1] underline hover:text-[#1B4F72]">$1</a>')
    // Unordered lists
    .replace(/^[-*] (.+)$/gm, '<li class="ml-4 list-disc text-gray-700">$1</li>')
    // Blockquote
    .replace(/^> (.+)$/gm, '<blockquote class="border-l-4 border-[#2E86C1] pl-4 italic text-gray-600 my-3">$1</blockquote>')
    // Horizontal rule
    .replace(/^---$/gm, '<hr class="my-6 border-gray-200" />')
    // Paragraphs (double newlines)
    .replace(/\n\n/g, '</p><p class="text-gray-700 leading-relaxed mb-3">')
    // Single newlines
    .replace(/\n/g, "<br />");

  return `<p class="text-gray-700 leading-relaxed mb-3">${html}</p>`;
}

/* ------------------------------------------------------------------ */
/*  SEO Score Ring                                                     */
/* ------------------------------------------------------------------ */

function SeoScoreRing({ score }: { score: number }) {
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color =
    score >= 70 ? "#27AE60" : score >= 40 ? "#E67E22" : "#E74C3C";

  return (
    <div className="flex flex-col items-center">
      <svg width="100" height="100" className="-rotate-90">
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="#E5E7EB"
          strokeWidth="8"
        />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-500"
        />
      </svg>
      <span
        className="text-2xl font-bold -mt-[66px] mb-8"
        style={{ color }}
      >
        {score}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  SEO Criteria Row                                                   */
/* ------------------------------------------------------------------ */

function SeoCriteriaRow({
  label,
  score,
  message,
}: {
  label: string;
  score: number;
  message: string;
}) {
  const color =
    score >= 70 ? "bg-green-500" : score >= 40 ? "bg-orange-400" : "bg-red-400";

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-gray-700">{label}</span>
        <span className="text-xs text-gray-500">{score}/100</span>
      </div>
      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={cn("h-full rounded-full transition-all duration-300", color)}
          style={{ width: `${score}%` }}
        />
      </div>
      <p className="text-xs text-gray-500">{message}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Slug generator                                                     */
/* ------------------------------------------------------------------ */

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

/* ------------------------------------------------------------------ */
/*  Main page component                                                */
/* ------------------------------------------------------------------ */

export default function BlogEditorPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-gray-400">Chargement...</div>}>
      <BlogEditorContent />
    </Suspense>
  );
}

function BlogEditorContent() {
  const searchParams = useSearchParams();

  /* --- Article config state --- */
  const [titre, setTitre] = useState(searchParams.get("titre") || "");
  const [categorie, setCategorie] = useState<BlogCategorie>("Conseil");
  const [cible, setCible] = useState<CibleBlog>("Tous");
  const [ton, setTon] = useState<Ton>("Expert accessible");
  const [longueurCible, setLongueurCible] = useState(1000);
  const [motsClesSeo, setMotsClesSeo] = useState("");
  const [actualiteSource, setActualiteSource] = useState(searchParams.get("source") || "");
  const [angleSpecifique, setAngleSpecifique] = useState("");
  const [inclureFaq, setInclureFaq] = useState(false);
  const [inclureCta, setInclureCta] = useState(true);
  const [inclureLiens, setInclureLiens] = useState(true);
  const [inclureExemples, setInclureExemples] = useState(false);

  /* --- Editor state --- */
  const [contenu, setContenu] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingFaq, setLoadingFaq] = useState(false);
  const [titresAlternatifs, setTitresAlternatifs] = useState<string[]>([]);
  const [showTitres, setShowTitres] = useState(false);
  const [loadingTitres, setLoadingTitres] = useState(false);
  const [loadingEnrich, setLoadingEnrich] = useState(false);
  const [loadingPublish, setLoadingPublish] = useState(false);

  /* --- Preview & SEO state --- */
  const [metaDescription, setMetaDescription] = useState("");
  const [slug, setSlug] = useState("");
  const [slugManual, setSlugManual] = useState(false);

  /* --- Auto-generate slug from titre --- */
  useEffect(() => {
    if (!slugManual) {
      setSlug(generateSlug(titre));
    }
  }, [titre, slugManual]);

  /* --- Parse keywords --- */
  const motsClesArray = useMemo(
    () =>
      motsClesSeo
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean),
    [motsClesSeo]
  );

  /* --- Live SEO score --- */
  const seoScore = useMemo(
    () =>
      analyzeSeo({
        titre,
        metaDescription,
        contenu,
        motsCles: motsClesArray,
      }),
    [titre, metaDescription, contenu, motsClesArray]
  );

  /* --- Generate article --- */
  const handleGenerate = useCallback(async () => {
    if (!titre.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/blog/generate-article", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          titre,
          categorie,
          cible,
          ton,
          longueurCible,
          motsClesSeo: motsClesArray,
          actualiteSource: actualiteSource || undefined,
          angleSpecifique: angleSpecifique || undefined,
          inclureFaq,
          inclureCta,
          inclureLiens,
          inclureExemples,
        }),
      });
      if (!res.ok) throw new Error(`Erreur ${res.status}`);
      const data = await res.json();
      if (data.contenu) setContenu(data.contenu);
      if (data.metaDescription) setMetaDescription(data.metaDescription);
    } catch (err) {
      console.error("Erreur generation:", err);
    } finally {
      setLoading(false);
    }
  }, [
    titre,
    categorie,
    cible,
    ton,
    longueurCible,
    motsClesArray,
    actualiteSource,
    angleSpecifique,
    inclureFaq,
    inclureCta,
    inclureLiens,
    inclureExemples,
  ]);

  /* --- Generate FAQ --- */
  const handleGenerateFaq = useCallback(async () => {
    if (!contenu.trim()) return;
    setLoadingFaq(true);
    try {
      const res = await fetch("/api/blog/generate-faq", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contenu, titre, motsCles: motsClesArray }),
      });
      if (!res.ok) throw new Error(`Erreur ${res.status}`);
      const data = await res.json();
      if (data.faq) {
        setContenu((prev) => prev + "\n\n" + data.faq);
      }
    } catch (err) {
      console.error("Erreur FAQ:", err);
    } finally {
      setLoadingFaq(false);
    }
  }, [contenu, titre, motsClesArray]);

  /* --- Generate alternative titles --- */
  const handleTitresAlternatifs = useCallback(async () => {
    if (!titre.trim() && !contenu.trim()) return;
    setLoadingTitres(true);
    setShowTitres(true);
    try {
      const res = await fetch("/api/blog/generate-article", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          titre,
          categorie,
          cible,
          ton,
          longueurCible: 0,
          motsClesSeo: motsClesArray,
          mode: "titres-alternatifs",
        }),
      });
      if (!res.ok) throw new Error(`Erreur ${res.status}`);
      const data = await res.json();
      if (data.titres) setTitresAlternatifs(data.titres);
    } catch (err) {
      console.error("Erreur titres:", err);
    } finally {
      setLoadingTitres(false);
    }
  }, [titre, categorie, cible, ton, longueurCible, motsClesArray, contenu]);

  /* --- Save draft --- */
  const handleSaveDraft = useCallback(() => {
    const draft = {
      titre,
      slug,
      categorie,
      cible,
      ton,
      motsClesSeo,
      metaDescription,
      contenu,
      statut: "brouillon",
      date: new Date().toISOString(),
    };
    localStorage.setItem(`blog-draft-${slug || "untitled"}`, JSON.stringify(draft));
  }, [titre, slug, categorie, cible, ton, motsClesSeo, metaDescription, contenu]);

  /* --- Enrich section --- */
  const handleEnrichSection = useCallback(async () => {
    if (!contenu.trim()) return;
    setLoadingEnrich(true);
    try {
      const res = await fetch("/api/blog/enrich-section", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section: contenu, titre }),
      });
      if (!res.ok) throw new Error(`Erreur ${res.status}`);
      const data = await res.json();
      if (data.enrichedText) setContenu(data.enrichedText);
    } catch (err) {
      console.error("Erreur enrichissement:", err);
    } finally {
      setLoadingEnrich(false);
    }
  }, [contenu, titre]);

  /* --- Publish to WordPress --- */
  const handlePublishWordPress = useCallback(async () => {
    if (!contenu.trim() || !titre.trim()) return;
    setLoadingPublish(true);
    try {
      const res = await fetch("/api/blog/wordpress-publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: titre,
          content: contenu,
          slug,
          metaDescription,
          categorie,
          motsCles: motsClesArray,
        }),
      });
      if (!res.ok) throw new Error(`Erreur ${res.status}`);
      const data = await res.json();
      if (data.url) {
        alert(`Article publie avec succes !\n${data.url}`);
      } else if (data.error) {
        alert(data.error);
      } else {
        alert("Article publie avec succes !");
      }
    } catch (err) {
      console.error("Erreur publication WordPress:", err);
      alert("WordPress non configure - configurez l'URL dans Parametres");
    } finally {
      setLoadingPublish(false);
    }
  }, [titre, contenu, slug, metaDescription, categorie, motsClesArray]);

  /* --- Word count --- */
  const wordCount = useMemo(
    () => contenu.split(/\s+/).filter(Boolean).length,
    [contenu]
  );

  /* ---------------------------------------------------------------- */
  /*  Render                                                           */
  /* ---------------------------------------------------------------- */

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1B4F72]/10">
          <PenSquare size={20} className="text-[#1B4F72]" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Blog Studio Editor</h1>
          <p className="text-sm text-gray-500">
            Editeur Markdown avec generation IA pour le blog DAP
          </p>
        </div>
      </div>

      {/* Two-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ============================================================ */}
        {/*  LEFT COLUMN: Config + Editor                                 */}
        {/* ============================================================ */}
        <div className="space-y-6">
          {/* Article config form */}
          <div className="rounded-xl border border-gray-200 bg-white p-6 space-y-5">
            <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide flex items-center gap-2">
              <AlignLeft size={16} className="text-[#1B4F72]" />
              Configuration de l&apos;article
            </h2>

            {/* Titre */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Type size={14} className="inline mr-1" />
                Titre
              </label>
              <input
                type="text"
                value={titre}
                onChange={(e) => setTitre(e.target.value)}
                placeholder="Ex: Assurance habitation : 5 erreurs courantes des proprietaires"
                className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:border-[#2E86C1] focus:ring-1 focus:ring-[#2E86C1] outline-none transition-colors"
              />
            </div>

            {/* Categorie + Cible */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Categorie
                </label>
                <select
                  value={categorie}
                  onChange={(e) => setCategorie(e.target.value as BlogCategorie)}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:border-[#2E86C1] focus:ring-1 focus:ring-[#2E86C1] outline-none transition-colors appearance-none bg-white"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Cible
                </label>
                <select
                  value={cible}
                  onChange={(e) => setCible(e.target.value as CibleBlog)}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:border-[#2E86C1] focus:ring-1 focus:ring-[#2E86C1] outline-none transition-colors appearance-none bg-white"
                >
                  {CIBLES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Ton + Longueur cible */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ton
                </label>
                <select
                  value={ton}
                  onChange={(e) => setTon(e.target.value as Ton)}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:border-[#2E86C1] focus:ring-1 focus:ring-[#2E86C1] outline-none transition-colors appearance-none bg-white"
                >
                  {TONS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Longueur cible (mots)
                </label>
                <input
                  type="number"
                  value={longueurCible}
                  onChange={(e) => setLongueurCible(Number(e.target.value))}
                  min={300}
                  max={3000}
                  step={100}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:border-[#2E86C1] focus:ring-1 focus:ring-[#2E86C1] outline-none transition-colors"
                />
              </div>
            </div>

            {/* Mots-cles SEO */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Hash size={14} className="inline mr-1" />
                Mots-cles SEO (separes par des virgules)
              </label>
              <input
                type="text"
                value={motsClesSeo}
                onChange={(e) => setMotsClesSeo(e.target.value)}
                placeholder="assurance habitation, proprietaire, couverture, sinistre"
                className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:border-[#2E86C1] focus:ring-1 focus:ring-[#2E86C1] outline-none transition-colors"
              />
              {motsClesArray.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {motsClesArray.map((k, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1 rounded-full bg-[#1B4F72]/10 px-2.5 py-0.5 text-xs font-medium text-[#1B4F72]"
                    >
                      <Hash size={10} />
                      {k}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Actualite source */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Actualite source (optionnel)
              </label>
              <textarea
                value={actualiteSource}
                onChange={(e) => setActualiteSource(e.target.value)}
                placeholder="Collez ici un article d'actualite sur lequel baser votre contenu..."
                rows={3}
                className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:border-[#2E86C1] focus:ring-1 focus:ring-[#2E86C1] outline-none transition-colors resize-none"
              />
            </div>

            {/* Angle specifique */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Angle specifique (optionnel)
              </label>
              <input
                type="text"
                value={angleSpecifique}
                onChange={(e) => setAngleSpecifique(e.target.value)}
                placeholder="Ex: Perspective courtier independant belge"
                className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:border-[#2E86C1] focus:ring-1 focus:ring-[#2E86C1] outline-none transition-colors"
              />
            </div>

            {/* Checkboxes */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Inclure FAQ", checked: inclureFaq, set: setInclureFaq },
                { label: "Inclure CTA", checked: inclureCta, set: setInclureCta },
                { label: "Inclure liens internes", checked: inclureLiens, set: setInclureLiens },
                { label: "Inclure exemples chiffres", checked: inclureExemples, set: setInclureExemples },
              ].map(({ label, checked, set }) => (
                <label
                  key={label}
                  className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => set(e.target.checked)}
                    className="h-4 w-4 rounded border-gray-300 text-[#1B4F72] focus:ring-[#2E86C1]"
                  />
                  {label}
                </label>
              ))}
            </div>
          </div>

          {/* Generate button */}
          <button
            onClick={handleGenerate}
            disabled={loading || !titre.trim()}
            className={cn(
              "w-full flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white transition-all",
              loading || !titre.trim()
                ? "bg-gray-300 cursor-not-allowed"
                : "bg-[#1B4F72] hover:bg-[#1B4F72]/90 shadow-md hover:shadow-lg"
            )}
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Generation en cours...
              </>
            ) : (
              <>
                <Sparkles size={18} />
                Generer l&apos;article avec l&apos;IA
              </>
            )}
          </button>

          {/* Toolbar */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={handleEnrichSection}
              disabled={loadingEnrich || !contenu.trim()}
              className={cn(
                "flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors",
                loadingEnrich || !contenu.trim()
                  ? "border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed"
                  : "border-[#1B4F72]/30 bg-[#1B4F72]/5 text-[#1B4F72] hover:bg-[#1B4F72]/10"
              )}
            >
              {loadingEnrich ? <Loader2 size={14} className="animate-spin" /> : <PenSquare size={14} />}
              Enrichir la selection
            </button>
            <button
              onClick={handleGenerateFaq}
              disabled={loadingFaq || !contenu.trim()}
              className={cn(
                "flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors",
                loadingFaq || !contenu.trim()
                  ? "border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed"
                  : "border-[#2E86C1]/30 bg-[#2E86C1]/5 text-[#2E86C1] hover:bg-[#2E86C1]/10"
              )}
            >
              {loadingFaq ? <Loader2 size={14} className="animate-spin" /> : <List size={14} />}
              Generer FAQ
            </button>
            <button
              onClick={handleTitresAlternatifs}
              disabled={loadingTitres || (!titre.trim() && !contenu.trim())}
              className={cn(
                "flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors",
                loadingTitres || (!titre.trim() && !contenu.trim())
                  ? "border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed"
                  : "border-[#27AE60]/30 bg-[#27AE60]/5 text-[#27AE60] hover:bg-[#27AE60]/10"
              )}
            >
              {loadingTitres ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <RefreshCw size={14} />
              )}
              Titres alternatifs
            </button>
          </div>

          {/* Alternative titles panel */}
          {showTitres && titresAlternatifs.length > 0 && (
            <div className="rounded-xl border border-[#27AE60]/20 bg-[#27AE60]/5 p-4 space-y-2">
              <h3 className="text-sm font-semibold text-[#27AE60] flex items-center gap-2">
                <Type size={14} />
                Titres alternatifs
              </h3>
              {titresAlternatifs.map((t, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setTitre(t);
                    setShowTitres(false);
                  }}
                  className="w-full text-left rounded-lg bg-white border border-gray-100 px-3 py-2 text-sm text-gray-800 hover:border-[#27AE60]/40 hover:bg-[#27AE60]/5 transition-colors"
                >
                  {t}
                </button>
              ))}
            </div>
          )}

          {/* Markdown editor */}
          <div className="relative">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-gray-500 flex items-center gap-1">
                <PenSquare size={12} />
                Editeur Markdown
              </span>
              <span className="text-xs text-gray-400">
                {wordCount} mots
              </span>
            </div>
            <textarea
              value={contenu}
              onChange={(e) => setContenu(e.target.value)}
              placeholder={"# Titre de votre article\n\n## Introduction\n\nCommencez a rediger votre article ici en Markdown...\n\n## Section 1\n\nContenu de la premiere section...\n\n## Conclusion\n\nVotre conclusion ici."}
              className="w-full min-h-[500px] rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 font-mono text-sm leading-relaxed text-gray-800 focus:border-[#2E86C1] focus:ring-1 focus:ring-[#2E86C1] focus:bg-white outline-none transition-colors resize-y"
            />
          </div>
        </div>

        {/* ============================================================ */}
        {/*  RIGHT COLUMN: Preview + SEO                                  */}
        {/* ============================================================ */}
        <div className="space-y-6">
          {/* Live preview */}
          <div className="rounded-xl border border-gray-200 bg-white p-6 space-y-4">
            <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide flex items-center gap-2">
              <Eye size={16} className="text-[#2E86C1]" />
              Apercu en direct
            </h2>

            {/* Category badge */}
            {titre && (
              <div className="flex items-center gap-2 mb-2">
                <span
                  className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium text-white"
                  style={{ backgroundColor: BLOG_CATEGORIE_COLORS[categorie] }}
                >
                  {categorie}
                </span>
                <span className="text-xs text-gray-400">{cible}</span>
              </div>
            )}

            <div className="prose prose-sm max-w-none">
              {contenu ? (
                <div
                  dangerouslySetInnerHTML={{ __html: markdownToHtml(contenu) }}
                />
              ) : (
                <div className="flex flex-col items-center justify-center py-16 text-gray-300">
                  <Eye size={40} className="mb-3" />
                  <p className="text-sm">L&apos;apercu apparaitra ici</p>
                </div>
              )}
            </div>
          </div>

          {/* SEO Score panel */}
          <div className="rounded-xl border border-gray-200 bg-white p-6 space-y-5">
            <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide flex items-center gap-2">
              <BarChart3 size={16} className="text-[#27AE60]" />
              Score SEO
            </h2>

            <div className="flex items-center gap-6">
              <SeoScoreRing score={seoScore.global} />
              <div className="flex-1 text-sm text-gray-600">
                {seoScore.global >= 70 ? (
                  <p className="text-green-600 font-medium">
                    Bon score SEO ! Quelques ajustements possibles.
                  </p>
                ) : seoScore.global >= 40 ? (
                  <p className="text-orange-500 font-medium">
                    Score moyen. Ameliorez les criteres ci-dessous.
                  </p>
                ) : (
                  <p className="text-red-500 font-medium">
                    Score faible. Optimisez le contenu pour le SEO.
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <SeoCriteriaRow
                label="Titre"
                score={seoScore.titre.score}
                message={seoScore.titre.message}
              />
              <SeoCriteriaRow
                label="Meta description"
                score={seoScore.meta.score}
                message={seoScore.meta.message}
              />
              <SeoCriteriaRow
                label="Contenu"
                score={seoScore.contenu.score}
                message={seoScore.contenu.message}
              />
              <SeoCriteriaRow
                label="Mots-cles"
                score={seoScore.motsCles.score}
                message={seoScore.motsCles.message}
              />
              <SeoCriteriaRow
                label="Structure"
                score={seoScore.structure.score}
                message={seoScore.structure.message}
              />
              <SeoCriteriaRow
                label="Liens"
                score={seoScore.liens.score}
                message={seoScore.liens.message}
              />
            </div>
          </div>

          {/* Meta description */}
          <div className="rounded-xl border border-gray-200 bg-white p-6 space-y-3">
            <label className="block text-sm font-semibold text-gray-900 uppercase tracking-wide">
              Meta description
            </label>
            <textarea
              value={metaDescription}
              onChange={(e) => setMetaDescription(e.target.value)}
              placeholder="Redigez une meta description percutante de 120 a 160 caracteres..."
              rows={3}
              maxLength={200}
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:border-[#2E86C1] focus:ring-1 focus:ring-[#2E86C1] outline-none transition-colors resize-none"
            />
            <div className="flex items-center justify-between text-xs">
              <span
                className={cn(
                  "font-medium",
                  metaDescription.length > 160
                    ? "text-red-500"
                    : metaDescription.length >= 120
                      ? "text-green-600"
                      : "text-gray-400"
                )}
              >
                {metaDescription.length}/160 caracteres
              </span>
              {metaDescription.length > 160 && (
                <span className="text-red-400">Trop long</span>
              )}
            </div>
          </div>

          {/* Slug */}
          <div className="rounded-xl border border-gray-200 bg-white p-6 space-y-3">
            <label className="block text-sm font-semibold text-gray-900 uppercase tracking-wide">
              Slug (URL)
            </label>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-400 shrink-0">
                dap.be/blog/
              </span>
              <input
                type="text"
                value={slug}
                onChange={(e) => {
                  setSlugManual(true);
                  setSlug(e.target.value);
                }}
                className="flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm font-mono focus:border-[#2E86C1] focus:ring-1 focus:ring-[#2E86C1] outline-none transition-colors"
              />
            </div>
            {slugManual && (
              <button
                onClick={() => {
                  setSlugManual(false);
                  setSlug(generateSlug(titre));
                }}
                className="text-xs text-[#2E86C1] hover:underline"
              >
                Regenerer automatiquement
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ============================================================ */}
      {/*  BOTTOM ACTIONS BAR                                           */}
      {/* ============================================================ */}
      <div className="flex items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white p-4 sticky bottom-4 shadow-lg z-10">
        <div className="text-sm text-gray-500">
          {wordCount > 0 && (
            <span>
              {wordCount} mots &middot; Score SEO {seoScore.global}/100
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleSaveDraft}
            className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <Save size={16} />
            Sauvegarder brouillon
          </button>
          <button
            onClick={handlePublishWordPress}
            disabled={loadingPublish || !contenu.trim() || !titre.trim()}
            className={cn(
              "flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors",
              loadingPublish || !contenu.trim() || !titre.trim()
                ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                : "bg-[#27AE60] text-white hover:bg-[#27AE60]/90 shadow-md hover:shadow-lg"
            )}
          >
            {loadingPublish ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Publication en cours...
              </>
            ) : (
              <>
                <Upload size={16} />
                Publier sur WordPress
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
