import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { query, queryOne } from './database';
import { User, AuthUser } from './types';

export const createUser = async (userData: {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}): Promise<User> => {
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

export const getUserById = async (id: number): Promise<User | null> => {
  const user = await queryOne(
    `SELECT id, email, first_name as firstName, last_name as lastName,
            created_at as createdAt, updated_at as updatedAt
     FROM users WHERE id = ?`,
    [id]
  );

  return user || null;
};

export const getUserByEmail = async (email: string): Promise<AuthUser | null> => {
  const user = await queryOne(
    `SELECT id, email, password, first_name as firstName, last_name as lastName,
            created_at as createdAt, updated_at as updatedAt
     FROM users WHERE email = ?`,
    [email]
  );

  return user || null;
};

export const updateUser = async (
  id: number,
  updates: Partial<Pick<User, 'firstName' | 'lastName'>>
): Promise<User | null> => {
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

export const deleteUser = async (id: number): Promise<boolean> => {
  const result = await query('DELETE FROM users WHERE id = ?', [id]) as any;
  return result.affectedRows > 0;
};

export const verifyPassword = async (
  plainPassword: string,
  hashedPassword: string
): Promise<boolean> => {
  return bcrypt.compare(plainPassword, hashedPassword);
};

export const changePassword = async (
  userId: number,
  newPassword: string
): Promise<boolean> => {
  const saltRounds = 12;
  const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

  const result = await query(
    'UPDATE users SET password = ?, updated_at = ? WHERE id = ?',
    [hashedPassword, new Date(), userId]
  ) as any;

  return result.affectedRows > 0;
};