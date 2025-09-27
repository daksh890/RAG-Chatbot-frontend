This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

# 🖥️ Frontend - RAG Chatbot

This is the **frontend** for the Retrieval-Augmented Generation (RAG) Chatbot application. It connects with the backend API and WebSocket server to provide a seamless chat experience, including real-time streaming responses from the bot.

---

## 📦 Tech Stack

- **React 19 + TypeScript** — Component-based UI with type safety.
- **React Markdown** — For rendering bot messages with Markdown support.
- **Socket.IO Client** — Real-time communication for streaming replies and typing indicators.
- **Axios** — REST API calls to the backend for session management and chat history.
- **SCSS Modules** — Modular and maintainable styling.
- **Next.js 13+** — React framework with built-in routing, server-side rendering (SSR), and fast refresh for local development.

---

## ⚙️ Features

- **Multiple Chat Sessions** — Users can create and switch between multiple chat sessions.
- **Streaming Responses** — Bot replies are streamed token-by-token in real-time using WebSockets.
- **REST API Fallback** — Supports standard API calls if streaming is disabled.
- **Session History** — Retrieves full session history for any session.
- **Clear Chat** — Reset chat for a session.

---

## 🚀 Setup Locally

   ```bash
   git clone <frontend-repo-url>
   cd frontend
   npm install
   ${Setup .env file}
   npm run dev
   ```
---

## 📁 Project Structure

```mermaid
    graph TD
  A[frontend]:::folder --> B[app]:::folder
  B --> C[components]:::folder
  B --> D[hooks]:::folder
  B --> E[types]:::folder
  B --> F[utils]:::folder
  B --> B1[page.tsx]:::file
  B --> B2[globals.scss]:::file

  %% Components
  C --> C1[Chat.tsx]:::file
  C --> C2[page.scss]:::file

  %% Hooks
  D --> D1[useChat.tsx]:::file

  %% Types
  E --> E1[chat.ts]:::file

  %% Utils
  F --> F1[axios.ts]:::file
  F --> F2[socket.ts]:::file

  classDef folder fill:#472424,stroke:#333,stroke-width:1px;
  classDef file fill:#827a82,stroke:#333,stroke-width:1px;

```

# Frontend Project Structure
```
frontend/
├─ app/ # Main application folder
 ├─ components/ # Reusable UI components
 │ ├─ Chat.tsx # Chat interface (input box, message display, streaming)
 │ └─ page.scss # Styles specific to the Chat component
 │
 ├─ hooks/ # Custom React hooks
 │ └─ useChat.tsx # Handles chat socket & REST integration, session management
 │
 ├─ types/ # TypeScript type definitions
 │ └─ chat.ts # Message and session types
 │
 ├─ utils/ # Utility functions for API and sockets
 │ ├─ axios.ts # Axios instance setup for API calls
 │ └─ socket.ts # Socket.IO client setup
 │
 ├─ page.tsx # Main page component
 └─ globals.scss # Global styles for the app
```



## Potential Improvements

- Add user authentication to map sessions to users.
- Persist streaming responses even on page reload.
- Improve error handling for network failures and API downtime.
- UI: show bot typing animation with better visual feedback.
- Lazy load sessions if there are too many to improve performance.

