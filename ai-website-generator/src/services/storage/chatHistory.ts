// src/services/storage/chatHistory.ts

import { ChatMessage } from '../../types/chat.types';
import { localStorageService } from './localStorage';

const CHAT_HISTORY_KEY = 'chat_history';
const MAX_MESSAGES = 100;

class ChatHistoryManager {
  getChatHistory(): ChatMessage[] {
    return localStorageService.get<ChatMessage[]>(CHAT_HISTORY_KEY) || [];
  }

  saveChatHistory(messages: ChatMessage[]): void {
    const trimmed = messages.slice(-MAX_MESSAGES);
    localStorageService.set(CHAT_HISTORY_KEY, trimmed);
  }

  addMessage(message: ChatMessage): void {
    const history = this.getChatHistory();
    history.push(message);
    this.saveChatHistory(history);
  }

  clearChatHistory(): void {
    localStorageService.remove(CHAT_HISTORY_KEY);
  }

  getLastNMessages(n: number): ChatMessage[] {
    const history = this.getChatHistory();
    return history.slice(-n);
  }

  searchMessages(query: string): ChatMessage[] {
    const history = this.getChatHistory();
    return history.filter(msg => 
      msg.content.toLowerCase().includes(query.toLowerCase())
    );
  }

  getMessageById(id: string): ChatMessage | null {
    const history = this.getChatHistory();
    return history.find(msg => msg.id === id) || null;
  }

  deleteMessage(id: string): void {
    const history = this.getChatHistory();
    const filtered = history.filter(msg => msg.id !== id);
    this.saveChatHistory(filtered);
  }

  exportChatHistory(): string {
    const history = this.getChatHistory();
    return JSON.stringify(history, null, 2);
  }

  importChatHistory(jsonString: string): void {
    const messages = JSON.parse(jsonString) as ChatMessage[];
    this.saveChatHistory(messages);
  }

  getMessageCount(): number {
    return this.getChatHistory().length;
  }
}

export const chatHistoryManager = new ChatHistoryManager();
export default chatHistoryManager;