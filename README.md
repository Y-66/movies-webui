# Movies Recommendation Web UI (movies-webui)

**MoviesRec Web UI** is a conversational frontend for an AI Movies Recommendation system. It is built with [Next.js](https://nextjs.org) (App Router), React, [Tailwind CSS](https://tailwindcss.com/), and [shadcn/ui](https://ui.shadcn.com/). 

## ✨ Features

- **Conversational Chat Interface:** A clean, modern messaging UI designed for interacting with the Movies Recommendation Agent.
- **Session Management:** Built-in support for chat sessions with sidebar navigation to view, resume, and delete past conversations.
- **Rich Output Rendering:** Uses Markdown rendering and Shadcn components for presenting AI recommendations nicely formatted.
- **Typing Indicators & Animated UI:** Beautiful feedback states using [Framer Motion](https://www.framer.com/motion/) and Lucide React icons.

## 🛠 Tech Stack

- **Framework:** Next.js 14+ (App Router)
- **Styling:** Tailwind CSS, `tw-animate-css`, `class-variance-authority`
- **UI Components:** shadcn/ui (Radix UI)
- **Formatting:** React Markdown, Remark GFM, Rehype Highlight

## 🚀 Getting Started

### Prerequisites
Make sure you have Node.js 18+ installed on your machine.

### 1. Install dependencies
Clone the repository and install the dependencies:
```bash
npm install
# or
yarn install
# or
pnpm install
```

### 2. Configure the Backend (API)
This web application connects to a backend AI engine (FastAPI/LangGraph) running locally at `http://localhost:8000/api/v1` by default. 

If your backend is hosted elsewhere, you can override the URL by creating a `.env.local` file:
```env
NEXT_PUBLIC_API_URL=http://your-backend-server.com/api/v1
```

> **Note:** For a comprehensive overview of the backend's API structure, capabilities, and data contracts, please refer to the included [API_DOCS.md](./API_DOCS.md) file.

### 3. Run the Development Server
```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result. The application will hot-reload as you make modifications.

## 📁 Project Structure

This project follows a standard Next.js App Router structure combined with component-driven architecture:

- **`app/`**: Next.js App Router entry points and layouts.
- **`components/ui/`**: Base UI elements (shadcn/ui).
- **`src/components/chat/`**: Core Chat interface components (`ChatBackground`, `ChatInput`, `ChatMessage`, etc.).
- **`src/components/layout/`**: Application layout shell (e.g., `AppSidebar`).
- **`src/api/client.ts`**: Centralized API functions for interacting with the MoviesRec backend.
- **`src/types/`**: Shared TypeScript definitions.

## 🔗 Related Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [shadcn/ui Documentation](https://ui.shadcn.com/docs)
- Backend Docs: [API_DOCS.md](./API_DOCS.md)
