const express = require('express');
const router = express.Router();

// GET /api/notifications
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Notifications endpoint working'
  });
});

module.exports = router;

