# AntiChat - Real-time Chat Application

A modern, real-time chat application built with Next.js 14, Socket.IO, Prisma, and Neon PostgreSQL.

## Features

- 🔐 **Authentication** - Email/password authentication with JWT
- 💬 **Real-time Messaging** - Instant message delivery with Socket.IO
- 👥 **Group Chats** - Support for one-to-one and group conversations
- ✍️ **Typing Indicators** - See when others are typing
- 📱 **Responsive Design** - Mobile-first UI that works on all devices
- 🌙 **Dark Mode** - Beautiful dark mode support
- 📝 **Message History** - Persistent message storage with pagination
- 🎨 **Modern UI** - Clean, modern interface with Tailwind CSS

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript
- **Styling**: Tailwind CSS
- **Real-time**: Socket.IO
- **Database**: Neon PostgreSQL with Prisma ORM
- **Authentication**: JWT tokens
- **State Management**: React hooks + Zustand

## Getting Started

### Prerequisites

- Node.js 18+ installed
- Neon PostgreSQL database (connection string provided in `.env.local`)

### Installation

1. **Install dependencies**:
```bash
npm install
```

2. **Set up environment variables**:
The `.env.local` file is already configured with the Neon database connection string.

3. **Run database migrations**:
```bash
npx prisma migrate dev
```

4. **Generate Prisma client**:
```bash
npx prisma generate
```

### Running the Application

You need to run both the Next.js development server and the WebSocket server:

1. **Start the Next.js development server** (Terminal 1):
```bash
npm run dev
```

2. **Start the WebSocket server** (Terminal 2):
```bash
npm run ws-server
```

3. **Open your browser**:
Navigate to [http://localhost:3000](http://localhost:3000)

## Project Structure

```
anti-chat/
├── app/                      # Next.js App Router pages
│   ├── (auth)/              # Authentication pages
│   │   ├── login/
│   │   └── signup/
│   ├── (chat)/              # Chat application pages
│   │   ├── chats/
│   │   └── layout.tsx
│   ├── api/                 # API routes
│   │   ├── auth/
│   │   └── chats/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/              # React components
│   ├── chat/               # Chat-specific components
│   │   ├── ChatList.tsx
│   │   ├── MessageList.tsx
│   │   ├── MessageInput.tsx
│   │   └── TypingIndicator.tsx
│   └── ui/                 # Reusable UI components
│       ├── Avatar.tsx
│       ├── Button.tsx
│       └── Input.tsx
├── hooks/                   # Custom React hooks
│   └── useSocket.ts
├── lib/                     # Utility libraries
│   ├── auth.ts
│   ├── db.ts
│   └── utils.ts
├── prisma/                  # Prisma schema and migrations
│   └── schema.prisma
├── src/server/              # WebSocket server
│   └── index.ts
├── types/                   # TypeScript type definitions
│   └── index.ts
└── package.json
```

## Usage

### Creating an Account

1. Navigate to the signup page
2. Enter your name, email, and password
3. Click "Sign Up"
4. You'll be automatically logged in and redirected to the chat page

### Starting a Conversation

Currently, you need to create chats programmatically or through the API. In a future update, a UI for creating new chats will be added.

### Sending Messages

1. Select a chat from the sidebar
2. Type your message in the input field at the bottom
3. Press Enter or click the send button
4. Your message will appear instantly for all participants

## API Endpoints

### Authentication

- `POST /api/auth/signup` - Create a new user account
- `POST /api/auth/login` - Login with email and password
- `GET /api/auth/me` - Get current user information

### Chats

- `GET /api/chats` - List all chats for the current user
- `POST /api/chats` - Create a new chat
- `GET /api/chats/:id/messages` - Get messages for a chat (with pagination)
- `POST /api/chats/:id/messages` - Send a message to a chat

## WebSocket Events

### Client → Server

- `chat:join` - Join a chat room
- `chat:leave` - Leave a chat room
- `message:create` - Send a new message
- `typing:start` - Start typing indicator
- `typing:stop` - Stop typing indicator
- `presence:update` - Update user presence status

### Server → Client

- `message:created` - New message received
- `typing:start` - User started typing
- `typing:stop` - User stopped typing
- `presence:update` - User presence changed

## Database Schema

The application uses the following main models:

- **User** - User accounts with authentication
- **Chat** - Conversations (DM, group, or channel)
- **ChatMember** - Membership linking users to chats
- **Message** - Individual messages with attachments support
- **ReadReceipt** - Read status tracking

## Development

### Running Tests

```bash
npm test
```

### Type Checking

```bash
npm run type-check
```

### Linting

```bash
npm run lint
```

### Formatting

```bash
npm run format
```

## Deployment

### Frontend (Vercel)

1. Push your code to GitHub
2. Import the repository in Vercel
3. Set environment variables
4. Deploy

### WebSocket Server (Fly.io/Railway)

1. Create a `Dockerfile` for the WebSocket server
2. Deploy to Fly.io or Railway
3. Update `NEXT_PUBLIC_WS_URL` environment variable

## Future Enhancements

- [ ] File/image attachments
- [ ] Message reactions
- [ ] Message threading
- [ ] Voice/video calls
- [ ] End-to-end encryption
- [ ] Push notifications
- [ ] Message search
- [ ] User profiles
- [ ] Chat settings and customization

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
