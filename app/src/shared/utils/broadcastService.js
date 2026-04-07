const BROADCAST_CHANNEL_NAME = 'turnero-broadcast';

export const BROADCAST_EVENTS = {
  LLAMAR_TRIAGE: 'LLAMAR_TRIAGE',
  LLAMAR_MEDICO: 'LLAMAR_MEDICO',
};

class BroadcastService {
  constructor() {
    this.channel = null;
    this.listeners = new Map();
  }

  init() {
    if (typeof window === 'undefined') return;
    
    if (!this.channel) {
      this.channel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
      this.channel.onmessage = (event) => {
        const { type, data } = event.data;
        const callbacks = this.listeners.get(type);
        if (callbacks) {
          callbacks.forEach(callback => callback(data));
        }
      };
    }
  }

  send(type, data) {
    if (this.channel) {
      this.channel.postMessage({ type, data });
    }
  }

  subscribe(type, callback) {
    this.init();
    
    if (!this.listeners.has(type)) {
      this.listeners.set(type, new Set());
    }
    this.listeners.get(type).add(callback);

    return () => {
      const callbacks = this.listeners.get(type);
      if (callbacks) {
        callbacks.delete(callback);
      }
    };
  }

  unsubscribe(type, callback) {
    const callbacks = this.listeners.get(type);
    if (callbacks) {
      callbacks.delete(callback);
    }
  }

  close() {
    if (this.channel) {
      this.channel.close();
      this.channel = null;
    }
  }
}

export const broadcastService = new BroadcastService();
