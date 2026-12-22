import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import pool from './config/db.js';
import { cookieSession } from './middlewares/cookieSession.js';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js';
import pollRoutes from './routes/pollRoutes.js';
import manageRoutes from './routes/manageRoutes.js';

const app = express();

const clientOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

app.use(
  cors({
    origin: clientOrigin,
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json());
app.use(cookieParser());
app.use(cookieSession);

app.get('/api/health', async (req, res, next) => {
  try {
    await pool.query('SELECT 1');
    return res.status(200).json({
      success: true,
      status: 'ok',
      database: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return next(err);
  }
});

app.use('/api/polls', pollRoutes);
app.use('/api/manage', manageRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;