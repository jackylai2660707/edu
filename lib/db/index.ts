import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DB_PATH = process.env.DATABASE_URL || path.join(process.cwd(), 'data', 'learning.db');

// Ensure data directory exists
const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

let db: ReturnType<typeof Database>;

function getDb() {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    initSchema();
  }
  return db;
}

function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS classes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      display_name TEXT,
      role TEXT NOT NULL DEFAULT 'student' CHECK(role IN ('admin', 'student')),
      class_id INTEGER REFERENCES classes(id) ON DELETE SET NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS progress (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      course_id TEXT NOT NULL,
      lesson_id TEXT NOT NULL,
      completed INTEGER DEFAULT 0,
      completed_at DATETIME,
      UNIQUE(user_id, course_id, lesson_id)
    );

    CREATE TABLE IF NOT EXISTS scores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      quiz_id TEXT NOT NULL,
      score INTEGER NOT NULL DEFAULT 0,
      max_score INTEGER NOT NULL DEFAULT 100,
      submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, quiz_id)
    );

    CREATE TABLE IF NOT EXISTS gamification (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      points INTEGER NOT NULL DEFAULT 0,
      badges TEXT NOT NULL DEFAULT '[]',
      decorations TEXT NOT NULL DEFAULT '[]',
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Seed admin if not exists
    INSERT OR IGNORE INTO classes (id, name, description) VALUES
      (1, 'Class A', 'Advanced IT Class'),
      (2, 'Class B', 'Beginner IT Class');
  `);

  // Seed admin user (password: admin123)
  const adminExists = db.prepare("SELECT id FROM users WHERE username = 'admin'").get();
  if (!adminExists) {
    const bcrypt = require('bcryptjs');
    const hash = bcrypt.hashSync('admin123', 10);
    db.prepare("INSERT INTO users (username, password_hash, display_name, role) VALUES (?, ?, ?, ?)").run('admin', hash, 'Administrator', 'admin');
  }

  // Seed demo students
  const studentCount = (db.prepare("SELECT COUNT(*) as c FROM users WHERE role='student'").get() as any).c;
  if (studentCount === 0) {
    const bcrypt = require('bcryptjs');
    const hash = bcrypt.hashSync('student123', 10);
    const names = ['Alice Chen', 'Bob Wang', 'Carol Liu', 'David Zhang', 'Eve Li'];
    const insert = db.prepare("INSERT OR IGNORE INTO users (username, password_hash, display_name, role, class_id) VALUES (?, ?, ?, 'student', 1)");
    const insertGami = db.prepare("INSERT OR IGNORE INTO gamification (user_id, points, badges, decorations) VALUES (?, ?, '[]', '[]')");
    for (let i = 0; i < names.length; i++) {
      const username = names[i].toLowerCase().replace(' ', '.');
      const result = insert.run(username, hash, names[i]);
      if (result.lastInsertRowid) {
        const pts = Math.floor(Math.random() * 500) + 100;
        insertGami.run(result.lastInsertRowid, pts);
      }
    }
  }
}

export default getDb;
