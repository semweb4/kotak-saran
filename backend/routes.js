const express = require('express');
const router = express.Router();
const dbHelper = require('./database');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: function (req, file, cb) {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname && mimetype) {
      return cb(null, true);
    }
    cb(new Error('Only image files are allowed!'));
  }
});

// GET all suggestions - ordered by NO sequentially
router.get('/api/saran', (req, res) => {
  try {
    // Get all data ordered by no ASC (sequential)
    const saran = dbHelper.db.prepare('SELECT * FROM saran ORDER BY no ASC').all();
    
    // Add row_num (sequential display number: 1, 2, 3, 4...)
    const numberedSaran = saran.map((item, index) => ({
      ...item,
      row_num: index + 1
    }));
    
    res.json({ success: true, data: numberedSaran });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET next sequential number
router.get('/api/saran/next-no', (req, res) => {
  try {
    // Always returns max_no + 1 for sequential filling
    const result = dbHelper.db.prepare('SELECT MAX(no) as max_no FROM saran').get();
    const nextNo = result.max_no ? result.max_no + 1 : 1;
    res.json({ success: true, next_no: nextNo });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Helper function to get next sequential 'no' - fills from top to bottom
function getNextSequentialNo(dbHelper) {
    // Get max no and add 1 for sequential filling
    const result = dbHelper.db.prepare('SELECT MAX(no) as max_no FROM saran').get();
    return result.max_no ? result.max_no + 1 : 1;
}

// POST new suggestion
router.post('/api/saran', upload.single('foto'), (req, res) => {
    try {
        const { nama_pemberi_saran, masalah, lokasi_masalah, saran_perbaikan } = req.body;
        
        // Server-side validation
        if (!nama_pemberi_saran || nama_pemberi_saran.trim() === '') {
            return res.status(400).json({ success: false, error: 'Nama pemberi saran wajib diisi' });
        }
        if (!masalah || masalah.trim() === '') {
            return res.status(400).json({ success: false, error: 'Masalah wajib diisi' });
        }
        if (!lokasi_masalah || lokasi_masalah.trim() === '') {
            return res.status(400).json({ success: false, error: 'Lokasi masalah wajib diisi' });
        }
        if (!saran_perbaikan || saran_perbaikan.trim() === '') {
            return res.status(400).json({ success: false, error: 'Saran perbaikan wajib diisi' });
        }
        
        // Get next sequential number (always fills from top to bottom)
        const no = getNextSequentialNo(dbHelper);
        
        // Get photo path if uploaded
        const foto = req.file ? `/uploads/${req.file.filename}` : null;
        
        dbHelper.db.prepare(`
            INSERT INTO saran (no, nama_pemberi_saran, masalah, lokasi_masalah, saran_perbaikan, foto)
            VALUES (?, ?, ?, ?, ?, ?)
        `).run(no, nama_pemberi_saran.trim(), masalah.trim(), lokasi_masalah.trim(), saran_perbaikan.trim(), foto);
        
        res.json({ 
            success: true, 
            message: 'Saran berhasil disimpan',
            data: { no: no }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// DELETE suggestion
router.delete('/api/saran/:id', (req, res) => {
  try {
    const { id } = req.params;
    
    // Validate ID is a number
    if (!/^\d+$/.test(id)) {
      return res.status(400).json({ success: false, error: 'Invalid ID format' });
    }
    
    // Get photo path before deleting
    const saran = dbHelper.db.prepare('SELECT foto FROM saran WHERE id = ?').get(id);
    
    if (saran && saran.foto) {
      // Sanitize filename to prevent path traversal
      const filename = path.basename(saran.foto);
      const filePath = path.join(__dirname, 'uploads', filename);
      
      // Only delete if path is within uploads directory
      if (filePath.startsWith(path.join(__dirname, 'uploads')) && fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
    
    dbHelper.db.prepare('DELETE FROM saran WHERE id = ?').run(id);
    res.json({ success: true, message: 'Saran berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Export to Excel (JSON endpoint for frontend)
router.get('/api/saran/export/excel', (req, res) => {
  try {
    const saran = dbHelper.db.prepare('SELECT * FROM saran ORDER BY no ASC').all();
    res.json({ success: true, data: saran });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Export to PDF (JSON endpoint for frontend)
router.get('/api/saran/export/pdf', (req, res) => {
  try {
    const saran = dbHelper.db.prepare('SELECT * FROM saran ORDER BY no ASC').all();
    res.json({ success: true, data: saran });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;

