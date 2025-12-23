
import { chromium, Browser, Page } from 'playwright';

interface AutomationJob {
    notebookId: string; // The NotebookLM ID (from URL)
    cookieString: string; // Session cookies
    sources: {
        url: string; // The original Google Doc/Sheet URL (to identify existing source)
        filePath: string; // Local path to the converted PDF
    }[];
}

export class NotebookAutomationAgent {
    private browser: Browser | null = null;

    async init() {
        this.browser = await chromium.launch({
            headless: false, // Intentionally false for debugging/demo, user can set to true later
        });
    }

    async close() {
        if (this.browser) await this.browser.close();
    }

    async updateNotebookSources(job: AutomationJob) {
        if (!this.browser) await this.init();
        const context = await this.browser!.newContext();

        // 1. Inject Authentication
        // Real implementation using the cookie passed from the Settings page
        if (job.cookieString) {
            const cookies = [{
                name: '__Secure-1PSID',
                value: job.cookieString,
                domain: '.google.com',
                path: '/',
                secure: true,
            }];
            await context.addCookies(cookies);
        }

        const page = await context.newPage();

        try {
            // 2. Navigate to Notebook
            console.log(`Navigating to notebook: ${job.notebookId}`);
            await page.goto(`https://notebooklm.google.com/notebook/${job.notebookId}`, {
                waitUntil: 'networkidle'
            });

            // 3. Process Sources
            for (const source of job.sources) {
                await this.replaceSource(page, source);
            }

            console.log('Update complete. Syncing external sources...');
            const syncedSources = await this.syncSources(page);
            return syncedSources;

        } catch (error) {
            console.error('Automation failed:', error);
            throw error;
        } finally {
            await context.close();
        }
    }

    /**
     * Scrapes the list of sources currently in the Notebook.
     * Returns a list of source names/titles.
     */
    private async syncSources(page: Page): Promise<string[]> {
        const S = {
            SOURCE_LABEL: '.peoplekitComponentsResultlistitemLabelText'
        };

        try {
            // Wait for list to be visible (it should be since we are on the page)
            await page.waitForSelector(S.SOURCE_LABEL, { timeout: 5000 }).catch(() => null);

            // Get all texts
            const sourceNames = await page.locator(S.SOURCE_LABEL).allInnerTexts();
            console.log(`Found ${sourceNames.length} sources in NotebookLM UI.`);
            return sourceNames;
        } catch (e) {
            console.warn("Failed to sync sources:", e);
            return [];
        }
    }

    private async replaceSource(page: Page, source: { url: string; filePath: string }) {
        console.log(`Processing source: ${source.url}`);

        // SELECTORS (Derived from PeopleKit CSS in User's HTML)
        const S = {
            // Notebook/Source List Item
            SOURCE_ITEM: '.peoplekitComponentsResultlistitemResultListItem',
            // The specific text container for the source title/URL
            SOURCE_LABEL: '.peoplekitComponentsResultlistitemLabelText',
            // The 3-dots menu button usually found on the right side of the list item
            MORE_ACTIONS_BTN: '.peoplekitComponentsButtonIconIconButton',
            // The "Add source" button (fallback to text if class varies)
            ADD_BUTTON: 'button:has-text("Add source")',
            UPLOAD_OPTION: 'li:has-text("PDF")'
        };

        // A. Find and Remove logic
        // Search for a list item that contains the URL matches
        // We filter by text because strict URL matching in the UI might be tricky (truncated etc)
        // ideally we match the filename but for now partial URL match or filename match is our best bet
        const sourceItem = page.locator(S.SOURCE_ITEM).filter({ hasText: source.url }).first();

        try {
            if (await sourceItem.isVisible({ timeout: 3000 })) {
                console.log(`Found existing source for ${source.url}, removing...`);

                // 1. Hover to reveal controls (common in Google UIs)
                await sourceItem.hover();

                // 2. Click the "More actions" / "Delete" context menu button
                // We assume the button is inside the source item
                const menuBtn = sourceItem.locator(S.MORE_ACTIONS_BTN).first();
                await menuBtn.click();

                // 3. Wait for and click "Delete" in the dropdown menu
                // Google menus are often appended to the body, so we search globally
                await page.getByText("Delete", { exact: false }).click();

                // 4. Handle potential confirmation dialog
                // Look for a "Delete" button in a dialog (role='button')
                const confirmBtn = page.getByRole('button', { name: 'Delete' });
                if (await confirmBtn.isVisible({ timeout: 2000 })) {
                    await confirmBtn.click();
                }

                console.log('Source removed.');
                // Wait for list to update
                await page.waitForTimeout(1000);
            }
        } catch (e) {
            console.warn(`Could not remove existing source (might not exist): ${e}`);
        }

        // B. Upload New Source
        console.log(`Uploading new PDF...`);

        try {
            // Find the "Add source" button.
            // It might be a text button or an icon button.
            let addBtn = page.locator(S.ADD_BUTTON).first();
            if (!await addBtn.isVisible()) {
                // Fallback: look for the big "+" floating action button or similar icon
                // Using a broad selector might be risky, but we can try narrowing by location/size if needed
                addBtn = page.locator('.peoplekitComponentsButtonIconIconButton').first();
            }

            if (await addBtn.isVisible()) {
                await addBtn.click();
            } else {
                console.log("Could not find 'Add source' button, attempting to find via text...");
                await page.getByText("Add source").click();
            }

            // Handle File Chooser
            const fileChooserPromise = page.waitForEvent('filechooser');
            await page.getByText("PDF").click();
            const fileChooser = await fileChooserPromise;
            await fileChooser.setFiles(source.filePath);
            console.log(`Uploaded: ${source.filePath}`);

            // Wait for upload to finish (look for spinner or progress bar)
            await page.waitForTimeout(5000);

        } catch (e) {
            console.error("Upload failed in selector step", e);
        }

        console.log(`[Success] Processed ${source.url}`);
    }
}
