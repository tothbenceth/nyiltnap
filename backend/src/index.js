import mysql from 'mysql2/promise';
import { drizzle } from 'drizzle-orm/mysql2';
import * as schema from './schema.js';

const projectName = process.env.PROJECT_NAME || 'fullstack';
const defaultHost =
  process.env.NODE_ENV === 'production' ? `${projectName}-mysql` : 'localhost';

const dbHost = process.env.DB_HOST || defaultHost;
const dbPort = Number(process.env.DB_PORT || 3306);
const dbUser = process.env.DB_USER || 'root';
const dbPass = process.env.DB_PASSWORD || 'password';
const dbName = process.env.DB_NAME || 'express_drizzle_db';

const dbUrl =
  process.env.DATABASE_URL ||
  `mysql://${dbUser}:${dbPass}@${dbHost}:${dbPort}/${dbName}`;

const pool = mysql.createPool({ uri: dbUrl });

export const db = drizzle(pool, { schema, mode: 'default' });