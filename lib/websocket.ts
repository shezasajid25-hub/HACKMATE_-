import _React, { useEffect, useState } from "react";

/**
 * WebSocket Client for Real-time Features
 *
 * Usage:
 * ```typescript
 * const ws = WebSocketClient.getInstance();
 * ws.connect(userId);
 * ws.subscribe('team:123', (data) => console.log(data));
 * ```
 */

type EventType = "message" | "task" | "file" | "activity" | "notification" | "member";

interface TaskItem {
  id: string;
  [key: string]: unknown;
}

interface TeamUpdateData {
  type: EventType;
  message?: unknown;
  task?: TaskItem;
  activity?: unknown;
}

type MessageHandler = (data: TeamUpdateData) => void;

interface WebSocketMessage {
  type: EventType;
  channel: string;
  data: TeamUpdateData;
  timestamp: string;
}

interface OutboundMessage {
  type: "subscribe" | "unsubscribe";
  channel: string;
}

export class WebSocketClient {
  private static instance: WebSocketClient;
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private subscriptions: Map<string, Set<MessageHandler>> = new Map();
  private userId: string | null = null;
  private isConnecting = false;

  private constructor() {}

  static getInstance(): WebSocketClient {
    if (!WebSocketClient.instance) {
      WebSocketClient.instance = new WebSocketClient();
    }
    return WebSocketClient.instance;
  }

  connect(userId: string): Promise<void> {
    if (this.ws?.readyState === WebSocket.OPEN) {
      console.log("WebSocket already connected");
      return Promise.resolve();
    }

    if (this.isConnecting) {
      console.log("WebSocket connection in progress");
      return Promise.resolve();
    }

    this.userId = userId;
    this.isConnecting = true;

    return new Promise((resolve, reject) => {
      try {
        const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
        const wsUrl = `${protocol}//${window.location.host}/api/ws?userId=${userId}`;

        this.ws = new WebSocket(wsUrl);

        this.ws.onopen = () => {
          console.log("WebSocket connected");
          this.reconnectAttempts = 0;
          this.isConnecting = false;
          resolve();
        };

        this.ws.onmessage = (event: MessageEvent<string>) => {
          try {
            const message = JSON.parse(event.data) as WebSocketMessage;
            this.handleMessage(message);
          } catch (error) {
            console.error("Failed to parse WebSocket message:", error);
          }
        };

        this.ws.onerror = (error) => {
          console.error("WebSocket error:", error);
          this.isConnecting = false;
          reject(error);
        };

        this.ws.onclose = () => {
          console.log("WebSocket disconnected");
          this.isConnecting = false;
          this.attemptReconnect();
        };
      } catch (error) {
        this.isConnecting = false;
        reject(error);
      }
    });
  }

  disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.subscriptions.clear();
    this.reconnectAttempts = 0;
  }

  subscribe(channel: string, handler: MessageHandler): () => void {
    if (!this.subscriptions.has(channel)) {
      this.subscriptions.set(channel, new Set());
    }

    this.subscriptions.get(channel)!.add(handler);

    this.send({ type: "subscribe", channel });

    return () => this.unsubscribe(channel, handler);
  }

  unsubscribe(channel: string, handler: MessageHandler): void {
    const handlers = this.subscriptions.get(channel);
    if (handlers) {
      handlers.delete(handler);
      if (handlers.size === 0) {
        this.subscriptions.delete(channel);
        this.send({ type: "unsubscribe", channel });
      }
    }
  }

  send(data: OutboundMessage): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    } else {
      console.warn("WebSocket not connected, message not sent:", data);
    }
  }

  private handleMessage(message: WebSocketMessage): void {
    const handlers = this.subscriptions.get(message.channel);
    if (handlers) {
      handlers.forEach((handler) => {
        try {
          handler(message.data);
        } catch (error) {
          console.error("Error in message handler:", error);
        }
      });
    }
  }

  private attemptReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error("Max reconnection attempts reached");
      return;
    }

    if (!this.userId) {
      console.warn("Cannot reconnect: userId not set");
      return;
    }

    this.reconnectAttempts++;
    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);

    console.log(`Attempting to reconnect in ${delay}ms (attempt ${this.reconnectAttempts})`);

    setTimeout(() => {
      this.connect(this.userId!).catch((error) => {
        console.error("Reconnection failed:", error);
      });
    }, delay);
  }

  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }
}

/**
 * React Hook for WebSocket subscriptions
 */
export function useWebSocket(channel: string, handler: MessageHandler): void {
  const ws = WebSocketClient.getInstance();

  useEffect(() => {
    const unsubscribe = ws.subscribe(channel, handler);
    return unsubscribe;
  }, [channel, handler, ws]);
}

/**
 * React Hook for team real-time updates
 */
export function useTeamRealtime(teamId: string): {
  messages: unknown[];
  tasks: TaskItem[];
  activities: unknown[];
} {
  const [messages, setMessages] = useState<unknown[]>([]);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [activities, setActivities] = useState<unknown[]>([]);

  const ws = WebSocketClient.getInstance();

  useEffect(() => {
    const channel = `team:${teamId}`;

    const handleUpdate = (data: TeamUpdateData) => {
      switch (data.type) {
        case "message":
          setMessages((prev) => [...prev, data.message]);
          break;
        case "task":
          if (data.task) {
            setTasks((prev) => {
              const index = prev.findIndex((t) => t.id === data.task!.id);
              if (index >= 0) {
                const updated = [...prev];
                updated[index] = data.task!;
                return updated;
              }
              return [...prev, data.task!];
            });
          }
          break;
        case "activity":
          setActivities((prev) => [data.activity, ...prev]);
          break;
      }
    };

    const unsubscribe = ws.subscribe(channel, handleUpdate);
    return unsubscribe;
  }, [teamId, ws]);

  return { messages, tasks, activities };
}
