
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { rateLimit } from 'express-rate-limit';
import env from './config/env.js';
import { connectDB } from './config/db.js';
import apiRoutes from './routes/index.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { initSocketServer } from './sockets/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientDistPath = path.resolve(__dirname, '../../client/dist');
const clientIndexPath = path.join(clientDistPath, 'index.html');

const app = express();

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

// Core security & parsing middleware
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

app.use(
  cors({
    origin: (origin, callback) => {
      if (isAllowedOrigin(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

if (env.nodeEnv !== 'test') {
  app.use(morgan('dev'));
}

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 600,
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api', apiLimiter);

// API routes
app.use('/api', apiRoutes);
app.use('/api', notFoundHandler);

// Serve built React app
if (fs.existsSync(clientIndexPath)) {
  app.use(express.static(clientDistPath));

  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/socket.io')) {
      return next();
    }
    return res.sendFile(clientIndexPath);
  });
} else {
  app.get('/', (_req, res) => {
    res.json({
      name: 'Smart QR-Based Restaurant Ordering & Management API',
      version: '1.0.0',
      phase: 'Production Ready',
      health: '/api/health',
    });
  });
}

// Error handlers
app.use(notFoundHandler);
app.use(errorHandler);

const startServer = async () => {
  await connectDB();

  const httpServer = http.createServer(app);
  const io = initSocketServer(httpServer);
  app.set('io', io);

  httpServer.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(
        `[Server] Port ${env.port} is already in use by another running instance. Stop the existing server or reuse it.`
      );
      process.exit(1);
    }
    throw err;
  });

  httpServer.listen(env.port, '0.0.0.0', () => {
    console.log(
      `[Server] Running in ${env.nodeEnv} mode on http://0.0.0.0:${env.port}`
    );
  });
};

// Start only when this file is executed directly.
const isDirectExecution =
  process.argv[1] &&
  fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);

if (isDirectExecution) {
  startServer();
}

export { app, startServer };
