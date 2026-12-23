import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import pool from './config/db.js';
import { cookieSession } from './middlewares/cookieSession.js';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js';
import pollRoutes from './routes/pollRoutes.js';
import manageRoutes from './routes/manageRoutes.js';

const app = express();

const configuredOrigins = (process.env.CLIENT_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim().replace(/\/$/, ''))
  .filter(Boolean);

const allowedOrigins = new Set(
  configuredOrigins.length > 0
    ? configuredOrigins
    : process.env.NODE_ENV === 'production'
      ? []
      : ['http://localhost:5173']
);

function getRequestOrigin(req) {
  const rawHost = req.headers['x-forwarded-host'] || req.headers.host;
  if (!rawHost || typeof rawHost !== 'string') {
    return null;
  }
  const host = rawHost.split(',')[0].trim();
  const rawProto = req.headers['x-forwarded-proto'];
  const proto =
    typeof rawProto === 'string' && rawProto.trim()
      ? rawProto.split(',')[0].trim()
      : req.protocol || 'http';
  return `${proto}://${host}`;
}

const baseCorsOptions = {
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

app.use(
  cors((req, callback) => {
    const rawOrigin = req.headers.origin;
    if (!rawOrigin) {
      return callback(null, { ...baseCorsOptions, origin: false });
    }

    const requestOrigin = rawOrigin.replace(/\/$/, '');
    const isAllowed =
      allowedOrigins.has(requestOrigin) ||
      requestOrigin === getRequestOrigin(req);

    return callback(null, {
      ...baseCorsOptions,
      origin: isAllowed ? rawOrigin : false,
    });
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