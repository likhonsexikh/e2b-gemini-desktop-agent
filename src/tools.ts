/**
 * Tool definitions for Gemini 2.0 Flash using Vercel AI SDK
 */

import { tool } from 'ai';
import { z } from 'zod';
import type { DesktopController } from './desktop.js';

/**
 * Create desktop control tools bound to a DesktopController instance
 */
export function createDesktopTools(desktop: DesktopController) {
  return {
    /**
     * Click at specific screen coordinates
     */
    click: tool({
      description: 'Click the mouse at the specified x,y screen coordinates',
      parameters: z.object({
        x: z.number().describe('X coordinate on the screen'),
        y: z.number().describe('Y coordinate on the screen'),
      }),
      execute: async ({ x, y }) => {
        const result = await desktop.click({ x, y });
        return result.message;
      },
    }),

    /**
     * Double-click at specific screen coordinates
     */
    doubleClick: tool({
      description: 'Double-click the mouse at the specified x,y screen coordinates',
      parameters: z.object({
        x: z.number().describe('X coordinate on the screen'),
        y: z.number().describe('Y coordinate on the screen'),
      }),
      execute: async ({ x, y }) => {
        const result = await desktop.doubleClick({ x, y });
        return result.message;
      },
    }),

    /**
     * Type text at the current cursor position
     */
    type: tool({
      description: 'Type the specified text at the current cursor position',
      parameters: z.object({
        text: z.string().describe('The text to type'),
      }),
      execute: async ({ text }) => {
        const result = await desktop.type(text);
        return result.message;
      },
    }),

    /**
     * Scroll the screen
     */
    scroll: tool({
      description: 'Scroll the screen by the specified delta. Positive dy scrolls down, negative scrolls up.',
      parameters: z.object({
        dx: z.number().describe('Horizontal scroll delta'),
        dy: z.number().describe('Vertical scroll delta'),
      }),
      execute: async ({ dx, dy }) => {
        const result = await desktop.scroll({ dx, dy });
        return result.message;
      },
    }),

    /**
     * Press a keyboard shortcut
     */
    hotkey: tool({
      description: 'Press a keyboard shortcut (e.g., ["ctrl", "c"] for copy)',
      parameters: z.object({
        keys: z.array(z.string()).describe('Array of keys to press together (e.g., ["ctrl", "s"])'),
      }),
      execute: async ({ keys }) => {
        const result = await desktop.hotkey(keys);
        return result.message;
      },
    }),

    /**
     * Execute a shell command
     */
    shell: tool({
      description: 'Execute a shell command in the Linux terminal',
      parameters: z.object({
        command: z.string().describe('The shell command to execute'),
      }),
      execute: async ({ command }) => {
        const result = await desktop.shell(command);
        return result.message;
      },
    }),

    /**
     * Take a screenshot
     */
    screenshot: tool({
      description: 'Take a screenshot of the current desktop state',
      parameters: z.object({}),
      execute: async () => {
        const base64 = await desktop.screenshot();
        return `Screenshot taken (${base64.length} bytes)`;
      },
    }),

    /**
     * Signal task completion
     */
    complete: tool({
      description: 'Signal that the task has been completed successfully',
      parameters: z.object({
        summary: z.string().describe('Summary of what was accomplished'),
      }),
      execute: async ({ summary }) => {
        return `TASK_COMPLETE: ${summary}`;
      },
    }),
  };
}