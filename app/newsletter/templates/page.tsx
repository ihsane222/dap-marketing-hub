"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Copy, Trash2, LayoutTemplate } from "lucide-react";
import { toast } from "sonner";
import { MOCK_TEMPLATES } from "@/lib/newsletter/mock-data";
import { generateId, formatDate } from "@/lib/utils";
import type { EmailTemplate, Segment } from "@/lib/newsletter/types";
import SegmentBadge from "@/components/segment-badge";
import Modal from "@/components/modal";

const GRADIENT_MAP: Record<string, string> = {
  B2C: "linear-gradient(135deg, #2E86C1, #1B4F72)",
  B2B: "linear-gradient(135deg, #E67E22, #c0392b)",
  Tous: "linear-gradient(135deg, #1B4F72, #27AE60)",
};

export default function TemplatesPage() {
  const router = useRouter();
  const [templates, setTemplates] = useState<EmailTemplate[]>(MOCK_TEMPLATES);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  function handleUtiliser(tpl: EmailTemplate) {
    toast.success("Template chargé dans l'éditeur");
    router.push("/newsletter/editor");
  }

  function handleDupliquer(tpl: EmailTemplate) {
    const copie: EmailTemplate = {
      ...tpl,
      id: `tpl-${generateId()}`,
      nom: `${tpl.nom} (copie)`,
      date_creation: new Date().toISOString().split("T")[0],
    };
    setTemplates((prev) => [...prev, copie]);
    toast.success(`Template "${copie.nom}" créé`);
  }

  function handleSupprimer() {
    if (!deleteTarget) return;
    const tpl = templates.find((t) => t.id === deleteTarget);
    setTemplates((prev) => prev.filter((t) => t.id !== deleteTarget));
    setDeleteTarget(null);
    toast.success(`Template "${tpl?.nom}" supprimé`);
  }

  return (
    <>
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-dap-text flex items-center gap-2">
            <LayoutTemplate size={28} className="text-dap-primary" />
            Templates
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Modèles de newsletters prêts à l&apos;emploi
          </p>
        </div>
        <button
          onClick={() => router.push("/newsletter/editor")}
          className="btn-primary"
        >
          <Plus size={18} />
          Nouveau template
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {templates.length === 0 && (
          <div className="col-span-full text-center py-12 text-gray-500">
            Aucun template trouvé.
          </div>
        )}
        {templates.map((tpl) => (
          <div key={tpl.id} className="card-hover overflow-hidden flex flex-col">
            {/* Preview gradient */}
            <div
              className="relative flex items-end p-6"
              style={{
                background: GRADIENT_MAP[tpl.type] || GRADIENT_MAP.Tous,
                height: 240,
              }}
            >
              <h3 className="text-xl font-bold text-white drop-shadow-sm">
                {tpl.nom}
              </h3>
            </div>

            {/* Content */}
            <div className="flex flex-1 flex-col p-5">
              <p className="text-sm font-semibold text-dap-text mb-1">
                {tpl.nom}
              </p>
              <p className="text-sm text-gray-500 mb-3 flex-1">
                {tpl.description}
              </p>
              <div className="flex items-center gap-3 mb-4">
                <SegmentBadge segment={tpl.type as Segment} />
                <span className="text-xs text-gray-400">
                  {formatDate(tpl.date_creation)}
                </span>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 border-t border-gray-100 pt-3">
                <button
                  onClick={() => handleUtiliser(tpl)}
                  className="btn-primary text-xs px-3 py-1.5"
                >
                  Utiliser
                </button>
                <button
                  onClick={() => handleDupliquer(tpl)}
                  className="btn-ghost text-xs px-3 py-1.5"
                >
                  <Copy size={14} />
                  Dupliquer
                </button>
                <button
                  onClick={() => setDeleteTarget(tpl.id)}
                  className="btn-ghost text-xs px-3 py-1.5 text-red-500 hover:text-red-700"
                >
                  <Trash2 size={14} />
                  Supprimer
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Delete confirmation modal */}
      <Modal
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        title="Supprimer le template"
        size="sm"
      >
        <p className="text-sm text-gray-600 mb-6">
          Êtes-vous sûr de vouloir supprimer ce template ? Cette action est
          irréversible.
        </p>
        <div className="flex justify-end gap-3">
          <button
            onClick={() => setDeleteTarget(null)}
            className="btn-ghost"
          >
            Annuler
          </button>
          <button
            onClick={handleSupprimer}
            className="btn-danger"
          >
            <Trash2 size={16} />
            Supprimer
          </button>
        </div>
      </Modal>
    </>
  );
}
