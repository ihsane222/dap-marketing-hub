// === Types principaux DAP Blog Studio ===

export type BlogCategorie = "Conseil" | "Actualité" | "Réglementation" | "Guide";
export type TypeContenu = "actu" | "evergreen";
export type CibleBlog = "B2B" | "B2C" | "Tous";
export type StatutArticle = "idée" | "brouillon" | "validé" | "publié";
export type StatutVeille = "nouveau" | "lu" | "utilisé" | "ignoré";
export type Langue = "FR" | "NL" | "EN";

export type ThemeEvergreen = "Auto" | "Habitation" | "Indépendants" | "Vie" | "Sinistres";
export type CategorieEvergreen = "Guide" | "Comparatif" | "FAQ" | "Décryptage" | "Checklist";
export type VolumeRecherche = "Élevé" | "Moyen" | "Faible";
export type DifficulteSeo = "Facile" | "Moyen" | "Difficile";
export type Saisonnalite = "toute_année" | "printemps" | "été" | "automne" | "hiver";
export type StatutEvergreen = "disponible" | "en_cours" | "publié";
export type StatutDigest = "brouillon" | "envoyé" | "programmé";

export interface Article {
  id: string;
  date_publication: string;
  titre: string;
  slug: string;
  categorie: BlogCategorie;
  type_contenu: TypeContenu;
  cible: CibleBlog;
  meta_description: string;
  contenu_markdown: string;
  mots_cles_seo: string;
  statut: StatutArticle;
  url_wordpress: string;
  langue: Langue;
  source_actu: string;
}

export interface VeilleItem {
  id: string;
  date_collecte: string;
  source: string;
  titre_original: string;
  url_source: string;
  resume: string;
  tags: string;
  pertinence_score: number;
  statut: StatutVeille;
  idee_article_proposee: string;
}

export interface SourceRSS {
  id: string;
  nom: string;
  url_rss: string;
  categorie: string;
  langue: Langue;
  actif: boolean;
  derniere_collecte: string;
}

export interface SujetEvergreen {
  id: string;
  theme: ThemeEvergreen;
  titre_seo: string;
  mots_cles: string;
  categorie: CategorieEvergreen;
  cible: CibleBlog;
  volume_recherche_estime: VolumeRecherche;
  difficulte_seo: DifficulteSeo;
  saisonnalite: Saisonnalite;
  statut: StatutEvergreen;
  article_id: string;
}

export interface MetriqueArticle {
  article_id: string;
  date: string;
  vues: number;
  temps_lecture_moyen: number;
  taux_rebond: number;
  position_google_moyenne: number;
  mot_cle_principal: string;
  clics_cta: number;
}

export interface Digest {
  id: string;
  date_envoi: string;
  titre: string;
  contenu_html: string;
  actus_ids: string;
  liste_diffusion: string;
  nombre_destinataires: number;
  statut: StatutDigest;
}

export interface ListeInterne {
  id: string;
  nom_liste: string;
  description: string;
  emails: string;
  date_creation: string;
}

export interface ConfigEntry {
  cle: string;
  valeur: string;
}

export interface HistoriqueEntry {
  id: string;
  date: string;
  action: string;
  article_id: string;
  details: string;
}

// === Idée d'article suggérée par l'IA ===

export interface IdeeArticle {
  titre: string;
  source_actu?: string;
  angle_dap: string;
  categorie: BlogCategorie;
  cible: CibleBlog;
  mots_cles: string[];
  urgence: "urgent" | "normal" | "evergreen";
}

// === Score SEO ===

export interface SeoScore {
  global: number;
  titre: { score: number; message: string };
  meta: { score: number; message: string };
  contenu: { score: number; message: string };
  motsCles: { score: number; message: string };
  structure: { score: number; message: string };
  liens: { score: number; message: string };
}

// === Couleurs ===

export const BLOG_CATEGORIE_COLORS: Record<BlogCategorie, string> = {
  Conseil: "#2E86C1",
  Actualité: "#E67E22",
  Réglementation: "#8E44AD",
  Guide: "#27AE60",
};

export const STATUT_ARTICLE_COLORS: Record<StatutArticle, string> = {
  idée: "#95A5A6",
  brouillon: "#E67E22",
  validé: "#2E86C1",
  publié: "#27AE60",
};

export const STATUT_VEILLE_COLORS: Record<StatutVeille, string> = {
  nouveau: "#2E86C1",
  lu: "#95A5A6",
  utilisé: "#27AE60",
  ignoré: "#E74C3C",
};

export const VOLUME_COLORS: Record<VolumeRecherche, string> = {
  Élevé: "#27AE60",
  Moyen: "#E67E22",
  Faible: "#95A5A6",
};

export const DIFFICULTE_COLORS: Record<DifficulteSeo, string> = {
  Facile: "#27AE60",
  Moyen: "#E67E22",
  Difficile: "#E74C3C",
};

export const SOURCE_COLORS: Record<string, string> = {
  FSMA: "#E74C3C",
  Assuralia: "#27AE60",
  "L'Echo": "#2E86C1",
  "Trends-Tendances": "#8E44AD",
  "RTBF Info": "#1B4F72",
  "Test-Achats": "#E67E22",
  Feprabel: "#D35400",
  "Moniteur Belge": "#2C3E50",
  "Google Alerts": "#4285F4",
  Autre: "#95A5A6",
};
