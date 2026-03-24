"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Rss,
  Search,
  Filter,
  RefreshCw,
  Plus,
  Sparkles,
  ExternalLink,
  Eye,
  X,
  Check,
} from "lucide-react";
import { MOCK_VEILLE, MOCK_SOURCES } from "@/lib/blog/mock-data";
import {
  STATUT_VEILLE_COLORS,
  SOURCE_COLORS,
  BLOG_CATEGORIE_COLORS,
} from "@/lib/blog/types";
import type {
  VeilleItem,
  SourceRSS,
  StatutVeille,
  IdeeArticle,
  BlogCategorie,
  CibleBlog,
} from "@/lib/blog/types";
import { cn, formatDate, truncate } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

type Tab = "flux" | "sources" | "suggestions";

const TABS: { key: Tab; label: string; icon: React.ReactNode }[] = [
  { key: "flux", label: "Flux collectes", icon: <Rss className="w-4 h-4" /> },
  { key: "sources", label: "Sources RSS", icon: <Filter className="w-4 h-4" /> },
  { key: "suggestions", label: "Suggestions IA", icon: <Sparkles className="w-4 h-4" /> },
];

const STATUTS: StatutVeille[] = ["nouveau", "lu", "utilisé", "ignoré"];

const STATUT_LABEL: Record<StatutVeille, string> = {
  nouveau: "Nouveau",
  lu: "Lu",
  "utilisé": "Utilisé",
  "ignoré": "Ignoré",
};

const STATUT_BADGE_CLASSES: Record<StatutVeille, string> = {
  nouveau: "bg-blue-100 text-blue-700",
  lu: "bg-gray-100 text-gray-600",
  "utilisé": "bg-green-100 text-green-700",
  "ignoré": "bg-red-100 text-red-600",
};

const URGENCE_BADGE: Record<string, string> = {
  urgent: "bg-red-100 text-red-700",
  normal: "bg-blue-100 text-blue-700",
  evergreen: "bg-green-100 text-green-700",
};

