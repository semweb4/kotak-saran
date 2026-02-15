const express = require('express');
const cors = require('cors');
const path = require('path');
const routes = require('./routes');
const { initDatabase } = require('./database');
const { router: authRoutes, setupDefaultUsers } = require('./auth');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files untuk upload folder
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/', routes);
app.use('/', authRoutes);

// Serve static frontend files
app.use(express.static(path.join(__dirname, '../frontend')));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    success: false, 
    message: 'Something went wrong!',
    error: err.message 
  });
});

// Start server
async function startServer() {
  try {
    // Initialize database
    console.log('📦 Initializing database...');
    await initDatabase();
    console.log('✅ Database initialized successfully');
    
    // Setup default users
    setupDefaultUsers();
    
    // Start listening
    app.listen(PORT, () => {
      console.log(`
╔════════════════════════════════════════════════╗
║          🚀 KOTAK SARAN SERVER STARTED         ║
╠════════════════════════════════════════════════╣
║  Server: http://localhost:${PORT}                 ║
║  API Base: http://localhost:${PORT}/api           ║
║  Frontend: http://localhost:${PORT}/index.html    ║
╚════════════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

module.exports = app;

