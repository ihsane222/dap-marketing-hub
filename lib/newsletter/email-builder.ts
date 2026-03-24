/**
 * Email HTML Builder — Transforme les blocs de l'éditeur en HTML email compatible.
 *
 * RÈGLES HTML EMAIL :
 * - Tables HTML uniquement (pas de flexbox/grid)
 * - CSS inline obligatoire sur chaque élément
 * - Largeur max 600px, centré
 * - Polices : Arial, Helvetica, sans-serif
 * - Images avec alt text et dimensions explicites
 * - Boutons CTA : table + lien stylé (pas de <button>)
 * - bgcolor sur <td> (plus fiable que CSS background-color)
 */

import type { Bloc } from "./types";

// === Couleurs & config ===
const PRIMARY = "#1B4F72";
const SECONDARY = "#2E86C1";
const ACCENT = "#27AE60";
const BG = "#F4F4F4";
const WHITE = "#FFFFFF";
const TEXT = "#2C3E50";
const TEXT_LIGHT = "#7F8C8D";
const BORDER = "#E5E7EB";
const FONT = "Arial, Helvetica, sans-serif";

// === Building blocks ===

function wrapInTable(content: string, bgColor = WHITE): string {
  return `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">
  <tr><td bgcolor="${bgColor}" style="padding:0;">${content}</td></tr>
</table>`;
}

function buildHero(bloc: Extract<Bloc, { type: "hero" }>): string {
  const imgHtml = bloc.imageUrl
    ? `<img src="${bloc.imageUrl}" alt="${bloc.imageAlt || ""}" width="600" style="display:block;width:100%;max-width:600px;height:auto;" />`
    : `<table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="${PRIMARY}" style="height:200px;text-align:center;color:#ffffff;font-family:${FONT};font-size:14px;">Image newsletter</td></tr></table>`;

  const ctaHtml = bloc.ctaTexte
    ? `<table cellpadding="0" cellspacing="0" border="0" style="margin:0 auto;">
        <tr>
          <td align="center" bgcolor="${ACCENT}" style="border-radius:6px;">
            <a href="${bloc.ctaUrl || "#"}" target="_blank" style="display:inline-block;padding:14px 32px;font-family:${FONT};font-size:16px;color:#ffffff;text-decoration:none;font-weight:bold;">
              ${bloc.ctaTexte}
            </a>
          </td>
        </tr>
      </table>`
    : "";

  return `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">
  <tr><td style="padding:0;">${imgHtml}</td></tr>
  <tr><td style="padding:30px 40px 10px;text-align:center;">
    <h1 style="margin:0;font-family:${FONT};font-size:28px;line-height:1.3;color:${PRIMARY};font-weight:bold;">${bloc.titre || ""}</h1>
  </td></tr>
  ${bloc.sousTitre ? `<tr><td style="padding:8px 40px 20px;text-align:center;">
    <p style="margin:0;font-family:${FONT};font-size:16px;line-height:1.5;color:${TEXT_LIGHT};">${bloc.sousTitre}</p>
  </td></tr>` : ""}
  ${ctaHtml ? `<tr><td style="padding:10px 40px 30px;text-align:center;">${ctaHtml}</td></tr>` : ""}
</table>`;
}

function buildArticle(bloc: Extract<Bloc, { type: "article" }>): string {
  const imgCell = bloc.imageUrl
    ? `<td width="200" valign="top" style="padding:0 20px 0 0;">
        <img src="${bloc.imageUrl}" alt="${bloc.imageAlt || ""}" width="200" style="display:block;width:200px;height:auto;border-radius:8px;" />
      </td>`
    : `<td width="200" valign="top" style="padding:0 20px 0 0;">
        <table width="200" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="#EBF5FB" style="height:140px;border-radius:8px;text-align:center;font-family:${FONT};font-size:12px;color:${TEXT_LIGHT};">Image</td></tr></table>
      </td>`;

  const linkHtml = bloc.lienTexte
    ? `<p style="margin:12px 0 0;font-family:${FONT};font-size:14px;">
        <a href="${bloc.lienUrl || "#"}" target="_blank" style="color:${SECONDARY};text-decoration:none;font-weight:600;">${bloc.lienTexte} →</a>
      </p>`
    : "";

  return `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">
  <tr><td style="padding:30px 40px;">
    <table width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr>
        ${imgCell}
        <td valign="top">
          <h2 style="margin:0 0 10px;font-family:${FONT};font-size:20px;line-height:1.3;color:${PRIMARY};font-weight:bold;">${bloc.titre || ""}</h2>
          <p style="margin:0;font-family:${FONT};font-size:14px;line-height:1.6;color:${TEXT};">${(bloc.contenu || "").replace(/\n/g, "<br/>")}</p>
          ${linkHtml}
        </td>
      </tr>
    </table>
  </td></tr>
</table>`;
}

