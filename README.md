# 🍳 FridgeChef — AI Recipe Generator

Upload a photo of your fridge or pantry and let Claude AI identify your ingredients, then generate personalised recipes you can cook right now.

## Features

- 📸 **Photo upload or camera capture** — drag-and-drop or use your phone camera
- 🤖 **AI ingredient recognition** — powered by Claude's vision API
- 👨‍🍳 **Smart recipe suggestions** — recipes using only what you have *plus* recipes needing just a few extras
- ❤️ **Save favourites** — persisted in your browser's local storage
- 📧 **Email recipes** — send any recipe to your inbox
- 📱 **Fully responsive** — works great on mobile and desktop

## Setup

### 1. Prerequisites
- [Node.js](https://nodejs.org) v18 or newer
- An [Anthropic API key](https://console.anthropic.com)

### 2. Install
```bash
cd fridgechef
npm install
```

### 3. Configure environment
```bash
cp .env.example .env
```

Open `.env` and fill in your values:

```env
ANTHROPIC_API_KEY=sk-ant-...   # Required

# Optional — needed for the email feature
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your.email@gmail.com
SMTP_PASS=your_app_password    # For Gmail: use an App Password
```

> **Gmail App Password:** Go to [Google Account → Security → App passwords](https://myaccount.google.com/apppasswords). Enable 2FA first, then create an app password for "Mail".

### 4. Run
```bash
npm start
```

Open **http://localhost:3000** in your browser.

For development with auto-reload:
```bash
npm run dev
```

## How It Works

1. **Upload** a photo of your fridge, pantry, or ingredients laid out on the counter
2. **Review** the AI-identified ingredients — add or remove as needed
3. **Browse** recipe suggestions filtered by what you already have
4. **Save** favourites to your list or **email** any recipe to yourself

## Project Structure

```
fridgechef/
├── server.js          # Express backend — API routes
├── .env               # Your environment variables (not committed)
├── .env.example       # Template for .env
├── package.json
└── public/
    ├── index.html     # App shell
    ├── styles.css     # All styles
    └── app.js         # Frontend logic
```

## API Routes

| Method | Path            | Description                        |
|--------|-----------------|-----------------------------------|
| POST   | `/api/identify` | Identify ingredients in an image  |
| POST   | `/api/recipes`  | Generate recipes from ingredients |
| POST   | `/api/email`    | Email a recipe                    |

## Notes

- Saved recipes are stored in the browser's `localStorage` — they persist between sessions but are local to the device/browser.
- The email feature requires SMTP configuration. Without it the rest of the app works fully.
- Supported image formats: JPEG, PNG, WebP, GIF (max 20 MB).
