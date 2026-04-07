import { useEffect } from 'react';
import { buildApiUrl } from '../api/httpClient';

export class SSEService {
  constructor() {
    this.eventSource = null;
    this.listeners = new Map();
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 3000;
  }

  connect(area, onMessage, onError) {
    this.disconnect();

    const url = buildApiUrl(`/turns/area/${area}/stream?from_now=1`);

    try {
      this.eventSource = new EventSource(url);

      this.eventSource.onopen = (event) => {
        this.reconnectAttempts = 0;
      };

      this.eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          const callbacks = this.listeners.get('message');
          if (callbacks) {
            callbacks.forEach(callback => callback(data));
          }
          
          if (onMessage) {
            onMessage(data);
          }
        } catch (err) {
          console.error('[SSE] Error parsing message:', err);
        }
      };

      this.eventSource.onerror = (error) => {
        if (onError) {
          onError(error);
        }

        this.handleReconnect(area, onMessage, onError);
      };

    } catch (err) {
      console.error('[SSE] Failed to connect:', err);
      if (onError) {
        onError(err);
      }
    }
  }

  handleReconnect(area, onMessage, onError) {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      return;
    }

    this.reconnectAttempts++;

    setTimeout(() => {
      this.connect(area, onMessage, onError);
    }, this.reconnectDelay);
  }

  disconnect() {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }
  }

  subscribe(eventType, callback) {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, new Set());
    }
    this.listeners.get(eventType).add(callback);

    return () => {
      const callbacks = this.listeners.get(eventType);
      if (callbacks) {
        callbacks.delete(callback);
      }
    };
  }

  unsubscribe(eventType, callback) {
    const callbacks = this.listeners.get(eventType);
    if (callbacks) {
      callbacks.delete(callback);
    }
  }
}

export const sseService = new SSEService();

export function useSSE(area, onMessage, onError) {
  useEffect(() => {
    if (!area) return;

    sseService.connect(area, onMessage, onError);

    return () => {
      sseService.disconnect();
    };
  }, [area]);
}
