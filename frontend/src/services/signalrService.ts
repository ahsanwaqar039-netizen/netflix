import * as signalR from '@microsoft/signalr';
import toast from 'react-hot-toast';
import { useAppStore } from '@/store/useAppStore';

const HUB_URL = 'http://localhost:5066/hubs/notifications';

let connection: signalR.HubConnection | null = null;

export const signalRService = {
  async start() {
    if (connection && connection.state !== signalR.HubConnectionState.Disconnected) {
      return;
    }

    const { getCookie } = await import('cookies-next');
    const token = getCookie('accessToken') as string | undefined;
    if (!token) return;

    connection = new signalR.HubConnectionBuilder()
      .withUrl(HUB_URL, {
        accessTokenFactory: () => token,
      })
      .withAutomaticReconnect()
      .configureLogging(signalR.LogLevel.Warning)
      .build();

    connection.on('NewContentPublished', (notification: { id: string; title: string; message: string; timestamp: string }) => {
      useAppStore.getState().addNotification({
        ...notification,
        read: false,
      });

      toast(
        `🎬 New: ${notification.title}`,
        {
          duration: 5000,
          style: {
            background: '#1a1a1a',
            color: '#fff',
            border: '1px solid #E50914',
            borderRadius: '8px',
          },
        }
      );
    });

    try {
      await connection.start();
      console.log('[SignalR] Connected to /hubs/notifications');
    } catch (err) {
      console.error('[SignalR] Connection failed:', err);
    }
  },
  async stop() {
    if (connection) {
      await connection.stop();
      connection = null;
    }
  },
};