function buildConseil(bloc: Extract<Bloc, { type: "conseil" }>): string {
  return `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">
  <tr><td style="padding:15px 40px;">
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #D5F5E3;border-radius:8px;border-collapse:collapse;">
      <tr>
        <td width="60" valign="top" bgcolor="#D5F5E3" style="padding:20px;text-align:center;font-size:28px;border-radius:8px 0 0 8px;">
          ${bloc.icone || "💡"}
        </td>
        <td style="padding:20px;">
          <h3 style="margin:0 0 8px;font-family:${FONT};font-size:16px;color:${ACCENT};font-weight:bold;">${bloc.titre || "Conseil pratique"}</h3>
          <p style="margin:0;font-family:${FONT};font-size:14px;line-height:1.5;color:${TEXT};">${(bloc.contenu || "").replace(/\n/g, "<br/>")}</p>
        </td>
      </tr>
    </table>
  </td></tr>
</table>`;
}

function buildCTA(bloc: Extract<Bloc, { type: "cta" }>): string {
  const color = bloc.couleur || PRIMARY;
  return `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">
  <tr><td style="padding:25px 40px;text-align:center;">
    <table cellpadding="0" cellspacing="0" border="0" style="margin:0 auto;">
      <tr>
        <td align="center" bgcolor="${color}" style="border-radius:6px;">
          <!--[if mso]>
          <v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="${bloc.url || "#"}" style="height:48px;v-text-anchor:middle;width:240px;" arcsize="13%" strokecolor="${color}" fillcolor="${color}">
          <w:anchorlock/>
          <center style="color:#ffffff;font-family:${FONT};font-size:16px;font-weight:bold;">${bloc.texte || "En savoir plus"}</center>
          </v:roundrect>
          <![endif]-->
          <!--[if !mso]><!-->
          <a href="${bloc.url || "#"}" target="_blank" style="display:inline-block;padding:14px 40px;font-family:${FONT};font-size:16px;color:#ffffff;text-decoration:none;font-weight:bold;">
            ${bloc.texte || "En savoir plus"}
          </a>
          <!--<![endif]-->
        </td>
      </tr>
    </table>
  </td></tr>
</table>`;
}

function buildSeparateur(): string {
  return `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">
  <tr><td style="padding:10px 40px;">
    <table width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr><td style="border-bottom:1px solid ${BORDER};font-size:1px;line-height:1px;">&nbsp;</td></tr>
    </table>
  </td></tr>
</table>`;
}

function buildTexte(bloc: Extract<Bloc, { type: "texte" }>): string {
  return `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">
  <tr><td style="padding:20px 40px;">
    <div style="font-family:${FONT};font-size:14px;line-height:1.7;color:${TEXT};">
      ${(bloc.contenu || "").replace(/\n/g, "<br/>")}
    </div>
  </td></tr>
</table>`;
}

function buildDeuxColonnes(bloc: Extract<Bloc, { type: "deux-colonnes" }>): string {
  return `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">
  <tr><td style="padding:20px 40px;">
    <table width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td width="48%" valign="top" style="padding-right:2%;">
          <h3 style="margin:0 0 8px;font-family:${FONT};font-size:16px;color:${PRIMARY};font-weight:bold;">${bloc.gauche?.titre || ""}</h3>
          <p style="margin:0;font-family:${FONT};font-size:14px;line-height:1.5;color:${TEXT};">${(bloc.gauche?.contenu || "").replace(/\n/g, "<br/>")}</p>
        </td>
        <td width="4%" style="font-size:1px;">&nbsp;</td>
        <td width="48%" valign="top">
          <h3 style="margin:0 0 8px;font-family:${FONT};font-size:16px;color:${PRIMARY};font-weight:bold;">${bloc.droite?.titre || ""}</h3>
          <p style="margin:0;font-family:${FONT};font-size:14px;line-height:1.5;color:${TEXT};">${(bloc.droite?.contenu || "").replace(/\n/g, "<br/>")}</p>
        </td>
      </tr>
    </table>
  </td></tr>
</table>`;
}

