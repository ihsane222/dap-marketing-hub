"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Newspaper,
  Rss,
  FileText,
  TrendingUp,
  Search,
  Eye,
  BarChart3,
  ArrowRight,
  Leaf,
  Calendar,
  Tag,
  ExternalLink,
} from "lucide-react";
import { MOCK_VEILLE, MOCK_EVERGREEN, MOCK_ARTICLES, MOCK_SOURCES } from "@/lib/blog/mock-data";
import {
  STATUT_VEILLE_COLORS,
  VOLUME_COLORS,
  DIFFICULTE_COLORS,
  SOURCE_COLORS,
} from "@/lib/blog/types";
import type { StatutVeille, VolumeRecherche, DifficulteSeo, StatutEvergreen } from "@/lib/blog/types";
import { cn } from "@/lib/utils";

// === KPI Data ===

const kpis = [
  {
    label: "Articles publiés",
    value: MOCK_ARTICLES.filter((a) => a.statut === "publié").length,
    icon: FileText,
    color: "#27AE60",
    bgColor: "bg-emerald-50",
  },
  {
    label: "En brouillon",
    value: MOCK_ARTICLES.filter((a) => a.statut === "brouillon").length,
    icon: Newspaper,
    color: "#E67E22",
    bgColor: "bg-orange-50",
  },
  {
    label: "Sources actives",
    value: MOCK_SOURCES.filter((s) => s.actif).length,
    icon: Rss,
    color: "#2E86C1",
    bgColor: "bg-blue-50",
  },
  {
    label: "Sujets evergreen",
    value: MOCK_EVERGREEN.length,
    icon: Leaf,
    color: "#8E44AD",
    bgColor: "bg-purple-50",
  },
];

// === Helpers ===

const SAISONNALITE_LABELS: Record<string, string> = {
  toute_année: "Toute l'année",
  printemps: "Printemps",
  été: "Été",
  automne: "Automne",
  hiver: "Hiver",
};

const STATUT_EVERGREEN_COLORS: Record<StatutEvergreen, string> = {
  disponible: "#2E86C1",
  en_cours: "#E67E22",
  publié: "#27AE60",
};

const STATUT_EVERGREEN_LABELS: Record<StatutEvergreen, string> = {
  disponible: "Disponible",
  en_cours: "En cours",
  publié: "Publié",
};

const STATUT_VEILLE_LABELS: Record<StatutVeille, string> = {
  nouveau: "Nouveau",
  lu: "Lu",
  utilisé: "Utilisé",
  ignoré: "Ignoré",
};

function pertinenceColor(score: number): string {
  if (score >= 8) return "#27AE60";
  if (score >= 6) return "#E67E22";
  return "#95A5A6";
}

// === Tabs ===

type Tab = "actualite" | "evergreen";

