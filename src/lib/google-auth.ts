
import { google } from 'googleapis';
import { prisma } from './db';

/**
 * Retrieves a valid access token for the user.
 * If the current access token is expired, it uses the refresh token to get a new one
 * and updates the database.
 */
export async function getFreshAccessToken(userId: string): Promise<string> {
    const account = await prisma.account.findFirst({
        where: {
            userId,
            provider: 'google',
        },
    });

    if (!account || !account.refresh_token) {
        throw new Error('User has no Google account linked or missing refresh token');
    }

    // Check if current token is valid (simple check, ideally check expires_at)
    // const isExpired = account.expires_at ? Date.now() / 1000 > account.expires_at : true;

    // For robustness, we always assume we might need to refresh if we are unsure, 
    // or rely on the google library to handle it if we pass the refresh token.
    // However, googleapis 'drive' client usually wants an accessToken.

    // Let's use the OAuth2 client to refresh explicitly.
    const oauth2Client = new google.auth.OAuth2(
        process.env.GOOGLE_CLIENT_ID,
        process.env.GOOGLE_CLIENT_SECRET
    );

    oauth2Client.setCredentials({
        refresh_token: account.refresh_token,
        // We set access_token too if we have it, but refresh_token is key
        access_token: account.access_token || undefined,
        expiry_date: account.expires_at ? account.expires_at * 1000 : undefined,
    });

    // This method automatically refreshes if needed when you use request(), 
    // but to get the string explicitly:
    const { credentials } = await oauth2Client.refreshAccessToken();

    // If we got a new token, sync to DB
    if (credentials.access_token && credentials.expiry_date) {
        await prisma.account.update({
            where: { id: account.id },
            data: {
                access_token: credentials.access_token,
                expires_at: Math.floor(credentials.expiry_date / 1000),
                // Sometimes we get a new refresh token, sometimes not
                refresh_token: credentials.refresh_token || account.refresh_token
            }
        });
        return credentials.access_token;
    }

    return account.access_token!;
}