const MOCK_SUGGESTIONS: IdeeArticle[] = [
  {
    titre: "Assurance auto 2026 : comprendre la hausse des primes et agir",
    angle_dap: "Conseils concrets du courtier DAP pour optimiser son contrat auto malgre les hausses tarifaires.",
    mots_cles: ["assurance auto", "prime 2026", "hausse tarif", "courtier belgique"],
    categorie: "Conseil",
    cible: "B2C",
    urgence: "urgent",
  },
  {
    titre: "Nouvelles regles FSMA : ce que ca change pour votre epargne",
    angle_dap: "Decryptage des obligations de transparence et impact pour les clients DAP en branche 21/23.",
    mots_cles: ["FSMA", "transparence", "branche 21", "assurance-vie"],
    categorie: "Réglementation",
    cible: "Tous",
    urgence: "normal",
  },
  {
    titre: "Inondations en Belgique : votre habitation est-elle bien couverte ?",
    angle_dap: "Guide pratique DAP pour verifier sa couverture catastrophe naturelle avant la saison des pluies.",
    mots_cles: ["inondation", "habitation", "catastrophe naturelle", "couverture"],
    categorie: "Guide",
    cible: "B2C",
    urgence: "evergreen",
  },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function getSourceColor(source: string): string {
  return SOURCE_COLORS[source] ?? SOURCE_COLORS.Autre ?? "#95A5A6";
}

function PertinenceBar({ score }: { score: number }) {
  const color =
    score >= 8 ? "bg-green-500" : score >= 5 ? "bg-yellow-500" : "bg-red-400";
  return (
    <div className="flex items-center gap-2">
      <div className="w-20 h-2 rounded-full bg-gray-200 overflow-hidden">
        <div
          className={cn("h-full rounded-full transition-all", color)}
          style={{ width: `${score * 10}%` }}
        />
      </div>
      <span className="text-xs font-semibold text-gray-600">{score}/10</span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tab 1 — Flux collectes
// ---------------------------------------------------------------------------

function FluxTab() {
  const [items, setItems] = useState<VeilleItem[]>(MOCK_VEILLE);
  const [search, setSearch] = useState("");
  const [filterSource, setFilterSource] = useState("");
  const [filterStatut, setFilterStatut] = useState("");

  const sources = useMemo(
    () => Array.from(new Set(MOCK_VEILLE.map((v) => v.source))),
    []
  );

  const filtered = useMemo(() => {
    return items
      .filter((item) => {
        if (search && !item.titre_original.toLowerCase().includes(search.toLowerCase())) return false;
        if (filterSource && item.source !== filterSource) return false;
        if (filterStatut && item.statut !== filterStatut) return false;
        return true;
      })
      .sort((a, b) => b.date_collecte.localeCompare(a.date_collecte));
  }, [items, search, filterSource, filterStatut]);

  const updateStatut = (id: string, statut: StatutVeille) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, statut } : i)));
  };

  return (
    <div className="space-y-4">
      {/* Filter bar */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Rechercher un titre..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2E86C1]/30 focus:border-[#2E86C1]"
          />
        </div>
        <select
          value={filterSource}
          onChange={(e) => setFilterSource(e.target.value)}
          className="px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2E86C1]/30"
        >
          <option value="">Toutes les sources</option>
          {sources.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select
          value={filterStatut}
          onChange={(e) => setFilterStatut(e.target.value)}
          className="px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2E86C1]/30"
        >
          <option value="">Tous les statuts</option>
          {STATUTS.map((s) => (
            <option key={s} value={s}>{STATUT_LABEL[s]}</option>
          ))}
        </select>
      </div>

      {/* Items */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {/* Header */}
        <div className="hidden md:grid grid-cols-[100px_120px_1fr_130px_110px_180px] gap-3 px-4 py-3 bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wide border-b">
          <span>Date</span>
          <span>Source</span>
          <span>Titre</span>
          <span>Pertinence</span>
          <span>Statut</span>
          <span>Actions</span>
        </div>
        {filtered.length === 0 && (
          <div className="py-12 text-center text-gray-400 text-sm">
            Aucun element ne correspond aux filtres.
          </div>
        )}
        {filtered.map((item) => (
          <div
            key={item.id}
            className="grid grid-cols-1 md:grid-cols-[100px_120px_1fr_130px_110px_180px] gap-3 px-4 py-3 border-b last:border-b-0 hover:bg-gray-50/60 transition-colors items-center"
          >
            {/* Date */}
            <span className="text-xs text-gray-500">{formatDate(item.date_collecte)}</span>

            {/* Source badge */}
            <span
              className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium text-white w-fit"
              style={{ backgroundColor: getSourceColor(item.source) }}
            >
              {item.source}
            </span>

            {/* Titre */}
            <div className="min-w-0">
              <a
                href={item.url_source}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium text-gray-800 hover:text-[#2E86C1] transition-colors flex items-center gap-1 group"
              >
                <span className="truncate">{item.titre_original}</span>
                <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 flex-shrink-0 transition-opacity" />
              </a>
              {item.resume && (
                <p className="text-xs text-gray-400 mt-0.5 truncate">{item.resume}</p>
              )}
            </div>

            {/* Pertinence */}
            <PertinenceBar score={item.pertinence_score} />

            {/* Statut */}
            <span
              className={cn(
                "inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium w-fit capitalize",
                STATUT_BADGE_CLASSES[item.statut]
              )}
            >
              {STATUT_LABEL[item.statut]}
            </span>

            {/* Actions */}
            <div className="flex items-center gap-1.5">
              {item.statut === "nouveau" && (
                <button
                  onClick={() => updateStatut(item.id, "lu")}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors"
                  title="Marquer lu"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Lu
                </button>
              )}
              {(item.statut === "nouveau" || item.statut === "lu") && (
                <>
                  <button
                    onClick={() => updateStatut(item.id, "utilisé")}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#27AE60]/10 hover:bg-[#27AE60]/20 text-[#27AE60] transition-colors"
                    title="Creer un article"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Article
                  </button>
                  <button
                    onClick={() => updateStatut(item.id, "ignoré")}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-red-50 hover:bg-red-100 text-red-500 transition-colors"
                    title="Ignorer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
              {(item.statut === "utilisé" || item.statut === "ignoré") && (
                <span className="text-xs text-gray-400 italic">
                  {item.statut === "utilisé" ? "Article cree" : "Ignore"}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tab 2 — Sources RSS
// ---------------------------------------------------------------------------

function SourcesTab() {
  const [sources, setSources] = useState<SourceRSS[]>(MOCK_SOURCES);
  const [collectingId, setCollectingId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newSource, setNewSource] = useState({
    nom: "",
    url_rss: "",
    categorie: "",
    langue: "FR" as "FR" | "NL",
  });

  const handleCollect = async (sourceId: string) => {
    setCollectingId(sourceId);
    // Simulate API call
    await new Promise((r) => setTimeout(r, 1500));
    setSources((prev) =>
      prev.map((s) =>
        s.id === sourceId
          ? { ...s, derniere_collecte: new Date().toISOString() }
          : s
      )
    );
    setCollectingId(null);
  };

  const handleAddSource = () => {
    if (!newSource.nom || !newSource.url_rss) return;
    const s: SourceRSS = {
      id: `src-${Date.now()}`,
      nom: newSource.nom,
      url_rss: newSource.url_rss,
      categorie: newSource.categorie || "Autre",
      langue: newSource.langue,
      actif: true,
      derniere_collecte: "",
    };
    setSources((prev) => [...prev, s]);
    setNewSource({ nom: "", url_rss: "", categorie: "", langue: "FR" });
    setShowAddForm(false);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{sources.length} sources configurees</p>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-[#1B4F72] hover:bg-[#1B4F72]/90 text-white transition-colors"
        >
          <Plus className="w-4 h-4" />
          Ajouter une source
        </button>
      </div>

      {/* Add form */}
      {showAddForm && (
        <div className="bg-white rounded-xl border border-[#2E86C1]/30 p-5 space-y-4">
          <h3 className="text-sm font-semibold text-gray-700">Nouvelle source RSS</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Nom de la source"
              value={newSource.nom}
              onChange={(e) => setNewSource({ ...newSource, nom: e.target.value })}
              className="px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2E86C1]/30 focus:border-[#2E86C1]"
            />
            <input
              type="url"
              placeholder="URL du flux RSS"
              value={newSource.url_rss}
              onChange={(e) => setNewSource({ ...newSource, url_rss: e.target.value })}
              className="px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2E86C1]/30 focus:border-[#2E86C1]"
            />
            <input
              type="text"
              placeholder="Categorie (ex: Presse, Reglementation)"
              value={newSource.categorie}
              onChange={(e) => setNewSource({ ...newSource, categorie: e.target.value })}
              className="px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2E86C1]/30 focus:border-[#2E86C1]"
            />
            <select
              value={newSource.langue}
              onChange={(e) => setNewSource({ ...newSource, langue: e.target.value as "FR" | "NL" })}
              className="px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2E86C1]/30"
            >
              <option value="FR">FR</option>
              <option value="NL">NL</option>
            </select>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleAddSource}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-[#27AE60] hover:bg-[#27AE60]/90 text-white transition-colors"
            >
              Ajouter
            </button>
            <button
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-gray-100 hover:bg-gray-200 text-gray-600 transition-colors"
            >
              Annuler
            </button>
          </div>
        </div>
      )}

      {/* Source cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {sources.map((source) => (
          <div
            key={source.id}
            className={cn(
              "bg-white rounded-xl border p-5 space-y-3 transition-all hover:shadow-md",
              source.actif ? "border-gray-200" : "border-gray-100 opacity-60"
            )}
          >
            {/* Header */}
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-sm font-semibold text-gray-800">{source.nom}</h3>
                <p className="text-xs text-gray-400 mt-0.5">{source.categorie}</p>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold",
                    source.langue === "FR"
                      ? "bg-blue-100 text-blue-700"
                      : "bg-orange-100 text-orange-700"
                  )}
                >
                  {source.langue}
                </span>
                {/* Visual toggle */}
                <div
                  className={cn(
                    "w-9 h-5 rounded-full relative transition-colors cursor-default",
                    source.actif ? "bg-[#27AE60]" : "bg-gray-300"
                  )}
                >
                  <div
                    className={cn(
                      "absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform",
                      source.actif ? "left-[18px]" : "left-0.5"
                    )}
                  />
                </div>
              </div>
            </div>

            {/* URL */}
            {source.url_rss && (
              <p className="text-xs text-gray-400 truncate" title={source.url_rss}>
                {truncate(source.url_rss, 45)}
              </p>
            )}

            {/* Last collect */}
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-400">
                {source.derniere_collecte
                  ? `Derniere collecte : ${formatDate(source.derniere_collecte)}`
                  : "Jamais collecte"}
              </span>
            </div>

            {/* Collect button */}
            <button
              onClick={() => handleCollect(source.id)}
              disabled={collectingId === source.id}
              className={cn(
                "w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors",
                collectingId === source.id
                  ? "bg-gray-100 text-gray-400 cursor-wait"
                  : "bg-[#2E86C1]/10 hover:bg-[#2E86C1]/20 text-[#2E86C1]"
              )}
            >
              <RefreshCw
                className={cn(
                  "w-3.5 h-3.5",
                  collectingId === source.id && "animate-spin"
                )}
              />
              {collectingId === source.id ? "Collecte en cours..." : "Collecter maintenant"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tab 3 — Suggestions IA
// ---------------------------------------------------------------------------

function SuggestionsTab() {
  const router = useRouter();
  const [suggestions, setSuggestions] = useState<IdeeArticle[]>(MOCK_SUGGESTIONS);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 2000));
    setLoading(false);
    // Keep same suggestions for demo
    setSuggestions(MOCK_SUGGESTIONS);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">
          Idees d&apos;articles generees a partir de la veille collectee.
        </p>
        <button
          onClick={handleGenerate}
          disabled={loading}
          className={cn(
            "inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors",
            loading
              ? "bg-gray-100 text-gray-400 cursor-wait"
              : "bg-gradient-to-r from-[#1B4F72] to-[#2E86C1] hover:from-[#1B4F72]/90 hover:to-[#2E86C1]/90 text-white"
          )}
        >
          <Sparkles className={cn("w-4 h-4", loading && "animate-pulse")} />
          {loading ? "Generation en cours..." : "Generer des suggestions"}
        </button>
      </div>

      {/* Suggestion cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {suggestions.map((s, i) => (
          <div
            key={i}
            className="bg-white rounded-xl border border-gray-200 p-5 space-y-3 hover:shadow-md transition-all group"
          >
            {/* Title */}
            <h3 className="text-sm font-semibold text-gray-800 group-hover:text-[#1B4F72] transition-colors leading-snug">
              {s.titre}
            </h3>

            {/* Angle DAP */}
            <p className="text-xs text-gray-500 leading-relaxed">{s.angle_dap}</p>

            {/* Mots-cles */}
            <div className="flex flex-wrap gap-1.5">
              {s.mots_cles.map((mc) => (
                <span
                  key={mc}
                  className="inline-flex items-center px-2 py-0.5 rounded-full bg-gray-100 text-[10px] font-medium text-gray-600"
                >
                  {mc}
                </span>
              ))}
            </div>

            {/* Badges */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span
                className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold text-white"
                style={{
                  backgroundColor:
                    BLOG_CATEGORIE_COLORS[s.categorie as BlogCategorie] ?? "#95A5A6",
                }}
              >
                {s.categorie}
              </span>
              <span
                className={cn(
                  "inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold",
                  s.cible === "B2C"
                    ? "bg-purple-100 text-purple-700"
                    : s.cible === "B2B"
                    ? "bg-amber-100 text-amber-700"
                    : "bg-gray-100 text-gray-600"
                )}
              >
                {s.cible}
              </span>
              <span
                className={cn(
                  "inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold capitalize",
                  URGENCE_BADGE[s.urgence]
                )}
              >
                {s.urgence}
              </span>
            </div>

            {/* CTA */}
            <button
              onClick={() => router.push(`/blog/editor?titre=${encodeURIComponent(s.titre)}&source=${encodeURIComponent(s.angle_dap || '')}`)}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium bg-[#27AE60]/10 hover:bg-[#27AE60]/20 text-[#27AE60] transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Creer cet article
            </button>
          </div>
        ))}
      </div>

      {suggestions.length === 0 && !loading && (
        <div className="py-16 text-center text-gray-400 text-sm">
          Cliquez sur &quot;Generer des suggestions&quot; pour obtenir des idees d&apos;articles.
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main Page
// ---------------------------------------------------------------------------

export default function VeillePage() {
  const [activeTab, setActiveTab] = useState<Tab>("flux");

  return (
    <div className="min-h-screen bg-gray-50/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Page header */}
        <div>
          <h1 className="text-2xl font-bold text-[#1B4F72]">Veille &amp; Sources</h1>
          <p className="text-sm text-gray-500 mt-1">
            Gerez vos flux RSS, consultez les actualites collectees et generez des idees d&apos;articles.
          </p>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 bg-white rounded-xl border border-gray-200 p-1 w-fit">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                "inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                activeTab === tab.key
                  ? "bg-[#1B4F72] text-white shadow-sm"
                  : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
              )}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        {activeTab === "flux" && <FluxTab />}
        {activeTab === "sources" && <SourcesTab />}
        {activeTab === "suggestions" && <SuggestionsTab />}
      </div>
    </div>
  );
}
