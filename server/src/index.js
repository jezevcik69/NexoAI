import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Groq API klíč
const GROQ_API_KEY = process.env.GROQ_API_KEY;

if (!GROQ_API_KEY || GROQ_API_KEY === 'gsk_your_groq_api_key_here') {
  console.error('\n⚠️  CHYBA: Groq API klíč není nastaven!');
  console.error('📝 Jak to opravit:');
  console.error('   1. Otevřete server/.env');
  console.error('   2. Zaregistrujte se ZDARMA na https://console.groq.com/keys');
  console.error('   3. Zkopírujte API klíč a vložte ho do .env souboru');
  console.error('   4. Restartujte server\n');
}

// In-memory database (v produkci použijte MongoDB, PostgreSQL, atd.)
const users = new Map(); // email -> { password, name, apiKey, chats }
const sessions = new Map(); // sessionId -> email

// Middleware
app.use(cors());
app.use(express.json());

// Helper function to generate session ID
function generateSessionId() {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

// POST /api/auth/register - Register new user
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Email, password, and name are required' });
    }

    if (users.has(email)) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // In production, hash the password!
    users.set(email, {
      password, // TODO: hash this with bcrypt
      name,
      apiKey: '',
      chats: [],
      createdAt: Date.now(),
    });

    const sessionId = generateSessionId();
    sessions.set(sessionId, email);

    res.json({
      success: true,
      sessionId,
      user: { email, name },
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// POST /api/auth/login - Login user
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = users.get(email);
    if (!user || user.password !== password) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const sessionId = generateSessionId();
    sessions.set(sessionId, email);

    res.json({
      success: true,
      sessionId,
      user: { email, name: user.name },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// POST /api/auth/logout - Logout user
app.post('/api/auth/logout', (req, res) => {
  const { sessionId } = req.body;
  if (sessionId) {
    sessions.delete(sessionId);
  }
  res.json({ success: true });
});

// GET /api/auth/me - Get current user
app.get('/api/auth/me', (req, res) => {
  const sessionId = req.headers.authorization?.replace('Bearer ', '');

  if (!sessionId || !sessions.has(sessionId)) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  const email = sessions.get(sessionId);
  const user = users.get(email);

  res.json({
    email,
    name: user.name,
    apiKey: user.apiKey,
  });
});

// PUT /api/user/apikey - Update user API key
app.put('/api/user/apikey', (req, res) => {
  const sessionId = req.headers.authorization?.replace('Bearer ', '');

  if (!sessionId || !sessions.has(sessionId)) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  const { apiKey } = req.body;
  const email = sessions.get(sessionId);
  const user = users.get(email);

  user.apiKey = apiKey;
  users.set(email, user);

  res.json({ success: true });
});

// Model mapping
const MODELS = {
  'nexo-fast': {
    name: 'Nexo Fast',
    model: 'llama-3.1-8b-instant',
    description: 'Ultra-rychlý model',
  },
  'nexo-think': {
    name: 'Nexo Think',
    model: 'llama-3.3-70b-versatile',
    description: 'Chytrý model pro složité úkoly',
  },
};

// GET /api/models - Get available models
app.get('/api/models', (req, res) => {
  res.json({ models: Object.entries(MODELS).map(([id, config]) => ({ id, ...config })) });
});

// POST /api/chat - Send message to Nexo AI
app.post('/api/chat', async (req, res) => {
  try {
    const sessionId = req.headers.authorization?.replace('Bearer ', '');

    if (!sessionId || !sessions.has(sessionId)) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const { messages, model } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    const email = sessions.get(sessionId);
    const user = users.get(email);
    const groqKey = user.apiKey || GROQ_API_KEY;

    // Get model config
    const modelConfig = MODELS[model] || MODELS['nexo-fast'];
    const groqModel = modelConfig.model;

    console.log(`Chat request from ${email}: ${messages.length} messages, model: ${modelConfig.name}`);

    // Call Groq API
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${groqKey}`,
      },
      body: JSON.stringify({
        model: groqModel,
        messages,
        temperature: 0.7,
        max_tokens: 2048,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('Groq API error:', error);
      throw new Error(`Groq API error: ${response.status}`);
    }

    const data = await response.json();
    const responseText = data.choices?.[0]?.message?.content;

    if (!responseText) {
      throw new Error('No response from Nexo AI');
    }

    res.json({ response: responseText });

  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({
      error: error.message || 'Failed to get response from Nexo AI',
    });
  }
});

// GET /api/chats - Get user's chats
app.get('/api/chats', (req, res) => {
  const sessionId = req.headers.authorization?.replace('Bearer ', '');

  if (!sessionId || !sessions.has(sessionId)) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  const email = sessions.get(sessionId);
  const user = users.get(email);

  res.json({ chats: user.chats || [] });
});

// POST /api/chats - Save user's chats
app.post('/api/chats', (req, res) => {
  const sessionId = req.headers.authorization?.replace('Bearer ', '');

  if (!sessionId || !sessions.has(sessionId)) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  const { chats } = req.body;
  const email = sessions.get(sessionId);
  const user = users.get(email);

  user.chats = chats;
  users.set(email, user);

  res.json({ success: true });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`⚡ Nexo AI Server running on http://localhost:${PORT}`);
  console.log(`📡 Auth endpoints:`);
  console.log(`   POST /api/auth/register - Register new user`);
  console.log(`   POST /api/auth/login - Login user`);
  console.log(`   POST /api/auth/logout - Logout user`);
  console.log(`   GET  /api/auth/me - Get current user`);
  console.log(`📡 API endpoints:`);
  console.log(`   POST /api/chat - Send message to Nexo AI`);
  console.log(`   GET  /api/chats - Get user's chats`);
  console.log(`   POST /api/chats - Save user's chats`);
  console.log(``);
  console.log(`🚀 Nexo AI is ready!`);
});
