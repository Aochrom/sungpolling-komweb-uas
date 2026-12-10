import 'dotenv/config';
import app from './src/app.js';
import pool from './src/config/db.js';

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`Sung!Polling server berjalan di http://localhost:${PORT}`);
});

async function shutdown(signal) {
  console.log(`\nMenerima sinyal ${signal}, menutup server...`);
  server.close(async () => {
    try {
      await pool.end();
      console.log('Koneksi PostgreSQL ditutup.');
      process.exit(0);
    } catch (err) {
      console.error('Gagal menutup pool PostgreSQL:', err);
      process.exit(1);
    }
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));