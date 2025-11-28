# ⚡ Nexo AI - Ultra-rychlý AI Asistent

Moderní AI chatbot s **registračním systémem**, **černým designem** a **dropdown menu**. Ultra-rychlý díky Groq API.

## 🎯 Hlavní funkce

- 🔐 **Registrační systém** - Musíte se zaregistrovat pro použití
- ⚡ **Nexo AI model** - Ultra-rychlý AI (Llama 3.1 8B Instant přes Groq)
- ⚫ **Černý design** - Tmavé, minimalistické rozhraní
- 📝 **Historie chatů** - Sidebar s automatickým ukládáním
- 👤 **Dropdown menu** - User profil s nastavením a odhlášením
- 🚀 **Okamžitý start** - Žádná instalace, žádné stahování
- 💰 **Zdarma** - Groq má generous free tier

## 📸 Screenshot

```
┌────────────────┬──────────────────────────────────────┐
│                │         ⚡ Nexo AI                │
│   Sidebar      ├──────────────────────────────────────┤
│  (Černá)       │                                       │
│ + New chat     │         ⚡                            │
│                │                                       │
│ Chat 1         │     Ultra-rychlý AI asistent         │
│ Chat 2         │                                       │
│ Chat 3         │   Začněte psát zprávu níže           │
│                │                                       │
│                │                                       │
│ [User Avatar]  │                                       │
│  John Doe      ├───────────────────────────────────────┤
│  ⋯ Dropdown    │  [   Napište zprávu...         ] [→] │
└────────────────┴──────────────────────────────────────┘
```

## 🚀 Rychlý start (2 minuty)

### 1. Nastavte Groq API klíč (ZDARMA!)

```bash
cd server
# Otevřete .env soubor a vložte váš API klíč
```

📝 **Jak získat ZDARMA Groq API klíč:**
1. Jděte na https://console.groq.com/keys
2. Zaregistrujte se (email + heslo)
3. Klikněte "Create API Key"
4. Zkopírujte klíč (začíná "gsk_...")
5. Vložte ho do `server/.env` souboru

### 2. Spusťte server

```bash
cd server
npm install
npm run dev
```

### 3. Spusťte web

```bash
cd web
npm install
npm run dev
```

### 4. Otevřete http://localhost:5173

### 5. Zaregistrujte se

- Vyplňte jméno, email a heslo
- Klikněte "Zaregistrovat se"
- Hotovo! Můžete začít chatovat

## 🎨 Design Features

**Černý minimalistický design:**

- ⚫ Černé pozadí (`bg-black`)
- 🌑 Tmavě šedý sidebar (`bg-zinc-950`)
- ⚪ Bílé akcenty (tlačítka, avatary)
- 🎯 Čisté, profesionální rozhraní
- 📱 Responsivní design

**Dropdown menu:**

- ⚙️ Settings - Pro nastavení Groq API klíče
- 🚪 Log out - Odhlášení

**User profil:**

- Avatar s iniciálou jména
- Zobrazení jména a emailu
- Clickable dropdown

## 🔐 Registrační systém

**Funkce:**

- ✅ Registrace s jménem, emailem a heslem
- ✅ Přihlášení s emailem a heslem
- ✅ Session management
- ✅ Automatické přihlášení (uložený session)
- ✅ Bezpečné odhlášení
- ✅ Uložení chatů per uživatel
- ✅ Personal API key management

**Poznámka:** V produkci byste měli použít:
- Bcrypt pro hashování hesel
- MongoDB/PostgreSQL místo in-memory storage
- JWT tokens místo simple session IDs
- HTTPS

## 💡 Jak to funguje

```
┌──────────┐      ┌──────────┐      ┌──────────┐
│   Web    │─────▶│  Server  │─────▶│   Groq   │
│ (React)  │      │(Node.js) │      │   API    │
└──────────┘      └──────────┘      └──────────┘
     │                  │
     │                  │
 Session ID    User DB + Session DB
```

1. Uživatel se zaregistruje/přihlásí
2. Server vytvoří session ID
3. Session ID se ukládá do localStorage
4. Všechny requesty obsahují session ID v Authorization header
5. Server validuje session a volá Groq API

## ⚙️ API Endpoints

### Auth

- `POST /api/auth/register` - Registrace nového uživatele
- `POST /api/auth/login` - Přihlášení
- `POST /api/auth/logout` - Odhlášení
- `GET /api/auth/me` - Získat info o aktuálním uživateli

### Chat

- `POST /api/chat` - Odeslat zprávu (vyžaduje auth)
- `GET /api/chats` - Získat chaty uživatele (vyžaduje auth)
- `POST /api/chats` - Uložit chaty (vyžaduje auth)

### User

- `PUT /api/user/apikey` - Nastavit Groq API klíč (vyžaduje auth)

## 📋 Struktura projektu

```
NexoAI/
├── server/              # Backend API (Node.js + Express)
│   └── src/
│       └── index.js     # Auth + Groq API proxy
└── web/                 # Web aplikace (React + Vite)
    └── src/
        └── App.tsx      # Černý UI s registrací
```

## 🛠️ Technologie

- **Frontend:** React 18 + TypeScript + Tailwind CSS
- **Backend:** Node.js + Express
- **AI:** Groq API (Llama 3.1 8B Instant)
- **Auth:** Session-based (in-memory)
- **Storage:** LocalStorage (session) + In-memory (users, chats)
- **Build:** Vite

## 🎯 Použití

### Registrace

1. Otevřete aplikaci
2. Klikněte na tab "Registrace"
3. Vyplňte jméno, email, heslo
4. Klikněte "Zaregistrovat se"

### Přihlášení

1. Zadejte email a heslo
2. Klikněte "Přihlásit se"

### Chatování

1. Klikněte "New chat" pro nový chat
2. Napište zprávu
3. Stiskněte Enter nebo klikněte na ➤

### Nastavení

1. Klikněte na uživatelské menu (dolní část sidebaru)
2. Vyberte "Settings"
3. Vložte vlastní Groq API klíč (volitelné)
4. Klikněte "Uložit"

### Odhlášení

1. Klikněte na uživatelské menu
2. Vyberte "Log out"

## 🔧 Konfigurace

### Změna modelu

V `server/src/index.js`:

```javascript
model: 'llama-3.1-8b-instant',  // změňte na jiný Groq model
```

### Vlastní barvy

V `web/src/App.tsx` změňte Tailwind CSS třídy:

```tsx
// Například změnit sidebar z zinc-950 na gray-950
className="bg-gray-950 text-white"
```

## 🚀 Deploy

### Backend

- Railway
- Render
- Heroku
- Vercel (serverless funkce)

### Frontend

- Vercel
- Netlify
- Cloudflare Pages

**DŮLEŽITÉ:** V produkci:
1. Použijte skutečnou databázi (MongoDB, PostgreSQL)
2. Hashujte hesla s bcrypt
3. Použijte HTTPS
4. Implementujte rate limiting
5. Přidejte email verification

## 🤝 Contributing

Příspěvky vítány! Otevřete issue nebo PR.

## 📄 Licence

MIT

## 🙏 Poděkování

- [Groq](https://groq.com/) - Ultra-rychlé AI inference
- [Llama](https://ai.meta.com/) - Open-source model
- [Tailwind CSS](https://tailwindcss.com/) - Styling framework

---

**⚡ Nexo AI - Ultra-rychlý AI asistent s registrací a černým designem**

**Zaregistrujte se a začněte chatovat za 2 minuty!**
