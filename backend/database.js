const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'kotaksaran.db');

let db = null;

// Initialize database
async function initDatabase() {
    const SQL = await initSqlJs();
    
    // Load existing database or create new one
    if (fs.existsSync(DB_PATH)) {
        const buffer = fs.readFileSync(DB_PATH);
        db = new SQL.Database(buffer);
    } else {
        db = new SQL.Database();
    }
    
    // Create table - removed UNIQUE constraint from 'no' to allow reuse after deletion
    db.run(`
        CREATE TABLE IF NOT EXISTS saran (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            no INTEGER NOT NULL,
            nama_pemberi_saran TEXT NOT NULL,
            masalah TEXT NOT NULL,
            lokasi_masalah TEXT NOT NULL,
            saran_perbaikan TEXT NOT NULL,
            foto TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);
    
    // Create indexes
    db.run(`CREATE INDEX IF NOT EXISTS idx_no ON saran(no)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_created_at ON saran(created_at)`);
    
    // Create users table
    db.run(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL UNIQUE,
            password TEXT NOT NULL,
            role TEXT NOT NULL CHECK(role IN ('Administrator', 'Admin')),
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);
    
    // Create index for users
    db.run(`CREATE INDEX IF NOT EXISTS idx_username ON users(username)`);
    
    // Save to disk
    saveDatabase();
    
    return db;
}

// Save database to file
function saveDatabase() {
    if (db) {
        const data = db.export();
        const buffer = Buffer.from(data);
        fs.writeFileSync(DB_PATH, buffer);
    }
}

// Helper functions to mimic better-sqlite3 API
const dbHelper = {
    prepare(sql) {
        return {
            run: (...params) => {
                db.run(sql, params);
                saveDatabase();
                return { lastInsertRowid: db.exec("SELECT last_insert_rowid()")[0]?.values[0][0] };
            },
            get: (...params) => {
                const stmt = db.prepare(sql);
                stmt.bind(params);
                if (stmt.step()) {
                    const row = stmt.getAsObject();
                    stmt.free();
                    return row;
                }
                stmt.free();
                return null;
            },
            all: () => {
                const results = [];
                const stmt = db.prepare(sql);
                while (stmt.step()) {
                    results.push(stmt.getAsObject());
                }
                stmt.free();
                return results;
            }
        };
    },
    exec(sql) {
        db.run(sql);
        saveDatabase();
    },
    pragma(pragma) {
        db.run(`PRAGMA ${pragma}`);
    }
};

module.exports = { initDatabase, db: dbHelper, saveDatabase };

