import mysql from 'mysql2/promise';

export interface DatabaseConfig {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
}

const config: DatabaseConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  database: process.env.DB_NAME || 'fullstack_app',
  user: process.env.DB_USER || 'app_user',
  password: process.env.DB_PASSWORD || 'app_password',
};

let pool: mysql.Pool;

export const createPool = (): mysql.Pool => {
  if (!pool) {
    pool = mysql.createPool({
      ...config,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      enableKeepAlive: true,
      keepAliveInitialDelay: 0,
    });
  }
  return pool;
};

export const getConnection = async () => {
  const pool = createPool();
  return await pool.getConnection();
};

export const query = async (sql: string, params?: any[]) => {
  const pool = createPool();
  const [results] = await pool.execute(sql, params);
  return results;
};

export const queryOne = async (sql: string, params?: any[]) => {
  const results = await query(sql, params) as any[];
  return results[0] || null;
};

export const closePool = async () => {
  if (pool) {
    await pool.end();
  }
};

// Test database connection
export const testConnection = async (): Promise<boolean> => {
  try {
    const connection = await getConnection();
    await connection.ping();
    connection.release();
    console.log('✅ Database connection successful');
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    return false;
  }
};