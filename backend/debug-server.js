console.log('Starting debug server...');

const express = require('express');
const app = express();

console.log('Express imported successfully');

app.get('/', (req, res) => {
  console.log('Home route accessed');
  res.json({
    success: true,
    message: '🚀 FoodiDeals Backend is running!',
    timestamp: new Date().toISOString()
  });
});

app.get('/health', (req, res) => {
  console.log('Health route accessed');
  res.json({
    success: true,
    message: 'Server is healthy',
    timestamp: new Date().toISOString()
  });
});

const PORT = process.env.PORT || 5000;

console.log(`About to start server on port ${PORT}...`);

app.listen(PORT, () => {
  console.log(`🚀 FoodiDeals backend server running on port ${PORT}`);
  console.log(`🏠 Home: http://localhost:${PORT}`);
  console.log(`🏥 Health: http://localhost:${PORT}/health`);
});

console.log('Server setup completed');

module.exports = app;

