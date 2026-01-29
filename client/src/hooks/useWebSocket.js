import { useEffect, useRef, useState, useCallback } from 'react';
import { getWebSocketUrl } from '../config/api';

/**
 * Custom hook for WebSocket connection management - FIXED VERSION
 * @param {string} matchId - The match/lobby ID to connect to
 * @param {string} type - Either 'lobby' or 'match'
 * @returns {Object} WebSocket connection utilities
 */
export const useWebSocket = (matchId, type = 'lobby') => {
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState(null);
  const [error, setError] = useState(null);
  
  const wsRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);
  const heartbeatIntervalRef = useRef(null);
  const messageHandlersRef = useRef([]);
  const reconnectAttemptsRef = useRef(0);
  const isConnectingRef = useRef(false);
  const hasCleanedUpRef = useRef(false);
  const pingIntervalRef = useRef(null);

  const getWebSocketUrlWithToken = () => {
    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('No authentication token found');
    }

    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    
    try {
      const url = new URL(apiUrl);
      const wsProtocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${wsProtocol}//${url.hostname}:${url.port || (url.protocol === 'https:' ? '443' : '5000')}/ws?token=${token}`;
      
      console.log('[WebSocket] Connecting to:', wsUrl.replace(token, 'TOKEN_HIDDEN'));
      return wsUrl;
      
    } catch (err) {
      console.error('[WebSocket] Error parsing API URL:', err);
      return `ws://localhost:5000/ws?token=${token}`;
    }
  };

  // Connect to WebSocket
  const connect = useCallback(() => {
    if (isConnectingRef.current || wsRef.current?.readyState === WebSocket.OPEN) {
      console.log('[WebSocket] Connection already exists or in progress');
      return;
    }

    try {
      isConnectingRef.current = true;
      
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }

      const wsUrl = getWebSocketUrlWithToken();
      
      console.log(`[WebSocket] Attempting connection...`);
      
      wsRef.current = new WebSocket(wsUrl);

      wsRef.current.onopen = () => {
        console.log('[WebSocket] ✓ Connection established');
        setIsConnected(true);
        reconnectAttemptsRef.current = 0;
        setError(null);
        isConnectingRef.current = false;
        
        // Start client-side ping to keep connection alive
        if (pingIntervalRef.current) {
          clearInterval(pingIntervalRef.current);
        }
        
        pingIntervalRef.current = setInterval(() => {
          if (wsRef.current?.readyState === WebSocket.OPEN) {
            try {
              wsRef.current.send(JSON.stringify({ type: 'ping' }));
            } catch (err) {
              console.error('[WebSocket] Error sending ping:', err);
            }
          }
        }, 25000); // Ping every 25 seconds
        
        // DON'T join lobby/match immediately - wait for 'connected' message first
        console.log('[WebSocket] Waiting for server confirmation...');
      };

      wsRef.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          // Handle special messages
          if (data.type === 'pong') {
            return; // Ignore pong responses
          }
          
          if (data.type === 'connected') {
            console.log('[WebSocket] Server confirmed connection');
            // NOW send join message
            if (matchId) {
              const joinMessage = {
                type: type === 'lobby' ? 'join_lobby' : 'join_match',
                matchId: matchId
              };
              console.log('[WebSocket] Sending join message:', joinMessage);
              wsRef.current.send(JSON.stringify(joinMessage));
            }
          }
          
          console.log('[WebSocket] Message received:', data.type);
          
          setLastMessage(data);

          // Call all registered message handlers
          messageHandlersRef.current.forEach(handler => {
            try {
              handler(data);
            } catch (err) {
              console.error('[WebSocket] Error in message handler:', err);
            }
          });
        } catch (err) {
          console.error('[WebSocket] Error parsing message:', err);
        }
      };

      wsRef.current.onerror = (error) => {
        console.error('[WebSocket] Error occurred:', error);
        setError('Connection error');
        isConnectingRef.current = false;
        // Don't close here - let onclose handle it
      };

      wsRef.current.onclose = (event) => {
        console.log(`[WebSocket] Connection closed:`, {
          code: event.code,
          reason: event.reason || 'None',
          wasClean: event.wasClean,
          matchId,
          type
        });
        
        setIsConnected(false);
        isConnectingRef.current = false;

        // Clear ping interval
        if (pingIntervalRef.current) {
          clearInterval(pingIntervalRef.current);
          pingIntervalRef.current = null;
        }

        if (heartbeatIntervalRef.current) {
          clearInterval(heartbeatIntervalRef.current);
          heartbeatIntervalRef.current = null;
        }

        // Don't reconnect if:
        // 1. Clean closure (code 1000)
        // 2. Already cleaned up
        // 3. Authentication failed (code 1008)
        if (hasCleanedUpRef.current || event.code === 1000 || event.code === 1008) {
          console.log('[WebSocket] Not reconnecting:', 
            hasCleanedUpRef.current ? 'Cleaned up' :
            event.code === 1000 ? 'Clean close' : 'Auth failed'
          );
          return;
        }

        // Reconnect with backoff
        if (reconnectAttemptsRef.current < 5) {
          const delay = Math.min(3000 * Math.pow(2, reconnectAttemptsRef.current), 30000);
          console.log(`[WebSocket] Reconnecting in ${delay}ms (Attempt ${reconnectAttemptsRef.current + 1}/5)`);
          
          reconnectAttemptsRef.current++;
          reconnectTimeoutRef.current = setTimeout(() => {
            if (!hasCleanedUpRef.current) {
              connect();
            }
          }, delay);
        } else {
          console.error('[WebSocket] Max reconnection attempts reached');
          setError('Connection failed after multiple attempts');
        }
      };

    } catch (err) {
      console.error('[WebSocket] Error creating connection:', err);
      setError('Failed to create connection: ' + err.message);
      isConnectingRef.current = false;
    }
  }, [matchId, type]);

  // Send message to server
  const sendMessage = useCallback((message) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      console.log('[WebSocket] Sending message:', message.type);
      try {
        wsRef.current.send(JSON.stringify(message));
        return true;
      } catch (err) {
        console.error('[WebSocket] Error sending message:', err);
        return false;
      }
    } else {
      console.warn('[WebSocket] Cannot send message - connection not open. State:', 
        wsRef.current?.readyState === WebSocket.CONNECTING ? 'CONNECTING' :
        wsRef.current?.readyState === WebSocket.CLOSING ? 'CLOSING' :
        wsRef.current?.readyState === WebSocket.CLOSED ? 'CLOSED' : 'UNKNOWN'
      );
      return false;
    }
  }, []);

  // Disconnect from server
  const disconnect = useCallback(() => {
    console.log('[WebSocket] Manually disconnecting...');
    hasCleanedUpRef.current = true;
    
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    
    if (heartbeatIntervalRef.current) {
      clearInterval(heartbeatIntervalRef.current);
      heartbeatIntervalRef.current = null;
    }
    
    if (pingIntervalRef.current) {
      clearInterval(pingIntervalRef.current);
      pingIntervalRef.current = null;
    }
    
    if (wsRef.current && matchId && wsRef.current.readyState === WebSocket.OPEN) {
      const leaveMessage = {
        type: type === 'lobby' ? 'leave_lobby' : 'leave_match',
        matchId: matchId
      };
      try {
        wsRef.current.send(JSON.stringify(leaveMessage));
      } catch (err) {
        console.error('[WebSocket] Error sending leave message:', err);
      }
    }
    
    if (wsRef.current) {
      wsRef.current.close(1000, 'Client disconnecting');
      wsRef.current = null;
    }
    
    setIsConnected(false);
    reconnectAttemptsRef.current = 0;
    isConnectingRef.current = false;
    setError(null);
    messageHandlersRef.current = [];
  }, [matchId, type]);

  // Add message handler
  const addMessageHandler = useCallback((handler) => {
    if (typeof handler !== 'function') {
      console.error('[WebSocket] addMessageHandler requires a function');
      return () => {};
    }
    
    messageHandlersRef.current.push(handler);
    console.log('[WebSocket] Message handler added. Total handlers:', messageHandlersRef.current.length);
    
    // Return cleanup function
    return () => {
      messageHandlersRef.current = messageHandlersRef.current.filter(h => h !== handler);
      console.log('[WebSocket] Message handler removed. Remaining handlers:', messageHandlersRef.current.length);
    };
  }, []);

  // Manual reconnect
  const reconnect = useCallback(() => {
    console.log('[WebSocket] Manual reconnect requested');
    hasCleanedUpRef.current = false;
    disconnect();
    setTimeout(() => {
      reconnectAttemptsRef.current = 0;
      connect();
    }, 100);
  }, [disconnect, connect]);

  // Connect on mount, disconnect on unmount
  useEffect(() => {
    hasCleanedUpRef.current = false;
    connect();
    
    return () => {
      console.log('[WebSocket] Component unmounting, cleaning up...');
      disconnect();
    };
  }, [matchId, type]);

  return {
    isConnected,
    lastMessage,
    sendMessage,
    disconnect,
    reconnect,
    reconnectAttempts: reconnectAttemptsRef.current,
    addMessageHandler,
    error
  };
};

export default useWebSocket;