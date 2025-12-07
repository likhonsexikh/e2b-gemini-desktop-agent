/**
 * E2B Desktop Sandbox wrapper for desktop control operations
 */

import { Sandbox } from '@e2b/desktop-sandbox';
import type { Coordinates, ScrollDelta, ActionResult } from './types.js';

export class DesktopController {
  private sandbox: Sandbox | null = null;
  private initialized = false;

  /**
   * Initialize the E2B Desktop Sandbox
   */
  async init(): Promise<void> {
    if (this.initialized) return;

    console.log('Initializing E2B Desktop Sandbox...');
    this.sandbox = await Sandbox.create();
    this.initialized = true;
    console.log('Desktop sandbox ready');
  }

  /**
   * Ensure sandbox is initialized
   */
  private ensureInitialized(): Sandbox {
    if (!this.sandbox || !this.initialized) {
      throw new Error('Desktop sandbox not initialized. Call init() first.');
    }
    return this.sandbox;
  }

  /**
   * Take a screenshot of the desktop
   */
  async screenshot(): Promise<string> {
    const sandbox = this.ensureInitialized();
    const imageData = await sandbox.screenshot();
    return Buffer.from(imageData).toString('base64');
  }

  /**
   * Click at specific coordinates
   */
  async click({ x, y }: Coordinates): Promise<ActionResult> {
    const sandbox = this.ensureInitialized();
    try {
      await sandbox.moveMouse(x, y);
      await sandbox.leftClick();
      return { success: true, message: `Clicked at (${x}, ${y})` };
    } catch (error) {
      return { success: false, message: `Click failed: ${error}` };
    }
  }

  /**
   * Double-click at specific coordinates
   */
  async doubleClick({ x, y }: Coordinates): Promise<ActionResult> {
    const sandbox = this.ensureInitialized();
    try {
      await sandbox.moveMouse(x, y);
      await sandbox.doubleClick();
      return { success: true, message: `Double-clicked at (${x}, ${y})` };
    } catch (error) {
      return { success: false, message: `Double-click failed: ${error}` };
    }
  }

  /**
   * Type text
   */
  async type(text: string): Promise<ActionResult> {
    const sandbox = this.ensureInitialized();
    try {
      await sandbox.write(text);
      return { success: true, message: `Typed: "${text.substring(0, 50)}${text.length > 50 ? '...' : ''}"` };
    } catch (error) {
      return { success: false, message: `Type failed: ${error}` };
    }
  }

  /**
   * Scroll by delta
   */
  async scroll({ dx, dy }: ScrollDelta): Promise<ActionResult> {
    const sandbox = this.ensureInitialized();
    try {
      await sandbox.scroll(dx, dy);
      return { success: true, message: `Scrolled by (${dx}, ${dy})` };
    } catch (error) {
      return { success: false, message: `Scroll failed: ${error}` };
    }
  }

  /**
   * Press keyboard shortcut/hotkey
   */
  async hotkey(keys: string[]): Promise<ActionResult> {
    const sandbox = this.ensureInitialized();
    try {
      // E2B expects keys as a combined string like 'ctrl+c'
      const keyCombo = keys.join('+').toLowerCase();
      await sandbox.hotkey(keyCombo);
      return { success: true, message: `Pressed hotkey: ${keyCombo}` };
    } catch (error) {
      return { success: false, message: `Hotkey failed: ${error}` };
    }
  }

  /**
   * Execute shell command
   */
  async shell(command: string): Promise<ActionResult> {
    const sandbox = this.ensureInitialized();
    try {
      const result = await sandbox.commands.run(command);
      return {
        success: result.exitCode === 0,
        message: result.stdout || result.stderr || 'Command executed',
      };
    } catch (error) {
      return { success: false, message: `Shell command failed: ${error}` };
    }
  }

  /**
   * Get the stream URL for live viewing
   */
  getStreamUrl(): string {
    const sandbox = this.ensureInitialized();
    return sandbox.getHostname('6080');
  }

  /**
   * Close the sandbox
   */
  async close(): Promise<void> {
    if (this.sandbox) {
      await this.sandbox.kill();
      this.sandbox = null;
      this.initialized = false;
      console.log('Desktop sandbox closed');
    }
  }
}