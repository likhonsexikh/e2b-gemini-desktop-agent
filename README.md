# E2B Desktop + Gemini 2.0 Flash Computer Use Agent

An AI-powered desktop automation agent that uses Google's Gemini 2.0 Flash model to control a virtual Linux desktop through E2B's secure cloud sandbox.

## Features

- **Secure Virtual Desktop**: Runs in E2B's isolated cloud sandbox
- **Gemini 2.0 Flash Integration**: Leverages Google's latest multimodal model with native computer use capabilities
- **Full Desktop Control**:
  - Mouse clicks (single and double)
  - Keyboard input (typing and hotkeys)
  - Screen scrolling
  - Shell command execution
- **Screenshot-Based Action Loop**: Takes screenshots and decides next actions autonomously
- **Vercel AI SDK**: Clean tool definitions with Zod validation

## Prerequisites

- Node.js 20+
- [E2B API Key](https://e2b.dev)
- [Google AI API Key](https://aistudio.google.com/apikey)

## Installation

```bash
# Clone the repository
git clone https://github.com/likhonsexikh/e2b-gemini-desktop-agent.git
cd e2b-gemini-desktop-agent

# Install dependencies
npm install

# Copy environment file and add your API keys
cp .env.example .env
```

## Configuration

Edit `.env` with your API keys:

```env
GOOGLE_GENERATIVE_AI_API_KEY=your_google_api_key_here
E2B_API_KEY=your_e2b_api_key_here
```

## Usage

### Basic Usage

```bash
# Run with default task
npm run dev

# Run with custom task
npm run dev "Open the terminal and create a new file called hello.txt"
```

### Production Build

```bash
npm run build
npm start "Your task here"
```

### Programmatic Usage

```typescript
import { DesktopAgent } from './src/agent.js';

const agent = new DesktopAgent({
  maxIterations: 50,
  screenshotDelay: 1000,
  verbose: true,
});

await agent.init();
const result = await agent.run('Open Firefox and go to google.com');
console.log('Result:', result);
await agent.close();
```

## Architecture

```
src/
├── index.ts      # Entry point and CLI
├── agent.ts      # Main agent loop with Gemini integration
├── desktop.ts    # E2B Desktop Sandbox wrapper
├── tools.ts      # Tool definitions for AI SDK
└── types.ts      # TypeScript type definitions
```

### How It Works

1. **Initialize**: Creates an E2B Desktop Sandbox instance
2. **Screenshot**: Takes a screenshot of the current desktop state
3. **AI Decision**: Sends screenshot to Gemini 2.0 Flash to decide next action
4. **Execute**: Performs the action (click, type, etc.) on the desktop
5. **Loop**: Repeats until task is complete or max iterations reached

## Available Tools

| Tool | Description | Parameters |
|------|-------------|------------|
| `click` | Single click at coordinates | `x`, `y` |
| `doubleClick` | Double-click at coordinates | `x`, `y` |
| `type` | Type text | `text` |
| `scroll` | Scroll the screen | `dx`, `dy` |
| `hotkey` | Press keyboard shortcut | `keys[]` |
| `shell` | Execute shell command | `command` |
| `screenshot` | Take a new screenshot | - |
| `complete` | Signal task completion | `summary` |

## Example Tasks

```bash
# Web browsing
npm run dev "Open Firefox and search for 'weather today'"

# File operations
npm run dev "Create a new folder called 'Projects' on the desktop"

# Terminal usage
npm run dev "Open terminal and run 'uname -a'"

# Application interaction
npm run dev "Open the file manager and navigate to /home"
```

## Troubleshooting

### Common Issues

1. **API Key Errors**: Ensure both `GOOGLE_GENERATIVE_AI_API_KEY` and `E2B_API_KEY` are set correctly
2. **Timeout Errors**: Increase `screenshotDelay` for slower operations
3. **Action Failures**: The agent will automatically retry with different approaches

### Viewing the Desktop

The agent logs a stream URL when initialized. Open this URL in a browser to watch the desktop in real-time.

## License

MIT

## Contributing

Contributions are welcome! Please open an issue or submit a pull request.

## Acknowledgments

- [E2B](https://e2b.dev) for the secure desktop sandbox
- [Google](https://ai.google.dev) for Gemini 2.0 Flash
- [Vercel](https://sdk.vercel.ai) for the AI SDK
