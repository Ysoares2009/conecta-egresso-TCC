import mysql from 'mysql2/promise';
import 'dotenv/config';
import { readFileSync } from 'node:fs';

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,

  ssl: {
    ca: readFileSync(
      process.env.DB_SSL_CA || new URL('../../certs/ca.pem', import.meta.url),
      'utf8'
    ),
    rejectUnauthorized: true
  },

  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true
});

export default pool;
