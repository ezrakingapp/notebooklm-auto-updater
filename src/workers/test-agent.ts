
import { NotebookAutomationAgent } from './browser-agent';

async function testAgent() {
    console.log("Starting Agent Smoke Test...");
    const agent = new NotebookAutomationAgent();
    try {
        await agent.init();
        console.log("Browser launched successfully!");

        // Mock a simple navigation or check
        // We won't do the full updateNotebookSources without real cookies, 
        // but getting to init() implies Playwright is working.

        await agent.close();
        console.log("Agent Smoke Test Passed.");
    } catch (error) {
        console.error("Agent Smoke Test Failed:", error);
        process.exit(1);
    }
}

testAgent();
