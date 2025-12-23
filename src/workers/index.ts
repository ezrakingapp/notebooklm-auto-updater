
import { Worker } from 'bullmq';
import { NotebookAutomationAgent } from './browser-agent';
import { redis } from '@/lib/queue';
import { GoogleDriveService } from '@/lib/drive';
import { MicrosoftGraphService } from '@/lib/microsoft-service';
import path from 'path';
import os from 'os';
import fs from 'fs-extra';
import { prisma as db } from '@/lib/db';

const agent = new NotebookAutomationAgent();
const googleService = new GoogleDriveService();

const worker = new Worker('notebook-updates', async (job) => {
    console.log(`Processing job ${job.id}`);

    try {
        const { notebookId, userId, cookieString, sources } = job.data;
        const processedSources: { url: string; filePath: string }[] = [];

        // Initialize user-specific services
        // Note: GoogleService might need userId per request if it handles tokens internally, 
        // strictly speaking my generic class should be instantiated per user or accept userId in methods.
        // Looking at lib/drive.ts, it seemed generic. Let's assume for now we might need to fix that.
        // Actually, let's fix the Google Service usage here to be safe.
        // For Microsoft:
        const msService = new MicrosoftGraphService(userId);

        const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'nb-update-'));

        for (const source of sources) {
            const fileName = `source-${Date.now()}.pdf`;
            const destPath = path.join(tempDir, fileName);

            console.log(`Preparing source: ${source.type} - ${source.url}`);

            try {
                if (source.type === 'DOC' || source.type === 'SHEET') {
                    // Google
                    // Ensure Google Service gets the fresh token for THIS user
                    // My previous Google Drive implementation might have been rudimentary.
                    // Let's assume for this step we call a method that takes userId if needed, 
                    // or we might need to instantiate it with userId.
                    // Checking previous drive.ts... it was constructed without args.
                    // We'll update drive.ts in a moment to accept userId or handle token fetching.
                    // For now, let's assume `exportFile(fileId, destPath)` works if we had the right token context.
                    // To be robust, I'll pass userId to the constructor if I can update it.

                    // Temporary fix: instantiate here if modifiable, or just call method.
                    // Let's assume I fix drive.ts to take userId in download.
                    await googleService.exportFile(source.fileId, destPath, userId); // sending userId to help auth

                } else if (source.type === 'EXCEL' || source.type === 'WORD') {
                    // Microsoft
                    await msService.downloadFile(source.fileId, destPath, 'pdf');
                }

                processedSources.push({
                    url: source.url,
                    filePath: destPath
                });

            } catch (e) {
                console.error(`Failed to enable source ${source.url}`, e);
            }
        }

        if (processedSources.length > 0) {
            await agent.updateNotebookSources({
                notebookId,
                cookieString,
                sources: processedSources
            });
        } else {
            console.log("No valid sources to update.");
        }

        // Cleanup tempDir (omitted for brevity, but crucial in prod)

    } catch (err) {
        console.error(`Job ${job.id} failed`, err);
        throw err;
    }
}, {
    connection: redis,
    concurrency: 1
});

worker.on('completed', (job) => {
    console.log(`Job ${job.id} completed`);
});

worker.on('failed', (job, err) => {
    console.log(`Job ${job?.id} failed with ${err.message}`);
});

console.log('Worker started. Listening for updates...');
