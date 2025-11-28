import { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  ActivityIndicator,
  Modal,
  SafeAreaView,
} from 'react-native';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface Model {
  name: string;
  description: string;
  contextWindow: number;
  emoji?: string;
}

// Změňte na IP adresu vašeho počítače pokud testujete na fyzickém zařízení
const API_URL = Platform.select({
  ios: 'http://localhost:3001',
  android: 'http://10.0.2.2:3001', // Android Emulator
  default: 'http://localhost:3001',
});

export default function ChatScreen() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [ollamaRunning, setOllamaRunning] = useState<boolean | null>(null);
  const [models, setModels] = useState<Record<string, Model>>({});
  const [selectedModel, setSelectedModel] = useState('nexo-fast');
  const [showModelSelector, setShowModelSelector] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    checkOllama();
    loadModels();

    // Check status every 5 seconds
    const interval = setInterval(checkOllama, 5000);
    return () => clearInterval(interval);
  }, []);

  const checkOllama = async () => {
    try {
      const response = await fetch(`${API_URL}/api/ollama-status`);
      const data = await response.json();
      setOllamaRunning(data.running);
    } catch (error) {
      setOllamaRunning(false);
    }
  };

  const loadModels = async () => {
    try {
      const response = await fetch(`${API_URL}/api/models`);
      const data = await response.json();
      setModels(data.models);
    } catch (error) {
      console.error('Failed to load models:', error);
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMessage],
          model: selectedModel,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to get response');
      }

      const data = await response.json();
      const assistantMessage: Message = {
        role: 'assistant',
        content: data.response,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error: any) {
      console.error('Error:', error);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `Chyba: ${error.message}`,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const hasModels = Object.keys(models).length > 0;

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>⚡ NexoAI</Text>
            <Text style={styles.subtitle}>Lokální AI - bez API klíčů</Text>
          </View>

          <View style={styles.headerButtons}>
            <TouchableOpacity
              style={styles.modelButton}
              onPress={() => setShowModelSelector(true)}
            >
              <Text style={styles.modelEmoji}>
                {models[selectedModel]?.emoji || '🤖'}
              </Text>
              <Text style={styles.modelButtonText}>
                {models[selectedModel]?.name || 'Model'}
              </Text>
            </TouchableOpacity>

            <View style={styles.statusContainer}>
              <View
                style={[
                  styles.statusDot,
                  ollamaRunning === true
                    ? styles.statusOnline
                    : ollamaRunning === false
                    ? styles.statusOffline
                    : styles.statusLoading,
                ]}
              />
            </View>
          </View>
        </View>

        {/* Messages */}
        <ScrollView
          ref={scrollViewRef}
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
          onContentSizeChange={() => scrollViewRef.current?.scrollToEnd()}
        >
          {messages.length === 0 && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>⚡</Text>
              <Text style={styles.emptyTitle}>Vítejte v NexoAI</Text>
              <Text style={styles.emptySubtitle}>Lokální AI asistent</Text>

              {ollamaRunning === false && (
                <View style={styles.warningBox}>
                  <Text style={styles.warningText}>
                    Ollama není spuštěný!
                  </Text>
                  <Text style={styles.warningTextSmall}>
                    Spusťte: ollama serve
                  </Text>
                </View>
              )}

              {ollamaRunning && hasModels && (
                <View style={styles.infoBox}>
                  <Text style={styles.infoText}>Vše je připraveno! 🚀</Text>
                  <Text style={styles.infoTextSmall}>
                    Model: {models[selectedModel]?.name}
                  </Text>
                </View>
              )}
            </View>
          )}

          {messages.map((message, index) => (
            <View
              key={index}
              style={[
                styles.messageBubble,
                message.role === 'user' ? styles.userMessage : styles.assistantMessage,
              ]}
            >
              <Text style={styles.messageText}>{message.content}</Text>
            </View>
          ))}

          {isLoading && (
            <View style={[styles.messageBubble, styles.assistantMessage]}>
              <ActivityIndicator color="#9ca3af" />
            </View>
          )}
        </ScrollView>

        {/* Input */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder="Napište zprávu..."
            placeholderTextColor="#6b7280"
            editable={!isLoading && hasModels && ollamaRunning === true}
            multiline
          />
          <TouchableOpacity
            style={[
              styles.sendButton,
              (!input.trim() || isLoading || !hasModels || ollamaRunning !== true) &&
                styles.sendButtonDisabled,
            ]}
            onPress={sendMessage}
            disabled={!input.trim() || isLoading || !hasModels || ollamaRunning !== true}
          >
            <Text style={styles.sendButtonText}>➤</Text>
          </TouchableOpacity>
        </View>

        {/* Model Selector Modal */}
        <Modal visible={showModelSelector} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Vyberte model</Text>
              <ScrollView>
                {Object.entries(models).map(([id, model]) => (
                  <TouchableOpacity
                    key={id}
                    style={[
                      styles.modelOption,
                      selectedModel === id && styles.modelOptionSelected,
                    ]}
                    onPress={() => {
                      setSelectedModel(id);
                      setShowModelSelector(false);
                    }}
                  >
                    <Text style={styles.modelOptionEmoji}>{model.emoji || '🤖'}</Text>
                    <View style={styles.modelOptionInfo}>
                      <Text style={styles.modelName}>{model.name}</Text>
                      <Text style={styles.modelDescription}>{model.description}</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              <TouchableOpacity
                style={styles.modalCloseButton}
                onPress={() => setShowModelSelector(false)}
              >
                <Text style={styles.modalCloseButtonText}>Zavřít</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  header: {
    backgroundColor: '#6366f1',
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
  subtitle: {
    fontSize: 11,
    color: '#e0e7ff',
    marginTop: 2,
  },
  headerButtons: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  modelButton: {
    backgroundColor: '#475569',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  modelEmoji: {
    fontSize: 16,
  },
  modelButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  statusContainer: {
    backgroundColor: '#475569',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  statusOnline: {
    backgroundColor: '#4ade80',
  },
  statusOffline: {
    backgroundColor: '#f87171',
  },
  statusLoading: {
    backgroundColor: '#fbbf24',
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: 16,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 80,
  },
  emptyIcon: {
    fontSize: 72,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#9ca3af',
  },
  warningBox: {
    backgroundColor: 'rgba(153, 27, 27, 0.3)',
    borderColor: 'rgba(220, 38, 38, 0.5)',
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginTop: 24,
    maxWidth: 300,
  },
  warningText: {
    color: '#fca5a5',
    fontWeight: '600',
    marginBottom: 8,
  },
  warningTextSmall: {
    color: '#d1d5db',
    fontSize: 12,
  },
  infoBox: {
    backgroundColor: 'rgba(30, 58, 138, 0.3)',
    borderColor: 'rgba(37, 99, 235, 0.5)',
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginTop: 24,
    maxWidth: 300,
  },
  infoText: {
    color: '#93c5fd',
    fontWeight: '600',
    marginBottom: 8,
  },
  infoTextSmall: {
    color: '#d1d5db',
    fontSize: 12,
  },
  messageBubble: {
    maxWidth: '80%',
    padding: 12,
    borderRadius: 16,
    marginBottom: 12,
  },
  userMessage: {
    backgroundColor: '#6366f1',
    alignSelf: 'flex-end',
  },
  assistantMessage: {
    backgroundColor: '#1e293b',
    alignSelf: 'flex-start',
  },
  messageText: {
    color: 'white',
    fontSize: 15,
    lineHeight: 20,
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },
  input: {
    flex: 1,
    backgroundColor: '#1e293b',
    color: 'white',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    fontSize: 15,
    maxHeight: 100,
  },
  sendButton: {
    backgroundColor: '#6366f1',
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  sendButtonText: {
    color: 'white',
    fontSize: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#1e293b',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 24,
  },
  modelOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#0f172a',
    marginBottom: 12,
  },
  modelOptionSelected: {
    backgroundColor: '#475569',
  },
  modelOptionEmoji: {
    fontSize: 24,
    marginRight: 12,
  },
  modelOptionInfo: {
    flex: 1,
  },
  modelName: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
    marginBottom: 4,
  },
  modelDescription: {
    fontSize: 14,
    color: '#9ca3af',
  },
  modalCloseButton: {
    backgroundColor: '#475569',
    padding: 16,
    borderRadius: 12,
    marginTop: 16,
  },
  modalCloseButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});
