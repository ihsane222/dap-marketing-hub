"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { MOCK_ARTICLES } from "@/lib/blog/mock-data";
import {
  BLOG_CATEGORIE_COLORS,
  STATUT_ARTICLE_COLORS,
  type BlogCategorie,
  type StatutArticle,
} from "@/lib/blog/types";
import { cn, formatDate, generateId } from "@/lib/utils";
import {
  FileText,
  Search,
  Filter,
  Grid,
  List,
  Plus,
  Edit,
  Copy,
  Trash2,
  ExternalLink,
  Calendar,
  Tag,
  Globe,
} from "lucide-react";

type SortKey = "date" | "titre" | "statut";
type ViewMode = "grid" | "list";
type TypeContenuFilter = "" | "actu" | "evergreen";

const TYPE_COLORS: Record<string, string> = {
  actu: "#E67E22",
  evergreen: "#27AE60",
};

const CATEGORIES: BlogCategorie[] = ["Conseil", "Actualité", "Réglementation", "Guide"];
const STATUTS: StatutArticle[] = ["idée", "brouillon", "validé", "publié"];

export default function ArticlesPage() {
  const [articles, setArticles] = useState(MOCK_ARTICLES);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<BlogCategorie | "">("");
  const [statusFilter, setStatusFilter] = useState<StatutArticle | "">("");
  const [typeFilter, setTypeFilter] = useState<TypeContenuFilter>("");
  const [sortKey, setSortKey] = useState<SortKey>("date");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  // --- Stats ---
  const stats = useMemo(() => {
    const total = articles.length;
    const publies = articles.filter((a) => a.statut === "publié").length;
    const brouillons = articles.filter((a) => a.statut === "brouillon").length;
    const idees = articles.filter((a) => a.statut === "idée").length;
    return { total, publies, brouillons, idees };
  }, [articles]);

  // --- Handlers ---
  const handleDuplicate = (article: (typeof articles)[number]) => {
    const copy = {
      ...article,
      id: generateId("art"),
      titre: `[Copie] ${article.titre}`,
      statut: "brouillon" as const,
      date_publication: new Date().toISOString().slice(0, 10),
    };
    setArticles((prev) => [...prev, copy]);
  };

  const handleDelete = (id: string) => {
    if (confirm("Supprimer cet article ?")) {
      setArticles((prev) => prev.filter((a) => a.id !== id));
    }
  };

  // --- Filtered + sorted articles ---
  const filteredArticles = useMemo(() => {
    let result = [...articles];

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (a) =>
          a.titre.toLowerCase().includes(q) ||
          a.meta_description.toLowerCase().includes(q) ||
          a.mots_cles_seo.toLowerCase().includes(q)
      );
    }
    if (categoryFilter) {
      result = result.filter((a) => a.categorie === categoryFilter);
    }
    if (statusFilter) {
      result = result.filter((a) => a.statut === statusFilter);
    }
    if (typeFilter) {
      result = result.filter((a) => a.type_contenu === typeFilter);
    }

    result.sort((a, b) => {
      if (sortKey === "date") {
        return (b.date_publication || "0000").localeCompare(a.date_publication || "0000");
      }
      if (sortKey === "titre") {
        return a.titre.localeCompare(b.titre);
      }
      // statut
      const order: Record<StatutArticle, number> = { idée: 0, brouillon: 1, validé: 2, publié: 3 };
      return order[a.statut] - order[b.statut];
    });

    return result;
  }, [articles, search, categoryFilter, statusFilter, typeFilter, sortKey]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-[#1B4F72]">Articles</h1>
            <span className="inline-flex items-center rounded-full bg-[#1B4F72] px-2.5 py-0.5 text-xs font-medium text-white">
              {stats.total}
            </span>
          </div>
          <p className="mt-1 text-sm text-gray-500">
            Gestion et suivi de tous les articles du blog DAP.
          </p>
        </div>
        <Link
          href="/blog/editor"
          className="inline-flex items-center gap-2 rounded-lg bg-[#27AE60] px-4 py-2 text-sm font-medium text-white shadow hover:bg-[#219a52] transition-colors"
        >
          <Plus className="h-4 w-4" />
          Nouvel article
        </Link>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Total articles" value={stats.total} color="#1B4F72" icon={<FileText className="h-5 w-5" />} />
        <StatCard label="Publiés" value={stats.publies} color="#27AE60" icon={<ExternalLink className="h-5 w-5" />} />
        <StatCard label="Brouillons" value={stats.brouillons} color="#E67E22" icon={<Edit className="h-5 w-5" />} />
        <StatCard label="Idées" value={stats.idees} color="#95A5A6" icon={<Tag className="h-5 w-5" />} />
      </div>

      {/* Filters bar */}
      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-gray-200 bg-white p-3 shadow-sm">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Rechercher un article..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-md border border-gray-200 py-2 pl-9 pr-3 text-sm focus:border-[#2E86C1] focus:outline-none focus:ring-1 focus:ring-[#2E86C1]"
          />
        </div>

        {/* Category */}
        <div className="flex items-center gap-1.5">
          <Filter className="h-4 w-4 text-gray-400" />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as BlogCategorie | "")}
            className="rounded-md border border-gray-200 py-2 pl-2 pr-7 text-sm focus:border-[#2E86C1] focus:outline-none"
          >
            <option value="">Catégorie</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {/* Status */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as StatutArticle | "")}
          className="rounded-md border border-gray-200 py-2 pl-2 pr-7 text-sm focus:border-[#2E86C1] focus:outline-none"
        >
          <option value="">Statut</option>
          {STATUTS.map((s) => (
            <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
          ))}
        </select>

        {/* Type */}
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as TypeContenuFilter)}
          className="rounded-md border border-gray-200 py-2 pl-2 pr-7 text-sm focus:border-[#2E86C1] focus:outline-none"
        >
          <option value="">Type</option>
          <option value="actu">Actu</option>
          <option value="evergreen">Evergreen</option>
        </select>

        {/* Sort */}
        <select
          value={sortKey}
          onChange={(e) => setSortKey(e.target.value as SortKey)}
          className="rounded-md border border-gray-200 py-2 pl-2 pr-7 text-sm focus:border-[#2E86C1] focus:outline-none"
        >
          <option value="date">Tri : Date</option>
          <option value="titre">Tri : Titre</option>
          <option value="statut">Tri : Statut</option>
        </select>

        {/* View mode toggle */}
        <div className="flex items-center rounded-md border border-gray-200">
          <button
            onClick={() => setViewMode("grid")}
            className={cn(
              "p-2 transition-colors",
              viewMode === "grid" ? "bg-[#1B4F72] text-white" : "text-gray-500 hover:text-[#1B4F72]"
            )}
            title="Vue grille"
          >
            <Grid className="h-4 w-4" />
          </button>
          <button
            onClick={() => setViewMode("list")}
            className={cn(
              "p-2 transition-colors",
              viewMode === "list" ? "bg-[#1B4F72] text-white" : "text-gray-500 hover:text-[#1B4F72]"
            )}
            title="Vue liste"
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Articles */}
      {filteredArticles.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-gray-300 py-16 text-gray-400">
          <FileText className="mb-3 h-10 w-10" />
          <p className="text-sm">Aucun article ne correspond aux filtres.</p>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredArticles.map((article) => (
            <ArticleCard key={article.id} article={article} onDuplicate={handleDuplicate} onDelete={handleDelete} />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredArticles.map((article) => (
            <ArticleRow key={article.id} article={article} onDuplicate={handleDuplicate} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  );
}

/* ====== Sub-components ====== */

function StatCard({
  label,
  value,
  color,
  icon,
}: {
  label: string;
  value: number;
  color: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <div
        className="flex h-10 w-10 items-center justify-center rounded-lg"
        style={{ backgroundColor: `${color}15`, color }}
      >
        {icon}
      </div>
      <div>
        <p className="text-2xl font-bold" style={{ color }}>
          {value}
        </p>
        <p className="text-xs text-gray-500">{label}</p>
      </div>
    </div>
  );
}

function ArticleCard({
  article,
  onDuplicate,
  onDelete,
}: {
  article: (typeof MOCK_ARTICLES)[number];
  onDuplicate: (article: (typeof MOCK_ARTICLES)[number]) => void;
  onDelete: (id: string) => void;
}) {
  const keywords = article.mots_cles_seo
    ? article.mots_cles_seo.split(",").map((k) => k.trim())
    : [];

  return (
    <div className="group flex flex-col rounded-lg border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-md">
      <div className="flex-1 p-4 space-y-3">
        {/* Badges row */}
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge color={BLOG_CATEGORIE_COLORS[article.categorie]}>{article.categorie}</Badge>
          <Badge color={TYPE_COLORS[article.type_contenu]}>
            {article.type_contenu === "actu" ? "Actu" : "Evergreen"}
          </Badge>
          <Badge color="#2C3E50">{article.cible}</Badge>
          <Badge color={STATUT_ARTICLE_COLORS[article.statut]}>
            {article.statut.charAt(0).toUpperCase() + article.statut.slice(1)}
          </Badge>
        </div>

        {/* Title */}
        <Link
          href={`/blog/editor?id=${article.id}`}
          className="block text-sm font-semibold text-[#1B4F72] hover:text-[#2E86C1] transition-colors line-clamp-2"
        >
          {article.titre}
        </Link>

        {/* Meta description */}
        {article.meta_description && (
          <p className="text-xs text-gray-500 line-clamp-2">{article.meta_description}</p>
        )}

        {/* Keywords */}
        {keywords.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {keywords.map((kw) => (
              <span
                key={kw}
                className="inline-block rounded bg-gray-100 px-1.5 py-0.5 text-[10px] text-gray-500"
              >
                {kw}
              </span>
            ))}
          </div>
        )}

        {/* Date + Langue */}
        <div className="flex items-center gap-3 text-xs text-gray-400">
          {article.date_publication && (
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {formatDate(article.date_publication)}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Globe className="h-3 w-3" />
            {article.langue}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 border-t border-gray-100 px-4 py-2">
        <Link
          href={`/blog/editor?id=${article.id}`}
          className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-gray-500 hover:bg-[#1B4F72]/10 hover:text-[#1B4F72] transition-colors"
        >
          <Edit className="h-3 w-3" />
          Modifier
        </Link>
        <button
          onClick={() => onDuplicate(article)}
          className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-gray-500 hover:bg-[#2E86C1]/10 hover:text-[#2E86C1] transition-colors"
        >
          <Copy className="h-3 w-3" />
          Dupliquer
        </button>
        <button
          onClick={() => onDelete(article.id)}
          className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-gray-500 hover:bg-red-50 hover:text-red-500 transition-colors"
        >
          <Trash2 className="h-3 w-3" />
          Supprimer
        </button>
      </div>
    </div>
  );
}

function ArticleRow({
  article,
  onDuplicate,
  onDelete,
}: {
  article: (typeof MOCK_ARTICLES)[number];
  onDuplicate: (article: (typeof MOCK_ARTICLES)[number]) => void;
  onDelete: (id: string) => void;
}) {
  const keywords = article.mots_cles_seo
    ? article.mots_cles_seo.split(",").map((k) => k.trim())
    : [];

  return (
    <div className="flex items-start gap-4 rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md">
      {/* Left: icon */}
      <div
        className="mt-0.5 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg"
        style={{
          backgroundColor: `${BLOG_CATEGORIE_COLORS[article.categorie]}15`,
          color: BLOG_CATEGORIE_COLORS[article.categorie],
        }}
      >
        <FileText className="h-4 w-4" />
      </div>

      {/* Center: content */}
      <div className="flex-1 min-w-0 space-y-1.5">
        <div className="flex items-center gap-2 flex-wrap">
          <Link
            href={`/blog/editor?id=${article.id}`}
            className="text-sm font-semibold text-[#1B4F72] hover:text-[#2E86C1] transition-colors truncate"
          >
            {article.titre}
          </Link>
          <Badge color={STATUT_ARTICLE_COLORS[article.statut]} small>
            {article.statut.charAt(0).toUpperCase() + article.statut.slice(1)}
          </Badge>
        </div>

        {article.meta_description && (
          <p className="text-xs text-gray-500 line-clamp-1">{article.meta_description}</p>
        )}

        <div className="flex items-center gap-2 flex-wrap">
          <Badge color={BLOG_CATEGORIE_COLORS[article.categorie]} small>{article.categorie}</Badge>
          <Badge color={TYPE_COLORS[article.type_contenu]} small>
            {article.type_contenu === "actu" ? "Actu" : "Evergreen"}
          </Badge>
          <Badge color="#2C3E50" small>{article.cible}</Badge>
          <span className="flex items-center gap-1 text-[10px] text-gray-400">
            <Globe className="h-3 w-3" />
            {article.langue}
          </span>
          {article.date_publication && (
            <span className="flex items-center gap-1 text-[10px] text-gray-400">
              <Calendar className="h-3 w-3" />
              {formatDate(article.date_publication)}
            </span>
          )}
        </div>

        {keywords.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {keywords.map((kw) => (
              <span
                key={kw}
                className="inline-block rounded bg-gray-100 px-1.5 py-0.5 text-[10px] text-gray-500"
              >
                {kw}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Right: actions */}
      <div className="flex flex-shrink-0 items-center gap-1">
        <Link
          href={`/blog/editor?id=${article.id}`}
          className="rounded p-1.5 text-gray-400 hover:bg-[#1B4F72]/10 hover:text-[#1B4F72] transition-colors"
          title="Modifier"
        >
          <Edit className="h-4 w-4" />
        </Link>
        <button
          onClick={() => onDuplicate(article)}
          className="rounded p-1.5 text-gray-400 hover:bg-[#2E86C1]/10 hover:text-[#2E86C1] transition-colors"
          title="Dupliquer"
        >
          <Copy className="h-4 w-4" />
        </button>
        <button
          onClick={() => onDelete(article.id)}
          className="rounded p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors"
          title="Supprimer"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function Badge({
  color,
  children,
  small,
}: {
  color: string;
  children: React.ReactNode;
  small?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full font-medium",
        small ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-0.5 text-[11px]"
      )}
      style={{
        backgroundColor: `${color}18`,
        color,
      }}
    >
      {children}
    </span>
  );
}
