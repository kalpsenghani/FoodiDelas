const express = require('express');
const router = express.Router();

// GET /api/offers/nearby
router.get('/nearby', (req, res) => {
  res.json({
    success: true,
    message: 'Offers nearby endpoint working'
  });
});

module.exports = router;

