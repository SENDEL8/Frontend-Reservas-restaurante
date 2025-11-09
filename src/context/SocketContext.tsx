import React, { createContext, useContext, useEffect, useMemo } from 'react';
import { io, Socket } from 'socket.io-client';

// Define the shape of the context
interface SocketContextType {
  socket: Socket | null;
}

// Create the context
const SocketContext = createContext<SocketContextType>({ socket: null });

// Create a custom hook to use the socket context
export const useSocket = () => {
  return useContext(SocketContext);
};

// Create the provider component
interface SocketProviderProps {
  children: React.ReactNode;
}

export const SocketProvider: React.FC<SocketProviderProps> = ({ children }) => {
  const socket = useMemo(() => io('http://localhost:3000', {
    transports: ['websocket'], // Force websocket connection
  }), []);

  useEffect(() => {
    // Connection listeners
    socket.on('connect', () => {
      console.log('Socket.IO connected:', socket.id);
    });

    socket.on('disconnect', () => {
      console.log('Socket.IO disconnected');
    });

    // Cleanup on component unmount
    return () => {
      console.log('Disconnecting Socket.IO');
      socket.disconnect();
    };
  }, [socket]);

  return (
    <SocketContext.Provider value={{ socket }}>
      {children}
    </SocketContext.Provider>
  );
};
