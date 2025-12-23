
import cron from 'node-cron';
import { prisma } from '../lib/db';
import { updateQueue } from '../lib/queue';

// Schedule: Run every 5 minutes to check for due jobs
cron.schedule('*/5 * * * *', async () => {
    console.log('Running scheduler...');

    try {
        // 1. Find notebooks due for update
        // Logic: active notebooks where lastUpdated is older than frequency or never updated
        // For prototype, we'll just fetch ALL active notebooks with a generic schedule
        // In real app, we'd parse the 'scheduleCron' or 'frequency' field

        const activeNotebooks = await prisma.notebook.findMany({
            where: { isActive: true },
            include: { user: true, sources: true }
        });

        console.log(`Found ${activeNotebooks.length} active notebooks.`);

        for (const notebook of activeNotebooks) {
            // Simplified logic: If no lastUpdated, or manually forced logic
            // In a real production scheduler, we'd check `cron-parser` against `lastUpdated`

            console.log(`Queueing update for ${notebook.id}`);

            await updateQueue.add('scheduled-update', {
                notebookId: notebook.id,
                userId: notebook.userId,
                // In production, fetch and decrypt session cookies from `notebook.user`
                cookieString: notebook.user.notebookLmCookie || '',
                sources: notebook.sources.map(s => ({
                    url: s.url,
                    type: s.type,
                    fileId: s.fileId || s.url, // Fallback if fileId missing
                    filePath: ''
                }))
            });
        }
    } catch (error) {
        console.error('Scheduler error:', error);
    }
});

console.log('Scheduler Service Started');
