const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');

// GET /api/users/profile
router.get('/profile', authenticateToken, (req, res) => {
  res.json({
    success: true,
    message: 'User profile endpoint working',
    user: req.user
  });
});

module.exports = router;

