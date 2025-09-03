const express = require('express');
const app = express();

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: '🚀 FoodiDeals Backend is running!',
    timestamp: new Date().toISOString()
  });
});

app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is healthy',
    timestamp: new Date().toISOString()
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 FoodiDeals backend server running on port ${PORT}`);
  console.log(`🏠 Home: http://localhost:${PORT}`);
  console.log(`🏥 Health: http://localhost:${PORT}/health`);
});

module.exports = app;

