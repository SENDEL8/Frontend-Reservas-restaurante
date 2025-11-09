import React, { createContext, useContext, useEffect, useRef } from 'react';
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
  const socketRef = useRef<Socket | null>(null);

  if (!socketRef.current) {
    console.log('Creating new socket instance via useRef');
    socketRef.current = io('http://localhost:3000', {
      transports: ['websocket'], // Force websocket connection
    });
  }

  useEffect(() => {
    console.log('SocketProvider useEffect running');
    const socket = socketRef.current!; // Assert non-null as it's initialized above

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
      // Only disconnect if the socket is actually connected
      if (socket.connected) {
        socket.disconnect();
      }
    };
  }, []); // Empty dependency array for useEffect as well

  return (
    <SocketContext.Provider value={{ socket: socketRef.current }}>
      {children}
    </SocketContext.Provider>
  );
};
