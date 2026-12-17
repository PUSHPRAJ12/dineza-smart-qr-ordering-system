import { io } from 'socket.io-client';

let socketInstance = null;

export const getSocket = (token) => {
  const url = import.meta.env.VITE_SOCKET_URL || window.location.origin;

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
