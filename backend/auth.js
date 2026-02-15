const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const dbHelper = require('./database');

const JWT_SECRET = process.env.JWT_SECRET || 'kotak-saran-secret-key-2024';

// Middleware to verify JWT token
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) {
        return res.status(401).json({ success: false, error: 'Token diperlukan' });
    }
    
    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ success: false, error: 'Token tidak valid' });
        }
        req.user = user;
        next();
    });
}

// Middleware to check if user is Administrator
function requireAdministrator(req, res, next) {
    if (req.user.role !== 'Administrator') {
        return res.status(403).json({ success: false, error: 'Akses ditolak. Hanya Administrator yang dapat mengakses fitur ini.' });
    }
    next();
}

// POST /api/auth/register - Register new user (Admin only)
router.post('/api/auth/register', authenticateToken, requireAdministrator, async (req, res) => {
    try {
        const { username, password, role } = req.body;
        
        // Validation
        if (!username || !password) {
            return res.status(400).json({ success: false, error: 'Username dan password wajib diisi' });
        }
        
        if (!['Administrator', 'Admin'].includes(role)) {
            return res.status(400).json({ success: false, error: 'Role tidak valid' });
        }
        
        // Check if username already exists
        const existingUser = dbHelper.db.prepare('SELECT id FROM users WHERE username = ?').get(username);
        if (existingUser) {
            return res.status(400).json({ success: false, error: 'Username sudah digunakan' });
        }
        
        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // Insert user
        dbHelper.db.prepare(`
            INSERT INTO users (username, password, role)
            VALUES (?, ?, ?)
        `).run(username, hashedPassword, role);
        
        res.json({ success: true, message: 'User berhasil didaftarkan' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// POST /api/auth/login - User login
router.post('/api/auth/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        // Validation
        if (!username || !password) {
            return res.status(400).json({ success: false, error: 'Username dan password wajib diisi' });
        }
        
        // Find user
        const user = dbHelper.db.prepare('SELECT * FROM users WHERE username = ?').get(username);
        if (!user) {
            return res.status(401).json({ success: false, error: 'Username atau password salah' });
        }
        
        // Verify password
        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(401).json({ success: false, error: 'Username atau password salah' });
        }
        
        // Generate JWT token
        const token = jwt.sign(
            { id: user.id, username: user.username, role: user.role },
            JWT_SECRET,
            { expiresIn: '24h' }
        );
        
        res.json({
            success: true,
            message: 'Login berhasil',
            token: token,
            user: {
                id: user.id,
                username: user.username,
                role: user.role
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// POST /api/auth/logout - User logout
router.post('/api/auth/logout', (req, res) => {
    // In a real app, you might want to invalidate the token
    // For now, client-side token removal is sufficient
    res.json({ success: true, message: 'Logout berhasil' });
});

// GET /api/auth/me - Get current user info
router.get('/api/auth/me', authenticateToken, (req, res) => {
    res.json({
        success: true,
        user: {
            id: req.user.id,
            username: req.user.username,
            role: req.user.role
        }
    });
});

// GET /api/auth/users - Get all users (Admin only)
router.get('/api/auth/users', authenticateToken, requireAdministrator, (req, res) => {
    try {
        const users = dbHelper.db.prepare('SELECT id, username, role, created_at FROM users').all();
        res.json({ success: true, data: users });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// DELETE /api/auth/users/:id - Delete user (Admin only)
router.delete('/api/auth/users/:id', authenticateToken, requireAdministrator, (req, res) => {
    try {
        const { id } = req.params;
        
        // Prevent deleting yourself
        if (parseInt(id) === req.user.id) {
            return res.status(400).json({ success: false, error: 'Tidak dapat menghapus akun sendiri' });
        }
        
        dbHelper.db.prepare('DELETE FROM users WHERE id = ?').run(id);
        res.json({ success: true, message: 'User berhasil dihapus' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Setup default admin account if not exists
function setupDefaultUsers() {
    const adminExists = dbHelper.db.prepare('SELECT id FROM users WHERE username = ?').get('admin');
    if (!adminExists) {
        bcrypt.hash('admin123', 10).then(hashedPassword => {
            dbHelper.db.prepare(`
                INSERT INTO users (username, password, role)
                VALUES (?, ?, ?)
            `).run('admin', hashedPassword, 'Administrator');
            console.log('✅ Default Administrator account created (admin / admin123) - Akses Penuh');
        });
    }
    
    const userExists = dbHelper.db.prepare('SELECT id FROM users WHERE username = ?').get('user');
    if (!userExists) {
        bcrypt.hash('user123', 10).then(hashedPassword => {
            dbHelper.db.prepare(`
                INSERT INTO users (username, password, role)
                VALUES (?, ?, ?)
            `).run('user', hashedPassword, 'Admin');
            console.log('✅ Default Admin account created (user / user123) - Akses Terbatas');
        });
    }
}

module.exports = { router, setupDefaultUsers };

