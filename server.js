const express = require('express');
const http = require('http');
const socketIO = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIO(server);

// Serve static files
app.use(express.static('public'));

// Store connected users
const users = new Map();

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('New user connected:', socket.id);

  // Handle user joining
  socket.on('join', (I am) => {
    users.set(socket.id, username);
    console.log(`${username} joined the chat`);
    
    // Notify everyone that a user joined
    io.emit('user joined', {
      username,
      userCount: users.size
    });
    
    // Send current user count to the new user
    socket.emit('user count', users.size);
  });

  // Handle incoming messages
  socket.on('chat message', (data) => {
    const username = users.get(socket.id);
    console.log(`Message from ${username}: ${data.message}`);
    
    // Broadcast the message to all clients
    io.emit('chat message', {
      username,
      message: data.message,
      timestamp: new Date().toLocaleTimeString()
    });
  });

  // Handle user typing indicator
  socket.on('typing', () => {
    const username = users.get(socket.id);
    socket.broadcast.emit('typing', username);
  });

  socket.on('stop typing', () => {
    socket.broadcast.emit('stop typing');
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    const username = users.get(socket.id);
    if (username) {
      console.log(`${username} disconnected`);
      users.delete(socket.id);
      
      // Notify everyone that a user left
      io.emit('user left', {
        username,
        userCount: users.size
      });
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});