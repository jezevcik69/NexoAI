# NexoAI Backend Server

Backend API server pro všechny NexoAI platformy (Desktop, Web, Mobile).

## Funkce

- Jednotné API pro všechny platformy
- Podpora více AI poskytovatelů (OpenAI, Groq)
- Správa modelů
- Validace API klíčů

## Instalace

```bash
npm install
```

## Spuštění

```bash
# Development (s auto-reload)
npm run dev

# Production
npm start
```

## API Endpoints

### GET /health
Zkontroluje zdraví serveru

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### GET /api/models
Vrátí seznam dostupných AI modelů

**Response:**
```json
{
  "models": {
    "gpt-4-turbo": {
      "provider": "openai",
      "name": "GPT-4 Turbo",
      "description": "Most capable, best for complex tasks",
      "contextWindow": 128000
    },
    ...
  }
}
```

### POST /api/chat
Pošle zprávu AI modelu

**Request:**
```json
{
  "messages": [
    { "role": "user", "content": "Hello!" }
  ],
  "model": "gpt-3.5-turbo",
  "apiKeys": {
    "openai": "sk-...",
    "groq": "gsk_..."
  }
}
```

**Response:**
```json
{
  "response": "Hi! How can I help you today?"
}
```

### POST /api/validate-key
Validuje API klíč

**Request:**
```json
{
  "provider": "openai",
  "apiKey": "sk-..."
}
```

**Response:**
```json
{
  "valid": true
}
```

## Konfigurace

Vytvořte `.env` soubor (volitelné):

```env
PORT=3001
OPENAI_API_KEY=sk-...
GROQ_API_KEY=gsk_...
```

API klíče v `.env` jsou výchozí - uživatelé mohou použít vlastní klíče přes UI.

## Přidání nového modelu

V `src/index.js`:

```javascript
const MODELS = {
  'novy-model-id': {
    provider: 'openai', // nebo 'groq'
    name: 'Zobrazované jméno',
    description: 'Krátký popis',
    contextWindow: 8192,
  },
};
```

## Přidání nového poskytovatele

1. Instalujte SDK:
```bash
npm install novy-provider-sdk
```

2. Import v `src/index.js`:
```javascript
import NovaAI from 'novy-provider-sdk';
```

3. Přidejte handler v `/api/chat`:
```javascript
if (provider === 'nova') {
  const client = new NovaAI({ apiKey });
  const completion = await client.chat.create({
    model,
    messages,
  });
  responseText = completion.text;
}
```

## Bezpečnost

- API klíče jsou přijímány jako parametr requestu
- Server nepřihlašuje ani neukládá API klíče
- CORS je povolen pro localhost (dev) - upravte pro produkci

## Production deployment

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY src ./src
EXPOSE 3001
CMD ["npm", "start"]
```

### Environment variables

```env
PORT=3001
NODE_ENV=production
```

## Monitoring

Server loguje všechny requesty do konzole. Pro produkci použijte logger jako Winston nebo Pino.
