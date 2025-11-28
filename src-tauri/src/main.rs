// Prevents additional console window on Windows in release
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use serde::{Deserialize, Serialize};
use tauri::State;

#[derive(Debug, Serialize, Deserialize, Clone)]
struct Message {
    role: String,
    content: String,
}

#[derive(Debug, Serialize, Deserialize)]
struct ChatRequest {
    model: String,
    messages: Vec<Message>,
    stream: bool,
}

#[derive(Debug, Serialize, Deserialize)]
struct ChatResponse {
    message: Message,
}

#[derive(Debug, Serialize, Deserialize)]
struct OllamaResponse {
    model: String,
    created_at: String,
    message: Message,
    done: bool,
}

// Tauri command to send a chat message to Ollama
#[tauri::command]
async fn send_message(messages: Vec<Message>) -> Result<String, String> {
    let client = reqwest::Client::new();

    // Add system message
    let mut all_messages = vec![Message {
        role: "system".to_string(),
        content: "You are Nexo Fast, an ultra-fast AI assistant. You're friendly, helpful, and provide concise, accurate responses. Be practical and focus on giving useful advice.".to_string(),
    }];
    all_messages.extend(messages);

    let request = ChatRequest {
        model: "llama3.2".to_string(), // Default model - user can change this
        messages: all_messages,
        stream: false,
    };

    let response = client
        .post("http://localhost:11434/api/chat")
        .json(&request)
        .send()
        .await
        .map_err(|e| format!("Failed to connect to Ollama: {}. Make sure Ollama is running!", e))?;

    if !response.status().is_success() {
        return Err(format!("Ollama returned error: {}", response.status()));
    }

    let ollama_response: OllamaResponse = response
        .json()
        .await
        .map_err(|e| format!("Failed to parse response: {}", e))?;

    Ok(ollama_response.message.content)
}

// Tauri command to check if Ollama is running
#[tauri::command]
async fn check_ollama() -> Result<bool, String> {
    let client = reqwest::Client::new();

    match client
        .get("http://localhost:11434/api/tags")
        .send()
        .await
    {
        Ok(response) => Ok(response.status().is_success()),
        Err(_) => Ok(false),
    }
}

// Tauri command to list available models
#[tauri::command]
async fn list_models() -> Result<Vec<String>, String> {
    let client = reqwest::Client::new();

    let response = client
        .get("http://localhost:11434/api/tags")
        .send()
        .await
        .map_err(|e| format!("Failed to connect to Ollama: {}", e))?;

    #[derive(Deserialize)]
    struct ModelInfo {
        name: String,
    }

    #[derive(Deserialize)]
    struct TagsResponse {
        models: Vec<ModelInfo>,
    }

    let tags: TagsResponse = response
        .json()
        .await
        .map_err(|e| format!("Failed to parse models: {}", e))?;

    Ok(tags.models.into_iter().map(|m| m.name).collect())
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            send_message,
            check_ollama,
            list_models
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