function buildTemoignage(bloc: Extract<Bloc, { type: "temoignage" }>): string {
  const stars = "★".repeat(bloc.etoiles || 5) + "☆".repeat(5 - (bloc.etoiles || 5));
  return `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">
  <tr><td style="padding:20px 40px;">
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid ${BORDER};border-radius:8px;border-collapse:collapse;">
      <tr><td style="padding:25px 30px;">
        <p style="margin:0 0 12px;font-family:${FONT};font-size:20px;color:#F39C12;">${stars}</p>
        <p style="margin:0 0 15px;font-family:${FONT};font-size:15px;line-height:1.6;color:${TEXT};font-style:italic;">
          "${(bloc.citation || "").replace(/\n/g, "<br/>")}"
        </p>
        <p style="margin:0;font-family:${FONT};font-size:13px;color:${TEXT_LIGHT};font-weight:600;">
          ${bloc.auteur || "Client DAP"}${bloc.role ? ` — ${bloc.role}` : ""}
        </p>
      </td></tr>
    </table>
  </td></tr>
</table>`;
}

function buildEquipe(bloc: Extract<Bloc, { type: "equipe" }>): string {
  const photoHtml = bloc.photoUrl
    ? `<img src="${bloc.photoUrl}" alt="${bloc.nom || ""}" width="80" height="80" style="display:block;width:80px;height:80px;border-radius:50%;object-fit:cover;" />`
    : `<table width="80" cellpadding="0" cellspacing="0" border="0"><tr><td width="80" height="80" bgcolor="#EBF5FB" style="border-radius:50%;text-align:center;font-family:${FONT};font-size:24px;color:${PRIMARY};font-weight:bold;">${(bloc.nom || "D")[0]}</td></tr></table>`;

  return `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">
  <tr><td style="padding:20px 40px;">
    <table width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td width="100" valign="top" style="padding-right:20px;">${photoHtml}</td>
        <td valign="top">
          <h3 style="margin:0 0 2px;font-family:${FONT};font-size:16px;color:${PRIMARY};font-weight:bold;">${bloc.nom || ""}</h3>
          <p style="margin:0 0 10px;font-family:${FONT};font-size:13px;color:${TEXT_LIGHT};">${bloc.role || ""}</p>
          <p style="margin:0;font-family:${FONT};font-size:14px;line-height:1.5;color:${TEXT};">${(bloc.message || "").replace(/\n/g, "<br/>")}</p>
        </td>
      </tr>
    </table>
  </td></tr>
</table>`;
}

// === Header & Footer ===

function buildHeader(): string {
  return `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">
  <tr><td bgcolor="${PRIMARY}" style="padding:20px 40px;">
    <table width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td>
          <table cellpadding="0" cellspacing="0" border="0">
            <tr>
              <td width="40" height="40" bgcolor="#FFFFFF" style="border-radius:8px;text-align:center;font-family:${FONT};font-size:14px;font-weight:bold;color:${PRIMARY};">DAP</td>
              <td style="padding-left:12px;">
                <span style="font-family:${FONT};font-size:18px;color:#ffffff;font-weight:bold;">Degauquier &amp; Partners</span>
              </td>
            </tr>
          </table>
        </td>
        <td align="right">
          <a href="https://dap.be" target="_blank" style="font-family:${FONT};font-size:13px;color:#ffffff;text-decoration:none;">dap.be</a>
        </td>
      </tr>
    </table>
  </td></tr>
</table>`;
}

function buildFooter(unsubscribeUrl = "{{unsubscribe}}"): string {
  return `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">
  <tr><td style="padding:10px 40px;">
    <table width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr><td style="border-bottom:1px solid ${BORDER};font-size:1px;line-height:1px;">&nbsp;</td></tr>
    </table>
  </td></tr>
  <tr><td style="padding:20px 40px 30px;text-align:center;">
    <p style="margin:0 0 8px;font-family:${FONT};font-size:13px;color:${TEXT_LIGHT};line-height:1.5;">
      <strong>Degauquier &amp; Partners</strong><br/>
      Rue de la Victoire 200, 1060 Saint-Gilles<br/>
      Tél : 0800/50 558 · <a href="https://dap.be" style="color:${SECONDARY};text-decoration:none;">dap.be</a>
    </p>
    <p style="margin:12px 0 0;font-family:${FONT};font-size:11px;color:#BDC3C7;">
      Vous recevez cet email car vous êtes client ou prospect de DAP.<br/>
      <a href="${unsubscribeUrl}" style="color:#BDC3C7;text-decoration:underline;">Se désabonner</a> ·
      <a href="{{mirror}}" style="color:#BDC3C7;text-decoration:underline;">Voir en ligne</a>
    </p>
  </td></tr>
</table>`;
}

// === Block router ===

