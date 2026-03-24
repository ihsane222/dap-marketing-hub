"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import {
  Plus,
  Sparkles,
  Trash2,
  Check,
  X,
  ArrowUpDown,
  Search,
} from "lucide-react";
import { toast } from "sonner";
import { MOCK_SUJETS } from "@/lib/content/mock-data";
import type { Sujet, Categorie, StatutSujet } from "@/lib/content/types";
import { CATEGORIE_COLORS } from "@/lib/content/types";
import { generateId, formatDate } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const CATEGORIES: Categorie[] = [
  "Particulier",
  "Professionnel",
  "DAP",
  "Réglementation",
];

const STATUTS: StatutSujet[] = ["disponible", "utilisé", "archivé"];

const STATUT_BADGE: Record<StatutSujet, { bg: string; text: string }> = {
  disponible: { bg: "bg-green-100", text: "text-green-700" },
  utilisé: { bg: "bg-blue-100", text: "text-blue-700" },
  archivé: { bg: "bg-gray-100", text: "text-gray-600" },
};

type SortKey = "categorie" | "statut";
type SortDir = "asc" | "desc";

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function SubjectsPage() {
  const [sujets, setSujets] = useState<Sujet[]>(MOCK_SUJETS);

  // Filters
  const [selectedCategories, setSelectedCategories] = useState<Categorie[]>([]);
  const [selectedStatuts, setSelectedStatuts] = useState<StatutSujet[]>([]);

  // Sort
  const [sortKey, setSortKey] = useState<SortKey | null>(null);
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  // New row
  const [isAdding, setIsAdding] = useState(false);
  const [newCategorie, setNewCategorie] = useState<Categorie>("Particulier");
  const [newTitre, setNewTitre] = useState("");
  const [newDescription, setNewDescription] = useState("");

  // Inline edit
  const [editingCell, setEditingCell] = useState<{
    id: string;
    field: "titre" | "description";
  } | null>(null);
  const [editValue, setEditValue] = useState("");
  const editRef = useRef<HTMLInputElement>(null);

  // Suggestions
  const [suggestions, setSuggestions] = useState<
    (Omit<Sujet, "id" | "statut" | "date_derniere_utilisation"> & { _key: string })[]
  >([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  // Focus edit input
  useEffect(() => {
    if (editingCell && editRef.current) {
      editRef.current.focus();
      editRef.current.select();
    }
  }, [editingCell]);

  // ---------------------------------------------------------------------------
  // Computed
  // ---------------------------------------------------------------------------

  const counts = useMemo(() => {
    const disponibles = sujets.filter((s) => s.statut === "disponible").length;
    const utilises = sujets.filter((s) => s.statut === "utilisé").length;
    const archives = sujets.filter((s) => s.statut === "archivé").length;
    return { disponibles, utilises, archives };
  }, [sujets]);

  const filteredSujets = useMemo(() => {
    let result = [...sujets];

    if (selectedCategories.length > 0) {
      result = result.filter((s) => selectedCategories.includes(s.categorie));
    }
    if (selectedStatuts.length > 0) {
      result = result.filter((s) => selectedStatuts.includes(s.statut));
    }

    if (sortKey) {
      result.sort((a, b) => {
        const va = a[sortKey];
        const vb = b[sortKey];
        const cmp = va.localeCompare(vb, "fr");
        return sortDir === "asc" ? cmp : -cmp;
      });
    }

    return result;
  }, [sujets, selectedCategories, selectedStatuts, sortKey, sortDir]);

  // ---------------------------------------------------------------------------
  // Handlers
  // ---------------------------------------------------------------------------

  function toggleCategory(cat: Categorie) {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  }

  function toggleStatut(st: StatutSujet) {
    setSelectedStatuts((prev) =>
      prev.includes(st) ? prev.filter((s) => s !== st) : [...prev, st]
    );
  }

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  function handleSaveNew() {
    if (!newTitre.trim()) {
      toast.error("Le titre est obligatoire");
      return;
    }
    const sujet: Sujet = {
      id: generateId(),
      categorie: newCategorie,
      titre: newTitre.trim(),
      description: newDescription.trim(),
      statut: "disponible",
      date_derniere_utilisation: "",
    };
    setSujets((prev) => [sujet, ...prev]);
    setIsAdding(false);
    setNewTitre("");
    setNewDescription("");
    setNewCategorie("Particulier");
    toast.success("Sujet ajouté");
  }

  function handleCancelNew() {
    setIsAdding(false);
    setNewTitre("");
    setNewDescription("");
    setNewCategorie("Particulier");
  }

  function startEdit(id: string, field: "titre" | "description", value: string) {
    setEditingCell({ id, field });
    setEditValue(value);
  }

  function commitEdit() {
    if (!editingCell) return;
    setSujets((prev) =>
      prev.map((s) =>
        s.id === editingCell.id ? { ...s, [editingCell.field]: editValue } : s
      )
    );
    setEditingCell(null);
    toast.success("Modification enregistrée");
  }

  function cancelEdit() {
    setEditingCell(null);
  }

  function confirmDelete(id: string) {
    setSujets((prev) => prev.filter((s) => s.id !== id));
    setDeleteTarget(null);
    toast.success("Sujet supprimé");
  }

  async function handleSuggest() {
    setLoadingSuggestions(true);
    try {
      const res = await fetch("/api/content/suggest-subjects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          existingSubjects: sujets.map((s) => s.titre),
          categories: selectedCategories,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Erreur suggestions" }));
        throw new Error(err.error || "Erreur suggestions");
      }
      const data = await res.json();
      const withKeys = (data.suggestions as Omit<Sujet, "id" | "statut" | "date_derniere_utilisation">[]).map((s) => ({
        ...s,
        _key: generateId(),
      }));
      setSuggestions(withKeys);
      toast.success(`${withKeys.length} suggestions générées`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Erreur suggestions";
      toast.error(message);
    } finally {
      setLoadingSuggestions(false);
    }
  }

  function acceptSuggestion(key: string) {
    const suggestion = suggestions.find((s) => s._key === key);
    if (!suggestion) return;
    const sujet: Sujet = {
      id: generateId(),
      categorie: suggestion.categorie,
      titre: suggestion.titre,
      description: suggestion.description,
      statut: "disponible",
      date_derniere_utilisation: "",
    };
    setSujets((prev) => [...prev, sujet]);
    setSuggestions((prev) => prev.filter((s) => s._key !== key));
    toast.success(`"${sujet.titre}" ajouté à la banque`);
  }

  function ignoreSuggestion(key: string) {
    setSuggestions((prev) => prev.filter((s) => s._key !== key));
  }

  // ---------------------------------------------------------------------------
  // Render helpers
  // ---------------------------------------------------------------------------

  function CategorieBadge({ categorie }: { categorie: Categorie }) {
    const color = CATEGORIE_COLORS[categorie];
    return (
      <span
        className="badge whitespace-nowrap"
        style={{ backgroundColor: `${color}20`, color }}
      >
        {categorie}
      </span>
    );
  }

  function StatutBadge({ statut }: { statut: StatutSujet }) {
    const style = STATUT_BADGE[statut];
    return (
      <span className={`badge ${style.bg} ${style.text} capitalize`}>
        {statut}
      </span>
    );
  }

  // ---------------------------------------------------------------------------
  // JSX
  // ---------------------------------------------------------------------------

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-dap-text">
            Banque de sujets
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Gérez vos idées de contenu LinkedIn
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            className="btn-secondary"
            onClick={handleSuggest}
            disabled={loadingSuggestions}
          >
            {loadingSuggestions ? (
              <svg
                className="h-4 w-4 animate-spin"
                viewBox="0 0 24 24"
                fill="none"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
            ) : (
              <Sparkles size={16} />
            )}
            Suggérer des sujets
          </button>
          <button
            className="btn-primary"
            onClick={() => setIsAdding(true)}
            disabled={isAdding}
          >
            <Plus size={16} />
            Nouveau sujet
          </button>
        </div>
      </div>

      {/* Counters */}
      <div className="flex flex-wrap gap-3">
        <span className="badge bg-green-100 text-green-700">
          {counts.disponibles} disponibles
        </span>
        <span className="badge bg-blue-100 text-blue-700">
          {counts.utilises} utilisés
        </span>
        <span className="badge bg-gray-100 text-gray-600">
          {counts.archives} archivés
        </span>
      </div>

      {/* Filters */}
      <div className="card p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-gray-500 uppercase tracking-wide mr-1">
            Catégorie
          </span>
          <button
            className={`badge cursor-pointer transition-colors ${
              selectedCategories.length === 0
                ? "bg-dap-primary text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
            onClick={() => setSelectedCategories([])}
          >
            Tous
          </button>
          {CATEGORIES.map((cat) => {
            const active = selectedCategories.includes(cat);
            const color = CATEGORIE_COLORS[cat];
            return (
              <button
                key={cat}
                className="badge cursor-pointer transition-colors"
                style={
                  active
                    ? { backgroundColor: `${color}20`, color }
                    : { backgroundColor: "#f3f4f6", color: "#6b7280" }
                }
                onClick={() => toggleCategory(cat)}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-gray-500 uppercase tracking-wide mr-1">
            Statut
          </span>
          <button
            className={`badge cursor-pointer transition-colors ${
              selectedStatuts.length === 0
                ? "bg-dap-primary text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
            onClick={() => setSelectedStatuts([])}
          >
            Tous
          </button>
          {STATUTS.map((st) => {
            const active = selectedStatuts.includes(st);
            const style = STATUT_BADGE[st];
            return (
              <button
                key={st}
                className={`badge cursor-pointer capitalize transition-colors ${
                  active
                    ? `${style.bg} ${style.text}`
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
                onClick={() => toggleStatut(st)}
              >
                {st}
              </button>
            );
          })}
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                <th className="px-4 py-3">
                  <button
                    className="inline-flex items-center gap-1 hover:text-dap-text"
                    onClick={() => handleSort("categorie")}
                  >
                    Catégorie
                    <ArrowUpDown size={12} />
                  </button>
                </th>
                <th className="px-4 py-3">Sujet</th>
                <th className="px-4 py-3 hidden md:table-cell">Description</th>
                <th className="px-4 py-3">
                  <button
                    className="inline-flex items-center gap-1 hover:text-dap-text"
                    onClick={() => handleSort("statut")}
                  >
                    Statut
                    <ArrowUpDown size={12} />
                  </button>
                </th>
                <th className="px-4 py-3 hidden lg:table-cell">
                  Dernière utilisation
                </th>
                <th className="px-4 py-3 w-10" />
              </tr>
            </thead>
            <tbody>
              {/* New row */}
              {isAdding && (
                <tr className="border-b border-gray-200 bg-blue-50/50">
                  <td className="px-4 py-2">
                    <select
                      className="input py-1.5 text-xs"
                      value={newCategorie}
                      onChange={(e) =>
                        setNewCategorie(e.target.value as Categorie)
                      }
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-2">
                    <input
                      className="input py-1.5 text-xs"
                      placeholder="Titre du sujet"
                      value={newTitre}
                      onChange={(e) => setNewTitre(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleSaveNew()}
                      autoFocus
                    />
                  </td>
                  <td className="px-4 py-2 hidden md:table-cell">
                    <input
                      className="input py-1.5 text-xs"
                      placeholder="Description"
                      value={newDescription}
                      onChange={(e) => setNewDescription(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleSaveNew()}
                    />
                  </td>
                  <td className="px-4 py-2">
                    <span className="badge bg-green-100 text-green-700">
                      disponible
                    </span>
                  </td>
                  <td className="px-4 py-2 hidden lg:table-cell text-gray-400 text-xs">
                    —
                  </td>
                  <td className="px-4 py-2">
                    <div className="flex items-center gap-1">
                      <button
                        className="rounded p-1 text-green-600 hover:bg-green-100"
                        onClick={handleSaveNew}
                        title="Sauvegarder"
                      >
                        <Check size={16} />
                      </button>
                      <button
                        className="rounded p-1 text-gray-400 hover:bg-gray-100"
                        onClick={handleCancelNew}
                        title="Annuler"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              )}

              {/* Data rows */}
              {filteredSujets.map((sujet, idx) => (
                <tr
                  key={sujet.id}
                  className={`border-b border-gray-100 transition-colors hover:bg-gray-100/60 ${
                    idx % 2 === 0 ? "bg-white" : "bg-gray-50"
                  }`}
                >
                  <td className="px-4 py-3">
                    <CategorieBadge categorie={sujet.categorie} />
                  </td>

                  {/* Titre — inline editable */}
                  <td
                    className="px-4 py-3 font-medium text-dap-text cursor-text"
                    onDoubleClick={() =>
                      startEdit(sujet.id, "titre", sujet.titre)
                    }
                  >
                    {editingCell?.id === sujet.id &&
                    editingCell.field === "titre" ? (
                      <input
                        ref={editRef}
                        className="input py-1 text-xs font-medium"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onBlur={commitEdit}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") commitEdit();
                          if (e.key === "Escape") cancelEdit();
                        }}
                      />
                    ) : (
                      sujet.titre
                    )}
                  </td>

                  {/* Description — inline editable */}
                  <td
                    className="px-4 py-3 text-gray-600 hidden md:table-cell cursor-text"
                    onDoubleClick={() =>
                      startEdit(sujet.id, "description", sujet.description)
                    }
                  >
                    {editingCell?.id === sujet.id &&
                    editingCell.field === "description" ? (
                      <input
                        ref={editRef}
                        className="input py-1 text-xs"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onBlur={commitEdit}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") commitEdit();
                          if (e.key === "Escape") cancelEdit();
                        }}
                      />
                    ) : (
                      sujet.description
                    )}
                  </td>

                  <td className="px-4 py-3">
                    <StatutBadge statut={sujet.statut} />
                  </td>

                  <td className="px-4 py-3 text-xs text-gray-500 hidden lg:table-cell">
                    {sujet.date_derniere_utilisation
                      ? formatDate(sujet.date_derniere_utilisation)
                      : "—"}
                  </td>

                  <td className="px-4 py-3">
                    <button
                      className="rounded p-1 text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors"
                      onClick={() => setDeleteTarget(sujet.id)}
                      title="Supprimer"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}

              {/* Suggestion rows */}
              {suggestions.map((suggestion) => (
                <tr
                  key={suggestion._key}
                  className="border-b border-yellow-200 bg-yellow-50/60"
                >
                  <td className="px-4 py-3">
                    <CategorieBadge categorie={suggestion.categorie as Categorie} />
                  </td>
                  <td className="px-4 py-3 font-medium text-dap-text">
                    {suggestion.titre}
                  </td>
                  <td className="px-4 py-3 text-gray-600 hidden md:table-cell">
                    {suggestion.description}
                  </td>
                  <td className="px-4 py-3" colSpan={2}>
                    <span className="badge bg-yellow-100 text-yellow-700">
                      suggestion
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button
                        className="rounded px-2 py-1 text-xs font-medium text-green-700 bg-green-100 hover:bg-green-200 transition-colors"
                        onClick={() => acceptSuggestion(suggestion._key)}
                      >
                        Ajouter
                      </button>
                      <button
                        className="rounded px-2 py-1 text-xs font-medium text-gray-500 bg-gray-100 hover:bg-gray-200 transition-colors"
                        onClick={() => ignoreSuggestion(suggestion._key)}
                      >
                        Ignorer
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {/* Loading suggestions */}
              {loadingSuggestions && (
                <tr className="border-b border-gray-100">
                  <td colSpan={6} className="px-4 py-8 text-center">
                    <div className="flex items-center justify-center gap-3 text-gray-400">
                      <svg
                        className="h-5 w-5 animate-spin"
                        viewBox="0 0 24 24"
                        fill="none"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                        />
                      </svg>
                      <span className="text-sm">
                        Génération de suggestions en cours...
                      </span>
                    </div>
                  </td>
                </tr>
              )}

              {/* Empty state */}
              {filteredSujets.length === 0 && !isAdding && !loadingSuggestions && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-12 text-center text-gray-400"
                  >
                    Aucun sujet ne correspond aux filtres sélectionnés.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete confirmation modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="card mx-4 w-full max-w-sm p-6 space-y-4">
            <h3 className="text-lg font-semibold text-dap-text">
              Confirmer la suppression
            </h3>
            <p className="text-sm text-gray-600">
              Ce sujet sera supprimé définitivement. Cette action est
              irréversible.
            </p>
            <div className="flex justify-end gap-3">
              <button
                className="btn-secondary"
                onClick={() => setDeleteTarget(null)}
              >
                Annuler
              </button>
              <button
                className="btn-primary bg-red-600 hover:bg-red-700"
                onClick={() => confirmDelete(deleteTarget)}
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
