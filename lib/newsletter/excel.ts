import { getGraphClient, excelBasePath } from "@/lib/graph-auth";
import type {
  Contact,
  Newsletter,
  NewsletterMetrique,
  EmailTemplate,
  HistoriqueEntry,
  ContactStatut,
  ContactSource,
  Segment,
  NewsletterStatut,
  Langue,
  Bureau,
} from "@/lib/newsletter/types";

// === Sheet Names ===

export type SheetName =
  | "Contacts"
  | "Newsletters"
  | "Métriques"
  | "Templates"
  | "Historique"
  | "Config";

// === Generic Helpers ===

export async function readSheet(sheet: SheetName): Promise<string[][]> {
  const client = getGraphClient();
  const basePath = excelBasePath();

  const res = await client
    .api(`${basePath}/worksheets('${encodeURIComponent(sheet)}')/usedRange`)
    .get();

  return (res.values as string[][]) || [];
}

export async function appendRow(
  sheet: SheetName,
  values: (string | number)[]
): Promise<void> {
  const client = getGraphClient();
  const basePath = excelBasePath();

  // Read current data to find last row
  const rows = await readSheet(sheet);
  const nextRow = rows.length + 1;
  const colLetter = String.fromCharCode(64 + values.length); // A=1, B=2...
  const range = `A${nextRow}:${colLetter}${nextRow}`;

  await client
    .api(
      `${basePath}/worksheets('${encodeURIComponent(sheet)}')/range(address='${range}')`
    )
    .patch({ values: [values] });
}

export async function updateRow(
  sheet: SheetName,
  rowIndex: number,
  values: (string | number)[]
): Promise<void> {
  const client = getGraphClient();
  const basePath = excelBasePath();

  const excelRow = rowIndex + 1; // Excel rows are 1-based, +1 for header
  const colLetter = String.fromCharCode(64 + values.length);
  const range = `A${excelRow}:${colLetter}${excelRow}`;

  await client
    .api(
      `${basePath}/worksheets('${encodeURIComponent(sheet)}')/range(address='${range}')`
    )
    .patch({ values: [values] });
}

export async function deleteRow(
  sheet: SheetName,
  rowIndex: number
): Promise<void> {
  const client = getGraphClient();
  const basePath = excelBasePath();

  const excelRow = rowIndex + 1;

  await client
    .api(
      `${basePath}/worksheets('${encodeURIComponent(sheet)}')/range(address='${excelRow}:${excelRow}')`
    )
    .post({ shift: "Up" });
}

// === Row Mappers ===

function rowToContact(row: string[]): Contact {
  return {
    id: row[0] || "",
    email: row[1] || "",
    prenom: row[2] || "",
    nom: row[3] || "",
    type: (row[4] as "B2B" | "B2C") || "B2C",
    entreprise: row[5] || "",
    secteur_activite: row[6] || "",
    langue: (row[7] as Langue) || "FR",
    bureau_dap: (row[8] as Bureau) || "",
    date_ajout: row[9] || "",
    statut: (row[10] as ContactStatut) || "actif",
    tags: row[11] || "",
    source: (row[12] as ContactSource) || "import",
  };
}

function contactToRow(c: Contact): (string | number)[] {
  return [
    c.id,
    c.email,
    c.prenom,
    c.nom,
    c.type,
    c.entreprise,
    c.secteur_activite,
    c.langue,
    c.bureau_dap,
    c.date_ajout,
    c.statut,
    c.tags,
    c.source,
  ];
}

function rowToNewsletter(row: string[]): Newsletter {
  return {
    id: row[0] || "",
    date_envoi: row[1] || "",
    objet: row[2] || "",
    segment: (row[3] as Segment) || "Tous",
    contenu_html: row[4] || "",
    contenu_text: row[5] || "",
    statut: (row[6] as NewsletterStatut) || "brouillon",
    langue: (row[7] as Langue) || "FR",
    nombre_destinataires: Number(row[8]) || 0,
  };
}

function newsletterToRow(n: Newsletter): (string | number)[] {
  return [
    n.id,
    n.date_envoi,
    n.objet,
    n.segment,
    n.contenu_html,
    n.contenu_text,
    n.statut,
    n.langue,
    n.nombre_destinataires,
  ];
}

