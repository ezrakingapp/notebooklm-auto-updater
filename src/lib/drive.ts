import { google } from 'googleapis';
import fs from 'fs';
import path from 'path';
import { getFreshAccessToken } from './google-auth';

// Standardized Google Drive Service using userId for auth
export class GoogleDriveService {
    private userId?: string;

    constructor(userId?: string) {
        this.userId = userId;
    }

    private async getAuth(userId?: string) {
        const uid = userId || this.userId;
        if (!uid) throw new Error("No userId provided for Google Drive Service");

        const token = await getFreshAccessToken(uid);
        const oauth2Client = new google.auth.OAuth2();
        oauth2Client.setCredentials({ access_token: token });
        return oauth2Client;
    }

    /**
     * Exports a Google Doc/Sheet to PDF.
     * @param fileId The ID of the file.
     * @param destPath The destination local path.
     * @param userId The userId to authenticate as.
     */
    /**
     * Exports a Google Doc/Sheet to PDF.
     * Handles both native Google Docs and stored binary files (Word/Excel) by converting them.
     */
    async exportFile(fileId: string, destPath: string, userId?: string): Promise<string> {
        const auth = await this.getAuth(userId);
        const drive = google.drive({ version: 'v3', auth });

        // 1. Get Metadata to determine strategy
        const meta = await drive.files.get({ fileId, fields: 'mimeType, name' });
        const mimeType = meta.data.mimeType;

        console.log(`Exporting ${fileId} (${mimeType})`);

        let targetFileId = fileId;
        let isTempFile = false;

        // 2. Strategy Selection
        if (mimeType === 'application/vnd.google-apps.document' || mimeType === 'application/vnd.google-apps.spreadsheet') {
            // Logic A: Native Google Doc - Direct Export
            // targetFileId remains same
        } else if (
            mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || // .docx
            mimeType === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' || // .xlsx
            mimeType === 'application/msword' ||
            mimeType === 'application/vnd.ms-excel'
        ) {
            // Logic B: Binary Office File - Copy to Convert -> Export -> (Delete)
            console.log("Detecting Office binary. Converting via temporary Google Doc copy...");

            const copy = await drive.files.copy({
                fileId: fileId,
                requestBody: {
                    // Convert to native Google format
                    mimeType: mimeType.includes('spreadsheet') || mimeType.includes('excel')
                        ? 'application/vnd.google-apps.spreadsheet'
                        : 'application/vnd.google-apps.document'
                }
            });

            if (!copy.data.id) throw new Error("Failed to create temp conversion file");
            targetFileId = copy.data.id;
            isTempFile = true;
        } else {
            // Logic C: Unsupported or already PDF?
            if (mimeType === 'application/pdf') {
                return this.downloadBinary(drive, fileId, destPath);
            }
            throw new Error(`Unsupported mimeType for export: ${mimeType}`);
        }

        // 3. Perform Export
        // Ensure temp dir exists
        const dir = path.dirname(destPath);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        const dest = fs.createWriteStream(destPath);

        try {
            await new Promise((resolve, reject) => {
                drive.files.export(
                    { fileId: targetFileId, mimeType: 'application/pdf' },
                    { responseType: 'stream' },
                    (err, res) => {
                        if (err) { reject(err); return; }
                        if (!res || !res.data) { reject(new Error('No data received')); return; }

                        res.data
                            .on('end', () => resolve(destPath))
                            .on('error', (err) => reject(err))
                            .pipe(dest);
                    }
                );
            });

            return destPath;

        } finally {
            // 4. Cleanup Temp File
            if (isTempFile && targetFileId) {
                try {
                    console.log(`Deleting temp conversion file: ${targetFileId}`);
                    await drive.files.delete({ fileId: targetFileId });
                } catch (cleanupErr) {
                    console.warn(`Failed to cleanup temp file ${targetFileId}`, cleanupErr);
                }
            }
        }
    }

    private async downloadBinary(drive: any, fileId: string, destPath: string): Promise<string> {
        const dir = path.dirname(destPath);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        const dest = fs.createWriteStream(destPath);

        return new Promise((resolve, reject) => {
            drive.files.get(
                { fileId, alt: 'media' },
                { responseType: 'stream' },
                (err: any, res: any) => {
                    if (err) { reject(err); return; }
                    res.data.pipe(dest)
                        .on('end', () => resolve(destPath))
                        .on('error', (err: any) => reject(err));
                }
            );
        });
    }
}
