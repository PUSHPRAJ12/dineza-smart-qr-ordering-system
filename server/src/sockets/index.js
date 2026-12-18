
import jwt from 'jsonwebtoken';
import { Server } from 'socket.io';
import env from '../config/env.js';
import User from '../models/User.js';

/**
 * Initialize Socket.IO server with optional JWT authentication for staff rooms
 * and table-scoped rooms for customer order tracking & waiter call updates.
 * @param {import('http').Server} httpServer
 */

// Allowed frontend origins
const isAllowedOrigin = (origin) =>
  !origin ||
  origin === env.clientUrl ||
  origin === 'https://dineza-smart-qr-ordering-system.vercel.app' ||
  /^https:\/\/dineza-smart-qr-ordering-system-[a-z0-9-]+-pushpraj12\.vercel\.app$/.test(
    origin
  ) ||
  /^https?:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[0-1])\.\d+\.\d+)(:\d+)?$/.test(
    origin
  ) ||
  /^https:\/\/[a-z0-9.-]+\.(trycloudflare\.com|loca\.lt|serveousercontent\.com|lhr\.life|localhost\.run|ngrok-free\.app)$/.test(
    origin
  );

export const initSocketServer = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: (origin, callback) => {
        if (isAllowedOrigin(origin)) {
          return callback(null, true);
        }
        return callback(new Error('Not allowed by CORS'));
      },
      methods: ['GET', 'POST', 'PATCH', 'DELETE'],
      credentials: true,
    },
  });

  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next();

    try {
      const decoded = jwt.verify(token, env.jwtSecret);
      const user = await User.findById(decoded.id);

      if (user && user.isActive) {
        socket.user = user;
      }
    } catch {
      // Invalid token: allow connection as unauthenticated customer only
    }

    return next();
  });

  io.on('connection', (socket) => {
    if (socket.user) {
      socket.join(`user:${socket.user._id}`);
      socket.join(`role:${socket.user.role}`);
    }

    socket.on('join:table', (tableNumber) => {
      if (typeof tableNumber === 'string' && tableNumber.trim()) {
        socket.join(`table:${tableNumber.trim().toUpperCase()}`);
      }
    });

    socket.on('disconnect', () => { });
  });

  return io;
};
