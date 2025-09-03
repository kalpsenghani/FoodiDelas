const express = require('express');
const router = express.Router();

// GET /api/payments/history
router.get('/history', (req, res) => {
  res.json({
    success: true,
    message: 'Payments history endpoint working'
  });
});

module.exports = router;