function rowToMetrique(row: string[]): NewsletterMetrique {
  return {
    newsletter_id: row[0] || "",
    date: row[1] || "",
    envoyes: Number(row[2]) || 0,
    delivres: Number(row[3]) || 0,
    ouverts: Number(row[4]) || 0,
    cliques: Number(row[5]) || 0,
    desabonnes: Number(row[6]) || 0,
    taux_ouverture: Number(row[7]) || 0,
    taux_clic: Number(row[8]) || 0,
    bounces: Number(row[9]) || 0,
  };
}

function metriqueToRow(m: NewsletterMetrique): (string | number)[] {
  return [
    m.newsletter_id,
    m.date,
    m.envoyes,
    m.delivres,
    m.ouverts,
    m.cliques,
    m.desabonnes,
    m.taux_ouverture,
    m.taux_clic,
    m.bounces,
  ];
}

function rowToTemplate(row: string[]): EmailTemplate {
  return {
    id: row[0] || "",
    nom: row[1] || "",
    type: (row[2] as Segment) || "Tous",
    contenu_html: row[3] || "",
    description: row[4] || "",
    date_creation: row[5] || "",
  };
}

function templateToRow(t: EmailTemplate): (string | number)[] {
  return [t.id, t.nom, t.type, t.contenu_html, t.description, t.date_creation];
}

function rowToHistorique(row: string[]): HistoriqueEntry {
  return {
    id: row[0] || "",
    date: row[1] || "",
    action: row[2] || "",
    newsletter_id: row[3] || "",
    details: row[4] || "",
  };
}

function historiqueToRow(h: HistoriqueEntry): (string | number)[] {
  return [h.id, h.date, h.action, h.newsletter_id, h.details];
}

// === Contacts CRUD ===

export async function getContacts(filters?: {
  type?: string;
  langue?: string;
  bureau?: string;
  statut?: string;
  tags?: string;
  search?: string;
}): Promise<Contact[]> {
  const rows = await readSheet("Contacts");
  if (rows.length <= 1) return []; // header only

  let contacts = rows.slice(1).map(rowToContact);

  if (filters) {
    if (filters.type) {
      contacts = contacts.filter((c) => c.type === filters.type);
    }
    if (filters.langue) {
      contacts = contacts.filter((c) => c.langue === filters.langue);
    }
    if (filters.bureau) {
      contacts = contacts.filter((c) => c.bureau_dap === filters.bureau);
    }
    if (filters.statut) {
      contacts = contacts.filter((c) => c.statut === filters.statut);
    }
    if (filters.tags) {
      const searchTags = filters.tags.toLowerCase().split(",");
      contacts = contacts.filter((c) =>
        searchTags.some((tag) => c.tags.toLowerCase().includes(tag.trim()))
      );
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      contacts = contacts.filter(
        (c) =>
          c.email.toLowerCase().includes(q) ||
          c.prenom.toLowerCase().includes(q) ||
          c.nom.toLowerCase().includes(q) ||
          c.entreprise.toLowerCase().includes(q)
      );
    }
  }

  return contacts;
}

export async function getContactById(id: string): Promise<Contact | null> {
  const rows = await readSheet("Contacts");
  if (rows.length <= 1) return null;

  const row = rows.slice(1).find((r) => r[0] === id);
  return row ? rowToContact(row) : null;
}

export async function createContact(c: Contact): Promise<void> {
  await appendRow("Contacts", contactToRow(c));
}

export async function updateContact(
  id: string,
  updates: Partial<Contact>
): Promise<void> {
  const rows = await readSheet("Contacts");
  const idx = rows.findIndex((r, i) => i > 0 && r[0] === id);
  if (idx === -1) throw new Error(`Contact introuvable : ${id}`);

  const existing = rowToContact(rows[idx]);
  const updated = { ...existing, ...updates, id };
  await updateRow("Contacts", idx + 1, contactToRow(updated));
}

export async function deleteContact(id: string): Promise<void> {
  const rows = await readSheet("Contacts");
  const idx = rows.findIndex((r, i) => i > 0 && r[0] === id);
  if (idx === -1) throw new Error(`Contact introuvable : ${id}`);

  await deleteRow("Contacts", idx + 1);
}

export async function importContacts(
  contacts: Contact[]
): Promise<{ added: number; updated: number; duplicates: number }> {
  const existing = await getContacts();
  const emailMap = new Map(existing.map((c) => [c.email.toLowerCase(), c]));

  let added = 0;
  let updated = 0;
  let duplicates = 0;

  for (const contact of contacts) {
    const emailKey = contact.email.toLowerCase();
    const found = emailMap.get(emailKey);

    if (found) {
      // Check if data differs
      const hasChanges =
        found.prenom !== contact.prenom ||
        found.nom !== contact.nom ||
        found.type !== contact.type ||
        found.entreprise !== contact.entreprise ||
        found.langue !== contact.langue ||
        found.bureau_dap !== contact.bureau_dap;

      if (hasChanges) {
        await updateContact(found.id, contact);
        updated++;
      } else {
        duplicates++;
      }
    } else {
      await createContact(contact);
      added++;
    }
  }

  return { added, updated, duplicates };
}

