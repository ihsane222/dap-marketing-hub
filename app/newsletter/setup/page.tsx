"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  X,
  Eye,
  EyeOff,
  Upload,
  UserPlus,
  ArrowRight,
  ArrowLeft,
  Shield,
  Key,
  Mail,
  Settings,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const STEPS = [
  "Compte Brevo",
  "Clé API",
  "Vérification",
  "Expéditeur",
  "Contacts",
];

export default function SetupPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [apiKey, setApiKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [verified, setVerified] = useState(false);
  const [verifyError, setVerifyError] = useState(false);
  const [senderName, setSenderName] = useState("DAP - Votre courtier");
  const [senderEmail, setSenderEmail] = useState("newsletter@dap.be");
  const [replyTo, setReplyTo] = useState("info@dap.be");

  function goNext() {
    if (currentStep < 5) setCurrentStep((s) => s + 1);
  }

  function goPrev() {
    if (currentStep > 1) setCurrentStep((s) => s - 1);
  }

  function handleVerify() {
    setVerifying(true);
    setVerifyError(false);
    setVerified(false);
    setTimeout(() => {
      setVerifying(false);
      if (apiKey.trim().length >= 10) {
        setVerified(true);
        toast.success("Connexion Brevo établie !");
      } else {
        setVerifyError(true);
        toast.error("Clé API invalide");
      }
    }, 1500);
  }

  function handleSaveSender() {
    toast.success("Configuration expéditeur sauvegardée");
    goNext();
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-dap-text flex items-center gap-2">
          <Settings size={28} className="text-dap-primary" />
          Setup Brevo
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Configurez votre compte Brevo en quelques étapes
        </p>
      </div>

      {/* Progress bar */}
      <div className="mb-10">
        <div className="flex items-center justify-between relative">
          {/* Line behind */}
          <div className="absolute top-4 left-0 right-0 h-0.5 bg-gray-200 z-0" />
          <div
            className="absolute top-4 left-0 h-0.5 bg-dap-primary z-0 transition-all duration-300"
            style={{ width: `${((currentStep - 1) / (STEPS.length - 1)) * 100}%` }}
          />

          {STEPS.map((label, i) => {
            const step = i + 1;
            const completed = step < currentStep;
            const active = step === currentStep;
            return (
              <div key={label} className="relative z-10 flex flex-col items-center">
                <div
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold transition-colors",
                    completed && "bg-green-500 text-white",
                    active && "bg-dap-primary text-white",
                    !completed && !active && "bg-gray-200 text-gray-500"
                  )}
                >
                  {completed ? <Check size={16} /> : step}
                </div>
                <span
                  className={cn(
                    "mt-2 text-xs font-medium whitespace-nowrap",
                    active ? "text-dap-primary" : "text-gray-400"
                  )}
                >
                  {label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Step content */}
      <div className="card p-8">
        {/* Step 1 */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div className="text-center">
              <span className="text-3xl font-bold" style={{ color: "#00B050" }}>
                brevo
              </span>
            </div>
            <p className="text-sm text-gray-600 text-center leading-relaxed">
              Brevo (anciennement Sendinblue) est la plateforme d&apos;envoi
              d&apos;emails que DAP va utiliser. Le plan gratuit permet
              d&apos;envoyer 300 emails/jour — parfait pour démarrer.
            </p>
            <div className="space-y-2 bg-green-50 rounded-lg p-4">
              <p className="text-sm text-green-800 flex items-center gap-2">
                <Check size={16} className="text-green-600 flex-shrink-0" />
                Gratuit jusqu&apos;à 300 emails/jour
              </p>
              <p className="text-sm text-green-800 flex items-center gap-2">
                <Check size={16} className="text-green-600 flex-shrink-0" />
                Conforme RGPD
              </p>
              <p className="text-sm text-green-800 flex items-center gap-2">
                <Check size={16} className="text-green-600 flex-shrink-0" />
                Statistiques détaillées
              </p>
            </div>
            <div className="text-center">
              <a
                href="https://www.brevo.com"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary inline-flex"
              >
                Créer mon compte Brevo
                <ArrowRight size={16} />
              </a>
              <p className="mt-3 text-xs text-gray-400">
                Vous avez déjà un compte ? Cliquez sur Continuer.
              </p>
            </div>
          </div>
        )}

        {/* Step 2 */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <h2 className="text-lg font-semibold text-dap-text">
              Récupérez votre clé API
            </h2>
            <div className="space-y-4">
              {[
                "Connectez-vous à votre compte Brevo",
                "Allez dans Paramètres (icône engrenage en haut à droite)",
                "Cliquez sur SMTP & API dans le menu de gauche",
                "Cliquez sur « Créer une clé API »",
                "Copiez la clé générée",
              ].map((text, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-dap-primary/10 text-xs font-bold text-dap-primary">
                    {i + 1}
                  </div>
                  <p className="text-sm text-gray-700 pt-0.5">{text}</p>
                </div>
              ))}
            </div>
            {/* Screenshot placeholders */}
            <div className="space-y-3">
              {[
                "Capture d'écran — Paramètres Brevo",
                "Capture d'écran — Section SMTP & API",
              ].map((label) => (
                <div
                  key={label}
                  className="flex h-32 items-center justify-center rounded-lg bg-gray-100 border-2 border-dashed border-gray-300"
                >
                  <span className="text-xs text-gray-400">{label}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 3 */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <h2 className="text-lg font-semibold text-dap-text flex items-center gap-2">
              <Key size={20} className="text-dap-primary" />
              Vérification de la clé
            </h2>
            <div>
              <label className="label">Clé API Brevo</label>
              <div className="relative">
                <input
                  type={showKey ? "text" : "password"}
                  value={apiKey}
                  onChange={(e) => {
                    setApiKey(e.target.value);
                    setVerified(false);
                    setVerifyError(false);
                  }}
                  placeholder="xkeysib-xxxxxxxx..."
                  className="input pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button
              onClick={handleVerify}
              disabled={!apiKey.trim() || verifying}
              className="btn-primary w-full"
            >
              {verifying ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Vérification en cours...
                </>
              ) : (
                <>
                  <Shield size={16} />
                  Vérifier la connexion
                </>
              )}
            </button>

            {/* Success */}
            {verified && (
              <div className="flex items-center gap-3 rounded-lg bg-green-50 border border-green-200 p-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-500">
                  <Check size={16} className="text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-green-800">
                    Connexion établie !
                  </p>
                  <p className="text-xs text-green-600">
                    Compte : DAP Newsletter · Plan : Gratuit
                  </p>
                </div>
              </div>
            )}

            {/* Error */}
            {verifyError && (
              <div className="flex items-center gap-3 rounded-lg bg-red-50 border border-red-200 p-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-500">
                  <X size={16} className="text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-red-800">
                    Clé invalide
                  </p>
                  <p className="text-xs text-red-600">
                    Vérifiez votre clé API Brevo.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Step 4 */}
        {currentStep === 4 && (
          <div className="space-y-6">
            <h2 className="text-lg font-semibold text-dap-text flex items-center gap-2">
              <Mail size={20} className="text-dap-primary" />
              Configurez l&apos;expéditeur
            </h2>
            <div className="space-y-4">
              <div>
                <label className="label">Nom d&apos;expéditeur</label>
                <input
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  className="input"
                />
              </div>
              <div>
                <label className="label">Email expéditeur</label>
                <input
                  type="email"
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  className="input"
                />
              </div>
              <div>
                <label className="label">Email reply-to</label>
                <input
                  type="email"
                  value={replyTo}
                  onChange={(e) => setReplyTo(e.target.value)}
                  className="input"
                />
              </div>
            </div>
            <div className="rounded-lg bg-blue-50 border border-blue-200 p-4">
              <p className="text-sm text-blue-800">
                <strong>Info :</strong> L&apos;adresse email d&apos;expédition
                doit être vérifiée dans Brevo. Un email de vérification sera
                envoyé automatiquement.
              </p>
            </div>
            <button onClick={handleSaveSender} className="btn-primary w-full">
              Sauvegarder
            </button>
          </div>
        )}

        {/* Step 5 */}
        {currentStep === 5 && (
          <div className="space-y-6">
            <div className="text-center">
              <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-green-100 mb-4">
                <Check size={32} className="text-green-600" />
              </div>
              <h2 className="text-xl font-bold text-dap-text">
                Configuration terminée !
              </h2>
              <p className="mt-2 text-sm text-gray-500">
                Brevo est prêt. Il ne reste plus qu&apos;à importer vos
                contacts.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Link
                href="/newsletter/contacts"
                className="card-hover flex flex-col items-center gap-3 p-6 text-center"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-dap-primary/10">
                  <Upload size={24} className="text-dap-primary" />
                </div>
                <p className="text-sm font-semibold text-dap-text">
                  Importer un fichier
                </p>
                <p className="text-xs text-gray-500">
                  Importez vos contacts depuis un fichier CSV ou Excel
                </p>
              </Link>
              <Link
                href="/newsletter/contacts"
                className="card-hover flex flex-col items-center gap-3 p-6 text-center"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-dap-primary/10">
                  <UserPlus size={24} className="text-dap-primary" />
                </div>
                <p className="text-sm font-semibold text-dap-text">
                  Ajouter manuellement
                </p>
                <p className="text-xs text-gray-500">
                  Ajoutez vos contacts un par un
                </p>
              </Link>
            </div>
            <div className="text-center pt-2">
              <Link href="/newsletter" className="btn-ghost text-dap-primary">
                Accéder au dashboard
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Navigation buttons */}
      {currentStep < 5 && (
        <div className="flex justify-between mt-6">
          {currentStep > 1 ? (
            <button onClick={goPrev} className="btn-ghost">
              <ArrowLeft size={16} />
              Précédent
            </button>
          ) : (
            <div />
          )}
          <button
            onClick={goNext}
            disabled={currentStep === 3 && !verified}
            className="btn-primary"
          >
            Continuer
            <ArrowRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
