
import { chromium, Browser, Page } from 'playwright';
import { PDFDocument } from 'pdf-lib';
import fs from 'fs-extra';
import path from 'path';
import os from 'os';

export class ScraperService {
    private browser: Browser | null = null;

    /**
     * Main entry point: Crawl a URL (and optionally subpages) and return a single merged PDF path.
     */
    async scrapeAndMerge(startUrl: string, maxDepth: number = 1): Promise<string> {
        this.browser = await chromium.launch({ headless: true });

        try {
            const context = await this.browser.newContext();
            const page = await context.newPage();

            // 1. Identify pages to scrape
            // For now, let's keep it simple: Just the target page, or maybe immediate children if depth > 1
            // A full spider is complex. We'll start with:
            // - Depth 0: Just the URL
            // - Depth 1: The URL + 1 level of useful links (same domain)?
            // To be safest for "Advanced Web Crawler", let's implement a queue-based crawler.

            const urlsToScrape = new Set<string>();
            urlsToScrape.add(startUrl);

            // TODO: Implement actual crawling logic for depth > 1
            // For MVP/Pilot: We stick to single page unless specific logic is added, 
            // OR we scrape the specific list provided.
            // But the user asked for "multiple pages", so let's allow passing a list, 
            // or just scrape the single page very well first. 
            // Better: If depth > 0, we grab links from the first page that match the domain.

            if (maxDepth > 0) {
                console.log(`Crawling ${startUrl} for links...`);
                await page.goto(startUrl, { waitUntil: 'domcontentloaded' });
                const links = await page.evaluate(() => {
                    return Array.from(document.querySelectorAll('a'))
                        .map(a => a.href)
                        .filter(href => href.startsWith(window.location.origin) && !href.includes('#'));
                });

                // Limit to first 5-10 subpages to avoid massive jobs during pilot
                links.slice(0, 5).forEach(link => urlsToScrape.add(link));
                console.log(`Found ${urlsToScrape.size} pages to process.`);
            }

            const pdfs: Buffer[] = [];
            const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'scraper-'));

            // 2. Process each URL
            for (const url of urlsToScrape) {
                console.log(`Scraping: ${url}`);
                try {
                    await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });

                    // 3. Optimization: Inject CSS to hide media
                    await page.addStyleTag({
                        content: `
                            @media print {
                                img, video, svg, canvas, iframe, 
                                .ad-container, [role="banner"], footer, aside,
                                .cookie-consent, .popup, .modal { 
                                    display: none !important; 
                                }
                                body {
                                    background: white !important;
                                    color: black !important;
                                }
                            }
                        `
                    });

                    // 4. Generate PDF
                    // Format A4, optimize for text reading
                    const pdfBuffer = await page.pdf({
                        format: 'A4',
                        printBackground: false, // Helps remove heavy background images
                        margin: { top: '20px', bottom: '20px', left: '20px', right: '20px' }
                    });

                    pdfs.push(pdfBuffer);
                } catch (e) {
                    console.error(`Failed to scrape ${url}:`, e);
                }
            }

            // 5. Merge PDFs
            if (pdfs.length === 0) throw new Error("No PDFs generated");

            const mergedPdf = await PDFDocument.create();

            for (const pdfBuffer of pdfs) {
                const doc = await PDFDocument.load(pdfBuffer);
                const copiedPages = await mergedPdf.copyPages(doc, doc.getPageIndices());
                copiedPages.forEach(page => mergedPdf.addPage(page));
            }

            const mergedPdfBytes = await mergedPdf.save();
            const filename = `web-crawl-${Date.now()}.pdf`;
            const destPath = path.join(os.tmpdir(), filename); // Store in generic tmp first

            await fs.writeFile(destPath, mergedPdfBytes);
            console.log(`Merged PDF saved to: ${destPath}`);

            // Cleanup
            await fs.remove(tempDir);

            return destPath;

        } finally {
            await this.browser.close();
        }
    }
}
