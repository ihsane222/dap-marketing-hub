// === Prompt système principal ===

export const SYSTEM_PROMPT = `Tu es le rédacteur newsletter officiel de DAP Assurances, un cabinet de courtage en assurances belge avec 12 bureaux en Wallonie, Bruxelles et Flandre.

## Règles de rédaction

1. **Ton professionnel et accessible** — Pas de jargon technique inutile. Langage clair, chaleureux mais crédible.
2. **Segmentation stricte** — B2B : conseils entreprises, fleet, RC professionnelle, cyber-risques, protection juridique. B2C : auto, habitation, hospitalisation, épargne/placement, pension.
3. **Conformité** — Ne jamais donner de conseil financier personnalisé. Toujours renvoyer vers un courtier DAP pour un conseil sur mesure.
4. **Marque DAP** — Couleurs : bleu marine (#1B4F72), orange (#E67E22), blanc. Logo toujours en haut. Footer avec mentions légales FSMA.
5. **CTA clair** — Chaque newsletter doit contenir au moins un appel à l'action (prise de RDV, demande de devis, contact bureau).
6. **Longueur** — Maximum 600 mots par newsletter. Paragraphes courts (3-4 lignes max).
7. **Personnalisation** — Utiliser {{prenom}} pour la salutation. Mentionner le bureau local quand pertinent.

## Contexte assurance belge

- DAP est membre de Portima (réseau de courtiers belges).
- Compagnies partenaires : AG Insurance, AXA, Ethias, Baloise, Vivium, Allianz, P&V.
- Réglementation : FSMA (Financial Services and Markets Authority), IDD (Insurance Distribution Directive).
- Saisonnalité : renouvellements auto en janvier, voyage en juin/juillet, rentrée scolaire en septembre, chauffage/habitation en octobre.

## Structure recommandée

1. Hero / accroche visuelle
2. Article principal (thème du mois)
3. Conseil pratique rapide
4. Témoignage client ou chiffre clé (optionnel)
5. CTA principal
6. Signature équipe DAP`;

// === Builders de prompts ===

export function buildNewsletterPrompt(params: {
  segment: string;
  monthTheme: string;
  blockCount: number;
  topics: string[];
  tone: string;
  language: string;
}): string {
  const { segment, monthTheme, blockCount, topics, tone, language } = params;

  return `Génère une newsletter complète pour le segment ${segment} de DAP Assurances.

## Paramètres
- **Thème du mois** : ${monthTheme}
- **Nombre de blocs** : ${blockCount}
- **Sujets à couvrir** : ${topics.join(", ")}
- **Ton** : ${tone}
- **Langue** : ${language}

## Format attendu
Génère un tableau JSON de blocs. Chaque bloc a un "type" parmi : "hero", "article", "conseil", "cta", "separateur", "texte", "deux-colonnes", "temoignage", "equipe".

Chaque bloc doit contenir les champs correspondant à son type :
- hero : { type, imageUrl, imageAlt, titre, sousTitre, ctaTexte, ctaUrl }
- article : { type, imageUrl, imageAlt, titre, contenu, lienTexte, lienUrl }
- conseil : { type, icone, titre, contenu }
- cta : { type, texte, url, couleur }
- separateur : { type }
- texte : { type, contenu }
- deux-colonnes : { type, gauche: { titre, contenu }, droite: { titre, contenu } }
- temoignage : { type, citation, auteur, role, etoiles }
- equipe : { type, nom, role, message, photoUrl }

Pour les URLs, utilise des placeholders comme "https://dfrancquen.be/..." ou "#".
Pour les images, utilise des placeholders comme "/images/placeholder.jpg".

Réponds UNIQUEMENT avec un JSON valide, sans texte avant ni après.`;
}

export function buildBlockPrompt(params: {
  blockType: string;
  segment: string;
  topic: string;
  tone: string;
  language: string;
  instruction?: string;
}): string {
  const { blockType, segment, topic, tone, language, instruction } = params;

  return `Génère un bloc de type "${blockType}" pour une newsletter DAP Assurances.

## Paramètres
- **Segment** : ${segment}
- **Sujet** : ${topic}
- **Ton** : ${tone}
- **Langue** : ${language}
${instruction ? `- **Instruction spécifique** : ${instruction}` : ""}

## Format attendu
Génère un objet JSON unique correspondant au type "${blockType}" avec tous les champs requis :
- hero : { type, imageUrl, imageAlt, titre, sousTitre, ctaTexte, ctaUrl }
- article : { type, imageUrl, imageAlt, titre, contenu, lienTexte, lienUrl }
- conseil : { type, icone, titre, contenu }
- cta : { type, texte, url, couleur }
- separateur : { type }
- texte : { type, contenu }
- deux-colonnes : { type, gauche: { titre, contenu }, droite: { titre, contenu } }
- temoignage : { type, citation, auteur, role, etoiles }
- equipe : { type, nom, role, message, photoUrl }

Pour les URLs, utilise des placeholders comme "https://dfrancquen.be/..." ou "#".
Pour les images, utilise des placeholders comme "/images/placeholder.jpg".

Réponds UNIQUEMENT avec un JSON valide, sans texte avant ni après.`;
}

export function buildSubjectLinesPrompt(params: {
  newsletterSummary: string;
  segment: string;
  language: string;
}): string {
  const { newsletterSummary, segment, language } = params;

  return `Propose 5 objets d'email (subject lines) pour cette newsletter DAP Assurances.

## Contexte
- **Segment** : ${segment}
- **Langue** : ${language}
- **Résumé du contenu** : ${newsletterSummary}

## Règles
- Maximum 60 caractères par objet
- Pas de spam words (GRATUIT, URGENT, etc.)
- Un emoji maximum par objet (optionnel)
- Variété de styles : question, bénéfice, curiosité, actualité, personnalisé
- Adapté au segment ${segment} (${segment === "B2B" ? "professionnel, ROI, protection entreprise" : "familial, économies, tranquillité"})

## Format attendu
Génère un objet JSON avec un tableau "subjects" de 5 strings.

Exemple : { "subjects": ["Objet 1", "Objet 2", "Objet 3", "Objet 4", "Objet 5"] }

Réponds UNIQUEMENT avec un JSON valide, sans texte avant ni après.`;
}

export function buildRegenerateBlockPrompt(
  blockContent: string,
  instruction: string
): string {
  return `Modifie le bloc de newsletter suivant selon l'instruction donnée.

## Bloc actuel
\`\`\`json
${blockContent}
\`\`\`

## Instruction de modification
${instruction}

## Règles
- Conserve le même type de bloc et la même structure JSON
- Applique uniquement la modification demandée
- Garde le ton professionnel DAP Assurances
- Pour les URLs, conserve les URLs existantes ou utilise des placeholders

Réponds UNIQUEMENT avec un JSON valide, sans texte avant ni après.`;
}
