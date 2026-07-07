const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const cors = require('cors');

const app = express();
const PORT = process.env.GATEWAY_PORT || 5099;

app.use(cors());
app.use(express.json());

// ── Service Map ──
const services = {
  '/api/projects':     { target: process.env.PROJECT_GRID_URL || 'http://localhost:5001', changeOrigin: true },
  '/api/auth':         { target: process.env.AUTH_URL || 'http://localhost:5008', changeOrigin: true },
  '/api/admin':        { target: process.env.AUTH_URL || 'http://localhost:5008', changeOrigin: true },
  '/api/grids':        { target: process.env.QUERIES_GRID_URL || 'http://localhost:5002', changeOrigin: true },
  '/api/resources':    { target: process.env.RESOURCE_GRID_URL || 'http://localhost:5003', changeOrigin: true },
  '/api/assumptions':  { target: process.env.ASSUMPTION_GRID_URL || 'http://localhost:5004', changeOrigin: true },
  '/api/dependencies': { target: process.env.DEPENDENCY_GRID_URL || 'http://localhost:5005', changeOrigin: true },
  '/api/features':     { target: process.env.FEATURES_GRID_URL || 'http://localhost:5006', changeOrigin: true },
  '/api/streams':      { target: process.env.STREAMS_GRID_URL || 'http://localhost:5007', changeOrigin: true },
  '/api/milestones':   { target: process.env.MILESTONE_GRID_URL || 'http://localhost:5009', changeOrigin: true },
  '/api/schedule':     { target: process.env.SCHEDULE_GRID_URL || 'http://localhost:5011', changeOrigin: true },
  '/api/outofscope':   { target: process.env.OUT_OF_SCOPE_URL || 'http://localhost:5012', changeOrigin: true },
  '/api/questionnaires': { target: process.env.QUESTIONNAIRE_URL || 'http://localhost:5010', changeOrigin: true },
  '/api/health':       { target: process.env.PROJECT_GRID_URL || 'http://localhost:5001', changeOrigin: true },
};

// Register proxies
Object.entries(services).forEach(([path, opts]) => {
  app.use(path, createProxyMiddleware({ ...opts, pathRewrite: {} }));
});

// Health check
app.get('/api/gateway/health', (req, res) => {
  res.json({ status: 'ok', service: 'api-gateway', port: PORT, routes: Object.keys(services) });
});

app.listen(PORT, () => {
  console.log(`🌐 API Gateway running on http://localhost:${PORT}`);
  console.log(`   Routes: ${Object.keys(services).join(', ')}`);
});
