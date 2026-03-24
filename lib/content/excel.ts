import { getGraphClient, excelBasePath } from "@/lib/graph-auth";
import type {
  Post,
  Sujet,
  Metrique,
  ConfigEntry,
  HistoriqueEntry,
} from "@/lib/content/types";

// ============================================================
// Generic helpers for reading/writing Excel via Microsoft Graph
// ============================================================

type SheetName = "Posts" | "Sujets" | "Métriques" | "Config" | "Historique";

async function readSheet(sheet: SheetName): Promise<string[][]> {
  const client = getGraphClient();
  const base = excelBasePath();

  const res = await client
    .api(`${base}/worksheets('${sheet}')/usedRange`)
    .get();

  return res.values ?? [];
}

async function appendRow(sheet: SheetName, values: (string | number)[]): Promise<void> {
  const client = getGraphClient();
  const base = excelBasePath();

  await client
    .api(`${base}/worksheets('${sheet}')/tables('Table_${sheet}')/rows`)
    .post({ values: [values] });
}

async function updateRow(
  sheet: SheetName,
  rowIndex: number,
  values: (string | number)[]
): Promise<void> {
  const client = getGraphClient();
  const base = excelBasePath();

  // rowIndex is 0-based data row (header = row 1, first data = row 2)
  const startRow = rowIndex + 2;
  const endCol = String.fromCharCode(64 + values.length); // A=65
  const address = `A${startRow}:${endCol}${startRow}`;

  await client
    .api(`${base}/worksheets('${sheet}')/range(address='${address}')`)
    .patch({ values: [values] });
}

async function deleteRow(sheet: SheetName, rowIndex: number): Promise<void> {
  const client = getGraphClient();
  const base = excelBasePath();

  const startRow = rowIndex + 2;
  const address = `A${startRow}:Z${startRow}`;

  await client
    .api(`${base}/worksheets('${sheet}')/range(address='${address}')/delete`)
    .post({ shift: "Up" });
}

// ============================================================
// Posts CRUD
// ============================================================

function rowToPost(row: string[]): Post {
  return {
    id: row[0] || "",
    date: row[1] || "",
    pilier: row[2] as Post["pilier"],
    cible: row[3] as Post["cible"],
    titre: row[4] || "",
    contenu: row[5] || "",
    hashtags: row[6] || "",
    format: row[7] as Post["format"],
    statut: row[8] as Post["statut"],
    url_linkedin: row[9] || "",
    langue: (row[10] || "FR") as Post["langue"],
  };
}

function postToRow(post: Post): string[] {
  return [
    post.id,
    post.date,
    post.pilier,
    post.cible,
    post.titre,
    post.contenu,
    post.hashtags,
    post.format,
    post.statut,
    post.url_linkedin,
    post.langue,
  ];
}

export async function getPosts(filters?: {
  month?: number;
  year?: number;
  statut?: string;
  pilier?: string;
}): Promise<Post[]> {
  const rows = await readSheet("Posts");
  if (rows.length <= 1) return []; // header only

  let posts = rows.slice(1).map(rowToPost);

  if (filters?.month !== undefined && filters?.year !== undefined) {
    posts = posts.filter((p) => {
      const d = new Date(p.date);
      return d.getMonth() + 1 === filters.month && d.getFullYear() === filters.year;
    });
  }
  if (filters?.statut) {
    posts = posts.filter((p) => p.statut === filters.statut);
  }
  if (filters?.pilier) {
    posts = posts.filter((p) => p.pilier === filters.pilier);
  }

  return posts;
}

export async function getPostById(id: string): Promise<Post | null> {
  const posts = await getPosts();
  return posts.find((p) => p.id === id) ?? null;
}

export async function createPost(post: Post): Promise<void> {
  await appendRow("Posts", postToRow(post));
}

export async function updatePost(id: string, updates: Partial<Post>): Promise<void> {
  const rows = await readSheet("Posts");
  const dataRows = rows.slice(1);
  const idx = dataRows.findIndex((r) => r[0] === id);
  if (idx === -1) throw new Error(`Post ${id} introuvable`);

  const current = rowToPost(dataRows[idx]);
  const updated = { ...current, ...updates };
  await updateRow("Posts", idx, postToRow(updated));
}

