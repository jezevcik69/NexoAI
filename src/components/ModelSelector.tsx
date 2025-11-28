import { useState } from 'react';

interface Model {
  name: string;
  description: string;
  contextWindow: number;
  emoji?: string;
}

interface ModelSelectorProps {
  selectedModel: string;
  onModelChange: (model: string) => void;
  models: Record<string, Model>;
}

export default function ModelSelector({ selectedModel, onModelChange, models }: ModelSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);

  const currentModel = models[selectedModel];

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors text-white"
      >
        <span className="text-lg">{currentModel?.emoji || '🤖'}</span>
        <span className="text-sm font-medium">{currentModel?.name || 'Vyberte model'}</span>
        <svg
          className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute top-full mt-2 right-0 w-80 bg-slate-800 rounded-lg shadow-xl border border-slate-700 z-20 max-h-96 overflow-y-auto">
            {Object.keys(models).length === 0 ? (
              <div className="p-4 text-center text-gray-400">
                <p className="mb-2">Žádné modely nejsou nainstalované</p>
                <p className="text-xs">Spusťte: ollama pull nexo-fast</p>
              </div>
            ) : (
              Object.entries(models).map(([id, model]) => (
                <button
                  key={id}
                  onClick={() => {
                    onModelChange(id);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left px-4 py-3 hover:bg-slate-700 transition-colors ${
                    selectedModel === id ? 'bg-slate-700/50' : ''
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-2 flex-1">
                      <span className="text-xl">{model.emoji || '🤖'}</span>
                      <div>
                        <div className="text-white font-medium text-sm">{model.name}</div>
                        <div className="text-gray-400 text-xs mt-1">{model.description}</div>
                        <div className="text-gray-500 text-xs mt-1">
                          {(model.contextWindow / 1000).toFixed(0)}K context
                        </div>
                      </div>
                    </div>
                    {selectedModel === id && (
                      <svg className="w-5 h-5 text-nexo-primary flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    )}
                  </div>
                </button>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}
