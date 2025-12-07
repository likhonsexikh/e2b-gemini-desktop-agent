/**
 * Agent loop for Gemini 2.0 Flash Computer Use
 */

import { generateText, type CoreMessage } from 'ai';
import { google } from '@ai-sdk/google';
import { DesktopController } from './desktop.js';
import { createDesktopTools } from './tools.js';
import type { AgentConfig, AgentState } from './types.js';

const DEFAULT_CONFIG: Required<AgentConfig> = {
  maxIterations: 50,
  screenshotDelay: 1000,
  verbose: true,
};

const SYSTEM_PROMPT = `You are a computer use agent that controls a Linux desktop through screenshots and actions.

You will receive screenshots of the desktop and must decide what actions to take to accomplish the user's task.

Available actions:
- click(x, y): Click at screen coordinates
- doubleClick(x, y): Double-click at screen coordinates  
- type(text): Type text at the current cursor position
- scroll(dx, dy): Scroll the screen
- hotkey(keys): Press keyboard shortcuts (e.g., ["ctrl", "c"])
- shell(command): Execute a terminal command
- screenshot(): Take a new screenshot to see current state
- complete(summary): Signal task completion

Guidelines:
1. Analyze the screenshot carefully to understand the current state
2. Take one action at a time and observe the result
3. Use shell commands for system operations when appropriate
4. Click on UI elements by estimating their center coordinates
5. Wait for operations to complete before taking the next action
6. Call complete() when the task is finished

Be precise with coordinates and patient with loading times.`;

export class DesktopAgent {
  private desktop: DesktopController;
  private config: Required<AgentConfig>;
  private state: AgentState;

  constructor(config: AgentConfig = {}) {
    this.desktop = new DesktopController();
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.state = {
      iteration: 0,
      lastScreenshot: null,
      history: [],
      completed: false,
    };
  }

  /**
   * Initialize the agent
   */
  async init(): Promise<void> {
    await this.desktop.init();
    this.log('Agent initialized');
    this.log(`Stream URL: https://${this.desktop.getStreamUrl()}`);
  }

  /**
   * Run the agent to complete a task
   */
  async run(task: string): Promise<string> {
    this.log(`Starting task: ${task}`);

    const tools = createDesktopTools(this.desktop);
    const messages: CoreMessage[] = [
      { role: 'user', content: await this.buildInitialPrompt(task) },
    ];

    while (!this.state.completed && this.state.iteration < this.config.maxIterations) {
      this.state.iteration++;
      this.log(`\n--- Iteration ${this.state.iteration} ---`);

      try {
        const result = await generateText({
          model: google('gemini-2.0-flash-exp'),
          system: SYSTEM_PROMPT,
          messages,
          tools,
          maxSteps: 5, // Allow multiple tool calls per iteration
        });

        // Log the response
        this.log(`Response: ${result.text || '(tool calls only)'}`);

        // Check for tool results
        for (const step of result.steps) {
          for (const toolResult of step.toolResults) {
            this.log(`Tool: ${toolResult.toolName} -> ${JSON.stringify(toolResult.result)}`);
            
            // Check if task is complete
            if (typeof toolResult.result === 'string' && 
                toolResult.result.startsWith('TASK_COMPLETE:')) {
              this.state.completed = true;
              return toolResult.result.replace('TASK_COMPLETE:', '').trim();
            }
          }
        }

        // Add assistant response to history
        messages.push({ role: 'assistant', content: result.text || '' });

        // Take a new screenshot and add to messages
        await this.delay(this.config.screenshotDelay);
        const screenshot = await this.desktop.screenshot();
        messages.push({
          role: 'user',
          content: [
            { type: 'text', text: 'Here is the current screenshot. Continue with the task.' },
            { type: 'image', image: screenshot, mimeType: 'image/png' },
          ],
        });

      } catch (error) {
        this.log(`Error in iteration: ${error}`);
        messages.push({
          role: 'user',
          content: `An error occurred: ${error}. Please try a different approach.`,
        });
      }
    }

    if (this.state.iteration >= this.config.maxIterations) {
      return 'Task incomplete: Maximum iterations reached';
    }

    return 'Task completed';
  }

  /**
   * Build the initial prompt with screenshot
   */
  private async buildInitialPrompt(task: string): Promise<CoreMessage['content']> {
    const screenshot = await this.desktop.screenshot();
    this.state.lastScreenshot = screenshot;

    return [
      {
        type: 'text',
        text: `Task: ${task}\n\nHere is the current screenshot of the desktop:`,
      },
      {
        type: 'image',
        image: screenshot,
        mimeType: 'image/png',
      },
    ];
  }

  /**
   * Close the agent and cleanup
   */
  async close(): Promise<void> {
    await this.desktop.close();
    this.log('Agent closed');
  }

  /**
   * Log message if verbose mode is enabled
   */
  private log(message: string): void {
    if (this.config.verbose) {
      console.log(`[Agent] ${message}`);
    }
  }

  /**
   * Delay helper
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}