function buildBlock(bloc: Bloc): string {
  switch (bloc.type) {
    case "hero":
      return buildHero(bloc);
    case "article":
      return buildArticle(bloc);
    case "conseil":
      return buildConseil(bloc);
    case "cta":
      return buildCTA(bloc);
    case "separateur":
      return buildSeparateur();
    case "texte":
      return buildTexte(bloc);
    case "deux-colonnes":
      return buildDeuxColonnes(bloc);
    case "temoignage":
      return buildTemoignage(bloc);
    case "equipe":
      return buildEquipe(bloc);
    default:
      return "";
  }
}

// === Main export ===

export function buildEmailHTML(blocks: Bloc[]): string {
  const blocksHtml = blocks.map(buildBlock).join("\n");

  return `<!DOCTYPE html>
<html lang="fr" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta name="x-apple-disable-message-reformatting">
  <title>Newsletter DAP</title>
  <!--[if mso]>
  <noscript>
    <xml>
      <o:OfficeDocumentSettings>
        <o:AllowPNG/>
        <o:PixelsPerInch>96</o:PixelsPerInch>
      </o:OfficeDocumentSettings>
    </xml>
  </noscript>
  <![endif]-->
  <style>
    /* Reset */
    body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
    img { -ms-interpolation-mode: bicubic; border: 0; outline: none; text-decoration: none; }
    body { margin: 0; padding: 0; width: 100% !important; height: 100% !important; }
    /* Responsive */
    @media only screen and (max-width: 620px) {
      .email-container { width: 100% !important; }
      .stack-column { display: block !important; width: 100% !important; }
      .mobile-padding { padding-left: 20px !important; padding-right: 20px !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background-color:${BG};font-family:${FONT};">
  <!-- Tracking pixel placeholder -->
  <img src="{{tracking_pixel}}" width="1" height="1" style="display:none;" alt="" />

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${BG};">
    <tr>
      <td align="center" style="padding:20px 10px;">
        <!-- Email container -->
        <table class="email-container" width="600" cellpadding="0" cellspacing="0" border="0" style="background-color:${WHITE};border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.05);">
          <!-- Header -->
          <tr><td>${buildHeader()}</td></tr>
          <!-- Content blocks -->
          <tr><td>${blocksHtml}</td></tr>
          <!-- Footer -->
          <tr><td>${buildFooter()}</td></tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * Génère une version texte brut de la newsletter (pour contenu_text).
 */
export function buildEmailText(blocks: Bloc[]): string {
  const lines: string[] = [
    "DEGAUQUIER & PARTNERS — Newsletter",
    "=".repeat(45),
    "",
  ];

  for (const bloc of blocks) {
    switch (bloc.type) {
      case "hero":
        lines.push(bloc.titre || "");
        if (bloc.sousTitre) lines.push(bloc.sousTitre);
        if (bloc.ctaTexte) lines.push(`\n→ ${bloc.ctaTexte}: ${bloc.ctaUrl || "dap.be"}`);
        lines.push("");
        break;
      case "article":
        lines.push(`## ${bloc.titre || ""}`);
        lines.push(bloc.contenu || "");
        if (bloc.lienTexte) lines.push(`→ ${bloc.lienTexte}: ${bloc.lienUrl || ""}`);
        lines.push("");
        break;
      case "conseil":
        lines.push(`${bloc.icone || "💡"} ${bloc.titre || ""}`);
        lines.push(bloc.contenu || "");
        lines.push("");
        break;
      case "cta":
        lines.push(`→ ${bloc.texte || ""}: ${bloc.url || ""}`);
        lines.push("");
        break;
      case "separateur":
        lines.push("-".repeat(45));
        lines.push("");
        break;
      case "texte":
        lines.push(bloc.contenu || "");
        lines.push("");
        break;
      case "deux-colonnes":
        lines.push(`${bloc.gauche?.titre || ""}: ${bloc.gauche?.contenu || ""}`);
        lines.push(`${bloc.droite?.titre || ""}: ${bloc.droite?.contenu || ""}`);
        lines.push("");
        break;
      case "temoignage":
        lines.push(`"${bloc.citation || ""}" — ${bloc.auteur || ""}`);
        lines.push("");
        break;
      case "equipe":
        lines.push(`${bloc.nom || ""} — ${bloc.role || ""}`);
        lines.push(bloc.message || "");
        lines.push("");
        break;
    }
  }

  lines.push("-".repeat(45));
  lines.push("Degauquier & Partners");
  lines.push("Rue de la Victoire 200, 1060 Saint-Gilles");
  lines.push("Tél : 0800/50 558 · dap.be");
  lines.push("");
  lines.push("Se désabonner : {{unsubscribe}}");

  return lines.join("\n");
}
