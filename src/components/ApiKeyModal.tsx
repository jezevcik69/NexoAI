import { useState } from 'react';

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (keys: Record<string, string>) => void;
  currentKeys: Record<string, string>;
}

export default function ApiKeyModal({ isOpen, onClose, onSave, currentKeys }: ApiKeyModalProps) {
  const [keys, setKeys] = useState(currentKeys);
  const [showKeys, setShowKeys] = useState<Record<string, boolean>>({});

  if (!isOpen) return null;

  const handleSave = () => {
    onSave(keys);
    onClose();
  };

  const providers = [
    { id: 'openai', name: 'OpenAI', placeholder: 'sk-...', url: 'https://platform.openai.com/api-keys' },
    { id: 'groq', name: 'Groq', placeholder: 'gsk_...', url: 'https://console.groq.com/keys' },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-slate-700">
          <h2 className="text-2xl font-bold text-white">API Keys</h2>
          <p className="text-gray-400 text-sm mt-1">
            Zadejte svoje API klíče pro používání AI modelů
          </p>
        </div>

        <div className="p-6 space-y-6">
          {providers.map((provider) => (
            <div key={provider.id} className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-white font-medium">{provider.name}</label>
                <a
                  href={provider.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-nexo-primary hover:text-nexo-secondary text-sm"
                >
                  Získat klíč →
                </a>
              </div>
              <div className="relative">
                <input
                  type={showKeys[provider.id] ? 'text' : 'password'}
                  value={keys[provider.id] || ''}
                  onChange={(e) => setKeys({ ...keys, [provider.id]: e.target.value })}
                  placeholder={provider.placeholder}
                  className="w-full bg-slate-900 text-white rounded-lg px-4 py-3 pr-12 focus:outline-none focus:ring-2 focus:ring-nexo-primary"
                />
                <button
                  type="button"
                  onClick={() => setShowKeys({ ...showKeys, [provider.id]: !showKeys[provider.id] })}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                >
                  {showKeys[provider.id] ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
          ))}

          <div className="bg-blue-900/30 border border-blue-700/50 rounded-lg p-4 text-sm text-blue-200">
            <strong>💡 Tip:</strong> Klíče se ukládají lokálně ve vašem prohlížeči a nikdy se neodesílají nikam jinam než přímo do API poskytovatelů.
          </div>
        </div>

        <div className="p-6 border-t border-slate-700 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition-colors"
          >
            Zrušit
          </button>
          <button
            onClick={handleSave}
            className="flex-1 px-4 py-3 bg-gradient-to-r from-nexo-primary to-nexo-secondary hover:shadow-lg text-white rounded-lg font-medium transition-all"
          >
            Uložit klíče
          </button>
        </div>
      </div>
    </div>
  );
}
