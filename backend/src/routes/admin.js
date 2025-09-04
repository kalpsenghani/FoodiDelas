const express = require('express');
const router = express.Router();

// GET /api/admin/dashboard
router.get('/dashboard', (req, res) => {
  res.json({
    success: true,
    message: 'Admin dashboard endpoint working'
  });
});

module.exports = router;

