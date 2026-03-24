import type { Contact, NewsletterMetrique } from "@/lib/newsletter/types";

// eslint-disable-next-line @typescript-eslint/no-require-imports
const brevo = require("@getbrevo/brevo");

// === Brevo Client Factory ===

function getContactsApi() {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) throw new Error("Variable manquante : BREVO_API_KEY");

  const api = new brevo.ContactsApi();
  api.setApiKey(brevo.ContactsApiApiKeys.apiKey, apiKey);
  return api;
}

function getCampaignsApi() {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) throw new Error("Variable manquante : BREVO_API_KEY");

  const api = new brevo.EmailCampaignsApi();
  api.setApiKey(brevo.EmailCampaignsApiApiKeys.apiKey, apiKey);
  return api;
}

function getTransactionalApi() {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) throw new Error("Variable manquante : BREVO_API_KEY");

  const api = new brevo.TransactionalEmailsApi();
  api.setApiKey(brevo.TransactionalEmailsApiApiKeys.apiKey, apiKey);
  return api;
}

function getAccountApi() {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) throw new Error("Variable manquante : BREVO_API_KEY");

  const api = new brevo.AccountApi();
  api.setApiKey(brevo.AccountApiApiKeys.apiKey, apiKey);
  return api;
}

// === Public API ===

export function getBrevoClient() {
  return {
    contacts: getContactsApi(),
    campaigns: getCampaignsApi(),
    transactional: getTransactionalApi(),
    account: getAccountApi(),
  };
}

export async function verifyApiKey(
  apiKey: string
): Promise<{ valid: boolean; accountName?: string; plan?: string }> {
  try {
    const api = new brevo.AccountApi();
    api.setApiKey(brevo.AccountApiApiKeys.apiKey, apiKey);

    const result = await api.getAccount();
    return {
      valid: true,
      accountName: result.body?.companyName || result.body?.firstName || "",
      plan: result.body?.plan?.[0]?.type || "",
    };
  } catch {
    return { valid: false };
  }
}

export async function syncContacts(
  contacts: Contact[]
): Promise<{ added: number; updated: number }> {
  const contactsApi = getContactsApi();

  // Ensure lists exist
  const b2bListId = await ensureList(contactsApi, "DAP_B2B");
  const b2cListId = await ensureList(contactsApi, "DAP_B2C");

  let added = 0;
  let updated = 0;

  for (const contact of contacts) {
    if (contact.statut !== "actif") continue;

    const listId = contact.type === "B2B" ? b2bListId : b2cListId;

    const contactData = new brevo.CreateContact();
    contactData.email = contact.email;
    contactData.listIds = [listId];
    contactData.attributes = {
      PRENOM: contact.prenom,
      NOM: contact.nom,
      TYPE: contact.type,
      ENTREPRISE: contact.entreprise,
      SECTEUR: contact.secteur_activite,
      LANGUE: contact.langue,
      BUREAU: contact.bureau_dap,
    };
    contactData.updateEnabled = true;

    try {
      const result = await contactsApi.createContact(contactData);
      if (result.body?.id) {
        added++;
      }
    } catch (err: unknown) {
      const error = err as { status?: number };
      if (error.status === 400) {
        // Contact already exists, update it
        const updateData = new brevo.UpdateContact();
        updateData.listIds = [listId];
        updateData.attributes = contactData.attributes;

        await contactsApi.updateContact(contact.email, updateData);
        updated++;
      } else {
        throw err;
      }
    }
  }

  return { added, updated };
}

export async function createCampaign(params: {
  name: string;
  subject: string;
  htmlContent: string;
  textContent: string;
  listIds: number[];
  scheduledAt?: string;
}): Promise<{ campaignId: number }> {
  const campaignsApi = getCampaignsApi();

  const campaign = new brevo.CreateEmailCampaign();
  campaign.name = params.name;
  campaign.subject = params.subject;
  campaign.htmlContent = params.htmlContent;
  campaign.textContent = params.textContent;
  campaign.sender = {
    name: process.env.BREVO_SENDER_NAME || "DAP Assurances",
    email: process.env.BREVO_SENDER_EMAIL || "newsletter@dfrancquen.be",
  };
  campaign.recipients = { listIds: params.listIds };

  if (params.scheduledAt) {
    campaign.scheduledAt = params.scheduledAt;
  }

  const result = await campaignsApi.createEmailCampaign(campaign);
  return { campaignId: result.body.id };
}

