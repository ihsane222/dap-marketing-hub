// === Types principaux DAP Newsletter Studio ===

export type Segment = "B2B" | "B2C" | "Tous";
export type Langue = "FR" | "NL" | "EN";
export type ContactStatut = "actif" | "désabonné" | "bounced";
export type NewsletterStatut = "brouillon" | "programmée" | "envoyée";
export type ContactSource = "import" | "formulaire" | "portima";

export type Bureau =
  | "Saint-Gilles"
  | "Uccle"
  | "Rhode-Saint-Genèse"
  | "Eupen"
  | "Liège"
  | "Leuze"
  | "Mons"
  | "Anvers"
  | "Nivelles"
  | "Wavre"
  | "Namur"
  | "Charleroi";

export interface Contact {
  id: string;
  email: string;
  prenom: string;
  nom: string;
  type: "B2B" | "B2C";
  entreprise: string;
  secteur_activite: string;
  langue: Langue;
  bureau_dap: Bureau | string;
  date_ajout: string;
  statut: ContactStatut;
  tags: string; // comma-separated
  source: ContactSource;
}

export interface Newsletter {
  id: string;
  date_envoi: string;
  objet: string;
  segment: Segment;
  contenu_html: string;
  contenu_text: string;
  statut: NewsletterStatut;
  langue: Langue;
  nombre_destinataires: number;
}

export interface NewsletterMetrique {
  newsletter_id: string;
  date: string;
  envoyes: number;
  delivres: number;
  ouverts: number;
  cliques: number;
  desabonnes: number;
  taux_ouverture: number;
  taux_clic: number;
  bounces: number;
}

export interface EmailTemplate {
  id: string;
  nom: string;
  type: Segment;
  contenu_html: string; // JSON string of blocks
  description: string;
  date_creation: string;
}

export interface HistoriqueEntry {
  id: string;
  date: string;
  action: string;
  newsletter_id: string;
  details: string;
}

export interface ConfigEntry {
  cle: string;
  valeur: string;
}

// === Bloc types pour l'éditeur ===

export type BlocType =
  | "hero"
  | "article"
  | "conseil"
  | "cta"
  | "separateur"
  | "texte"
  | "deux-colonnes"
  | "temoignage"
  | "equipe";

export interface BlocHero {
  type: "hero";
  id: string;
  imageUrl: string;
  imageAlt: string;
  titre: string;
  sousTitre: string;
  ctaTexte: string;
  ctaUrl: string;
}

export interface BlocArticle {
  type: "article";
  id: string;
  imageUrl: string;
  imageAlt: string;
  titre: string;
  contenu: string;
  lienTexte: string;
  lienUrl: string;
}

export interface BlocConseil {
  type: "conseil";
  id: string;
  icone: string; // emoji or lucide icon name
  titre: string;
  contenu: string;
}

export interface BlocCTA {
  type: "cta";
  id: string;
  texte: string;
  url: string;
  couleur: string; // hex color
}

export interface BlocSeparateur {
  type: "separateur";
  id: string;
}

export interface BlocTexte {
  type: "texte";
  id: string;
  contenu: string; // HTML content
}

export interface BlocDeuxColonnes {
  type: "deux-colonnes";
  id: string;
  gauche: { titre: string; contenu: string };
  droite: { titre: string; contenu: string };
}

export interface BlocTemoignage {
  type: "temoignage";
  id: string;
  citation: string;
  auteur: string;
  role: string;
  etoiles: number; // 1-5
}

export interface BlocEquipe {
  type: "equipe";
  id: string;
  nom: string;
  role: string;
  message: string;
  photoUrl: string;
}

export type Bloc =
  | BlocHero
  | BlocArticle
  | BlocConseil
  | BlocCTA
  | BlocSeparateur
  | BlocTexte
  | BlocDeuxColonnes
  | BlocTemoignage
  | BlocEquipe;

// === Couleurs segments ===

export const SEGMENT_COLORS: Record<Segment, string> = {
  B2B: "#E67E22",
  B2C: "#2E86C1",
  Tous: "#1B4F72",
};

export const STATUT_COLORS: Record<NewsletterStatut, string> = {
  brouillon: "#95A5A6",
  programmée: "#2E86C1",
  envoyée: "#27AE60",
};

export const CONTACT_STATUT_COLORS: Record<ContactStatut, string> = {
  actif: "#27AE60",
  désabonné: "#E74C3C",
  bounced: "#95A5A6",
};

export const BLOC_LABELS: Record<BlocType, string> = {
  hero: "Héro",
  article: "Article",
  conseil: "Conseil pratique",
  cta: "Bouton CTA",
  separateur: "Séparateur",
  texte: "Texte libre",
  "deux-colonnes": "2 Colonnes",
  temoignage: "Témoignage",
  equipe: "Équipe",
};
