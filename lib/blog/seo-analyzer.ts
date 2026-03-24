import type { SeoScore } from "./types";

export function analyzeSeo(params: {
  titre: string;
  metaDescription: string;
  contenu: string;
  motsCles: string[];
}): SeoScore {
  const { titre, metaDescription, contenu, motsCles } = params;
  const contenuLower = contenu.toLowerCase();
  const titreLower = titre.toLowerCase();
  const motPrincipal = motsCles[0]?.toLowerCase() || "";

  // 1. Titre
  let titreScore = 0;
  let titreMsg = "";
  if (titre.length >= 30 && titre.length <= 60) {
    titreScore += 40;
    titreMsg = `Longueur OK (${titre.length} car.)`;
  } else if (titre.length > 0) {
    titreScore += 20;
    titreMsg = titre.length < 30
      ? `Trop court (${titre.length}/30-60 car.)`
      : `Trop long (${titre.length}/60 car. max)`;
  } else {
    titreMsg = "Titre manquant";
  }
  if (motPrincipal && titreLower.includes(motPrincipal)) {
    titreScore += 60;
    titreMsg += " — mot-clé présent";
  } else if (motPrincipal) {
    titreMsg += " — mot-clé absent du titre";
  }

  // 2. Meta description
  let metaScore = 0;
  let metaMsg = "";
  if (metaDescription.length >= 120 && metaDescription.length <= 160) {
    metaScore += 50;
    metaMsg = `Longueur OK (${metaDescription.length} car.)`;
  } else if (metaDescription.length > 0) {
    metaScore += 25;
    metaMsg = metaDescription.length < 120
      ? `Trop court (${metaDescription.length}/120-160 car.)`
      : `Trop long (${metaDescription.length}/160 car. max)`;
  } else {
    metaMsg = "Meta description manquante";
  }
  if (motPrincipal && metaDescription.toLowerCase().includes(motPrincipal)) {
    metaScore += 50;
    metaMsg += " — mot-clé présent";
  } else if (motPrincipal) {
    metaMsg += " — mot-clé absent";
  }

  // 3. Contenu (longueur)
  const mots = contenu.split(/\s+/).filter(Boolean).length;
  let contenuScore = 0;
  let contenuMsg = "";
  if (mots >= 800 && mots <= 1500) {
    contenuScore = 100;
    contenuMsg = `${mots} mots — longueur idéale`;
  } else if (mots >= 500) {
    contenuScore = 70;
    contenuMsg = `${mots} mots — un peu court, viser 800+`;
  } else if (mots >= 300) {
    contenuScore = 40;
    contenuMsg = `${mots} mots — trop court pour le SEO`;
  } else {
    contenuScore = 10;
    contenuMsg = `${mots} mots — contenu insuffisant`;
  }

  // 4. Mots-clés (densité)
  let motsScore = 0;
  let motsMsg = "";
  if (motPrincipal && mots > 0) {
    const regex = new RegExp(motPrincipal.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
    const occurrences = (contenuLower.match(regex) || []).length;
    const densite = (occurrences / mots) * 100;
    if (densite >= 0.5 && densite <= 2.5) {
      motsScore = 100;
      motsMsg = `"${motPrincipal}" — densité ${densite.toFixed(1)}% (${occurrences}x)`;
    } else if (densite > 0) {
      motsScore = 50;
      motsMsg = densite < 0.5
        ? `"${motPrincipal}" — densité faible ${densite.toFixed(1)}% (${occurrences}x)`
        : `"${motPrincipal}" — sur-optimisé ${densite.toFixed(1)}% (${occurrences}x)`;
    } else {
      motsScore = 0;
      motsMsg = `"${motPrincipal}" absent du contenu`;
    }
  } else {
    motsMsg = "Aucun mot-clé défini";
  }

  // 5. Structure (H2/H3)
  const h2Count = (contenu.match(/^##\s/gm) || []).length;
  const h3Count = (contenu.match(/^###\s/gm) || []).length;
  let structureScore = 0;
  let structureMsg = "";
  if (h2Count >= 3) {
    structureScore += 60;
    structureMsg = `${h2Count} H2`;
  } else if (h2Count >= 1) {
    structureScore += 30;
    structureMsg = `${h2Count} H2 (viser 3+)`;
  } else {
    structureMsg = "Aucun H2 — structurez avec des sous-titres";
  }
  if (h3Count >= 1) {
    structureScore += 40;
    structureMsg += `, ${h3Count} H3`;
  }

  // 6. Liens
  const liens = (contenu.match(/\[.*?\]\(.*?\)/g) || []).length;
  const liensInternes = (contenu.match(/\[.*?\]\(\/.*?\)/g) || []).length;
  let liensScore = 0;
  let liensMsg = "";
  if (liensInternes >= 2) {
    liensScore += 60;
    liensMsg = `${liensInternes} liens internes`;
  } else if (liensInternes >= 1) {
    liensScore += 30;
    liensMsg = `${liensInternes} lien interne (viser 2-3)`;
  } else {
    liensMsg = "Aucun lien interne — ajoutez des liens vers dap.be";
  }
  if (liens > liensInternes) {
    liensScore += 40;
    liensMsg += `, ${liens - liensInternes} externes`;
  }

  const global = Math.round(
    (titreScore * 0.2 + metaScore * 0.15 + contenuScore * 0.2 + motsScore * 0.2 + structureScore * 0.15 + liensScore * 0.1)
  );

  return {
    global,
    titre: { score: titreScore, message: titreMsg },
    meta: { score: metaScore, message: metaMsg },
    contenu: { score: contenuScore, message: contenuMsg },
    motsCles: { score: motsScore, message: motsMsg },
    structure: { score: structureScore, message: structureMsg },
    liens: { score: liensScore, message: liensMsg },
  };
}
