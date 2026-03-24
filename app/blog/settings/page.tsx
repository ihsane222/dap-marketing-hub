"use client";

import { useState } from "react";
import {
  Settings,
  Globe,
  Brain,
  Search,
  Send,
  Rss,
  Save,
  CheckCircle,
  XCircle,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";

// === Types ===

type ConnectionStatus = "idle" | "testing" | "connected" | "error";

// === Settings Card Component ===

function SettingsCard({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: "#1B4F72" }}
          >
            <Icon className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-gray-900">{title}</h2>
            <p className="text-sm text-gray-500">{description}</p>
          </div>
        </div>
      </div>
      <div className="px-6 py-5 space-y-4">{children}</div>
    </div>
  );
}

// === Form Field Components ===

function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      {children}
      {hint && <p className="text-xs text-gray-400">{hint}</p>}
    </div>
  );
}

const inputClass =
  "w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2E86C1]/40 focus:border-[#2E86C1] transition-colors";

const selectClass =
  "w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#2E86C1]/40 focus:border-[#2E86C1] transition-colors";

// === Main Page ===

export default function BlogSettingsPage() {
  // WordPress
  const [wpUrl, setWpUrl] = useState("");
  const [wpUser, setWpUser] = useState("");
  const [wpPassword, setWpPassword] = useState("");
  const [wpStatus, setWpStatus] = useState<ConnectionStatus>("idle");

  // LLM
  const [temperature, setTemperature] = useState(0.7);
  const [defaultLength, setDefaultLength] = useState(1000);

  // SEO
  const [keywordDensityMin, setKeywordDensityMin] = useState(1.0);
  const [keywordDensityMax, setKeywordDensityMax] = useState(2.0);
  const [metaDescMin, setMetaDescMin] = useState(120);
  const [metaDescMax, setMetaDescMax] = useState(160);
  const [minInternalLinks, setMinInternalLinks] = useState(2);

  // Digest
  const [mailingList, setMailingList] = useState("Tous les collaborateurs");
  const [testEmail, setTestEmail] = useState("");
  const [sendDay, setSendDay] = useState("Lundi");
  const [sendTime, setSendTime] = useState("09:00");

  // RSS
  const [collectFrequency, setCollectFrequency] = useState("2x/jour");
  const [minRelevanceScore, setMinRelevanceScore] = useState(5);

  // Save state
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // === Handlers ===

  function handleTestConnection() {
    setWpStatus("testing");
    setTimeout(() => {
      if (wpUrl && wpUser && wpPassword) {
        setWpStatus("connected");
      } else {
        setWpStatus("error");
      }
    }, 1500);
  }

  function handleSave() {
    setSaving(true);
    setSaved(false);
    setTimeout(() => {
      setSaving(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }, 800);
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-6 py-6">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: "#1B4F72" }}
            >
              <Settings className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                Blog Studio — Paramètres
              </h1>
              <p className="text-sm text-gray-500">
                Configuration du module Blog : connexion WordPress, IA, SEO, digest et sources RSS
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 py-8 space-y-6">
        {/* 1. WordPress */}
        <SettingsCard
          icon={Globe}
          title="WordPress"
          description="Connexion au site WordPress pour la publication des articles"
        >
          <Field label="URL du site">
            <input
              type="text"
              className={inputClass}
              placeholder="https://dap.be"
              value={wpUrl}
              onChange={(e) => setWpUrl(e.target.value)}
            />
          </Field>

          <Field label="Utilisateur API">
            <input
              type="text"
              className={inputClass}
              placeholder="admin"
              value={wpUser}
              onChange={(e) => setWpUser(e.target.value)}
            />
          </Field>

          <Field label="Mot de passe application" hint="Généré dans WordPress > Utilisateurs > Mots de passe d'application">
            <input
              type="password"
              className={inputClass}
              placeholder="xxxx xxxx xxxx xxxx xxxx xxxx"
              value={wpPassword}
              onChange={(e) => setWpPassword(e.target.value)}
            />
          </Field>

          <div className="flex items-center gap-4 pt-2">
            <button
              onClick={handleTestConnection}
              disabled={wpStatus === "testing"}
              className={cn(
                "inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors",
                wpStatus === "testing"
                  ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                  : "bg-[#2E86C1] text-white hover:bg-[#2576AB]"
              )}
            >
              {wpStatus === "testing" ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Globe className="w-4 h-4" />
              )}
              Tester la connexion
            </button>

            {wpStatus === "connected" && (
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-600">
                <CheckCircle className="w-4 h-4" />
                Connecté
              </span>
            )}
            {wpStatus === "error" && (
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-red-600">
                <XCircle className="w-4 h-4" />
                Non configuré — vérifiez vos identifiants
              </span>
            )}
            {wpStatus === "idle" && (
              <span className="text-sm text-gray-400">Non configuré</span>
            )}
          </div>
        </SettingsCard>

        {/* 2. LLM / IA */}
        <SettingsCard
          icon={Brain}
          title="LLM / IA"
          description="Modèle de langage utilisé pour la génération de contenu"
        >
          <Field label="Provider actuel">
            <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg">
              <div
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: "#27AE60" }}
              />
              <span className="text-sm font-medium text-gray-700">
                Anthropic — claude-sonnet-4-6
              </span>
            </div>
          </Field>

          <div className="px-3 py-2 bg-blue-50 border border-blue-100 rounded-lg">
            <p className="text-xs text-blue-700">
              Configuré dans <code className="font-mono bg-blue-100 px-1 py-0.5 rounded">.env.local</code> — variables <code className="font-mono bg-blue-100 px-1 py-0.5 rounded">LLM_PROVIDER</code> et <code className="font-mono bg-blue-100 px-1 py-0.5 rounded">LLM_MODEL</code>
            </p>
          </div>

          <Field label={`Température : ${temperature.toFixed(1)}`}>
            <input
              type="range"
              min={0}
              max={1}
              step={0.1}
              value={temperature}
              onChange={(e) => setTemperature(parseFloat(e.target.value))}
              className="w-full accent-[#2E86C1]"
            />
            <div className="flex justify-between text-xs text-gray-400">
              <span>0 — Précis</span>
              <span>1 — Créatif</span>
            </div>
          </Field>

          <Field label="Longueur par défaut (mots)" hint="Nombre de mots cible pour les articles générés">
            <input
              type="number"
              className={inputClass}
              min={200}
              max={5000}
              step={100}
              value={defaultLength}
              onChange={(e) => setDefaultLength(parseInt(e.target.value) || 1000)}
            />
          </Field>
        </SettingsCard>

        {/* 3. SEO */}
        <SettingsCard
          icon={Search}
          title="SEO"
          description="Paramètres d'optimisation pour le référencement naturel"
        >
          <Field label={`Densité mot-clé cible : ${keywordDensityMin.toFixed(1)}% – ${keywordDensityMax.toFixed(1)}%`}>
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <span className="text-xs text-gray-500 w-8">Min</span>
                <input
                  type="range"
                  min={0.5}
                  max={2.5}
                  step={0.1}
                  value={keywordDensityMin}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    setKeywordDensityMin(Math.min(v, keywordDensityMax));
                  }}
                  className="flex-1 accent-[#2E86C1]"
                />
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-gray-500 w-8">Max</span>
                <input
                  type="range"
                  min={0.5}
                  max={2.5}
                  step={0.1}
                  value={keywordDensityMax}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    setKeywordDensityMax(Math.max(v, keywordDensityMin));
                  }}
                  className="flex-1 accent-[#2E86C1]"
                />
              </div>
              <div className="flex justify-between text-xs text-gray-400">
                <span>0.5%</span>
                <span>2.5%</span>
              </div>
            </div>
          </Field>

          <Field label="Longueur meta description">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Minimum</label>
                <input
                  type="number"
                  className={inputClass}
                  min={50}
                  max={200}
                  value={metaDescMin}
                  onChange={(e) => setMetaDescMin(parseInt(e.target.value) || 120)}
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Maximum</label>
                <input
                  type="number"
                  className={inputClass}
                  min={100}
                  max={300}
                  value={metaDescMax}
                  onChange={(e) => setMetaDescMax(parseInt(e.target.value) || 160)}
                />
              </div>
            </div>
          </Field>

          <Field label="Liens internes minimum" hint="Nombre minimum de liens internes par article">
            <input
              type="number"
              className={inputClass}
              min={0}
              max={10}
              value={minInternalLinks}
              onChange={(e) => setMinInternalLinks(parseInt(e.target.value) || 2)}
            />
          </Field>
        </SettingsCard>

        {/* 4. Digest */}
        <SettingsCard
          icon={Send}
          title="Digest"
          description="Configuration de l'envoi du digest hebdomadaire par email"
        >
          <Field label="Liste de diffusion par défaut">
            <input
              type="text"
              className={inputClass}
              value={mailingList}
              onChange={(e) => setMailingList(e.target.value)}
            />
          </Field>

          <Field label="Email test" hint="Adresse pour les envois de test avant diffusion">
            <input
              type="email"
              className={inputClass}
              placeholder="ihsanefettache2@gmail.com"
              value={testEmail}
              onChange={(e) => setTestEmail(e.target.value)}
            />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Jour d'envoi">
              <select
                className={selectClass}
                value={sendDay}
                onChange={(e) => setSendDay(e.target.value)}
              >
                <option>Lundi</option>
                <option>Mardi</option>
                <option>Mercredi</option>
                <option>Jeudi</option>
                <option>Vendredi</option>
              </select>
            </Field>

            <Field label="Heure d'envoi">
              <input
                type="time"
                className={inputClass}
                value={sendTime}
                onChange={(e) => setSendTime(e.target.value)}
              />
            </Field>
          </div>
        </SettingsCard>

        {/* 5. Sources RSS */}
        <SettingsCard
          icon={Rss}
          title="Sources RSS"
          description="Paramètres de collecte et filtrage des flux RSS"
        >
          <Field label="Fréquence de collecte">
            <select
              className={selectClass}
              value={collectFrequency}
              onChange={(e) => setCollectFrequency(e.target.value)}
            >
              <option value="1h">Toutes les heures</option>
              <option value="2x/jour">2x par jour</option>
              <option value="1x/jour">1x par jour</option>
            </select>
          </Field>

          <Field label={`Score de pertinence minimum : ${minRelevanceScore}/10`}>
            <input
              type="range"
              min={1}
              max={10}
              step={1}
              value={minRelevanceScore}
              onChange={(e) => setMinRelevanceScore(parseInt(e.target.value))}
              className="w-full accent-[#2E86C1]"
            />
            <div className="flex justify-between text-xs text-gray-400">
              <span>1 — Tout inclure</span>
              <span>10 — Très pertinent</span>
            </div>
          </Field>
        </SettingsCard>

        {/* Save Button */}
        <div className="flex items-center justify-end gap-3 pt-2 pb-8">
          {saved && (
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-600 animate-in fade-in">
              <CheckCircle className="w-4 h-4" />
              Paramètres sauvegardés
            </span>
          )}
          <button
            onClick={handleSave}
            disabled={saving}
            className={cn(
              "inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold rounded-lg transition-colors shadow-sm",
              saving
                ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                : "text-white hover:opacity-90"
            )}
            style={saving ? undefined : { backgroundColor: "#27AE60" }}
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Sauvegarder
          </button>
        </div>
      </div>
    </div>
  );
}
