// Create a config file: src/config/api.js
const getServerUrl = () => {
  if (process.env.NODE_ENV === 'development') {
    // Get current host and use different port
    const host = window.location.hostname;
    return `http://${host}:3000`;
  }
  // Production URL
  return process.env.REACT_APP_SERVER_URL || 'https://yourproductiondomain.com';
};

const getWebSocketUrl = () => {
  if (process.env.NODE_ENV === 'development') {
    const host = window.location.hostname;
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${protocol}//${host}:3000`;
  }
  return process.env.REACT_APP_WEBSOCKET_URL || 'wss://yourproductiondomain.com';
};

export { getServerUrl, getWebSocketUrl };