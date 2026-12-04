require('dotenv').config();
const express = require('express');
const http = require('http');
const path = require('path');
const jwt = require('jsonwebtoken');
const { Server } = require('socket.io');
const { connectDB } = require('./config/db');
const authRoutes = require('./routes/auth');
const notesRoutes = require('./routes/notes');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(express.json());
app.get('/', (req, res) => res.json({ message: 'Secure Connect API is running' }));
app.get('/chat-test', (req, res) => res.sendFile(path.join(__dirname, 'chat-test.html')));
app.use('/api/auth', authRoutes);
app.use('/api/notes', notesRoutes);

// Check the JWT before allowing a Socket.IO connection.
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) return next(new Error('Authentication token required'));
  try {
    socket.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (error) {
    next(new Error('Invalid or expired token'));
  }
});

io.on('connection', (socket) => {
  console.log(`User connected: ${socket.user.email}`);

  socket.on('joinRoom', (roomName) => {
    socket.join(roomName);
    console.log(`${socket.user.email} joined ${roomName}`);
  });

  socket.on('chatMessage', (data) => {
    const message = {
      sender: socket.user.email,
      text: data.text,
      time: new Date()
    };
    const room = data.room || 'general';
    io.to(room).emit('chatMessage', message);
    console.log(`[${room}] ${message.sender}: ${message.text}`);
  });

  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.user.email}`);
  });
});

const PORT = process.env.PORT || 5000;

async function startServer() {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is missing in .env');
  await connectDB();
  server.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));
}

startServer().catch((error) => {
  console.error('Could not start server:', error.message);
  process.exit(1);
});
