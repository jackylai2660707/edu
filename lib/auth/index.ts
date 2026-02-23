import bcrypt from 'bcryptjs';
import getDb from '@/lib/db';

export interface User {
  id: number;
  username: string;
  display_name: string;
  role: 'admin' | 'student';
  class_id: number | null;
}

export function authenticateUser(username: string, password: string): User | null {
  const db = getDb();
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username) as any;
  if (!user) return null;
  const valid = bcrypt.compareSync(password, user.password_hash);
  if (!valid) return null;
  return {
    id: user.id,
    username: user.username,
    display_name: user.display_name || user.username,
    role: user.role,
    class_id: user.class_id,
  };
}

export function hashPassword(password: string): string {
  return bcrypt.hashSync(password, 10);
}
