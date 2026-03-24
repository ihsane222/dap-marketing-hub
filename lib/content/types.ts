// === Types principaux DAP Content Studio ===

export type Pilier = "Conseil Pratique" | "Vie de DAP" | "Décryptage";
export type StatutPost = "brouillon" | "validé" | "programmé" | "publié";
export type StatutSujet = "disponible" | "utilisé" | "archivé";
export type Categorie = "Particulier" | "Professionnel" | "DAP" | "Réglementation";
export type Cible = "Particulier" | "Indépendant" | "PME" | "Dirigeant";
export type Ton = "Pédagogique" | "Corporate" | "Décontracté" | "Inspirant";
export type FormatPost = "Texte simple" | "Carrousel" | "Sondage" | "Script vidéo";
export type Langue = "FR" | "NL" | "EN";

export interface Post {
  id: string;
  date: string; // ISO date
  pilier: Pilier;
  cible: Cible;
  titre: string;
  contenu: string;
  hashtags: string;
  format: FormatPost;
  statut: StatutPost;
  url_linkedin: string;
  langue: Langue;
}

export interface Sujet {
  id: string;
  categorie: Categorie;
  titre: string;
  description: string;
  statut: StatutSujet;
  date_derniere_utilisation: string;
}

export interface Metrique {
  date: string;
  post_id: string;
  impressions: number;
  likes: number;
  commentaires: number;
  partages: number;
  clics: number;
  followers_total: number;
}

export interface ConfigEntry {
  cle: string;
  valeur: string;
}

export interface HistoriqueEntry {
  id: string;
  date: string;
  action: "génération" | "modification" | "publication";
  post_id: string;
  details: string;
}

// === Params API ===

export interface GenerateMonthParams {
  month: number;
  year: number;
  frequency: number; // posts par semaine
  pillarDistribution: { conseil: number; vie: number; decryptage: number };
  publishDays: number[]; // 0=dim, 1=lun, ..., 5=ven
  prioritySubjects: string[];
  excludeSubjects: string[];
  monthContext: string;
}

export interface GenerateCustomParams {
  idea: string;
  pillar: Pilier;
  target: Cible;
  tone: Ton;
  format: FormatPost;
  length: number;
  language: Langue;
  cta: string | null;
  hashtags: string | null;
}

export interface RegenerateParams {
  postId: string;
  instruction: string;
}

// === Couleurs piliers ===

export const PILIER_COLORS: Record<Pilier, string> = {
  "Conseil Pratique": "#2E86C1",
  "Vie de DAP": "#E67E22",
  "Décryptage": "#8E44AD",
};

export const CATEGORIE_COLORS: Record<Categorie, string> = {
  Particulier: "#2E86C1",
  Professionnel: "#E67E22",
  DAP: "#27AE60",
  Réglementation: "#8E44AD",
};

export const STATUT_COLORS: Record<StatutPost, string> = {
  brouillon: "#95A5A6",
  validé: "#27AE60",
  programmé: "#2E86C1",
  publié: "#1B4F72",
};
