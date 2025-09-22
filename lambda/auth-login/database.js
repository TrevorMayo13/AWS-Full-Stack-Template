const mysql = require('mysql2/promise');

const config = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  database: process.env.DB_NAME || 'fullstack_app',
  user: process.env.DB_USER || 'app_user',
  password: process.env.DB_PASSWORD || 'app_password',
};

let pool;

const createPool = () => {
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

const getConnection = async () => {
  const pool = createPool();
  return await pool.getConnection();
};

const query = async (sql, params) => {
  const pool = createPool();
  const [results] = await pool.execute(sql, params);
  return results;
};

const queryOne = async (sql, params) => {
  const results = await query(sql, params);
  return results[0] || null;
};

const closePool = async () => {
  if (pool) {
    await pool.end();
  }
};

// Test database connection
const testConnection = async () => {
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

module.exports = {
  createPool,
  getConnection,
  query,
  queryOne,
  closePool,
  testConnection
};