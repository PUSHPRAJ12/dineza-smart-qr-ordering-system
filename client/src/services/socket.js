import { io } from 'socket.io-client';

let socketInstance = null;

export const getSocket = (token) => {
  const apiBase = import.meta.env.VITE_API_BASE_URL || '';
  const derivedSocketUrl = /^https?:\/\/.+/i.test(apiBase)
    ? apiBase.replace(/\/api\/?$/i, '')
    : '';
  const url = import.meta.env.VITE_SOCKET_URL || derivedSocketUrl || window.location.origin;

  if (socketInstance) {
    const currentToken = socketInstance.auth?.token || null;
    if (currentToken !== (token || null)) {
      socketInstance.disconnect();
      socketInstance = null;
    }
  }

  if (!socketInstance) {
    socketInstance = io(url, {
      auth: token ? { token } : {},
      transports: ['websocket', 'polling'],
      reconnection: true,
    });
  }

  return socketInstance;
};

export const disconnectSocket = () => {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
  }
};
