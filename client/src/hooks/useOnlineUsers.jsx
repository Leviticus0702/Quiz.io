import { useEffect, useState, useRef } from 'react';

export const useOnlineUsers = () => {
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const wsRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);
  const hasCleanedUpRef = useRef(false);

  const getWebSocketUrl = () => {
    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('No authentication token found');
    }

    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    
    try {
      const url = new URL(apiUrl);
      const wsProtocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${wsProtocol}//${url.hostname}:${url.port || (url.protocol === 'https:' ? '443' : '5000')}/ws?token=${token}`;
      
      return wsUrl;
    } catch (err) {
      console.error('[OnlineUsers] Error parsing API URL:', err);
      return `ws://localhost:5000/ws?token=${token}`;
    }
  };

  const connect = () => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      console.log('[OnlineUsers] Already connected');
      return;
    }

    try {
      const wsUrl = getWebSocketUrl();
      console.log('[OnlineUsers] Connecting to WebSocket...');
      
      wsRef.current = new WebSocket(wsUrl);

      wsRef.current.onopen = () => {
        console.log('[OnlineUsers] ✅ Connected');
        setIsConnected(true);
      };

      wsRef.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          if (data.type === 'online_users_update') {
            console.log('[OnlineUsers] 📊 Received update:', data.users.length, 'users');
            setOnlineUsers(data.users);
          }
        } catch (err) {
          console.error('[OnlineUsers] Error parsing message:', err);
        }
      };

      wsRef.current.onerror = (error) => {
        console.error('[OnlineUsers] WebSocket error:', error);
      };

      wsRef.current.onclose = () => {
        console.log('[OnlineUsers] Disconnected');
        setIsConnected(false);
        
        // Reconnect after 5 seconds if not cleaned up
        if (!hasCleanedUpRef.current) {
          reconnectTimeoutRef.current = setTimeout(() => {
            console.log('[OnlineUsers] Reconnecting...');
            connect();
          }, 5000);
        }
      };

    } catch (err) {
      console.error('[OnlineUsers] Error creating connection:', err);
    }
  };

  const disconnect = () => {
    hasCleanedUpRef.current = true;
    
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    
    setIsConnected(false);
  };

  useEffect(() => {
    hasCleanedUpRef.current = false;
    connect();
    
    return () => {
      disconnect();
    };
  }, []);

  return { onlineUsers, isConnected };
};