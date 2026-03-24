"use client";

import { useState } from "react";
import {
  Send,
  Mail,
  Users,
  Calendar,
  Eye,
  CheckSquare,
  Square,
  Loader2,
  Clock,
  Sparkles,
  MessageSquare,
} from "lucide-react";
import { MOCK_VEILLE, MOCK_DIGESTS } from "@/lib/blog/mock-data";
import { SOURCE_COLORS, STATUT_VEILLE_COLORS } from "@/lib/blog/types";
import type { StatutDigest } from "@/lib/blog/types";
import { cn, formatDate } from "@/lib/utils";

const STATUT_DIGEST_COLORS: Record<StatutDigest, { bg: string; text: string; label: string }> = {
  brouillon: { bg: "bg-orange-100", text: "text-orange-700", label: "Brouillon" },
  "envoyé": { bg: "bg-green-100", text: "text-green-700", label: "Envoy\u00e9" },
  "programmé": { bg: "bg-blue-100", text: "text-blue-700", label: "Programm\u00e9" },
};

export default function DigestPage() {
  // Selection state: pre-check items with statut "nouveau" or "lu"
  const [selectedIds, setSelectedIds] = useState<Set<string>>(
    new Set(
      MOCK_VEILLE.filter((v) => v.statut === "nouveau" || v.statut === "lu").map((v) => v.id)
    )
  );
  const [personalMessage, setPersonalMessage] = useState("");
  const [generatedHtml, setGeneratedHtml] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSendingTest, setIsSendingTest] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [expandedDigestId, setExpandedDigestId] = useState<string | null>(null);

  function toggleSelection(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function toggleAll() {
    if (selectedIds.size === MOCK_VEILLE.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(MOCK_VEILLE.map((v) => v.id)));
    }
  }

  async function handleGenerate() {
    if (selectedIds.size === 0) return;
    setIsGenerating(true);
    setGeneratedHtml("");

    try {
      const res = await fetch("/api/blog/generate-digest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          newsItems: MOCK_VEILLE
            .filter((v) => selectedIds.has(v.id))
            .map((v) => ({
              titre: v.titre_original,
              resume: v.resume,
              source: v.source,
              date: v.date_collecte,
              idee: v.idee_article_proposee,
            })),
          personalMessage,
        }),
      });
      const data = await res.json();
      setGeneratedHtml(data.html || data.contenu_html || "<p>Aucun contenu g\u00e9n\u00e9r\u00e9.</p>");
    } catch {
      setGeneratedHtml("<p style='color:#E74C3C;'>Erreur lors de la g\u00e9n\u00e9ration du digest.</p>");
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleSendTest() {
    setIsSendingTest(true);
    // Simulate sending test email
    await new Promise((r) => setTimeout(r, 1500));
    setIsSendingTest(false);
    alert("Email de test envoy\u00e9 !");
  }

  async function handleSendAll() {
    if (!confirm("Envoyer ce digest aux 130 collaborateurs ?")) return;
    setIsSending(true);
    await new Promise((r) => setTimeout(r, 2000));
    setIsSending(false);
    alert("Digest envoy\u00e9 \u00e0 130 destinataires !");
  }

  function handleProgrammer() {
    const value = prompt("Jour et heure d'envoi (ex: Lundi 08:00)");
    if (value) {
      alert(`Digest programm\u00e9 pour ${value}`);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-center gap-3 mb-2">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: "#1B4F72" }}
            >
              <Mail className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Digest Interne</h1>
          </div>
          <p className="text-gray-500 ml-[52px]">
            Envoyez un r&eacute;sum&eacute; hebdomadaire des actualit&eacute;s assurance aux 130 collaborateurs DAP.
          </p>
        </div>
      </div>

      {/* Main content: two columns */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Digest Builder (2/3) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Selection des actus */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <CheckSquare className="w-5 h-5" style={{ color: "#1B4F72" }} />
                  S&eacute;lection des actus
                </h2>
                <button
                  onClick={toggleAll}
                  className="text-sm font-medium hover:underline"
                  style={{ color: "#2E86C1" }}
                >
                  {selectedIds.size === MOCK_VEILLE.length ? "D\u00e9s\u00e9lectionner tout" : "Tout s\u00e9lectionner"}
                </button>
              </div>

              <div className="space-y-2">
                {MOCK_VEILLE.map((item) => {
                  const isSelected = selectedIds.has(item.id);
                  const sourceColor = SOURCE_COLORS[item.source] || SOURCE_COLORS.Autre;
                  const statutColor = STATUT_VEILLE_COLORS[item.statut];

                  return (
                    <button
                      key={item.id}
                      onClick={() => toggleSelection(item.id)}
                      className={cn(
                        "w-full flex items-start gap-3 p-3 rounded-lg border text-left transition-colors",
                        isSelected
                          ? "border-blue-200 bg-blue-50/50"
                          : "border-gray-100 bg-gray-50/50 hover:bg-gray-100/50"
                      )}
                    >
                      <div className="mt-0.5">
                        {isSelected ? (
                          <CheckSquare className="w-5 h-5" style={{ color: "#2E86C1" }} />
                        ) : (
                          <Square className="w-5 h-5 text-gray-300" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span
                            className="text-xs font-medium px-2 py-0.5 rounded-full text-white"
                            style={{ backgroundColor: sourceColor }}
                          >
                            {item.source}
                          </span>
                          <span
                            className="text-xs px-2 py-0.5 rounded-full"
                            style={{
                              backgroundColor: statutColor + "20",
                              color: statutColor,
                            }}
                          >
                            {item.statut}
                          </span>
                          <span className="text-xs text-gray-400">{item.date_collecte}</span>
                        </div>
                        <p className="text-sm font-medium text-gray-800 truncate">
                          {item.titre_original}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <p className="text-xs text-gray-400 mt-3">
                {selectedIds.size} actu{selectedIds.size > 1 ? "s" : ""} s&eacute;lectionn&eacute;e{selectedIds.size > 1 ? "s" : ""}
              </p>
            </div>

            {/* Message personnel */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2 mb-3">
                <MessageSquare className="w-5 h-5" style={{ color: "#1B4F72" }} />
                Message de Matias
                <span className="text-xs font-normal text-gray-400">(optionnel)</span>
              </h2>
              <textarea
                value={personalMessage}
                onChange={(e) => setPersonalMessage(e.target.value)}
                placeholder="Ajoutez un message personnel qui appara&icirc;tra en t&ecirc;te du digest..."
                rows={3}
                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400 resize-none"
              />
            </div>

            {/* Generate button */}
            <button
              onClick={handleGenerate}
              disabled={isGenerating || selectedIds.size === 0}
              className={cn(
                "w-full flex items-center justify-center gap-2 py-3 px-6 rounded-xl font-semibold text-white transition-all",
                isGenerating || selectedIds.size === 0
                  ? "opacity-50 cursor-not-allowed"
                  : "hover:opacity-90 shadow-md hover:shadow-lg"
              )}
              style={{ backgroundColor: "#1B4F72" }}
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  G&eacute;n&eacute;ration en cours...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  G&eacute;n&eacute;rer le digest
                </>
              )}
            </button>

            {/* Preview area */}
            {generatedHtml && (
              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2 mb-4">
                  <Eye className="w-5 h-5" style={{ color: "#1B4F72" }} />
                  Aper&ccedil;u du digest
                </h2>
                <div
                  className="prose prose-sm max-w-none border border-gray-100 rounded-lg p-6 bg-gray-50/50"
                  dangerouslySetInnerHTML={{ __html: generatedHtml }}
                />
              </div>
            )}

            {/* Bottom actions */}
            {generatedHtml && (
              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={handleSendTest}
                  disabled={isSendingTest}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium text-white transition-all hover:opacity-90"
                  style={{ backgroundColor: "#2E86C1" }}
                >
                  {isSendingTest ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  Envoyer le test
                </button>

                <button
                  onClick={handleSendAll}
                  disabled={!generatedHtml || isSending}
                  className={cn(
                    "flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium text-white transition-all",
                    !generatedHtml || isSending
                      ? "opacity-50 cursor-not-allowed"
                      : "hover:opacity-90"
                  )}
                  style={{ backgroundColor: "#27AE60" }}
                >
                  {isSending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Users className="w-4 h-4" />
                  )}
                  Envoyer &agrave; tous
                  <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full">
                    130 destinataires
                  </span>
                </button>

                <button
                  onClick={handleProgrammer}
                  disabled={!generatedHtml}
                  className={cn(
                    "flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium border transition-all",
                    !generatedHtml
                      ? "border-gray-200 text-gray-400 cursor-not-allowed bg-white"
                      : "border-gray-300 text-gray-700 bg-white hover:bg-gray-50"
                  )}
                >
                  <Clock className="w-4 h-4" />
                  Programmer
                </button>
              </div>
            )}
          </div>

          {/* Right Column: Historique (1/3) */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Calendar className="w-5 h-5" style={{ color: "#1B4F72" }} />
              Historique des digests
            </h2>

            {MOCK_DIGESTS.length === 0 ? (
              <div className="bg-white rounded-xl border border-gray-200 p-6 text-center text-sm text-gray-400">
                Aucun digest envoy&eacute; pour le moment.
              </div>
            ) : (
              MOCK_DIGESTS.map((digest) => {
                const statutStyle = STATUT_DIGEST_COLORS[digest.statut];
                const isExpanded = expandedDigestId === digest.id;

                return (
                  <div
                    key={digest.id}
                    className="bg-white rounded-xl border border-gray-200 p-5 transition-shadow hover:shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="text-sm font-semibold text-gray-800 leading-snug">
                        {digest.titre}
                      </h3>
                      <span
                        className={cn(
                          "text-xs font-medium px-2 py-0.5 rounded-full whitespace-nowrap",
                          statutStyle.bg,
                          statutStyle.text
                        )}
                      >
                        {statutStyle.label}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-gray-400 mb-3">
                      {digest.date_envoi && (
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {formatDate(digest.date_envoi)}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" />
                        {digest.nombre_destinataires} dest.
                      </span>
                    </div>

                    <button
                      onClick={() =>
                        setExpandedDigestId(isExpanded ? null : digest.id)
                      }
                      className="flex items-center gap-1.5 text-xs font-medium hover:underline"
                      style={{ color: "#2E86C1" }}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      {isExpanded ? "Masquer" : "Voir"}
                    </button>

                    {isExpanded && digest.contenu_html && (
                      <div
                        className="mt-3 pt-3 border-t border-gray-100 prose prose-sm max-w-none text-gray-600"
                        dangerouslySetInnerHTML={{ __html: digest.contenu_html }}
                      />
                    )}
                    {isExpanded && !digest.contenu_html && (
                      <p className="mt-3 pt-3 border-t border-gray-100 text-xs text-gray-400 italic">
                        Aucun contenu — brouillon vide.
                      </p>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
