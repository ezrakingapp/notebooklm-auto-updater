
import { getFreshMicrosoftAccessToken } from "./microsoft-auth";
import fs from "fs-extra";
import path from "path";

export class MicrosoftGraphService {
    private userId: string;

    constructor(userId: string) {
        this.userId = userId;
    }

    private async getToken(): Promise<string> {
        return await getFreshMicrosoftAccessToken(this.userId);
    }

    /**
     * Downloads a file from OneDrive/SharePoint and saves it locally.
     * If exportFormat is specified (e.g., 'pdf'), it attempts to convert the file.
     */
    async downloadFile(fileId: string, destinationPath: string, exportFormat?: 'pdf'): Promise<void> {
        const token = await this.getToken();

        let url = `https://graph.microsoft.com/v1.0/me/drive/items/${fileId}/content`;

        // If conversion is requested
        if (exportFormat === 'pdf') {
            url += `?format=pdf`;
        }

        console.log(`Downloading (Microsoft): ${fileId} [${exportFormat || 'original'}]`);

        const response = await fetch(url, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Failed to download file: ${response.status} ${response.statusText} - ${errorText}`);
        }

        const buffer = Buffer.from(await response.arrayBuffer());
        await fs.mkdirp(path.dirname(destinationPath));
        await fs.writeFile(destinationPath, buffer);

        console.log(`Saved to ${destinationPath}`);
    }

    /**
     * Helper to get file metadata (name) to ensure we have the right extension or nice logging
     */
    async getFileMetadata(fileId: string) {
        const token = await this.getToken();
        const response = await fetch(`https://graph.microsoft.com/v1.0/me/drive/items/${fileId}`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        if (!response.ok) {
            throw new Error("Failed to fetch file metadata");
        }

        return await response.json();
    }
}
