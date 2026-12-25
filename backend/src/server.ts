import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import apiRoutes from './routes/api.js';
import { apiLimiter, errorHandler } from './middleware/error.js';
import { setupSignaling } from './socket/signaling.js';

dotenv.config();

const app = express();
const server = http.createServer(app);

const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map(o => o.trim())
  : ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175', 'http://localhost:3000', 'http://localhost:4173'];

// Configure Security & Parsing Middlewares
app.use(helmet({
  contentSecurityPolicy: false, // Disabling strict CSP to allow video streams & canvas avatars in dev/preview
  crossOriginResourcePolicy: { policy: 'cross-origin' }
}));

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, curl, postman) or matching frontend origins
    if (!origin || allowedOrigins.includes(origin) || process.env.NODE_ENV === 'development') {
      callback(null, true);
    } else {
      callback(new Error('Blocked by CORS policy'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-guest-name']
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Apply IP Rate Limiting to REST APIs
app.use('/api', apiLimiter as any);

// Mount API Routes
app.use('/api', apiRoutes);

// Root route diagnosis
app.get('/', (req, res) => {
  res.send('🚀 ConnectMeet Realtime Video Conferencing & Signaling Server is running.');
});

// Global Error Handling
app.use(errorHandler);

// Initialize Socket.IO Server for WebRTC signaling and real-time host chat controls
const io = new Server(server, {
  cors: {
    origin: "*", // Allow seamless websocket communication from Vite dev server and deployed frontend
    methods: ["GET", "POST"]
  },
  pingTimeout: 30000,
  pingInterval: 25000,
  transports: ['websocket', 'polling']
});

// Register WebRTC & conference signaling events
setupSignaling(io);

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`📡 ConnectMeet Backend running on port ${PORT}`);
  console.log(`🔌 WebRTC & Socket.IO Realtime engine active.`);
  console.log(`=======================================================`);
});

export { app, server, io };
