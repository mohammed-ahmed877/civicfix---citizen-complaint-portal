import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { dbStore } from './server/utils/db.js';
import authRoutes from './server/routes/authRoutes.js';
import complaintRoutes from './server/routes/complaintRoutes.js';
import aiRoutes from './server/routes/aiRoutes.js';

// Load environment variables
dotenv.config();

const PORT = 3000;

async function startServer() {
  const app = express();

  // Standard express body parser middleware
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Initialize database connection
  await dbStore.connectMongo(process.env.MONGO_URI);

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'CivicFix API',
      timestamp: new Date().toISOString(),
      database: dbStore.isConnectedToMongo ? 'mongodb' : 'in-memory-store',
    });
  });

  // Mount API route modules
  app.use('/api/auth', authRoutes);
  app.use('/api/complaints', complaintRoutes);
  app.use('/api/ai', aiRoutes);

  // Setup Vite middleware for development or static serving for production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 CivicFix Server is running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
