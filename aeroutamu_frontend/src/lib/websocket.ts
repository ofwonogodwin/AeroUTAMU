import { io, Socket } from 'socket.io-client';

const WS_BASE_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8000';

class WebSocketService {
  private sockets: Map<string, WebSocket> = new Map();

  connect(channel: string, onMessage: (data: any) => void) {
    const wsUrl = `${WS_BASE_URL}/ws/${channel}/`;
    
    if (this.sockets.has(channel)) {
      this.disconnect(channel);
    }

    const ws = new WebSocket(wsUrl);
    
    ws.onopen = () => {
      console.log(`Connected to ${channel} WebSocket`);
    };
    
    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        onMessage(data);
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    };
    
    ws.onerror = (error) => {
      console.error(`WebSocket error for ${channel}:`, error);
    };
    
    ws.onclose = () => {
      console.log(`Disconnected from ${channel} WebSocket`);
      this.sockets.delete(channel);
    };
    
    this.sockets.set(channel, ws);
    return ws;
  }

  disconnect(channel: string) {
    const ws = this.sockets.get(channel);
    if (ws) {
      ws.close();
      this.sockets.delete(channel);
    }
  }

  disconnectAll() {
    this.sockets.forEach((ws, channel) => {
      ws.close();
    });
    this.sockets.clear();
  }
}

export const wsService = new WebSocketService();

// Specific WebSocket connections
export const connectToFlights = (onUpdate: (data: any) => void) => {
  return wsService.connect('flights', onUpdate);
};

export const connectToQueue = (onUpdate: (data: any) => void) => {
  return wsService.connect('queue', onUpdate);
};

export const connectToBaggage = (onUpdate: (data: any) => void) => {
  return wsService.connect('baggage', onUpdate);
};

export const connectToIncidents = (onUpdate: (data: any) => void) => {
  return wsService.connect('incidents', onUpdate);
};

export const connectToParking = (onUpdate: (data: any) => void) => {
  return wsService.connect('parking', onUpdate);
};