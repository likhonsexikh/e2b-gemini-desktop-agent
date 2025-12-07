/**
 * E2B Desktop + Gemini 2.0 Flash Computer Use Agent
 * 
 * Main entry point for the desktop automation agent
 */

import 'dotenv/config';
import { DesktopAgent } from './agent.js';

// Validate environment variables
function validateEnv(): void {
  const required = ['GOOGLE_GENERATIVE_AI_API_KEY', 'E2B_API_KEY'];
  const missing = required.filter(key => !process.env[key]);
  
  if (missing.length > 0) {
    console.error('Missing required environment variables:');
    missing.forEach(key => console.error(`  - ${key}`));
    console.error('\nPlease copy .env.example to .env and fill in the values.');
    process.exit(1);
  }
}

async function main(): Promise<void> {
  validateEnv();

  // Get task from command line or use default
  const task = process.argv[2] || 'Open Firefox and search for "E2B sandbox documentation"';

  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║  E2B Desktop + Gemini 2.0 Flash Computer Use Agent         ║');
  console.log('╚════════════════════════════════════════════════════════════╝');
  console.log();

  const agent = new DesktopAgent({
    maxIterations: 50,
    screenshotDelay: 1000,
    verbose: true,
  });

  try {
    await agent.init();
    console.log();
    
    const result = await agent.run(task);
    
    console.log();
    console.log('═'.repeat(60));
    console.log('Result:', result);
    console.log('═'.repeat(60));
  } catch (error) {
    console.error('Agent error:', error);
    process.exit(1);
  } finally {
    await agent.close();
  }
}

// Run the agent
main().catch(console.error);