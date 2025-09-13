# Gen Z Bot 🤖✨

A sarcastic and humorous Gen Z chatbot with attitude! This interactive website features a ChatGPT-like interface where you can chat with an AI that speaks fluent Gen Z slang and delivers witty comebacks.

## Features 🚀

- **Sarcastic AI Chatbot**: Powered by OpenRouter API with Gen Z personality
- **Real-time Chat**: Streaming responses for smooth conversation flow
- **Session Management**: Persistent chat history with Supabase
- **Dark/Light Mode**: Toggle between themes
- **Mobile Responsive**: Works perfectly on all devices
- **Modern UI**: Clean, minimalist design with smooth animations

## Tech Stack 💻

- **Frontend**: React.js with Vite
- **Database**: Supabase (PostgreSQL)
- **AI**: OpenRouter API (Claude 3.5 Sonnet)
- **Styling**: CSS with custom properties
- **Icons**: Lucide React

## Setup Instructions 🛠️

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Configuration

Update the `.env.local` file with your credentials:

```env
# Supabase Configuration
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# OpenRouter API Configuration
VITE_OPENROUTER_API_KEY=your_openrouter_api_key
VITE_OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
```

### 3. Supabase Setup

1. Create a new Supabase project at [supabase.com](https://supabase.com)
2. Go to the SQL Editor in your Supabase dashboard
3. Run the SQL schema from `supabase-schema.sql`
4. Get your project URL and anon key from Settings > API

### 4. OpenRouter Setup

1. Sign up at [openrouter.ai](https://openrouter.ai)
2. Create an API key in your dashboard
3. Add credits to your account for API usage

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Project Structure 📁

```
src/
├── components/          # React components
│   ├── ChatContainer.jsx
│   ├── ChatMessage.jsx
│   ├── ChatInput.jsx
│   ├── Header.jsx
│   └── styles.css
├── contexts/           # React contexts
│   └── ChatContext.jsx
├── services/          # API services
│   ├── supabase.js
│   └── openrouter.js
├── utils/            # Utility functions
│   └── helpers.js
├── App.jsx          # Main app component
└── main.jsx        # App entry point
```

## Key Features 🔍

### AI Personality
The bot uses carefully crafted prompts with:
- Contemporary Gen Z slang
- Internet culture references
- Sarcastic but friendly tone
- Meme-aware responses

### Performance Optimizations
- Sub-200ms AI response targeting
- Efficient state management
- Optimized database queries
- Message streaming

### Responsive Design
- Mobile-first approach
- CSS Grid and Flexbox
- Touch-friendly interface
- Dark/light mode support

---

**Built with 💜 for the Gen Z community**

*No cap, this bot is actually fire! 🔥*

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
