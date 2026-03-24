"use client";

import { useState, useMemo, useCallback, useRef, ChangeEvent } from "react";
import {
  UserPlus,
  Upload,
  RefreshCw,
  Search,
  ChevronDown,
  ArrowUpDown,
  Trash2,
  Check,
  X,
  Download,
  FileUp,
} from "lucide-react";
import { toast } from "sonner";
import * as Papa from "papaparse";
import * as XLSX from "xlsx";
import { cn, generateId, formatDate } from "@/lib/utils";
import type { Contact, ContactStatut, Bureau, Langue } from "@/lib/newsletter/types";
import { CONTACT_STATUT_COLORS, SEGMENT_COLORS } from "@/lib/newsletter/types";

// ---------------------------------------------------------------------------
// Inline mock data (15 contacts) — replaced by MOCK_CONTACTS when available
// ---------------------------------------------------------------------------

const BUREAUX: Bureau[] = [
  "Saint-Gilles",
  "Uccle",
  "Rhode-Saint-Genèse",
  "Eupen",
  "Liège",
  "Leuze",
];

const INLINE_CONTACTS: Contact[] = [
  { id: "c1", prenom: "Sophie", nom: "Dupont", email: "sophie.dupont@gmail.com", type: "B2C", entreprise: "", secteur_activite: "", langue: "FR", bureau_dap: "Saint-Gilles", date_ajout: "2025-11-02", statut: "actif", tags: "habitation,auto", source: "import" },
  { id: "c2", prenom: "Marc", nom: "Vandenberghe", email: "marc.v@enterprise.be", type: "B2B", entreprise: "Vandenberghe & Co", secteur_activite: "Construction", langue: "NL", bureau_dap: "Uccle", date_ajout: "2025-10-15", statut: "actif", tags: "RC Pro,flotte", source: "portima" },
  { id: "c3", prenom: "Julie", nom: "Lambert", email: "julie.lambert@hotmail.com", type: "B2C", entreprise: "", secteur_activite: "", langue: "FR", bureau_dap: "Rhode-Saint-Genèse", date_ajout: "2025-09-20", statut: "actif", tags: "vie,épargne", source: "formulaire" },
  { id: "c4", prenom: "Thomas", nom: "Janssen", email: "t.janssen@bouwbedrijf.be", type: "B2B", entreprise: "Janssen Bouw", secteur_activite: "Construction", langue: "NL", bureau_dap: "Eupen", date_ajout: "2025-08-10", statut: "actif", tags: "TRC,incendie", source: "import" },
  { id: "c5", prenom: "Marie", nom: "Petit", email: "marie.petit@outlook.be", type: "B2C", entreprise: "", secteur_activite: "", langue: "FR", bureau_dap: "Liège", date_ajout: "2025-07-05", statut: "désabonné", tags: "auto", source: "import" },
  { id: "c6", prenom: "Pieter", nom: "De Smedt", email: "pieter@desmedt-consult.be", type: "B2B", entreprise: "De Smedt Consulting", secteur_activite: "IT", langue: "NL", bureau_dap: "Uccle", date_ajout: "2025-06-18", statut: "actif", tags: "cyber,RC Pro", source: "portima" },
  { id: "c7", prenom: "Isabelle", nom: "Martin", email: "i.martin@gmail.com", type: "B2C", entreprise: "", secteur_activite: "", langue: "FR", bureau_dap: "Saint-Gilles", date_ajout: "2025-05-22", statut: "actif", tags: "habitation", source: "formulaire" },
  { id: "c8", prenom: "Koen", nom: "Willems", email: "koen@willems-transport.be", type: "B2B", entreprise: "Willems Transport", secteur_activite: "Transport", langue: "NL", bureau_dap: "Leuze", date_ajout: "2025-04-30", statut: "actif", tags: "flotte,CMR", source: "import" },
  { id: "c9", prenom: "Claire", nom: "Renard", email: "claire.renard@yahoo.fr", type: "B2C", entreprise: "", secteur_activite: "", langue: "FR", bureau_dap: "Liège", date_ajout: "2025-03-14", statut: "bounced", tags: "vie", source: "import" },
  { id: "c10", prenom: "Luc", nom: "Maes", email: "luc.maes@pharma.be", type: "B2B", entreprise: "Pharma Plus", secteur_activite: "Santé", langue: "FR", bureau_dap: "Rhode-Saint-Genèse", date_ajout: "2025-02-08", statut: "actif", tags: "RC Pro,accidents travail", source: "portima" },
  { id: "c11", prenom: "Anne", nom: "Claessens", email: "anne.claessens@live.be", type: "B2C", entreprise: "", secteur_activite: "", langue: "FR", bureau_dap: "Uccle", date_ajout: "2025-01-19", statut: "actif", tags: "auto,habitation", source: "formulaire" },
  { id: "c12", prenom: "Dirk", nom: "Peeters", email: "dirk@peeters-immo.be", type: "B2B", entreprise: "Peeters Immo", secteur_activite: "Immobilier", langue: "NL", bureau_dap: "Eupen", date_ajout: "2024-12-03", statut: "actif", tags: "incendie,RC Pro", source: "import" },
  { id: "c13", prenom: "Nathalie", nom: "Fontaine", email: "nathalie.fontaine@gmail.com", type: "B2C", entreprise: "", secteur_activite: "", langue: "FR", bureau_dap: "Saint-Gilles", date_ajout: "2024-11-27", statut: "désabonné", tags: "épargne", source: "import" },
  { id: "c14", prenom: "Rik", nom: "Hermans", email: "rik@hermans-elec.be", type: "B2B", entreprise: "Hermans Electricité", secteur_activite: "Électricité", langue: "NL", bureau_dap: "Leuze", date_ajout: "2024-10-15", statut: "bounced", tags: "TRC", source: "portima" },
  { id: "c15", prenom: "Émilie", nom: "Leroy", email: "emilie.leroy@outlook.be", type: "B2C", entreprise: "", secteur_activite: "", langue: "EN", bureau_dap: "Uccle", date_ajout: "2024-09-08", statut: "actif", tags: "auto,vie,habitation", source: "formulaire" },
];

