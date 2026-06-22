import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'path';
import { fileURLToPath } from 'url';
import { env } from './config/env.js';
import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import historyRoutes from './routes/history.routes.js';
import favoritesRoutes from './routes/favorites.routes.js';
import adminAuthRoutes from './routes/admin-auth.routes.js';
import adminUsersRoutes from './routes/admin-users.routes.js';
import adminDashboardRoutes from './routes/admin-dashboard.routes.js';
import adminLogsRoutes from './routes/admin-logs.routes.js';
import adminCategoriesRoutes from './routes/admin-categories.routes.js';
import adminToolsRoutes from './routes/admin-tools.routes.js';
import pingRoutes from './routes/ping.routes.js';
import paymentRoutes from './routes/payment.routes.js';
import catalogRoutes from './routes/catalog.routes.js';
import { errorHandler, notFoundHandler } from './middleware/error.middleware.js';

const app = express();

// Middleware
const corsOrigins = [
  env.FRONTEND_URL,
  'http://localhost:3000',
  'http://127.0.0.1:3000',
].filter((v, i, a) => a.indexOf(v) === i);

app.use(cors({
  origin: corsOrigins,
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Serve uploaded files
app.use('/uploads', express.static(env.UPLOAD_DIR));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API info
app.get('/api', (req, res) => {
  res.json({ 
    message: 'DailyoHub API v1.0',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      user: '/api/user',
      history: '/api/user/history',
      favorites: '/api/user/favorites',
      catalog: '/api/catalog',
      admin: '/api/admin',
    }
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/user/history', historyRoutes);
app.use('/api/user/favorites', favoritesRoutes);

// Admin routes
app.use('/api/admin/auth', adminAuthRoutes);
app.use('/api/admin/users', adminUsersRoutes);
app.use('/api/admin/dashboard', adminDashboardRoutes);
app.use('/api/admin/logs', adminLogsRoutes);
app.use('/api/admin/categories', adminCategoriesRoutes);
app.use('/api/admin/tools', adminToolsRoutes);

// Public catalog
app.use('/api/catalog', catalogRoutes);

// Utility routes
app.use('/api', pingRoutes);

// Payment routes
app.use('/api/payment', paymentRoutes);

// Portable LOCAL: serve built frontend from one port (flash drive mode)
if (process.env.SERVE_FRONTEND === 'true') {
  const frontendDist = process.env.FRONTEND_DIST
    ? path.resolve(process.env.FRONTEND_DIST)
    : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../dist');

  app.use(express.static(frontendDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads') || req.path === '/health') {
      return next();
    }
    res.sendFile(path.join(frontendDist, 'index.html'), (err) => {
      if (err) next(err);
    });
  });
}

// 404 handler
app.use(notFoundHandler);

// Error handling middleware
app.use(errorHandler);

// Start server
const PORT = env.PORT;
app.listen(PORT, () => {
  console.log(`[SERVER] Server running on port ${PORT}`);
  console.log(`[SERVER] Email: ${process.env.RESEND_API_KEY?.trim() ? 'Resend API' : 'SMTP'}`);
  console.log(`[SERVER] API URL: ${env.API_URL}`);
  console.log(`[SERVER] Frontend URL: ${env.FRONTEND_URL}`);
  console.log(`[SERVER] Environment: ${env.NODE_ENV}`);
});

export default app;
