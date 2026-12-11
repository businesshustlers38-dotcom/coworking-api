import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';

let io;

export function initSocket(httpServer) {
  io = new Server(httpServer, { cors: { origin: '*' } });

  io.use((socket, next) => {
    try {
      socket.user = jwt.verify(socket.handshake.auth?.token, process.env.JWT_SECRET);
      next();
    } catch {
      next(new Error('Ogiltig token'));
    }
  });

  io.on('connection', (socket) => {
    socket.join(`user:${socket.user.id}`);
    if (socket.user.role === 'Admin') socket.join('admins');
    console.log(`Socket ansluten: ${socket.user.id} (${socket.user.role})`);
  });
}

export function notify(userId, event, data) {
  if (!io) return;
  io.to(`user:${userId}`).to('admins').emit(event, data);
}