export default function BlogDashboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>("actualite");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div
        className="relative overflow-hidden rounded-2xl"
        style={{
          background: "linear-gradient(135deg, #1B4F72 0%, #27AE60 100%)",
        }}
      >
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-4 right-8 w-64 h-64 rounded-full bg-white/20 blur-3xl" />
          <div className="absolute bottom-0 left-16 w-48 h-48 rounded-full bg-white/10 blur-2xl" />
        </div>
        <div className="relative px-8 py-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
              <Newspaper className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              Blog Studio
            </h1>
          </div>
          <p className="text-white/80 text-sm ml-[52px]">
            Veille sectorielle, rédaction SEO et publication pour le blog DAP
          </p>
        </div>
      </div>

      <div>
        {/* KPI Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {kpis.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div
                key={kpi.label}
                className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between mb-3">
                  <div
                    className={cn("p-2.5 rounded-lg", kpi.bgColor)}
                  >
                    <Icon className="w-5 h-5" style={{ color: kpi.color }} />
                  </div>
                  <span
                    className="text-3xl font-bold"
                    style={{ color: kpi.color }}
                  >
                    {kpi.value}
                  </span>
                </div>
                <p className="text-sm text-gray-500 font-medium">{kpi.label}</p>
              </div>
            );
          })}
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 bg-white rounded-xl shadow-sm border border-gray-100 p-1.5 mb-6 w-fit">
          <button
            onClick={() => setActiveTab("actualite")}
            className={cn(
              "flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all",
              activeTab === "actualite"
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
            )}
          >
            <TrendingUp className="w-4 h-4" />
            Idées Actualité
          </button>
          <button
            onClick={() => setActiveTab("evergreen")}
            className={cn(
              "flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all",
              activeTab === "evergreen"
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
            )}
          >
            <Leaf className="w-4 h-4" />
            Sujets Evergreen
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === "actualite" && (
          <div className="space-y-4 pb-12">
            {MOCK_VEILLE.map((item) => {
              const sourceColor =
                SOURCE_COLORS[item.source] || SOURCE_COLORS["Autre"];
              const statutColor = STATUT_VEILLE_COLORS[item.statut as StatutVeille];
              const pColor = pertinenceColor(item.pertinence_score);

              return (
                <div
                  key={item.id}
                  className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex flex-col lg:flex-row lg:items-start gap-4">
                    {/* Main content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        {/* Source badge */}
                        <span
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold text-white"
                          style={{ backgroundColor: sourceColor }}
                        >
                          <Rss className="w-3 h-3" />
                          {item.source}
                        </span>

                        {/* Pertinence score */}
                        <span
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold"
                          style={{
                            backgroundColor: `${pColor}15`,
                            color: pColor,
                          }}
                        >
                          <BarChart3 className="w-3 h-3" />
                          {item.pertinence_score}/10
                        </span>

                        {/* Statut badge */}
                        <span
                          className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold"
                          style={{
                            backgroundColor: `${statutColor}15`,
                            color: statutColor,
                          }}
                        >
                          {STATUT_VEILLE_LABELS[item.statut as StatutVeille]}
                        </span>

                        {/* Date */}
                        <span className="text-xs text-gray-400 ml-auto">
                          {item.date_collecte}
                        </span>
                      </div>

                      <h3 className="text-base font-semibold text-gray-900 mb-2 leading-snug">
                        {item.titre_original}
                      </h3>

                      <p className="text-sm text-gray-600 leading-relaxed mb-3">
                        {item.resume}
                      </p>

                      {item.idee_article_proposee && (
                        <div className="flex items-center gap-2 text-sm text-emerald-700 bg-emerald-50 px-3 py-2 rounded-lg">
                          <Eye className="w-4 h-4 flex-shrink-0" />
                          <span className="font-medium">Idée :</span>
                          <span>{item.idee_article_proposee}</span>
                        </div>
                      )}
                    </div>

                    {/* Action column */}
                    <div className="flex flex-col items-end gap-2 flex-shrink-0">
                      <button
                        onClick={() => {
                          const params = new URLSearchParams({
                            titre: item.idee_article_proposee || item.titre_original,
                            source: item.resume || "",
                          });
                          router.push(`/blog/editor?${params.toString()}`);
                        }}
                        className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 transition-colors shadow-sm"
                      >
                        Créer l&apos;article
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      <a
                        href={item.url_source}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600 transition-colors"
                      >
                        <ExternalLink className="w-3 h-3" />
                        Source originale
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === "evergreen" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pb-12">
            {MOCK_EVERGREEN.map((item) => {
              const volColor = VOLUME_COLORS[item.volume_recherche_estime as VolumeRecherche];
              const diffColor = DIFFICULTE_COLORS[item.difficulte_seo as DifficulteSeo];
              const statutColor = STATUT_EVERGREEN_COLORS[item.statut as StatutEvergreen];

              return (
                <div
                  key={item.id}
                  className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow flex flex-col"
                >
                  {/* Top badges */}
                  <div className="flex flex-wrap items-center gap-1.5 mb-3">
                    <span
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold text-white"
                      style={{ backgroundColor: "#1B4F72" }}
                    >
                      <Tag className="w-3 h-3" />
                      {item.theme}
                    </span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-600">
                      {item.categorie}
                    </span>
                    <span
                      className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ml-auto"
                      style={{
                        backgroundColor: `${statutColor}15`,
                        color: statutColor,
                      }}
                    >
                      {STATUT_EVERGREEN_LABELS[item.statut as StatutEvergreen]}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="text-sm font-semibold text-gray-900 mb-3 leading-snug flex-1">
                    {item.titre_seo}
                  </h3>

                  {/* Indicators */}
                  <div className="space-y-2 mb-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-500 flex items-center gap-1">
                        <Search className="w-3 h-3" />
                        Volume
                      </span>
                      <span
                        className="font-semibold px-2 py-0.5 rounded-full"
                        style={{
                          backgroundColor: `${volColor}15`,
                          color: volColor,
                        }}
                      >
                        {item.volume_recherche_estime}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-500 flex items-center gap-1">
                        <BarChart3 className="w-3 h-3" />
                        Difficulté SEO
                      </span>
                      <span
                        className="font-semibold px-2 py-0.5 rounded-full"
                        style={{
                          backgroundColor: `${diffColor}15`,
                          color: diffColor,
                        }}
                      >
                        {item.difficulte_seo}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-500 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        Saisonnalité
                      </span>
                      <span className="font-medium text-gray-700">
                        {SAISONNALITE_LABELS[item.saisonnalite] || item.saisonnalite}
                      </span>
                    </div>
                  </div>

                  {/* Keywords */}
                  <p className="text-xs text-gray-400 line-clamp-1" title={item.mots_cles}>
                    {item.mots_cles}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