// Use inline mock data — will be replaced by MOCK_CONTACTS from lib/mock-data.ts when available
const initialContacts: Contact[] = INLINE_CONTACTS;

// ---------------------------------------------------------------------------
// Types for import flow
// ---------------------------------------------------------------------------

type ImportStep = 1 | 2 | 3 | 4;

interface ColumnMapping {
  email: string;
  prenom: string;
  nom: string;
  type: string;
  entreprise: string;
  langue: string;
  bureau: string;
  tags: string;
}

const TARGET_FIELDS: { key: keyof ColumnMapping; label: string }[] = [
  { key: "email", label: "Email" },
  { key: "prenom", label: "Prénom" },
  { key: "nom", label: "Nom" },
  { key: "type", label: "Type (B2B/B2C)" },
  { key: "entreprise", label: "Entreprise" },
  { key: "langue", label: "Langue" },
  { key: "bureau", label: "Bureau" },
  { key: "tags", label: "Tags" },
];

// Auto-detection helpers
const COLUMN_ALIASES: Record<keyof ColumnMapping, string[]> = {
  email: ["email", "e-mail", "mail", "courriel", "adresse email", "email address"],
  prenom: ["prenom", "prénom", "firstname", "first_name", "first name", "voornaam"],
  nom: ["nom", "name", "lastname", "last_name", "last name", "achternaam", "famille"],
  type: ["type", "segment", "catégorie", "categorie"],
  entreprise: ["entreprise", "company", "société", "societe", "bedrijf", "organisation"],
  langue: ["langue", "language", "taal", "lang"],
  bureau: ["bureau", "office", "agence"],
  tags: ["tags", "étiquettes", "labels"],
};

function autoDetectMapping(columns: string[]): ColumnMapping {
  const mapping: ColumnMapping = { email: "", prenom: "", nom: "", type: "", entreprise: "", langue: "", bureau: "", tags: "" };
  for (const field of TARGET_FIELDS) {
    const aliases = COLUMN_ALIASES[field.key];
    const found = columns.find((col) =>
      aliases.some((alias) => col.toLowerCase().trim() === alias)
    );
    if (found) mapping[field.key] = found;
  }
  return mapping;
}

// ---------------------------------------------------------------------------
// Sort helpers
// ---------------------------------------------------------------------------

type SortKey = "nom" | "email" | "type" | "date_ajout";
type SortDir = "asc" | "desc";

function sortContacts(arr: Contact[], key: SortKey, dir: SortDir): Contact[] {
  const sorted = [...arr].sort((a, b) => {
    let va: string, vb: string;
    switch (key) {
      case "nom":
        va = `${a.nom} ${a.prenom}`.toLowerCase();
        vb = `${b.nom} ${b.prenom}`.toLowerCase();
        break;
      case "email":
        va = a.email.toLowerCase();
        vb = b.email.toLowerCase();
        break;
      case "type":
        va = a.type;
        vb = b.type;
        break;
      case "date_ajout":
        va = a.date_ajout;
        vb = b.date_ajout;
        break;
    }
    return va < vb ? -1 : va > vb ? 1 : 0;
  });
  return dir === "desc" ? sorted.reverse() : sorted;
}

// ===== COMPONENT ===========================================================

