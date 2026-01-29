import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import { createServer } from 'http';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';

// Import WebSocket setup
import { setupWebSocket } from './websockets/server.js';

// Configure dotenv
dotenv.config();

// Initialize Prisma client
const prisma = new PrismaClient();

const app = express();
const PORT = process.env.PORT || 5000;

// Resolve __dirname for ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Helper function to get local IP addresses
function getLocalIpAddresses() {
  const interfaces = os.networkInterfaces();
  const addresses = [];
  
  for (const interfaceName in interfaces) {
    for (const iface of interfaces[interfaceName]) {
      // Skip internal (loopback) and non-IPv4 addresses
      if (iface.family === 'IPv4' && !iface.internal) {
        addresses.push(iface.address);
      }
    }
  }
  
  return addresses;
}

// Middleware - Security headers with relaxed CORS policy
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
  crossOriginOpenerPolicy: { policy: "same-origin-allow-popups" }
}));

// CORS Configuration - Enhanced for WebSocket support
app.use(cors({
  origin: function(origin, callback) {
    // Allow requests with no origin (like mobile apps, curl, Postman, WebSocket)
    if (!origin) return callback(null, true);
    
    // Define allowed origins
    const allowedOrigins = [
      'http://localhost:5173',
      'http://localhost:5174',
      'http://localhost:3000',
      'http://127.0.0.1:5173',
      // Allow local network IPs with common Vite ports
      /^http:\/\/10\.\d{1,3}\.\d{1,3}\.\d{1,3}:\d{4}$/,
      /^http:\/\/192\.168\.\d{1,3}\.\d{1,3}:\d{4}$/,
      /^http:\/\/172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3}:\d{4}$/
    ];
    
    // Check if origin matches any allowed pattern
    const isAllowed = allowedOrigins.some(allowed => {
      if (typeof allowed === 'string') {
        return allowed === origin;
      }
      if (allowed instanceof RegExp) {
        return allowed.test(origin);
      }
      return false;
    });
    
    if (isAllowed) {
      callback(null, true);
    } else {
      console.log('[CORS] Allowing origin:', origin);
      callback(null, true); // Allow anyway in development
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: [
    'Content-Type', 
    'Authorization', 
    'X-Requested-With',
    'X-Admin',
    'Upgrade',
    'Connection',
    'Sec-WebSocket-Key',
    'Sec-WebSocket-Version',
    'Sec-WebSocket-Extensions'
  ],
  exposedHeaders: ['Content-Range', 'X-Content-Range'],
  maxAge: 86400,
  preflightContinue: false,
  optionsSuccessStatus: 204
}));

// Handle preflight AND WebSocket upgrade requests
app.use((req, res, next) => {
  const origin = req.get('origin') || '*';
  res.header('Access-Control-Allow-Origin', origin);
  res.header('Access-Control-Allow-Credentials', 'true');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS, PATCH');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With, X-Admin, Upgrade, Connection, Sec-WebSocket-Key, Sec-WebSocket-Version, Sec-WebSocket-Extensions');
  
  if (req.method === 'OPTIONS') {
    res.header('Access-Control-Max-Age', '86400');
    return res.sendStatus(204);
  }
  next();
});

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

const staticDir = path.resolve(__dirname, 'public');
app.use('/static', express.static(staticDir));

// Reference endpoints (e.g., /ref/avatar?img=2) that resolve to static files
app.get('/ref/avatar', (req, res) => {
  const num = parseInt(req.query.img, 10);
  if (!num || num < 1 || num > 33) return res.status(400).send('invalid img');
  const filePath = path.join(staticDir, 'avatars', `avatar_${num}.jpg`);
  res.sendFile(filePath);
});

app.get('/ref/skin', (req, res) => {
  const num = parseInt(req.query.img, 10);
  if (!num || num < 1 || num > 11) return res.status(400).send('invalid img');
  const filePath = path.join(staticDir, 'skins', `skin_${num}.png`);
  res.sendFile(filePath);
});

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  if (req.method === 'OPTIONS') {
    console.log('  [Preflight] Origin:', req.get('origin'));
  }
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// API Routes
app.get('/api', (req, res) => {
  res.json({
    message: 'Hub Application API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      users: '/api/users',
      matches: '/api/matches',
      admin: '/api/admin',
    }
  });
});

// Import route modules
import userRoutes from './routes/users.js';
import matchRoutes from './routes/matches.js';
import adminRoutes from './routes/admin.js';

// Make prisma available to routes
app.use((req, res, next) => {
  req.prisma = prisma;
  next();
});

// Use route modules
app.use('/api/users', userRoutes);
app.use('/api/matches', matchRoutes);
app.use('/api/admin', adminRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Route not found',
    message: `The requested route ${req.originalUrl} does not exist`
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Global error handler:', err);
  
  const isDevelopment = process.env.NODE_ENV === 'development';
  
  res.status(err.status || 500).json({
    error: 'Internal Server Error',
    message: isDevelopment ? err.message : 'Something went wrong',
    ...(isDevelopment && { stack: err.stack })
  });
});

// Server declaration
let server;

// Start server
const startServer = () => {
  try {
    const dbConnected = true;
    
    if (dbConnected) {
      // Create HTTP server
      server = createServer(app);

      // Handle WebSocket upgrade requests
      server.on('upgrade', (request, socket, head) => {
        console.log('[Server] WebSocket upgrade request from:', request.headers.origin);
        console.log('[Server] WebSocket upgrade path:', request.url);
      });

      // Setup WebSocket
      setupWebSocket(server, prisma);

      // Start the server
      server.listen(PORT, '0.0.0.0', () => {
        const localIps = getLocalIpAddresses();
        
        console.log('='.repeat(60));
        console.log(`🚀 Server running on port ${PORT}`);
        console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
        console.log('='.repeat(60));
        console.log('🔗 Server accessible at:');
        console.log(`   - Local:      http://localhost:${PORT}`);
        
        if (localIps.length > 0) {
          localIps.forEach(ip => {
            console.log(`   - Network:    http://${ip}:${PORT}`);
          });
        }
        
        console.log('='.repeat(60));
        console.log('🔌 WebSocket available at:');
        console.log(`   - Local:      ws://localhost:${PORT}/ws`);
        
        if (localIps.length > 0) {
          localIps.forEach(ip => {
            console.log(`   - Network:    ws://${ip}:${PORT}/ws`);
          });
        }
        
        console.log('='.repeat(60));
        console.log('💡 For external access, use the Network URLs');
        console.log('💡 Set VITE_API_URL in frontend .env to one of the Network URLs');
        console.log('='.repeat(60));
      });
    } else {
      console.error('Failed to connect to database. Server not started.');
      process.exit(1);
    }
  } catch (error) {
    console.error('Error starting server:', error);
    process.exit(1);
  }
};

// Graceful shutdown
const gracefulShutdown = async (signal) => {
  console.log(`\nReceived ${signal}. Starting graceful shutdown...`);
  
  try {
    if (server) {
      server.close(() => {
        console.log('HTTP server closed');
      });
    }
    
    await prisma.$disconnect();
    console.log('Database connection closed');
    
    console.log('Graceful shutdown completed');
    process.exit(0);
  } catch (error) {
    console.error('Error during shutdown:', error);
    process.exit(1);
  }
};

// Handle shutdown signals
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Start the server
startServer();