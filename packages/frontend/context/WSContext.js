import { createContext, useContext, useEffect, useState } from 'react';

const WSContext = createContext(null);

export function WSProvider({ children }) {
  const [ws, setWs] = useState(null);
  const [marketData, setMarketData] = useState(null);

  useEffect(() => {
    const connect = () => {
      const websocket = new WebSocket('ws://localhost:3002');

      websocket.onopen = () => {
        console.log('WebSocket connected');
      };

      websocket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'market') {
            setMarketData(data.payload);
          }
        } catch (error) {
          console.error('WebSocket message parse error:', error);
        }
      };

      websocket.onclose = () => {
        console.log('WebSocket disconnected, reconnecting...');
        setTimeout(connect, 3000);
      };

      websocket.onerror = (error) => {
        console.error('WebSocket error:', error);
      };

      setWs(websocket);
    };

    connect();

    return () => {
      if (ws) {
        ws.close();
      }
    };
  }, []);

  return (
    <WSContext.Provider value={{ marketData }}>
      {children}
    </WSContext.Provider>
  );
}

export function useWS() {
  return useContext(WSContext);
}