import { WebSocketServer } from 'ws';
import http from 'http';

const server = http.createServer();
const wss = new WebSocketServer({ server });

const rooms = new Map();

wss.on('connection', (ws, req) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const roomId = url.searchParams.get('room');
  
  if (!roomId) {
    ws.close(1000, 'Room ID required');
    return;
  }

  console.log(`Client connected to room: ${roomId}`);

  // Add client to room
  if (!rooms.has(roomId)) {
    rooms.set(roomId, []);
  }
  rooms.get(roomId).push(ws);

  // Handle messages
  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);
      console.log(`Message in room ${roomId}:`, data.type);
      
      // Broadcast to other clients in the same room
      const roomClients = rooms.get(roomId) || [];
      roomClients.forEach(client => {
        if (client !== ws && client.readyState === WebSocket.OPEN) {
          client.send(message);
        }
      });
    } catch (error) {
      console.error('Error handling message:', error);
    }
  });

  // Handle disconnection
  ws.on('close', () => {
    console.log(`Client disconnected from room: ${roomId}`);
    const roomClients = rooms.get(roomId) || [];
    const index = roomClients.indexOf(ws);
    if (index > -1) {
      roomClients.splice(index, 1);
    }
    
    // Clean up empty rooms
    if (roomClients.length === 0) {
      rooms.delete(roomId);
    }
  });

  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
  });
});

const PORT = process.env.PORT || 8080;
server.listen(PORT, () => {
  console.log(`Signaling server running on port ${PORT}`);
  console.log(`WebSocket endpoint: ws://localhost:${PORT}/ws`);
});