export default function ContactsPage() {
  // ---- State ----
  const [contacts, setContacts] = useState<Contact[]>(initialContacts);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<"Tous" | "B2B" | "B2C">("Tous");
  const [filterLangue, setFilterLangue] = useState<"Toutes" | Langue>("Toutes");
  const [filterBureau, setFilterBureau] = useState<string>("Tous");
  const [filterStatut, setFilterStatut] = useState<"actif" | "désabonné" | "bounced">("actif");
  const [sortKey, setSortKey] = useState<SortKey>("date_ajout");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [selected, setSelected] = useState<Set<string>>(new Set());

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);

  // Bulk actions
  const [showSegmentDropdown, setShowSegmentDropdown] = useState(false);
  const [bulkTagInput, setBulkTagInput] = useState("");
  const [showBulkTagInput, setShowBulkTagInput] = useState(false);

  // ---- Filtering ----
  const filtered = useMemo(() => {
    let result = contacts;
    if (filterType !== "Tous") result = result.filter((c) => c.type === filterType);
    if (filterLangue !== "Toutes") result = result.filter((c) => c.langue === filterLangue);
    if (filterBureau !== "Tous") result = result.filter((c) => c.bureau_dap === filterBureau);
    result = result.filter((c) => c.statut === filterStatut);
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (c) =>
          c.prenom.toLowerCase().includes(q) ||
          c.nom.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.entreprise.toLowerCase().includes(q)
      );
    }
    return sortContacts(result, sortKey, sortDir);
  }, [contacts, filterType, filterLangue, filterBureau, filterStatut, search, sortKey, sortDir]);

  // ---- Counter stats (all contacts, not filtered) ----
  const stats = useMemo(() => {
    const actifs = contacts.filter((c) => c.statut === "actif").length;
    const b2c = contacts.filter((c) => c.type === "B2C" && c.statut === "actif").length;
    const b2b = contacts.filter((c) => c.type === "B2B" && c.statut === "actif").length;
    const desabonnes = contacts.filter((c) => c.statut === "désabonné").length;
    const bounced = contacts.filter((c) => c.statut === "bounced").length;
    return { actifs, b2c, b2b, desabonnes, bounced };
  }, [contacts]);

  // ---- Sort handler ----
  const handleSort = useCallback(
    (key: SortKey) => {
      if (sortKey === key) {
        setSortDir((d) => (d === "asc" ? "desc" : "asc"));
      } else {
        setSortKey(key);
        setSortDir("asc");
      }
    },
    [sortKey]
  );

  // ---- Selection helpers ----
  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (selected.size === filtered.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(filtered.map((c) => c.id)));
    }
  };

  // ---- Bulk actions ----
  const bulkChangeSegment = (seg: "B2B" | "B2C") => {
    setContacts((prev) =>
      prev.map((c) => (selected.has(c.id) ? { ...c, type: seg } : c))
    );
    toast.success(`${selected.size} contact(s) passé(s) en ${seg}`);
    setSelected(new Set());
    setShowSegmentDropdown(false);
  };

  const bulkAddTag = () => {
    const tag = bulkTagInput.trim();
    if (!tag) return;
    setContacts((prev) =>
      prev.map((c) => {
        if (!selected.has(c.id)) return c;
        const existing = c.tags ? c.tags.split(",").map((t) => t.trim()) : [];
        if (existing.includes(tag)) return c;
        return { ...c, tags: [...existing, tag].join(",") };
      })
    );
    toast.success(`Tag "${tag}" ajouté à ${selected.size} contact(s)`);
    setBulkTagInput("");
    setShowBulkTagInput(false);
    setSelected(new Set());
  };

  const bulkExportCSV = () => {
    const sel = contacts.filter((c) => selected.has(c.id));
    const header = "Prénom,Nom,Email,Type,Entreprise,Langue,Bureau,Tags,Statut,Date ajout\n";
    const rows = sel
      .map(
        (c) =>
          `"${c.prenom}","${c.nom}","${c.email}","${c.type}","${c.entreprise}","${c.langue}","${c.bureau_dap}","${c.tags}","${c.statut}","${c.date_ajout}"`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `contacts-export-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`${sel.length} contact(s) exporté(s)`);
  };

  const bulkDelete = () => {
    if (!confirm(`Supprimer ${selected.size} contact(s) ? Cette action est irréversible.`)) return;
    setContacts((prev) => prev.filter((c) => !selected.has(c.id)));
    toast.success(`${selected.size} contact(s) supprimé(s)`);
    setSelected(new Set());
  };

  // ---- Toggle button component ----
  const Toggle = ({
    options,
    value,
    onChange,
  }: {
    options: string[];
    value: string;
    onChange: (v: string) => void;
  }) => (
    <div className="inline-flex rounded-lg border border-gray-200 bg-white p-0.5">
      {options.map((opt) => (
        <button
          key={opt}
          onClick={() => onChange(opt)}
          className={cn(
            "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
            value === opt
              ? "bg-dap-primary text-white shadow-sm"
              : "text-gray-500 hover:text-gray-700"
          )}
        >
          {opt}
        </button>
      ))}
    </div>
  );

  // ---- Sortable header ----
  const SortHeader = ({ label, field }: { label: string; field: SortKey }) => (
    <th
      onClick={() => handleSort(field)}
      className="cursor-pointer select-none px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 hover:text-dap-primary"
    >
      <span className="inline-flex items-center gap-1">
        {label}
        <ArrowUpDown size={12} className={cn(sortKey === field ? "text-dap-primary" : "text-gray-300")} />
      </span>
    </th>
  );

  // ---- Badge ----
  const Badge = ({
    label,
    color,
    small,
  }: {
    label: string;
    color: string;
    small?: boolean;
  }) => (
    <span
      className={cn(
        "inline-flex items-center rounded-full font-medium",
        small ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-0.5 text-xs"
      )}
      style={{ backgroundColor: `${color}18`, color }}
    >
      {label}
    </span>
  );

  // =======================================================================
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-dap-text">Contacts</h1>
        <p className="mt-1 text-sm text-gray-500">
          Gérez votre base de contacts newsletter
        </p>
      </div>

      {/* Counter badges */}
      <div className="flex flex-wrap items-center gap-2 text-sm text-gray-600">
        <span className="rounded-full bg-green-50 px-3 py-1 font-medium text-green-700">
          {stats.actifs.toLocaleString("fr-BE")} actifs
        </span>
        <span className="text-gray-300">·</span>
        <span className="rounded-full bg-blue-50 px-3 py-1 font-medium" style={{ color: SEGMENT_COLORS.B2C }}>
          {stats.b2c.toLocaleString("fr-BE")} B2C
        </span>
        <span className="text-gray-300">·</span>
        <span className="rounded-full bg-orange-50 px-3 py-1 font-medium" style={{ color: SEGMENT_COLORS.B2B }}>
          {stats.b2b.toLocaleString("fr-BE")} B2B
        </span>
        <span className="text-gray-300">·</span>
        <span className="rounded-full bg-red-50 px-3 py-1 font-medium text-red-600">
          {stats.desabonnes} désabonnés
        </span>
        <span className="text-gray-300">·</span>
        <span className="rounded-full bg-gray-100 px-3 py-1 font-medium text-gray-500">
          {stats.bounced} bounced
        </span>
      </div>

      {/* Action buttons */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-dap-primary px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-dap-primary/90"
        >
          <UserPlus size={16} />
          Ajouter un contact
        </button>
        <button
          onClick={() => setShowImportModal(true)}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50"
        >
          <Upload size={16} />
          Importer des contacts
        </button>
        <button
          onClick={() => toast.info("Synchronisation lancée...")}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50"
        >
          <RefreshCw size={16} />
          Synchroniser avec Brevo
        </button>
      </div>

      {/* Filter bar */}
      <div className="space-y-3 rounded-xl bg-gray-50 p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="space-y-1">
            <label className="text-[11px] font-medium uppercase tracking-wider text-gray-400">
              Type
            </label>
            <Toggle
              options={["Tous", "B2B", "B2C"]}
              value={filterType}
              onChange={(v) => setFilterType(v as "Tous" | "B2B" | "B2C")}
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-medium uppercase tracking-wider text-gray-400">
              Langue
            </label>
            <Toggle
              options={["Toutes", "FR", "NL", "EN"]}
              value={filterLangue}
              onChange={(v) => setFilterLangue(v as "Toutes" | Langue)}
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-medium uppercase tracking-wider text-gray-400">
              Bureau
            </label>
            <div className="relative">
              <select
                value={filterBureau}
                onChange={(e) => setFilterBureau(e.target.value)}
                className="appearance-none rounded-lg border border-gray-200 bg-white py-1.5 pl-3 pr-8 text-xs font-medium text-gray-700 focus:border-dap-primary focus:outline-none focus:ring-1 focus:ring-dap-primary"
              >
                <option value="Tous">Tous</option>
                {BUREAUX.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
              <ChevronDown
                size={14}
                className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-gray-400"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-medium uppercase tracking-wider text-gray-400">
              Statut
            </label>
            <Toggle
              options={["actif", "désabonné", "bounced"]}
              value={filterStatut}
              onChange={(v) => {
                setFilterStatut(v as ContactStatut);
                setSelected(new Set());
              }}
            />
          </div>

          <div className="ml-auto space-y-1">
            <label className="text-[11px] font-medium uppercase tracking-wider text-gray-400">
              Recherche
            </label>
            <div className="relative">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher par nom, email..."
                className="w-64 rounded-lg border border-gray-200 bg-white py-1.5 pl-9 pr-3 text-xs text-gray-700 placeholder:text-gray-400 focus:border-dap-primary focus:outline-none focus:ring-1 focus:ring-dap-primary"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
        <table className="w-full text-sm">
          <thead className="border-b border-gray-100 bg-gray-50/60">
            <tr>
              <th className="w-10 px-4 py-3">
                <input
                  type="checkbox"
                  checked={filtered.length > 0 && selected.size === filtered.length}
                  onChange={toggleAll}
                  className="h-4 w-4 rounded border-gray-300 text-dap-primary focus:ring-dap-primary"
                />
              </th>
              <SortHeader label="Nom" field="nom" />
              <SortHeader label="Email" field="email" />
              <SortHeader label="Type" field="type" />
              <th className="hidden px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 md:table-cell">
                Entreprise
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                Langue
              </th>
              <th className="hidden px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 md:table-cell">
                Bureau
              </th>
              <th className="hidden px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 lg:table-cell">
                Tags
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                Statut
              </th>
              <SortHeader label="Date ajout" field="date_ajout" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={10} className="py-12 text-center text-sm text-gray-400">
                  Aucun contact trouvé avec ces filtres
                </td>
              </tr>
            ) : (
              filtered.map((c, i) => {
                const tags = c.tags ? c.tags.split(",").map((t) => t.trim()).filter(Boolean) : [];
                return (
                  <tr
                    key={c.id}
                    className={cn(
                      "transition-colors hover:bg-blue-50/40",
                      i % 2 === 1 && "bg-gray-50/40",
                      selected.has(c.id) && "bg-dap-primary/5"
                    )}
                  >
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selected.has(c.id)}
                        onChange={() => toggleSelect(c.id)}
                        className="h-4 w-4 rounded border-gray-300 text-dap-primary focus:ring-dap-primary"
                      />
                    </td>
                    <td className="px-4 py-3 font-medium text-dap-text">
                      {c.prenom} {c.nom}
                    </td>
                    <td className="px-4 py-3 text-gray-600">{c.email}</td>
                    <td className="px-4 py-3">
                      <Badge
                        label={c.type}
                        color={c.type === "B2B" ? SEGMENT_COLORS.B2B : SEGMENT_COLORS.B2C}
                      />
                    </td>
                    <td className="hidden px-4 py-3 text-gray-500 md:table-cell">
                      {c.entreprise || "—"}
                    </td>
                    <td className="px-4 py-3 text-gray-500">{c.langue}</td>
                    <td className="hidden px-4 py-3 text-gray-500 md:table-cell">
                      {c.bureau_dap}
                    </td>
                    <td className="hidden px-4 py-3 lg:table-cell">
                      <div className="flex flex-wrap gap-1">
                        {tags.map((tag) => (
                          <Badge key={tag} label={tag} color="#6B7280" small />
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        label={c.statut}
                        color={CONTACT_STATUT_COLORS[c.statut]}
                      />
                    </td>
                    <td className="px-4 py-3 text-gray-500">
                      {formatDate(c.date_ajout)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Bulk actions bar */}
      {selected.size > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-gray-200 bg-white px-6 py-3 shadow-lg transition-all duration-200 animate-in slide-in-from-bottom-2">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3">
            <span className="text-sm font-medium text-dap-text">
              {selected.size} contact(s) sélectionné(s)
            </span>

            <div className="relative">
              <button
                onClick={() => {
                  setShowSegmentDropdown((p) => !p);
                  setShowBulkTagInput(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
              >
                Changer segment
                <ChevronDown size={12} />
              </button>
              {showSegmentDropdown && (
                <div className="absolute bottom-full left-0 mb-1 rounded-lg border border-gray-200 bg-white py-1 shadow-lg">
                  <button
                    onClick={() => bulkChangeSegment("B2B")}
                    className="block w-full px-4 py-1.5 text-left text-xs hover:bg-gray-50"
                  >
                    B2B
                  </button>
                  <button
                    onClick={() => bulkChangeSegment("B2C")}
                    className="block w-full px-4 py-1.5 text-left text-xs hover:bg-gray-50"
                  >
                    B2C
                  </button>
                </div>
              )}
            </div>

            <div className="relative">
              <button
                onClick={() => {
                  setShowBulkTagInput((p) => !p);
                  setShowSegmentDropdown(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
              >
                Ajouter tag
              </button>
              {showBulkTagInput && (
                <div className="absolute bottom-full left-0 mb-1 flex items-center gap-1 rounded-lg border border-gray-200 bg-white p-1.5 shadow-lg">
                  <input
                    type="text"
                    value={bulkTagInput}
                    onChange={(e) => setBulkTagInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && bulkAddTag()}
                    placeholder="Nom du tag"
                    className="w-32 rounded border border-gray-200 px-2 py-1 text-xs focus:border-dap-primary focus:outline-none"
                    autoFocus
                  />
                  <button
                    onClick={bulkAddTag}
                    className="rounded bg-dap-primary p-1 text-white hover:bg-dap-primary/90"
                  >
                    <Check size={12} />
                  </button>
                </div>
              )}
            </div>

            <button
              onClick={bulkExportCSV}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
            >
              <Download size={12} />
              Exporter CSV
            </button>

            <button
              onClick={bulkDelete}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-100"
            >
              <Trash2 size={12} />
              Supprimer
            </button>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* ADD CONTACT MODAL */}
      {/* ================================================================= */}
      {showAddModal && (
        <AddContactModal
          onClose={() => setShowAddModal(false)}
          onAdd={(c) => {
            setContacts((prev) => [c, ...prev]);
            toast.success(`${c.prenom} ${c.nom} ajouté aux contacts`);
            setShowAddModal(false);
          }}
        />
      )}

      {/* ================================================================= */}
      {/* IMPORT MODAL */}
      {/* ================================================================= */}
      {showImportModal && (
        <ImportModal
          existingContacts={contacts}
          onClose={() => setShowImportModal(false)}
          onImport={(newContacts) => {
            setContacts((prev) => [...newContacts, ...prev]);
            toast.success(`${newContacts.length} contact(s) importé(s) avec succès`);
            setShowImportModal(false);
          }}
        />
      )}
    </div>
  );
}

// ===========================================================================
// ADD CONTACT MODAL
// ===========================================================================

function AddContactModal({
  onClose,
  onAdd,
}: {
  onClose: () => void;
  onAdd: (c: Contact) => void;
}) {
  const [form, setForm] = useState({
    prenom: "",
    nom: "",
    email: "",
    type: "B2C" as "B2B" | "B2C",
    entreprise: "",
    langue: "FR" as Langue,
    bureau: "Saint-Gilles" as string,
    tags: "",
  });

  const set = (key: string, val: string) => setForm((f) => ({ ...f, [key]: val }));

  const handleSubmit = () => {
    if (!form.email || !form.prenom || !form.nom) {
      toast.error("Veuillez remplir au minimum le prénom, nom et email");
      return;
    }
    const contact: Contact = {
      id: generateId(),
      prenom: form.prenom,
      nom: form.nom,
      email: form.email,
      type: form.type,
      entreprise: form.entreprise,
      secteur_activite: "",
      langue: form.langue,
      bureau_dap: form.bureau,
      date_ajout: new Date().toISOString().slice(0, 10),
      statut: "actif",
      tags: form.tags,
      source: "formulaire",
    };
    onAdd(contact);
  };

  return (
    <ModalShell title="Ajouter un contact" onClose={onClose} size="md">
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Prénom" value={form.prenom} onChange={(v) => set("prenom", v)} required />
          <Field label="Nom" value={form.nom} onChange={(v) => set("nom", v)} required />
        </div>
        <Field label="Email" value={form.email} onChange={(v) => set("email", v)} type="email" required />

        <div className="space-y-1">
          <label className="text-xs font-medium text-gray-600">Type</label>
          <div className="inline-flex rounded-lg border border-gray-200 bg-white p-0.5">
            {(["B2C", "B2B"] as const).map((t) => (
              <button
                key={t}
                onClick={() => set("type", t)}
                className={cn(
                  "rounded-md px-4 py-1.5 text-xs font-medium transition-colors",
                  form.type === t
                    ? "bg-dap-primary text-white shadow-sm"
                    : "text-gray-500 hover:text-gray-700"
                )}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {form.type === "B2B" && (
          <Field label="Entreprise" value={form.entreprise} onChange={(v) => set("entreprise", v)} />
        )}

        <div className="space-y-1">
          <label className="text-xs font-medium text-gray-600">Langue</label>
          <div className="inline-flex rounded-lg border border-gray-200 bg-white p-0.5">
            {(["FR", "NL", "EN"] as const).map((l) => (
              <button
                key={l}
                onClick={() => set("langue", l)}
                className={cn(
                  "rounded-md px-4 py-1.5 text-xs font-medium transition-colors",
                  form.langue === l
                    ? "bg-dap-primary text-white shadow-sm"
                    : "text-gray-500 hover:text-gray-700"
                )}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-gray-600">Bureau</label>
          <select
            value={form.bureau}
            onChange={(e) => set("bureau", e.target.value)}
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-dap-primary focus:outline-none focus:ring-1 focus:ring-dap-primary"
          >
            {BUREAUX.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </div>

        <Field label="Tags" value={form.tags} onChange={(v) => set("tags", v)} placeholder="ex: auto,habitation (séparés par virgule)" />

        <div className="flex justify-end gap-3 pt-2">
          <button
            onClick={onClose}
            className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
          >
            Annuler
          </button>
          <button
            onClick={handleSubmit}
            className="rounded-lg bg-dap-primary px-4 py-2 text-sm font-medium text-white hover:bg-dap-primary/90"
          >
            Ajouter
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

// ===========================================================================
// IMPORT MODAL
// ===========================================================================

function ImportModal({
  existingContacts,
  onClose,
  onImport,
}: {
  existingContacts: Contact[];
  onClose: () => void;
  onImport: (contacts: Contact[]) => void;
}) {
  const [step, setStep] = useState<ImportStep>(1);
  const [fileName, setFileName] = useState("");
  const [rawRows, setRawRows] = useState<Record<string, string>[]>([]);
  const [columns, setColumns] = useState<string[]>([]);
  const [mapping, setMapping] = useState<ColumnMapping>({
    email: "",
    prenom: "",
    nom: "",
    type: "",
    entreprise: "",
    langue: "",
    bureau: "",
    tags: "",
  });
  const [duplicateMode, setDuplicateMode] = useState<"ignore" | "update">("ignore");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  // Parse file
  const handleFile = useCallback((file: File) => {
    setFileName(file.name);
    const ext = file.name.split(".").pop()?.toLowerCase();

    if (ext === "csv") {
      Papa.parse<Record<string, string>>(file, {
        header: true,
        skipEmptyLines: true,
        complete: (result) => {
          if (result.data.length === 0) {
            toast.error("Fichier CSV vide");
            return;
          }
          const cols = result.meta.fields || Object.keys(result.data[0]);
          setRawRows(result.data);
          setColumns(cols);
          setMapping(autoDetectMapping(cols));
          setStep(2);
        },
        error: () => toast.error("Erreur de lecture du fichier CSV"),
      });
    } else if (ext === "xlsx" || ext === "xls") {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: "array" });
          const sheet = workbook.Sheets[workbook.SheetNames[0]];
          const json = XLSX.utils.sheet_to_json<Record<string, string>>(sheet, { defval: "" });
          if (json.length === 0) {
            toast.error("Fichier Excel vide");
            return;
          }
          const cols = Object.keys(json[0]);
          setRawRows(json.map((row) => {
            const mapped: Record<string, string> = {};
            for (const k of cols) mapped[k] = String(row[k] ?? "");
            return mapped;
          }));
          setColumns(cols);
          setMapping(autoDetectMapping(cols));
          setStep(2);
        } catch {
          toast.error("Erreur de lecture du fichier Excel");
        }
      };
      reader.readAsArrayBuffer(file);
    } else {
      toast.error("Format non supporté. Utilisez .csv ou .xlsx");
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleFileInput = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  // Build preview rows
  const previewRows = useMemo(() => {
    return rawRows.slice(0, 5).map((row) => ({
      email: row[mapping.email] || "",
      prenom: row[mapping.prenom] || "",
      nom: row[mapping.nom] || "",
      type: row[mapping.type] || "",
      entreprise: row[mapping.entreprise] || "",
      langue: row[mapping.langue] || "",
      bureau: row[mapping.bureau] || "",
      tags: row[mapping.tags] || "",
    }));
  }, [rawRows, mapping]);

  // Duplicate detection
  const { newContacts, duplicates } = useMemo(() => {
    const existingEmails = new Set(existingContacts.map((c) => c.email.toLowerCase()));
    const newC: Record<string, string>[] = [];
    const dups: Record<string, string>[] = [];
    for (const row of rawRows) {
      const email = (row[mapping.email] || "").toLowerCase().trim();
      if (!email) continue;
      if (existingEmails.has(email)) {
        dups.push(row);
      } else {
        newC.push(row);
      }
    }
    return { newContacts: newC, duplicates: dups };
  }, [rawRows, mapping, existingContacts]);

  // Final import
  const doImport = () => {
    const rowsToImport = duplicateMode === "ignore" ? newContacts : [...newContacts, ...duplicates];
    const contacts: Contact[] = rowsToImport.map((row) => {
      const rawType = (row[mapping.type] || "").toUpperCase();
      const type: "B2B" | "B2C" = rawType === "B2B" ? "B2B" : "B2C";
      const rawLangue = (row[mapping.langue] || "FR").toUpperCase();
      const langue: Langue = (["FR", "NL", "EN"].includes(rawLangue) ? rawLangue : "FR") as Langue;
      return {
        id: generateId(),
        email: (row[mapping.email] || "").trim(),
        prenom: (row[mapping.prenom] || "").trim(),
        nom: (row[mapping.nom] || "").trim(),
        type,
        entreprise: (row[mapping.entreprise] || "").trim(),
        secteur_activite: "",
        langue,
        bureau_dap: (row[mapping.bureau] || "Saint-Gilles").trim(),
        date_ajout: new Date().toISOString().slice(0, 10),
        statut: "actif" as const,
        tags: (row[mapping.tags] || "").trim(),
        source: "import" as const,
      };
    });
    onImport(contacts);
  };

  return (
    <ModalShell title="Importer des contacts" onClose={onClose} size="lg">
      {/* Step indicator */}
      <div className="mb-6 flex items-center gap-2">
        {[1, 2, 3, 4].map((s) => (
          <div key={s} className="flex items-center gap-2">
            <div
              className={cn(
                "flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold",
                step >= s
                  ? "bg-dap-primary text-white"
                  : "bg-gray-100 text-gray-400"
              )}
            >
              {step > s ? <Check size={14} /> : s}
            </div>
            {s < 4 && (
              <div
                className={cn(
                  "h-px w-8",
                  step > s ? "bg-dap-primary" : "bg-gray-200"
                )}
              />
            )}
          </div>
        ))}
        <span className="ml-2 text-xs text-gray-400">
          {step === 1 && "Fichier"}
          {step === 2 && "Mapping colonnes"}
          {step === 3 && "Aperçu"}
          {step === 4 && "Doublons"}
        </span>
      </div>

      {/* Step 1: File upload */}
      {step === 1 && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          className={cn(
            "flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-12 transition-colors",
            dragOver
              ? "border-dap-primary bg-dap-primary/5"
              : "border-gray-200 bg-gray-50 hover:border-gray-300"
          )}
        >
          <FileUp size={40} className="mb-4 text-gray-300" />
          <p className="mb-1 text-sm font-medium text-gray-600">
            Glissez-déposez votre fichier ici
          </p>
          <p className="mb-4 text-xs text-gray-400">
            Formats acceptés : .csv, .xlsx
          </p>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="rounded-lg bg-dap-primary px-4 py-2 text-sm font-medium text-white hover:bg-dap-primary/90"
          >
            Parcourir
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.xlsx,.xls"
            onChange={handleFileInput}
            className="hidden"
          />
        </div>
      )}

      {/* Step 2: Column mapping */}
      {step === 2 && (
        <div className="space-y-4">
          <p className="text-sm text-gray-500">
            Fichier : <span className="font-medium text-dap-text">{fileName}</span> — {rawRows.length} lignes détectées, {columns.length} colonnes
          </p>
          <div className="space-y-2">
            {TARGET_FIELDS.map(({ key, label }) => (
              <div key={key} className="flex items-center gap-4">
                <span className="w-40 text-right text-sm font-medium text-gray-600">
                  {label}
                  {(key === "email" || key === "prenom" || key === "nom") && (
                    <span className="ml-0.5 text-red-400">*</span>
                  )}
                </span>
                <span className="text-gray-300">→</span>
                <select
                  value={mapping[key]}
                  onChange={(e) =>
                    setMapping((m) => ({ ...m, [key]: e.target.value }))
                  }
                  className="flex-1 rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:border-dap-primary focus:outline-none focus:ring-1 focus:ring-dap-primary"
                >
                  <option value="">— Non mappé —</option>
                  {columns.map((col) => (
                    <option key={col} value={col}>
                      {col}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              onClick={() => setStep(1)}
              className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
            >
              Retour
            </button>
            <button
              onClick={() => {
                if (!mapping.email || !mapping.prenom || !mapping.nom) {
                  toast.error("Veuillez mapper au minimum Email, Prénom et Nom");
                  return;
                }
                setStep(3);
              }}
              className="rounded-lg bg-dap-primary px-4 py-2 text-sm font-medium text-white hover:bg-dap-primary/90"
            >
              Suivant
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Preview */}
      {step === 3 && (
        <div className="space-y-4">
          <p className="text-sm text-gray-500">Aperçu des 5 premières lignes :</p>
          <div className="overflow-x-auto rounded-lg border border-gray-200">
            <table className="w-full text-xs">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-2 text-left font-semibold text-gray-500">Prénom</th>
                  <th className="px-3 py-2 text-left font-semibold text-gray-500">Nom</th>
                  <th className="px-3 py-2 text-left font-semibold text-gray-500">Email</th>
                  <th className="px-3 py-2 text-left font-semibold text-gray-500">Type</th>
                  <th className="px-3 py-2 text-left font-semibold text-gray-500">Langue</th>
                  <th className="px-3 py-2 text-left font-semibold text-gray-500">Bureau</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {previewRows.map((row, i) => (
                  <tr key={i}>
                    <td className="px-3 py-2">{row.prenom}</td>
                    <td className="px-3 py-2">{row.nom}</td>
                    <td className="px-3 py-2">{row.email}</td>
                    <td className="px-3 py-2">{row.type}</td>
                    <td className="px-3 py-2">{row.langue}</td>
                    <td className="px-3 py-2">{row.bureau}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              onClick={() => setStep(2)}
              className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
            >
              Retour
            </button>
            <button
              onClick={() => setStep(4)}
              className="rounded-lg bg-dap-primary px-4 py-2 text-sm font-medium text-white hover:bg-dap-primary/90"
            >
              Suivant
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Duplicate detection */}
      {step === 4 && (
        <div className="space-y-4">
          <div className="flex items-center gap-3 text-sm">
            <span className="rounded-full bg-green-50 px-3 py-1 font-medium text-green-700">
              {newContacts.length} nouveaux
            </span>
            <span className="text-gray-300">·</span>
            <span className="rounded-full bg-orange-50 px-3 py-1 font-medium text-orange-600">
              {duplicates.length} doublons détectés
            </span>
          </div>

          {duplicates.length > 0 && (
            <div className="space-y-2 rounded-lg border border-gray-200 bg-gray-50 p-4">
              <p className="text-sm font-medium text-gray-700">
                Que faire avec les doublons ?
              </p>
              <label className="flex items-center gap-2 text-sm text-gray-600">
                <input
                  type="radio"
                  name="dup"
                  checked={duplicateMode === "ignore"}
                  onChange={() => setDuplicateMode("ignore")}
                  className="text-dap-primary focus:ring-dap-primary"
                />
                Ignorer les doublons
              </label>
              <label className="flex items-center gap-2 text-sm text-gray-600">
                <input
                  type="radio"
                  name="dup"
                  checked={duplicateMode === "update"}
                  onChange={() => setDuplicateMode("update")}
                  className="text-dap-primary focus:ring-dap-primary"
                />
                Mettre à jour les doublons
              </label>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              onClick={() => setStep(3)}
              className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
            >
              Retour
            </button>
            <button
              onClick={doImport}
              className="rounded-lg bg-dap-primary px-4 py-2 text-sm font-medium text-white hover:bg-dap-primary/90"
            >
              Importer {duplicateMode === "ignore" ? newContacts.length : newContacts.length + duplicates.length} contact(s)
            </button>
          </div>
        </div>
      )}
    </ModalShell>
  );
}

// ===========================================================================
// SHARED: Modal Shell
// ===========================================================================

function ModalShell({
  title,
  onClose,
  size,
  children,
}: {
  title: string;
  onClose: () => void;
  size: "md" | "lg";
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/40" onClick={onClose} />
      <div
        className={cn(
          "relative z-10 w-full rounded-2xl bg-white p-6 shadow-xl",
          size === "md" ? "max-w-md" : "max-w-2xl"
        )}
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-dap-text">{title}</h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ===========================================================================
// SHARED: Form Field
// ===========================================================================

function Field({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <div className="space-y-1">
      <label className="text-xs font-medium text-gray-600">
        {label}
        {required && <span className="ml-0.5 text-red-400">*</span>}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm placeholder:text-gray-400 focus:border-dap-primary focus:outline-none focus:ring-1 focus:ring-dap-primary"
      />
    </div>
  );
}