export async function deletePost(id: string): Promise<void> {
  const rows = await readSheet("Posts");
  const dataRows = rows.slice(1);
  const idx = dataRows.findIndex((r) => r[0] === id);
  if (idx === -1) throw new Error(`Post ${id} introuvable`);
  await deleteRow("Posts", idx);
}

// ============================================================
// Sujets CRUD
// ============================================================

function rowToSujet(row: string[]): Sujet {
  return {
    id: row[0] || "",
    categorie: row[1] as Sujet["categorie"],
    titre: row[2] || "",
    description: row[3] || "",
    statut: row[4] as Sujet["statut"],
    date_derniere_utilisation: row[5] || "",
  };
}

function sujetToRow(s: Sujet): string[] {
  return [s.id, s.categorie, s.titre, s.description, s.statut, s.date_derniere_utilisation];
}

export async function getSujets(filters?: {
  categorie?: string;
  statut?: string;
}): Promise<Sujet[]> {
  const rows = await readSheet("Sujets");
  if (rows.length <= 1) return [];

  let sujets = rows.slice(1).map(rowToSujet);

  if (filters?.categorie) {
    sujets = sujets.filter((s) => s.categorie === filters.categorie);
  }
  if (filters?.statut) {
    sujets = sujets.filter((s) => s.statut === filters.statut);
  }

  return sujets;
}

export async function createSujet(sujet: Sujet): Promise<void> {
  await appendRow("Sujets", sujetToRow(sujet));
}

export async function updateSujet(id: string, updates: Partial<Sujet>): Promise<void> {
  const rows = await readSheet("Sujets");
  const dataRows = rows.slice(1);
  const idx = dataRows.findIndex((r) => r[0] === id);
  if (idx === -1) throw new Error(`Sujet ${id} introuvable`);

  const current = rowToSujet(dataRows[idx]);
  const updated = { ...current, ...updates };
  await updateRow("Sujets", idx, sujetToRow(updated));
}

export async function deleteSujet(id: string): Promise<void> {
  const rows = await readSheet("Sujets");
  const dataRows = rows.slice(1);
  const idx = dataRows.findIndex((r) => r[0] === id);
  if (idx === -1) throw new Error(`Sujet ${id} introuvable`);
  await deleteRow("Sujets", idx);
}

// ============================================================
// Métriques
// ============================================================

function rowToMetrique(row: string[]): Metrique {
  return {
    date: row[0] || "",
    post_id: row[1] || "",
    impressions: Number(row[2]) || 0,
    likes: Number(row[3]) || 0,
    commentaires: Number(row[4]) || 0,
    partages: Number(row[5]) || 0,
    clics: Number(row[6]) || 0,
    followers_total: Number(row[7]) || 0,
  };
}

export async function getMetriques(): Promise<Metrique[]> {
  const rows = await readSheet("Métriques");
  if (rows.length <= 1) return [];
  return rows.slice(1).map(rowToMetrique);
}

export async function addMetrique(m: Metrique): Promise<void> {
  await appendRow("Métriques", [
    m.date,
    m.post_id,
    m.impressions,
    m.likes,
    m.commentaires,
    m.partages,
    m.clics,
    m.followers_total,
  ]);
}

// ============================================================
// Config
// ============================================================

export async function getConfig(): Promise<Record<string, string>> {
  const rows = await readSheet("Config");
  if (rows.length <= 1) return {};

  const config: Record<string, string> = {};
  for (const row of rows.slice(1)) {
    if (row[0]) config[row[0]] = row[1] || "";
  }
  return config;
}

// ============================================================
// Historique
// ============================================================

function rowToHistorique(row: string[]): HistoriqueEntry {
  return {
    id: row[0] || "",
    date: row[1] || "",
    action: row[2] as HistoriqueEntry["action"],
    post_id: row[3] || "",
    details: row[4] || "",
  };
}

export async function getHistorique(): Promise<HistoriqueEntry[]> {
  const rows = await readSheet("Historique");
  if (rows.length <= 1) return [];
  return rows.slice(1).map(rowToHistorique);
}

export async function addHistorique(entry: HistoriqueEntry): Promise<void> {
  await appendRow("Historique", [
    entry.id,
    entry.date,
    entry.action,
    entry.post_id,
    entry.details,
  ]);
}
