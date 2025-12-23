import { NextResponse } from 'next/server';
import { updateQueue } from '@/lib/queue';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { notebookId } = body;

        if (!notebookId) {
            return NextResponse.json({ error: 'Notebook ID is required' }, { status: 400 });
        }

        // Add job to the queue
        await updateQueue.add('manual-update', {
            notebookId,
            // In a real scenario, we'd fetch the user's encrypted cookies from DB here
            cookieString: '[]',
            sources: []
        });

        return NextResponse.json({ success: true, message: 'Update job scheduled' });
    } catch (error) {
        console.error('Failed to schedule update:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
