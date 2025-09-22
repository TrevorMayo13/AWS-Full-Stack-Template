const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { query, queryOne } = require('./database');

const createUser = async (userData) => {
  const { email, password, firstName, lastName } = userData;

  // Hash password
  const saltRounds = 12;
  const hashedPassword = await bcrypt.hash(password, saltRounds);

  const userId = uuidv4();
  const now = new Date();

  await query(
    `INSERT INTO users (id, email, password, first_name, last_name, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [userId, email, hashedPassword, firstName, lastName, now, now]
  );

  return {
    id: parseInt(userId), // Convert to number for consistency
    email,
    firstName,
    lastName,
    createdAt: now,
    updatedAt: now
  };
};

const getUserById = async (id) => {
  const user = await queryOne(
    `SELECT id, email, first_name as firstName, last_name as lastName,
            created_at as createdAt, updated_at as updatedAt
     FROM users WHERE id = ?`,
    [id]
  );

  return user || null;
};

const getUserByEmail = async (email) => {
  const user = await queryOne(
    `SELECT id, email, password, first_name as firstName, last_name as lastName,
            created_at as createdAt, updated_at as updatedAt
     FROM users WHERE email = ?`,
    [email]
  );

  return user || null;
};

const updateUser = async (id, updates) => {
  const setClause = [];
  const values = [];

  if (updates.firstName !== undefined) {
    setClause.push('first_name = ?');
    values.push(updates.firstName);
  }

  if (updates.lastName !== undefined) {
    setClause.push('last_name = ?');
    values.push(updates.lastName);
  }

  if (setClause.length === 0) {
    throw new Error('No updates provided');
  }

  setClause.push('updated_at = ?');
  values.push(new Date());
  values.push(id);

  await query(
    `UPDATE users SET ${setClause.join(', ')} WHERE id = ?`,
    values
  );

  return getUserById(id);
};

const deleteUser = async (id) => {
  const result = await query('DELETE FROM users WHERE id = ?', [id]);
  return result.affectedRows > 0;
};

const verifyPassword = async (plainPassword, hashedPassword) => {
  return bcrypt.compare(plainPassword, hashedPassword);
};

const changePassword = async (userId, newPassword) => {
  const saltRounds = 12;
  const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

  const result = await query(
    'UPDATE users SET password = ?, updated_at = ? WHERE id = ?',
    [hashedPassword, new Date(), userId]
  );

  return result.affectedRows > 0;
};

module.exports = {
  createUser,
  getUserById,
  getUserByEmail,
  updateUser,
  deleteUser,
  verifyPassword,
  changePassword
};