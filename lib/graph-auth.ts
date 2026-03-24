import { ConfidentialClientApplication } from "@azure/msal-node";
import { Client } from "@microsoft/microsoft-graph-client";

let msalClient: ConfidentialClientApplication | null = null;
let graphClient: Client | null = null;
let tokenCache: { token: string; expiresAt: number } | null = null;

function getMsalClient(): ConfidentialClientApplication {
  if (!msalClient) {
    const tenantId = process.env.MICROSOFT_TENANT_ID;
    const clientId = process.env.MICROSOFT_CLIENT_ID;
    const clientSecret = process.env.MICROSOFT_CLIENT_SECRET;

    if (!tenantId || !clientId || !clientSecret) {
      throw new Error(
        "Variables MICROSOFT_TENANT_ID, MICROSOFT_CLIENT_ID et MICROSOFT_CLIENT_SECRET requises"
      );
    }

    msalClient = new ConfidentialClientApplication({
      auth: {
        clientId,
        clientSecret,
        authority: `https://login.microsoftonline.com/${tenantId}`,
      },
    });
  }
  return msalClient;
}

async function getAccessToken(): Promise<string> {
  // Return cached token if still valid (with 5min buffer)
  if (tokenCache && tokenCache.expiresAt > Date.now() + 5 * 60 * 1000) {
    return tokenCache.token;
  }

  const client = getMsalClient();
  const result = await client.acquireTokenByClientCredential({
    scopes: ["https://graph.microsoft.com/.default"],
  });

  if (!result?.accessToken) {
    throw new Error("Impossible d'obtenir un token Microsoft Graph");
  }

  tokenCache = {
    token: result.accessToken,
    expiresAt: Date.now() + (result.expiresOn?.getTime() ?? 3600) * 1000,
  };

  return result.accessToken;
}

export function getGraphClient(): Client {
  if (!graphClient) {
    graphClient = Client.init({
      authProvider: async (done) => {
        try {
          const token = await getAccessToken();
          done(null, token);
        } catch (err) {
          done(err as Error, null);
        }
      },
    });
  }
  return graphClient;
}

// Helper: base path for Excel operations
export function excelBasePath(): string {
  const driveId = process.env.ONEDRIVE_DRIVE_ID;
  const fileId = process.env.EXCEL_FILE_ID;
  if (!driveId || !fileId) {
    throw new Error("Variables ONEDRIVE_DRIVE_ID et EXCEL_FILE_ID requises");
  }
  return `/drives/${driveId}/items/${fileId}/workbook`;
}
