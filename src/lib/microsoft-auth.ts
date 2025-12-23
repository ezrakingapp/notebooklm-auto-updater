
import { prisma } from "./db";

const TENANT_ID = process.env.AZURE_AD_TENANT_ID;
const CLIENT_ID = process.env.AZURE_AD_CLIENT_ID;
const CLIENT_SECRET = process.env.AZURE_AD_CLIENT_SECRET;

/**
 * Refreshes the Microsoft Graph Access Token for a given user.
 * Returns the new access token string.
 */
export async function getFreshMicrosoftAccessToken(userId: string): Promise<string> {
    const account = await prisma.account.findFirst({
        where: {
            userId: userId,
            provider: "azure-ad",
        },
    });

    if (!account) {
        throw new Error("User has no linked Microsoft account");
    }

    // Check if token is expired (or close to expiring). 
    // Expires_at is usually seconds since epoch.
    // Give a 5-minute buffer.
    const isExpired = account.expires_at
        ? (Date.now() / 1000) > (account.expires_at - 300)
        : true;

    if (!isExpired && account.access_token) {
        return account.access_token;
    }

    if (!account.refresh_token) {
        throw new Error("No refresh token available for Microsoft account. User must re-login.");
    }

    console.log("Refreshing Microsoft Access Token...");

    const url = `https://login.microsoftonline.com/${TENANT_ID}/oauth2/v2.0/token`;

    const params = new URLSearchParams();
    params.append("client_id", CLIENT_ID!);
    params.append("client_secret", CLIENT_SECRET!);
    params.append("grant_type", "refresh_token");
    params.append("refresh_token", account.refresh_token);
    params.append("scope", "openid profile email offline_access Files.Read.All");

    const response = await fetch(url, {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
        },
        body: params,
    });

    if (!response.ok) {
        const errorText = await response.text();
        console.error("Microsoft Token Refresh Failed:", errorText);
        throw new Error(`Microsoft token refresh failed: ${response.statusText}`);
    }

    const data = await response.json();

    // Update DB
    const newExpiresAt = Math.floor(Date.now() / 1000) + data.expires_in;

    await prisma.account.update({
        where: { id: account.id },
        data: {
            access_token: data.access_token,
            refresh_token: data.refresh_token ?? account.refresh_token, // Rotation might not always return new RT
            expires_at: newExpiresAt,
        },
    });

    return data.access_token;
}