// === Newsletters CRUD ===

export async function getNewsletters(filters?: {
  segment?: string;
  statut?: string;
}): Promise<Newsletter[]> {
  const rows = await readSheet("Newsletters");
  if (rows.length <= 1) return [];

  let newsletters = rows.slice(1).map(rowToNewsletter);

  if (filters) {
    if (filters.segment) {
      newsletters = newsletters.filter((n) => n.segment === filters.segment);
    }
    if (filters.statut) {
      newsletters = newsletters.filter((n) => n.statut === filters.statut);
    }
  }

  return newsletters;
}

export async function getNewsletterById(
  id: string
): Promise<Newsletter | null> {
  const rows = await readSheet("Newsletters");
  if (rows.length <= 1) return null;

  const row = rows.slice(1).find((r) => r[0] === id);
  return row ? rowToNewsletter(row) : null;
}

export async function createNewsletter(n: Newsletter): Promise<void> {
  await appendRow("Newsletters", newsletterToRow(n));
}

export async function updateNewsletter(
  id: string,
  updates: Partial<Newsletter>
): Promise<void> {
  const rows = await readSheet("Newsletters");
  const idx = rows.findIndex((r, i) => i > 0 && r[0] === id);
  if (idx === -1) throw new Error(`Newsletter introuvable : ${id}`);

  const existing = rowToNewsletter(rows[idx]);
  const updated = { ...existing, ...updates, id };
  await updateRow("Newsletters", idx + 1, newsletterToRow(updated));
}

export async function deleteNewsletter(id: string): Promise<void> {
  const rows = await readSheet("Newsletters");
  const idx = rows.findIndex((r, i) => i > 0 && r[0] === id);
  if (idx === -1) throw new Error(`Newsletter introuvable : ${id}`);

  await deleteRow("Newsletters", idx + 1);
}

// === Métriques ===

export async function getMetriques(): Promise<NewsletterMetrique[]> {
  const rows = await readSheet("Métriques");
  if (rows.length <= 1) return [];
  return rows.slice(1).map(rowToMetrique);
}

export async function addMetrique(m: NewsletterMetrique): Promise<void> {
  await appendRow("Métriques", metriqueToRow(m));
}

// === Templates ===

export async function getTemplates(): Promise<EmailTemplate[]> {
  const rows = await readSheet("Templates");
  if (rows.length <= 1) return [];
  return rows.slice(1).map(rowToTemplate);
}

export async function createTemplate(t: EmailTemplate): Promise<void> {
  await appendRow("Templates", templateToRow(t));
}

export async function updateTemplate(
  id: string,
  updates: Partial<EmailTemplate>
): Promise<void> {
  const rows = await readSheet("Templates");
  const idx = rows.findIndex((r, i) => i > 0 && r[0] === id);
  if (idx === -1) throw new Error(`Template introuvable : ${id}`);

  const existing = rowToTemplate(rows[idx]);
  const updated = { ...existing, ...updates, id };
  await updateRow("Templates", idx + 1, templateToRow(updated));
}

export async function deleteTemplate(id: string): Promise<void> {
  const rows = await readSheet("Templates");
  const idx = rows.findIndex((r, i) => i > 0 && r[0] === id);
  if (idx === -1) throw new Error(`Template introuvable : ${id}`);

  await deleteRow("Templates", idx + 1);
}

// === Config ===

export async function getConfig(): Promise<Record<string, string>> {
  const rows = await readSheet("Config");
  if (rows.length <= 1) return {};

  const config: Record<string, string> = {};
  for (const row of rows.slice(1)) {
    if (row[0]) {
      config[row[0]] = row[1] || "";
    }
  }
  return config;
}

// === Historique ===

export async function getHistorique(): Promise<HistoriqueEntry[]> {
  const rows = await readSheet("Historique");
  if (rows.length <= 1) return [];
  return rows.slice(1).map(rowToHistorique);
}

export async function addHistorique(entry: HistoriqueEntry): Promise<void> {
  await appendRow("Historique", historiqueToRow(entry));
}
