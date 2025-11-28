import { useState, useEffect, useRef } from "react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface Chat {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
}

interface User {
  email: string;
  name: string;
}

const API_URL = "http://localhost:3001";

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [authError, setAuthError] = useState("");

  const [chats, setChats] = useState<Chat[]>([]);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [apiKey, setApiKey] = useState("");
  const [showSettings, setShowSettings] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [selectedModel, setSelectedModel] = useState("nexo-fast");
  const [showModelMenu, setShowModelMenu] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const currentChat = chats.find((c) => c.id === currentChatId);

  useEffect(() => {
    // Check if user is logged in
    const savedSessionId = localStorage.getItem("nexo-session");
    if (savedSessionId) {
      setSessionId(savedSessionId);
      fetchUserData(savedSessionId);
    }
  }, []);

  useEffect(() => {
    if (chats.length > 0 && sessionId) {
      saveChats();
    }
  }, [chats]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [currentChat?.messages]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = textareaRef.current.scrollHeight + "px";
    }
  }, [input]);

  const fetchUserData = async (sid: string) => {
    try {
      const response = await fetch(`${API_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${sid}` },
      });

      if (!response.ok) {
        logout();
        return;
      }

      const data = await response.json();
      setUser({ email: data.email, name: data.name });
      setApiKey(data.apiKey || "");

      // Load chats
      const chatsResponse = await fetch(`${API_URL}/api/chats`, {
        headers: { Authorization: `Bearer ${sid}` },
      });
      const chatsData = await chatsResponse.json();
      setChats(chatsData.chats || []);
      if (chatsData.chats && chatsData.chats.length > 0) {
        setCurrentChatId(chatsData.chats[0].id);
      }
    } catch (error) {
      console.error("Failed to fetch user data:", error);
      logout();
    }
  };

  const saveChats = async () => {
    if (!sessionId) return;

    try {
      await fetch(`${API_URL}/api/chats`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessionId}`,
        },
        body: JSON.stringify({ chats }),
      });
    } catch (error) {
      console.error("Failed to save chats:", error);
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");

    try {
      const endpoint = isLogin ? "/api/auth/login" : "/api/auth/register";
      const body = isLogin
        ? { email, password }
        : { email, password, name };

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Authentication failed");
      }

      localStorage.setItem("nexo-session", data.sessionId);
      setSessionId(data.sessionId);
      setUser(data.user);
      setEmail("");
      setPassword("");
      setName("");
    } catch (error: any) {
      setAuthError(error.message);
    }
  };

  const logout = () => {
    if (sessionId) {
      fetch(`${API_URL}/api/auth/logout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      });
    }
    localStorage.removeItem("nexo-session");
    setSessionId(null);
    setUser(null);
    setChats([]);
    setCurrentChatId(null);
  };

  const createNewChat = () => {
    const newChat: Chat = {
      id: Date.now().toString(),
      title: "New chat",
      messages: [],
      createdAt: Date.now(),
    };
    setChats([newChat, ...chats]);
    setCurrentChatId(newChat.id);
  };

  const updateChatTitle = (chatId: string, firstMessage: string) => {
    setChats((prev) =>
      prev.map((chat) =>
        chat.id === chatId && chat.title === "New chat"
          ? { ...chat, title: firstMessage.slice(0, 50) + "..." }
          : chat
      )
    );
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!input.trim() || isLoading || !sessionId) return;

    let chatId = currentChatId;
    if (!chatId) {
      createNewChat();
      chatId = Date.now().toString();
    }

    const userMessage: Message = { role: "user", content: input };
    const chat = chats.find((c) => c.id === chatId);

    setChats((prev) =>
      prev.map((c) =>
        c.id === chatId
          ? { ...c, messages: [...c.messages, userMessage] }
          : c
      )
    );

    if (chat && chat.messages.length === 0) {
      updateChatTitle(chatId, input);
    }

    setInput("");
    setIsLoading(true);

    try {
      const allMessages = [...(chat?.messages || []), userMessage];

      const response = await fetch(`${API_URL}/api/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessionId}`,
        },
        body: JSON.stringify({ messages: allMessages, model: selectedModel }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to get response");
      }

      const data = await response.json();
      const assistantMessage: Message = {
        role: "assistant",
        content: data.response,
      };

      setChats((prev) =>
        prev.map((c) =>
          c.id === chatId
            ? { ...c, messages: [...c.messages, assistantMessage] }
            : c
        )
      );
    } catch (error: any) {
      console.error("Error:", error);
      const errorMessage: Message = {
        role: "assistant",
        content: `Chyba: ${error.message}`,
      };
      setChats((prev) =>
        prev.map((c) =>
          c.id === chatId
            ? { ...c, messages: [...c.messages, errorMessage] }
            : c
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  const saveApiKey = async () => {
    if (!sessionId) return;

    try {
      await fetch(`${API_URL}/api/user/apikey`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessionId}`,
        },
        body: JSON.stringify({ apiKey }),
      });
      setShowSettings(false);
    } catch (error) {
      console.error("Failed to save API key:", error);
    }
  };

  // Login/Register Screen
  if (!user) {
    return (
      <div className="h-screen w-screen bg-black flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <div className="text-center mb-8">
            <div className="text-6xl mb-4">⚡</div>
            <h1 className="text-3xl font-bold text-white mb-2">Nexo AI</h1>
            <p className="text-gray-400">Ultra-rychlý AI asistent</p>
          </div>

          <div className="bg-zinc-900 rounded-2xl p-8 border border-zinc-800">
            <div className="flex gap-2 mb-6">
              <button
                onClick={() => setIsLogin(true)}
                className={`flex-1 py-2 rounded-lg font-medium transition-colors ${
                  isLogin
                    ? "bg-white text-black"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                Přihlášení
              </button>
              <button
                onClick={() => setIsLogin(false)}
                className={`flex-1 py-2 rounded-lg font-medium transition-colors ${
                  !isLogin
                    ? "bg-white text-black"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                Registrace
              </button>
            </div>

            <form onSubmit={handleAuth} className="space-y-4">
              {!isLogin && (
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Jméno
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 bg-black border border-zinc-700 rounded-lg text-white focus:outline-none focus:border-white"
                    required
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 bg-black border border-zinc-700 rounded-lg text-white focus:outline-none focus:border-white"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Heslo
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-black border border-zinc-700 rounded-lg text-white focus:outline-none focus:border-white"
                  required
                />
              </div>

              {authError && (
                <div className="p-3 bg-red-900/30 border border-red-700 rounded-lg text-red-300 text-sm">
                  {authError}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 bg-white text-black rounded-lg font-semibold hover:bg-gray-200 transition-colors"
              >
                {isLogin ? "Přihlásit se" : "Zaregistrovat se"}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // Main Chat Interface
  return (
    <div className="flex h-screen bg-black">
      {/* Sidebar */}
      <div
        className={`${
          sidebarOpen ? "w-64" : "w-0"
        } bg-zinc-950 text-white flex flex-col transition-all duration-300 overflow-hidden border-r border-zinc-800`}
      >
        <div className="p-4">
          <button
            onClick={createNewChat}
            className="w-full flex items-center gap-2 px-4 py-2.5 rounded-lg border border-zinc-700 hover:bg-zinc-900 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span className="font-medium">New chat</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-2">
          {chats.map((chat) => (
            <button
              key={chat.id}
              onClick={() => setCurrentChatId(chat.id)}
              className={`w-full text-left px-3 py-2.5 rounded-lg mb-1 transition-colors ${
                chat.id === currentChatId
                  ? "bg-zinc-800"
                  : "hover:bg-zinc-900"
              }`}
            >
              <div className="text-sm truncate text-gray-200">{chat.title}</div>
            </button>
          ))}
        </div>

        <div className="p-4 border-t border-zinc-800">
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-zinc-900 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-white text-black flex items-center justify-center font-semibold text-sm">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 text-left">
                <div className="text-sm font-medium text-white">{user.name}</div>
                <div className="text-xs text-gray-400 truncate">{user.email}</div>
              </div>
              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z" />
              </svg>
            </button>

            {/* User Dropdown Menu */}
            {showUserMenu && (
              <>
                <div
                  className="fixed inset-0"
                  onClick={() => setShowUserMenu(false)}
                />
                <div className="absolute bottom-full left-4 right-4 mb-2 bg-zinc-900 border border-zinc-700 rounded-lg shadow-xl overflow-hidden z-50">
                  <button
                    onClick={() => {
                      setShowSettings(true);
                      setShowUserMenu(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-zinc-800 transition-colors text-left"
                  >
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span className="text-sm text-white">Settings</span>
                  </button>
                  <div className="border-t border-zinc-800"></div>
                  <button
                    onClick={() => {
                      logout();
                      setShowUserMenu(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-zinc-800 transition-colors text-left"
                  >
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    <span className="text-sm text-white">Log out</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="h-14 border-b border-zinc-800 flex items-center justify-between px-4 bg-black">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-zinc-900 rounded-lg text-gray-400"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          {/* Model Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowModelMenu(!showModelMenu)}
              className="flex items-center gap-2 px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 rounded-lg text-sm font-medium text-white border border-zinc-700 transition-colors"
            >
              <span className="text-base">
                {selectedModel === "nexo-fast" ? "⚡" : "🧠"}
              </span>
              {selectedModel === "nexo-fast" ? "Nexo Fast" : "Nexo Think"}
              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {showModelMenu && (
              <div className="absolute top-full mt-2 left-0 bg-zinc-900 border border-zinc-700 rounded-lg shadow-xl min-w-[200px] z-50">
                <button
                  onClick={() => {
                    setSelectedModel("nexo-fast");
                    setShowModelMenu(false);
                  }}
                  className={`w-full text-left px-4 py-3 hover:bg-zinc-800 transition-colors flex items-center gap-3 ${
                    selectedModel === "nexo-fast" ? "bg-zinc-800" : ""
                  }`}
                >
                  <span className="text-xl">⚡</span>
                  <div>
                    <div className="font-medium text-white">Nexo Fast</div>
                    <div className="text-xs text-gray-400">Ultra-rychlý model</div>
                  </div>
                </button>
                <button
                  onClick={() => {
                    setSelectedModel("nexo-think");
                    setShowModelMenu(false);
                  }}
                  className={`w-full text-left px-4 py-3 hover:bg-zinc-800 transition-colors flex items-center gap-3 rounded-b-lg ${
                    selectedModel === "nexo-think" ? "bg-zinc-800" : ""
                  }`}
                >
                  <span className="text-xl">🧠</span>
                  <div>
                    <div className="font-medium text-white">Nexo Think</div>
                    <div className="text-xs text-gray-400">Chytrý model pro složité úkoly</div>
                  </div>
                </button>
              </div>
            )}
          </div>

          <div className="w-10"></div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto bg-black">
          {!currentChat || currentChat.messages.length === 0 ? (
            <div className="h-full flex items-center justify-center">
              <div className="text-center max-w-md px-4">
                <div className="text-6xl mb-6">⚡</div>
                <h1 className="text-3xl font-semibold text-white mb-3">
                  Nexo AI
                </h1>
                <p className="text-gray-400 text-lg">
                  Ultra-rychlý AI asistent
                </p>
                <p className="text-gray-600 text-sm mt-4">
                  Začněte psát zprávu níže
                </p>
              </div>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto px-4 py-8">
              {currentChat.messages.map((message, index) => (
                <div
                  key={index}
                  className={`mb-6 ${
                    message.role === "user" ? "flex justify-end" : ""
                  }`}
                >
                  {message.role === "assistant" ? (
                    <div className="flex gap-4">
                      <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-black flex-shrink-0">
                        <span className="text-sm font-semibold">⚡</span>
                      </div>
                      <div className="flex-1">
                        <p className="text-gray-200 whitespace-pre-wrap leading-relaxed">{message.content}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-zinc-800 rounded-2xl px-4 py-3 max-w-2xl">
                      <p className="text-white whitespace-pre-wrap">{message.content}</p>
                    </div>
                  )}
                </div>
              ))}

              {isLoading && (
                <div className="flex gap-4 mb-6">
                  <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-black flex-shrink-0">
                    <span className="text-sm font-semibold">⚡</span>
                  </div>
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-gray-600 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-600 rounded-full animate-bounce" style={{ animationDelay: "0.1s" }}></div>
                    <div className="w-2 h-2 bg-gray-600 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input */}
        <div className="border-t border-zinc-800 bg-black">
          <div className="max-w-3xl mx-auto px-4 py-4">
            <form onSubmit={sendMessage} className="relative">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage(e);
                  }
                }}
                placeholder="Napište zprávu..."
                className="w-full resize-none rounded-2xl border border-zinc-700 bg-zinc-900 px-4 py-3 pr-12 text-white placeholder-gray-500 focus:outline-none focus:border-white"
                rows={1}
                style={{ maxHeight: "200px" }}
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="absolute right-2 bottom-2 p-2 rounded-lg bg-white text-black disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-200 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </form>
            <p className="text-xs text-gray-600 text-center mt-2">
              Nexo AI může dělat chyby. Zkontrolujte důležité informace.
            </p>
          </div>
        </div>
      </div>

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-zinc-900 rounded-2xl max-w-md w-full p-6 border border-zinc-800">
            <h2 className="text-2xl font-semibold mb-4 text-white">Nastavení</h2>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Groq API Key (volitelné)
              </label>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="gsk_..."
                className="w-full px-3 py-2 bg-black border border-zinc-700 rounded-lg text-white focus:outline-none focus:border-white"
              />
              <p className="text-xs text-gray-500 mt-2">
                Získejte zdarma na{" "}
                <a
                  href="https://console.groq.com/keys"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white underline"
                >
                  console.groq.com
                </a>
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowSettings(false)}
                className="flex-1 px-4 py-2 border border-zinc-700 rounded-lg hover:bg-zinc-800 text-white"
              >
                Zrušit
              </button>
              <button
                onClick={saveApiKey}
                className="flex-1 px-4 py-2 bg-white text-black rounded-lg hover:bg-gray-200"
              >
                Uložit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
