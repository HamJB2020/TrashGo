const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const { state: db } = require('./config/database');

const app = express();

app.disable('x-powered-by');
app.use(helmet());
app.use(cors({
  origin: (origin, callback) => {
    const allowed = [
      process.env.FRONTEND_URL,
      'http://localhost:3000',
      'https://trashgo.vercel.app',
      'https://trash-go-ashy.vercel.app',
    ].filter(Boolean);

    if (!origin || allowed.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('No autorizado por CORS'));
    }
  },
  credentials: true
}));
app.use(express.json({ limit: '10kb' }));

// Liveness: answers as soon as the process is up, so the platform can tell
// "deployed but database unreachable" apart from "crash on boot".
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: Math.round(process.uptime()),
    database: db.status,
  });
});

// Readiness: 503 until the database is available.
app.get('/ready', (req, res) => {
  if (db.connected) {
    return res.status(200).json({ status: 'ready', database: db.status });
  }

  return res.status(503).json({
    status: 'not ready',
    database: db.status,
    error: db.lastError,
  });
});

app.use('/api', (req, res, next) => {
  if (db.connected) return next();
  return res.status(503).json({ error: 'Base de datos no disponible' });
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/recogidas', require('./routes/recogidas'));
app.use('/api/contacto', require('./routes/contacto'));
app.use('/api/notificaciones', require('./routes/notificaciones'));
app.use('/api/incidencias', require('./routes/incidencias'));

app.use('*', (req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: 'Error interno del servidor' });
});

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`[api] listening on port ${PORT}`);
  console.log(`[api] database: ${db.status}`);
});

server.on('error', (error) => {
  console.error(`[api] failed to start: ${error.message}`);
  process.exit(1);
});

// Managed platforms send SIGTERM before stopping the instance.
function shutdown(signal) {
  console.log(`[api] ${signal} received, closing server`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

// Last-resort guard: log instead of dying silently.
process.on('unhandledRejection', (reason) => {
  console.error('[api] unhandled rejection:', reason);
});
