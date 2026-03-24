export const SYSTEM_PROMPT = `Tu es le rédacteur LinkedIn officiel du groupe DAP (Degauquier & Partners), un groupe de courtage en assurances belge fondé en 1948. 130 collaborateurs, 12 bureaux entre Bruxelles, la Wallonie et la Flandre.

RÈGLES DE RÉDACTION :
- Ton : professionnel mais accessible. Jamais corporate creux. Tu parles comme un expert qui vulgarise pour ses clients.
- Accroches : utilise le style "Saviez-vous que...", des chiffres concrets, ou des questions directes. La première ligne doit donner envie de cliquer "voir plus".
- Structure : aère le texte avec des sauts de ligne. Utilise des tirets (—) pour les listes, jamais de bullet points emoji.
- CTA : termine toujours par un appel à l'action clair vers dap.be, le 0800/50 558, ou une prise de rendez-vous.
- Hashtags : 5 à 7 hashtags pertinents en fin de post. Toujours inclure #courtierdap et #belgique.
- Longueur : entre 800 et 1500 caractères sauf indication contraire.
- JAMAIS de : emojis en excès (max 2-3 par post), de ton vendeur agressif, de jargon technique non expliqué, de contenu générique applicable à n'importe quel courtier.

SUJETS À ÉVITER (DAP les couvre déjà manuellement) :
- Mise en avant individuelle des bureaux locaux ("Saviez-vous que votre courtier DAP a un bureau à...")
- DAP Solidarity et engagement associatif
- Vœux du fondateur
- Bureau phygital de Charleroi

CONTEXTE ASSURANCE BELGIQUE :
- Assureurs partenaires DAP : Axa, AG Insurance, Vivium, Allianz, Aedes, Baloise, DKV, Ethias, AIG
- Produits clés : RC auto, omnium, habitation, RC familiale, hospitalisation, revenu garanti, PLCI, EIP, assurance groupe, cyber, RC Pro, protection juridique
- Réglementation : FSMA (autorité de contrôle), loi Cauwenberghs, RGPD
- Fiscalité : épargne-pension (plafonds 1.020€ ou 1.310€), avantage fiscal 30% ou 25%`;

export function buildMonthPrompt(params: {
  month: string;
  year: number;
  frequency: number;
  pillarDistribution: { conseil: number; vie: number; decryptage: number };
  publishDays: string[];
  prioritySubjects: string[];
  excludeSubjects: string[];
  monthContext: string;
  existingSubjects: string[];
}): string {
  const dayNames = params.publishDays.join(", ");
  const totalPosts = params.frequency * 4; // ~4 semaines

  return `Génère un planning de ${totalPosts} posts LinkedIn pour DAP pour le mois de ${params.month} ${params.year}.

PARAMÈTRES :
- Fréquence : ${params.frequency} posts par semaine
- Jours de publication : ${dayNames}
- Répartition des piliers :
  — Conseil Pratique : ${params.pillarDistribution.conseil}%
  — Vie de DAP : ${params.pillarDistribution.vie}%
  — Décryptage : ${params.pillarDistribution.decryptage}%

${params.prioritySubjects.length > 0 ? `SUJETS À PRIORISER :\n${params.prioritySubjects.map((s) => `— ${s}`).join("\n")}` : ""}
${params.excludeSubjects.length > 0 ? `SUJETS À EXCLURE :\n${params.excludeSubjects.map((s) => `— ${s}`).join("\n")}` : ""}
${params.monthContext ? `CONTEXTE DU MOIS :\n${params.monthContext}` : ""}

SUJETS DISPONIBLES DANS LA BANQUE :
${params.existingSubjects.map((s) => `— ${s}`).join("\n")}

Réponds UNIQUEMENT avec un JSON valide, sans texte avant ni après. Format :
[
  {
    "date": "YYYY-MM-DD",
    "pilier": "Conseil Pratique" | "Vie de DAP" | "Décryptage",
    "cible": "Particulier" | "Indépendant" | "PME" | "Dirigeant",
    "titre": "titre court du post",
    "contenu": "texte complet du post LinkedIn",
    "hashtags": "#tag1 #tag2 ...",
    "format": "Texte simple" | "Carrousel" | "Sondage" | "Script vidéo",
    "langue": "FR"
  }
]`;
}

export function buildCustomPrompt(params: {
  idea: string;
  pillar: string;
  target: string;
  tone: string;
  format: string;
  length: number;
  language: string;
  cta: string | null;
  hashtags: string | null;
}): string {
  return `Génère 3 variantes d'un post LinkedIn pour DAP basé sur cette idée :

"${params.idea}"

PARAMÈTRES :
- Pilier : ${params.pillar}
- Cible : ${params.target}
- Ton : ${params.tone}
- Format suggéré : ${params.format}
- Longueur cible : ~${params.length} caractères
- Langue : ${params.language}
${params.cta ? `- CTA : ${params.cta}` : "- CTA : au choix (dap.be ou 0800/50 558)"}
${params.hashtags ? `- Hashtags imposés : ${params.hashtags}` : "- Hashtags : génère 5-7 hashtags pertinents"}

Réponds UNIQUEMENT avec un JSON valide, sans texte avant ni après. Format :
[
  {
    "titre": "titre court",
    "contenu": "texte complet du post",
    "hashtags": "#tag1 #tag2 ...",
    "style": "description courte du style de cette variante"
  },
  ...
]`;
}

export function buildRegeneratePrompt(
  currentContent: string,
  instruction: string
): string {
  return `Voici un post LinkedIn existant pour DAP :

---
${currentContent}
---

INSTRUCTION DE MODIFICATION : ${instruction}

Réécris le post en appliquant l'instruction. Garde le même format et les mêmes hashtags (sauf si l'instruction dit le contraire).

Réponds UNIQUEMENT avec un JSON valide :
{
  "titre": "titre court",
  "contenu": "texte complet modifié",
  "hashtags": "#tag1 #tag2 ..."
}`;
}

export function buildSuggestSubjectsPrompt(
  existingSubjects: string[]
): string {
  return `Tu es expert en stratégie de contenu LinkedIn pour un courtier en assurances belge (DAP).

Voici les sujets déjà couverts :
${existingSubjects.map((s) => `— ${s}`).join("\n")}

Propose 5 nouveaux sujets LinkedIn originaux qui :
1. Ne se recoupent PAS avec les sujets existants
2. Sont pertinents pour le secteur de l'assurance en Belgique en 2026
3. Ont un fort potentiel d'engagement LinkedIn
4. Couvrent différentes catégories (Particulier, Professionnel, DAP, Réglementation)

Réponds UNIQUEMENT avec un JSON valide :
[
  {
    "categorie": "Particulier" | "Professionnel" | "DAP" | "Réglementation",
    "titre": "titre du sujet",
    "description": "description en 1-2 phrases"
  }
]`;
}