export async function sendCampaign(campaignId: number): Promise<void> {
  const campaignsApi = getCampaignsApi();
  await campaignsApi.sendEmailCampaignNow(campaignId);
}

export async function sendTestEmail(params: {
  htmlContent: string;
  subject: string;
  testEmail: string;
}): Promise<void> {
  const transactionalApi = getTransactionalApi();

  const email = new brevo.SendSmtpEmail();
  email.to = [{ email: params.testEmail }];
  email.sender = {
    name: process.env.BREVO_SENDER_NAME || "DAP Assurances",
    email: process.env.BREVO_SENDER_EMAIL || "newsletter@dfrancquen.be",
  };
  email.subject = `[TEST] ${params.subject}`;
  email.htmlContent = params.htmlContent;

  await transactionalApi.sendTransacEmail(email);
}

export async function getCampaignMetrics(
  campaignId: number
): Promise<NewsletterMetrique> {
  const campaignsApi = getCampaignsApi();
  const result = await campaignsApi.getEmailCampaign(campaignId);
  const stats = result.body.statistics?.globalStats || {};

  return {
    newsletter_id: String(campaignId),
    date: result.body.sentDate || result.body.createdAt || "",
    envoyes: stats.sent || 0,
    delivres: stats.delivered || 0,
    ouverts: stats.uniqueViews || 0,
    cliques: stats.uniqueClicks || 0,
    desabonnes: stats.unsubscriptions || 0,
    taux_ouverture: stats.delivered
      ? Math.round((stats.uniqueViews / stats.delivered) * 1000) / 10
      : 0,
    taux_clic: stats.delivered
      ? Math.round((stats.uniqueClicks / stats.delivered) * 1000) / 10
      : 0,
    bounces: stats.hardBounces + stats.softBounces || 0,
  };
}

export async function getAllCampaignMetrics(): Promise<NewsletterMetrique[]> {
  const campaignsApi = getCampaignsApi();

  const result = await campaignsApi.getEmailCampaigns({
    type: "classic",
    status: "sent",
    limit: 50,
    offset: 0,
    sort: "desc",
  });

  const campaigns = result.body?.campaigns || [];
  const metrics: NewsletterMetrique[] = [];

  for (const campaign of campaigns) {
    const stats = campaign.statistics?.globalStats || {};
    metrics.push({
      newsletter_id: String(campaign.id),
      date: campaign.sentDate || campaign.createdAt || "",
      envoyes: stats.sent || 0,
      delivres: stats.delivered || 0,
      ouverts: stats.uniqueViews || 0,
      cliques: stats.uniqueClicks || 0,
      desabonnes: stats.unsubscriptions || 0,
      taux_ouverture: stats.delivered
        ? Math.round((stats.uniqueViews / stats.delivered) * 1000) / 10
        : 0,
      taux_clic: stats.delivered
        ? Math.round((stats.uniqueClicks / stats.delivered) * 1000) / 10
        : 0,
      bounces: (stats.hardBounces || 0) + (stats.softBounces || 0),
    });
  }

  return metrics;
}

// === Helpers internes ===

async function ensureList(
  contactsApi: InstanceType<typeof brevo.ContactsApi>,
  listName: string
): Promise<number> {
  try {
    const result = await contactsApi.getLists({ limit: 50, offset: 0 });
    const lists = result.body?.lists || [];
    const existing = lists.find(
      (l: { name: string }) => l.name === listName
    );
    if (existing) return existing.id;
  } catch {
    // Lists endpoint failed, try to create
  }

  const createList = new brevo.CreateList();
  createList.name = listName;
  createList.folderId = 1; // Default folder

  const result = await contactsApi.createList(createList);
  return result.body.id;
}
