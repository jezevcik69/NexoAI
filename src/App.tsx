import { useState, useEffect, useRef } from "react";
import ModelSelector from "./components/ModelSelector";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface Model {
  name: string;
  description: string;
  contextWindow: number;
  emoji?: string;
}

const API_URL = "http://localhost:3001";

function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [ollamaRunning, setOllamaRunning] = useState<boolean | null>(null);
  const [models, setModels] = useState<Record<string, Model>>({});
  const [selectedModel, setSelectedModel] = useState("nexo-fast");
  const [installedModels, setInstalledModels] = useState<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    checkOllama();
    loadModels();

    // Check Ollama status every 5 seconds
    const interval = setInterval(checkOllama, 5000);
    return () => clearInterval(interval);
  }, []);

  const checkOllama = async () => {
    try {
      const response = await fetch(`${API_URL}/api/ollama-status`);
      const data = await response.json();
      setOllamaRunning(data.running);

      if (data.running && data.models) {
        setInstalledModels(data.models);
      }
    } catch (error) {
      setOllamaRunning(false);
    }
  };

  const loadModels = async () => {
    try {
      const response = await fetch(`${API_URL}/api/models`);
      const data = await response.json();
      setModels(data.models);

      if (data.installedModels) {
        setInstalledModels(data.installedModels);
      }
    } catch (error) {
      console.error("Failed to load models:", error);
    }
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMessage],
          model: selectedModel,
        }),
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

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error: any) {
      console.error("Error:", error);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `Chyba: ${error.message}. Ujistěte se, že Ollama běží a model je stažený.`,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const hasModels = Object.keys(models).length > 0;

  return (
    <div className="h-screen w-screen bg-nexo-dark flex flex-col">
      {/* Header */}
      <div className="bg-gradient-to-r from-nexo-primary to-nexo-secondary p-4 shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">⚡ NexoAI</h1>
            <p className="text-indigo-100 text-xs mt-1">
              Lokální AI asistent - bez API klíčů
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Model Selector */}
            {hasModels && (
              <ModelSelector
                selectedModel={selectedModel}
                onModelChange={setSelectedModel}
                models={models}
              />
            )}

            {/* Ollama Status */}
            <div className="flex items-center gap-2 px-3 py-2 bg-slate-700 rounded-lg">
              <div
                className={`w-3 h-3 rounded-full ${
                  ollamaRunning === true
                    ? "bg-green-400"
                    : ollamaRunning === false
                    ? "bg-red-400"
                    : "bg-yellow-400"
                }`}
              />
              <span className="text-white text-sm">
                {ollamaRunning === true
                  ? "Ollama"
                  : ollamaRunning === false
                  ? "Offline"
                  : "..."}
              </span>
              <button
                onClick={checkOllama}
                className="ml-1 text-white/70 hover:text-white text-xs"
              >
                ↻
              </button>
            </div>
          </div>
        </div>

        {/* Warning if no models installed */}
        {ollamaRunning && !hasModels && (
          <div className="mt-3 p-3 bg-yellow-900/30 border border-yellow-600/50 rounded-lg">
            <p className="text-yellow-200 text-sm">
              ⚠️ Žádný model není nainstalovaný. Stáhněte Nexo Fast model:
              <code className="ml-2 bg-black/40 px-2 py-1 rounded">
                ollama pull nexo-fast
              </code>
            </p>
          </div>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-gray-400 mt-20">
            <div className="text-7xl mb-4">⚡</div>
            <h2 className="text-3xl font-bold mb-2">Vítejte v NexoAI</h2>
            <p className="text-lg mb-4">
              Váš lokální AI asistent bez API klíčů
            </p>

            {ollamaRunning === false && (
              <div className="mt-6 p-4 bg-red-900/30 border border-red-600 rounded-lg max-w-md mx-auto">
                <p className="text-red-300 font-semibold mb-2">
                  Ollama není spuštěný!
                </p>
                <p className="text-sm text-gray-300 mb-2">
                  1. Spusťte Ollama:{" "}
                  <code className="bg-black/40 px-2 py-1 rounded">
                    ollama serve
                  </code>
                </p>
                <p className="text-sm text-gray-300">
                  2. Stáhněte Nexo Fast:{" "}
                  <code className="bg-black/40 px-2 py-1 rounded">
                    ollama pull nexo-fast
                  </code>
                </p>
              </div>
            )}

            {ollamaRunning && hasModels && (
              <div className="mt-6 p-4 bg-blue-900/30 border border-blue-600 rounded-lg max-w-md mx-auto">
                <p className="text-blue-300 font-semibold mb-2">
                  Vše je připraveno! 🚀
                </p>
                <p className="text-sm text-gray-300">
                  Model: <strong>{models[selectedModel]?.name}</strong>
                </p>
                <p className="text-xs text-gray-400 mt-2">
                  Napište zprávu a začněte chatovat
                </p>
              </div>
            )}
          </div>
        )}

        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${
              message.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-5 py-3 ${
                message.role === "user"
                  ? "bg-nexo-primary text-white"
                  : "bg-nexo-gray text-gray-100"
              }`}
            >
              <p className="whitespace-pre-wrap break-words">
                {message.content}
              </p>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-nexo-gray rounded-2xl px-5 py-3">
              <div className="flex space-x-2">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200"></div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-6 bg-nexo-dark border-t border-slate-700">
        <form onSubmit={sendMessage} className="flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Napište zprávu..."
            className="flex-1 bg-nexo-gray text-white rounded-xl px-5 py-3 focus:outline-none focus:ring-2 focus:ring-nexo-primary"
            disabled={isLoading || !ollamaRunning || !hasModels}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim() || !ollamaRunning || !hasModels}
            className="bg-gradient-to-r from-nexo-primary to-nexo-secondary text-white px-8 py-3 rounded-xl font-semibold hover:shadow-lg hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            Odeslat
          </button>
        </form>
      </div>
    </div>
  );
}

export default App;
