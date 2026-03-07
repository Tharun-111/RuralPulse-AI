const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Serve the main HTML file
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend', 'urbanpulse_ai.html'));
});

// API Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'UrbanPulse AI Server is running' });
});

// Serve frontend static assets
app.use('/frontend', express.static(path.join(__dirname, 'frontend')));

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not Found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal Server Error' });
});

app.listen(PORT, () => {
  console.log(`✅ UrbanPulse AI Server running on http://localhost:${PORT}`);
});
