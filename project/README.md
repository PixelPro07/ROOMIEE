# ETHERA - Intelligence, Beyond Limits

A modern AI workspace that brings AI conversations, specialized AI agents, productivity tools, and personalization into one clean interface.

## Features

- **AI Chat Interface**: Engage in intelligent conversations with streaming responses, markdown support, and code highlighting
- **Specialized AI Agents**: Access dedicated assistants for coding, studying, writing, and research
- **Personal Workspace**: Save conversations, responses, notes, and upload documents
- **Beautiful Design**: Futuristic, elegant, and minimal interface with dark/light themes
- **Fully Responsive**: Optimized for both mobile devices and desktop computers
- **Local Storage**: Your data stays private with browser-based storage

## Tech Stack

- **Next.js 16** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **Framer Motion** - Smooth animations
- **React Markdown** - Markdown rendering with syntax highlighting
- **Lucide React** - Beautiful icons

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm, yarn, pnpm, or bun

### Installation

1. Clone the repository
2. Install dependencies:

```bash
npm install
# or
yarn install
# or
pnpm install
```

3. Configure environment variables (required for AI functionality):

Copy `ENV_EXAMPLE` to `.env.local` and add your AI API key:

```bash
cp ENV_EXAMPLE .env.local
```

Edit `.env.local` and add either:
- `OPENAI_API_KEY=your_openai_api_key_here` (for GPT models)
- `ANTHROPIC_API_KEY=your_anthropic_api_key_here` (for Claude models)

**IMPORTANT:** You must add credits to your OpenAI or Anthropic account to use the AI features. New accounts typically receive free credits, but once exhausted, you'll need to add paid credits.

4. Run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Adding Credits to OpenAI

If you see the error "Your OpenAI account has no credits remaining":

1. Go to https://platform.openai.com/settings/organization/billing/
2. Sign in to your OpenAI account
3. Click "Add to credit balance"
4. Choose a payment method and add credits (minimum $5 USD)
5. Wait for the credits to be processed (usually instant)
6. Try using ETHERA again

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import the project in [Vercel](https://vercel.com/new)
3. Add environment variables in Vercel dashboard:
   - `OPENAI_API_KEY` or `ANTHROPIC_API_KEY`
4. Deploy

### Other Platforms

The app can be deployed to any platform that supports Next.js:
- Netlify
- Railway
- Render
- AWS Amplify
- Self-hosted with Node.js

## Project Structure

```
src/
├── app/
│   ├── api/chat/          # AI chat API route
│   ├── agents/            # AI agents page
│   ├── chat/              # Chat interface
│   ├── dashboard/         # Main dashboard
│   ├── settings/          # Settings page
│   ├── workspace/         # Workspace page
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Landing page
├── components/
│   └── Navigation.tsx     # Navigation component
├── lib/
│   ├── agents.ts          # Agent configurations
│   ├── storage.ts         # Local storage utilities
│   ├── theme-provider.tsx # Theme context
│   └── utils.ts           # Utility functions
└── types/
    └── index.ts           # TypeScript types
```

## AI Agents

1. **Coding Assistant**: Help with programming, debugging, and code generation
2. **Study Assistant**: Explain topics, summarize information, and help with learning
3. **Writing Assistant**: Draft emails, improve writing, generate ideas
4. **Research Assistant**: Explain complex subjects, organize research

## Customization

### Theme

The app supports dark and light themes. Toggle via the navigation bar or settings page.

### Custom Instructions

Add custom AI instructions in the settings page to personalize AI responses.

### Default Agent

Set a preferred default agent in settings to always start with that agent.

## Privacy

- All conversations and data are stored locally in your browser
- No data is sent to external servers except for AI API requests
- API keys are never exposed to the frontend

## License

This project is open source and available under the MIT License.

## Support

For issues, questions, or contributions, please visit the project repository.

---

Built with ❤️ using Next.js and modern web technologies.
