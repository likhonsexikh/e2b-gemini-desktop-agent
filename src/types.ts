/**
 * Type definitions for E2B Desktop + Gemini Agent
 */

export interface Coordinates {
  x: number;
  y: number;
}

export interface ScrollDelta {
  dx: number;
  dy: number;
}

export interface ActionResult {
  success: boolean;
  message: string;
  screenshot?: string;
}

export interface AgentConfig {
  maxIterations?: number;
  screenshotDelay?: number;
  verbose?: boolean;
}

export type ToolName = 'click' | 'doubleClick' | 'type' | 'scroll' | 'hotkey' | 'shell' | 'screenshot';

export interface ToolCall {
  name: ToolName;
  args: Record<string, unknown>;
}

export interface AgentState {
  iteration: number;
  lastScreenshot: string | null;
  history: ToolCall[];
  completed: boolean;
}