const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database.sqlite');

class Database {
  constructor() {
    this.db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        console.error('Error opening database:', err.message);
      } else {
        console.log('Connected to SQLite database');
        this.initTables();
      }
    });
  }

  initTables() {
    // Create contacts table
    this.db.run(`
      CREATE TABLE IF NOT EXISTS contacts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        subject TEXT,
        message TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create newsletter subscriptions table
    this.db.run(`
      CREATE TABLE IF NOT EXISTS newsletter (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        subscribed_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
  }

  // Contact form methods
  addContact(name, email, subject, message) {
    return new Promise((resolve, reject) => {
      const stmt = this.db.prepare(`
        INSERT INTO contacts (name, email, subject, message)
        VALUES (?, ?, ?, ?)
      `);
      
      stmt.run([name, email, subject, message], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ id: this.lastID });
        }
      });
      
      stmt.finalize();
    });
  }

  getAllContacts() {
    return new Promise((resolve, reject) => {
      this.db.all('SELECT * FROM contacts ORDER BY created_at DESC', (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }

  // Newsletter methods
  addNewsletterSubscription(email) {
    return new Promise((resolve, reject) => {
      const stmt = this.db.prepare('INSERT INTO newsletter (email) VALUES (?)');
      
      stmt.run([email], function(err) {
        if (err) {
          if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
            reject(new Error('Email already subscribed'));
          } else {
            reject(err);
          }
        } else {
          resolve({ id: this.lastID });
        }
      });
      
      stmt.finalize();
    });
  }

  close() {
    this.db.close();
  }
}

module.exports = Database;