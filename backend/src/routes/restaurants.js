const express = require('express');
const router = express.Router();

// GET /api/restaurants/nearby
router.get('/nearby', (req, res) => {
  res.json({
    success: true,
    message: 'Restaurants nearby endpoint working'
  });
});

module.exports = router;

